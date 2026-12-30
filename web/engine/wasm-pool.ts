// ONE COMPILED ENGINE MODULE AND PERSISTENT WORKER POOLS.
// Previously kept-worker (ephemeral per call), blocks-worker (1-3), second-core (1-3), and
// pieces-core (1-3) each fetched and compiled engine.wasm (942 KB) separately.
// Here engine.wasm is fetched and compiled ONCE via WebAssembly.compileStreaming (falling back
// to arrayBuffer + WebAssembly.compile where streaming is unavailable) and shared with all
// persistent workers via postMessage.
const compiled=new Map<string,Promise<WebAssembly.Module>>()
let shared:WebAssembly.Module|undefined,defaultKey=''

export function engineModuleUrl(baseUrl?:string):string{
 const base=baseUrl??(typeof document!=='undefined'?document.baseURI:typeof location!=='undefined'?location.href:'')
 return base?new URL('./engine.wasm',base).href:'./engine.wasm'
}

export function setEngineModule(mod:WebAssembly.Module,baseUrl?:string):void{
 shared=mod
 const key=engineModuleUrl(baseUrl)
 defaultKey||=key
 compiled.set(key,Promise.resolve(mod))
}

export function peekEngineModule():WebAssembly.Module|undefined{return shared}

async function compileWasm(url:string):Promise<WebAssembly.Module>{
 const response=fetch(url)
 if(typeof WebAssembly.compileStreaming==='function'){
  try{
   const mod=await WebAssembly.compileStreaming(response)
   shared=mod
   return mod
  }catch{/* Dev servers or mocks without application/wasm fall through to arrayBuffer compile. */}
 }
 const res=await response
 if(!res.ok)throw Error(`Missing engine.wasm (${res.status})`)
 const mod=await WebAssembly.compile(await res.arrayBuffer())
 shared=mod
 return mod
}

// Compiles engine.wasm once per resolved URL and shares the WebAssembly.Module across all pools.
export function engineModule(baseUrl?:string):Promise<WebAssembly.Module>{
 const url=engineModuleUrl(baseUrl)
 const existing=compiled.get(url)??(shared&&(!baseUrl||url===defaultKey)?Promise.resolve(shared):undefined)
 if(existing)return existing
 defaultKey||=url
 const pending=compileWasm(url).catch(e=>{compiled.delete(url);throw e})
 compiled.set(url,pending)
 return pending
}

// Kick off streaming compilation eagerly (e.g. from early.ts or shelf()) without throwing.
export function primeEngineModule(baseUrl?:string):void{
 if(typeof fetch==='undefined'||typeof WebAssembly==='undefined')return
 if(typeof location==='undefined'&&!baseUrl)return
 void engineModule(baseUrl).catch(()=>{})
}

// Sends the single compiled WebAssembly.Module to a worker once ready. Falls back cleanly
// to sending the base URL if structuredClone in synthetic test workers rejects WebAssembly.Module.
export async function sendEngineModule(worker:Worker,baseUrl?:string):Promise<void>{
 const at=baseUrl??(typeof location!=='undefined'?location.href:undefined)
 if(!at)return
 try{
  const mod=await engineModule(at)
  try{worker.postMessage({wasmModule:mod,at});return}catch{/* Synthetic test Worker structuredClone fallback */}
 }catch{/* Fall back to worker-side fetch if main-thread fetch failed */}
 try{worker.postMessage({at})}catch{}
}

// Persistent worker pool with least-busy scheduling, shared WebAssembly.Module bootstrap,
// transferable support, and automatic recovery if a worker terminates unexpectedly.
export type PoolOptions={
 size?:number
 name?:string
 baseUrl?:string
 idleMs?:number
}

type Pending={resolve(value:unknown):void,reject(err:Error):void,slot:Slot}
type Slot={worker:Worker,busy:number,dead:boolean}

export class WasmWorkerPool<Req extends Record<string,unknown>,Res=unknown>{
 private slots:Slot[]=[]
 private pending=new Map<number,Pending>()
 private nextId=0
 private closed=false
 private idleTimer?:ReturnType<typeof setTimeout>
 private readonly maxSize:number
 private readonly workerName:string
 private readonly baseUrl?:string
 private readonly idleMs:number

 constructor(private readonly scriptUrl:URL,opts:PoolOptions={}){
  const hw=globalThis.navigator?.hardwareConcurrency??2
  this.maxSize=Math.max(1,opts.size??Math.min(3,Math.floor(hw/2)||1))
  this.workerName=opts.name??'wasm-pool'
  this.baseUrl=opts.baseUrl
  this.idleMs=opts.idleMs??0
 }

 get size(){return this.slots.length}
 get active(){return this.pending.size}

 private spawn():Slot{
  const idx=this.slots.length+1
  const worker=new Worker(this.scriptUrl,{type:'module',name:`${this.workerName} ${idx}`})
  const slot:Slot={worker,busy:0,dead:false}
  worker.onmessage=({data}:{data:{id:number,result?:unknown,error?:string}})=>{
   const p=this.pending.get(data.id)
   if(!p)return
   this.pending.delete(data.id)
   slot.busy=Math.max(0,slot.busy-1)
   this.armIdle()
   if(data.error)p.reject(Error(data.error))
   else p.resolve(data.result)
  }
  worker.onerror=e=>{
   e.preventDefault?.()
   slot.dead=true
   try{worker.terminate()}catch{}
   this.slots=this.slots.filter(s=>s!==slot)
   for(const [id,p] of [...this.pending])if(p.slot===slot){
    this.pending.delete(id)
    p.reject(Error(e.message||`${this.workerName} failed`))
   }
  }
  this.slots.push(slot)
  void sendEngineModule(worker,this.baseUrl)
  return slot
 }

 private pick():Slot{
  const idle=this.slots.find(s=>!s.dead&&s.busy===0)
  if(idle)return idle
  if(this.slots.length<this.maxSize)return this.spawn()
  return this.slots.reduce((a,b)=>b.busy<a.busy?b:a)
 }

 private armIdle(){
  if(!this.idleMs||this.pending.size)return
  clearTimeout(this.idleTimer)
  this.idleTimer=setTimeout(()=>{
   if(!this.pending.size)this.drain()
  },this.idleMs)
 }

 run<T=Res>(payload:Req,transfer:Transferable[]=[]):Promise<T>{
  if(this.closed)return Promise.reject(Error(`${this.workerName} is closed`))
  clearTimeout(this.idleTimer)
  const slot=this.pick(),id=++this.nextId
  slot.busy++
  return new Promise<T>((resolve,reject)=>{
   this.pending.set(id,{resolve:resolve as (v:unknown)=>void,reject,slot})
   try{
    slot.worker.postMessage({id,...payload},transfer)
   }catch(e){
    this.pending.delete(id)
    slot.busy=Math.max(0,slot.busy-1)
    reject(e instanceof Error?e:Error(String(e)))
   }
  })
 }

 // Terminates idle workers while keeping the pool reusable on future calls.
 drain(){
  clearTimeout(this.idleTimer)
  for(const s of this.slots){s.dead=true;try{s.worker.terminate()}catch{}}
  this.slots=[]
 }

 close(){
  this.closed=true
  this.drain()
  for(const p of this.pending.values())p.reject(Error(`${this.workerName} closed`))
  this.pending.clear()
 }
}
