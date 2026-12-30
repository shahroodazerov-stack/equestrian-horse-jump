// Reads a packed file and unpacks it, beside the page (web/engine/kept.ts), or puts one on the player's disk.
//
// Persistent worker: reuses ONE Engine instantiated from the shared compiled WebAssembly.Module
// (wasm-pool.ts) across all shelf(), closeShelf(), and megapack operations — never re-fetching
// or re-compiling engine.wasm per call.
//
// What this machine has worked out for itself lies in the private folder that a browser gives each site (kept/BUILD/PLACE.vault).
// It goes with its build: after an update the folder of the older one is thrown away. The places that
// were not visited for longest go first when it becomes more than `most`.
import {Engine} from './engine'
import {packed,shipped,unpacked,type Order} from './kept'
import {unpackMegaPack} from './megapack'

const most=600e6
type Msg=
 |{wasmModule:WebAssembly.Module,at?:string}
 |{at:string}
 |{id:number,order:Order}
 |{id:number,megapack:string,at:string}
type Own={onmessage:((e:MessageEvent<Msg>)=>void)|null,postMessage(what:unknown,give?:Transferable[]):void}
type Sync={getSize():number,read(to:Uint8Array):number,write(from:Uint8Array):number,truncate(n:number):void,flush():void,close():void}
type Folder=FileSystemDirectoryHandle&{entries():AsyncIterable<[string,FileSystemHandle]>}
const own=globalThis as unknown as Own

const folder=async(build:string,make:boolean)=>(await (await navigator.storage.getDirectory()).getDirectoryHandle('kept',{create:make})).getDirectoryHandle(build,{create:make}) as Promise<Folder>
const file=(f:FileSystemFileHandle)=>(f as unknown as {createSyncAccessHandle():Promise<Sync>}).createSyncAccessHandle()
const good=(b:Uint8Array|undefined)=>b&&b[0]===0x45&&b[1]===0x51?b:undefined

let enginePromise:Promise<Engine>|undefined
let resolveMod:((m:WebAssembly.Module|undefined)=>void)|undefined
const waitingMod=new Promise<WebAssembly.Module|undefined>(r=>{resolveMod=r})

function getEngine(at:string):Promise<Engine>{
 if(enginePromise)return enginePromise
 // Prefer the shared WebAssembly.Module sent from wasm-pool.ts; fall back to streaming compile only on explicit {at} fallback or 5s safety timeout.
 enginePromise=(async()=>{
  const mod=await Promise.race([
   waitingMod,
   new Promise<undefined>(r=>setTimeout(()=>r(undefined),5000))
  ])
  if(mod)return new Engine(mod)
  const url=new URL('./engine.wasm',at)
  const resp=fetch(url)
  if(typeof WebAssembly.compileStreaming==='function'){
   try{return new Engine(await WebAssembly.compileStreaming(resp))}catch{}
  }
  const r=await resp
  return new Engine(await WebAssembly.compile(await r.arrayBuffer()))
 })().catch(e=>{enginePromise=undefined;throw e})
 return enginePromise
}

// Serialize OPFS sync-handle operations per shelf name to avoid lock contention.
const locks=new Map<string,Promise<unknown>>()
function locked<T>(key:string,fn:()=>Promise<T>):Promise<T>{
 const prev=locks.get(key)??Promise.resolve()
 const next=prev.then(fn,fn)
 locks.set(key,next.then(()=>{if(locks.get(key)===next)locks.delete(key)},()=>{if(locks.get(key)===next)locks.delete(key)}))
 return next
}

async function here({build,name}:Order){
 if(!build)return
 // Not there, or a browser without such a folder: then there is nothing.
 try{
  const s=await file(await (await folder(build,false)).getFileHandle(name+'.vault'))
  try{const b=new Uint8Array(s.getSize());s.read(b);return good(b)}finally{s.close()}
 }catch{return}
}

let cleanedBuild=''
async function keep(o:Order,e:Engine){
 const top=await (await navigator.storage.getDirectory()).getDirectoryHandle('kept',{create:true}) as Folder
 if(cleanedBuild!==o.build){
  cleanedBuild=o.build
  for await(const [n] of top.entries())if(n!==o.build)await top.removeEntry(n,{recursive:true}).catch(()=>{})
 }
 const to=await folder(o.build,true),old=await here(o),all=new Map(old&&unpacked(e,old))
 for(const [n,b] of o.put!)all.set(n,b)
 const bytes=packed(e,all,2),s=await file(await to.getFileHandle(o.name+'.vault',{create:true}))
 try{s.truncate(0);s.write(bytes);s.flush()}finally{s.close()}
 const rest:[string,File][]=[];for await(const [n,h] of to.entries())rest.push([n,await (h as FileSystemFileHandle).getFile()])
 let sum=0;for(const [n,f] of rest.sort((a,b)=>b[1].lastModified-a[1].lastModified))if((sum+=f.size)>most)await to.removeEntry(n)
}

own.onmessage=async({data})=>{
 if('wasmModule' in data&&data.wasmModule){
  resolveMod?.(data.wasmModule);resolveMod=undefined
  if(!enginePromise)enginePromise=Promise.resolve(new Engine(data.wasmModule))
  return
 }
 if(!('id' in data)){
  resolveMod?.(undefined);resolveMod=undefined
  if('at' in data&&data.at)void getEngine(data.at).catch(()=>{})
  return
 }
 if('megapack' in data){
  try{
   const res=await fetch(new URL(data.megapack,data.at))
   if(!res.ok){own.postMessage({id:data.id,result:undefined},[]);return}
   const bytes=new Uint8Array(await res.arrayBuffer())
   const e=await getEngine(data.at)
   const all=unpackMegaPack(bytes,e)
   own.postMessage({id:data.id,result:all},all?[...all.values()].map(v=>v.buffer):[])
  }catch(err){own.postMessage({id:data.id,error:err instanceof Error?err.message:String(err)},[])}
  return
 }
 const {id,order:o}=data
 try{
  if(o.put){
   await locked(o.build+'/'+o.name,async()=>{await keep(o,await getEngine(o.at))})
   own.postMessage({id,result:undefined},[])
   return
  }
  const [there,mine]=await Promise.all([
   shipped(o.name)?fetch(new URL(`./kept/${o.name}.vault`,o.at)).then(async f=>f.ok?good(new Uint8Array(await f.arrayBuffer())):undefined).catch(()=>undefined):undefined,
   locked(o.build+'/'+o.name,()=>here(o))
  ])
  const e=there||mine?await getEngine(o.at):undefined
  const all=e&&new Map([...mine&&unpacked(e,mine)||[],...there&&unpacked(e,there)||[]])
  own.postMessage({id,result:all},all?[...all.values()].map(v=>v.buffer):[])
 }catch(err){
  own.postMessage({id,error:err instanceof Error?err.message:String(err)},[])
 }
}
