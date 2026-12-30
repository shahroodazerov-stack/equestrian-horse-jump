// What the second core can do, see second.ts. A job gets plain values and gives plain values
// back. It must not ask for the page, the scene or the card: none of them exists here.
//
// Minimal data-only boot worker (ZERO Three.js parsed upfront): each job handler is lazy-loaded
// strictly on first use via dynamic import(), and engine.wasm is instantiated from the shared
// compiled WebAssembly.Module sent by wasm-pool.ts instead of re-fetching & re-compiling per worker.
import {Engine,setEngine} from '../engine/engine'
import type {combed} from '../people/cast-strands'
import type {paintThere} from '../soil-paint'
import type {drawFence} from '../arena/fences'
import type {layoutOf} from '../nature/arena-sand'
import type {walkThere} from './flank'
import type {squeezeThere} from './squeeze-there'
import type {fencesThere} from '../nature/landmarks'
import type {banksThere} from '../nature/bank'
import type {packThere} from '../sound/packing'

export type Jobs={
 ground:typeof paintThere
 hair:typeof combed
 fence:typeof drawFence
 sand:typeof layoutOf
 flank:typeof walkThere
 squeeze:typeof squeezeThere
 fences:typeof fencesThere
 banks:typeof banksThere
 sounds:typeof packThere
}

type Fn=(arg:never)=>unknown
const loaded:Partial<Record<keyof Jobs,Promise<Fn>>>={}
let shapesReady:Promise<void>|undefined
const ensureShapes=()=>shapesReady??=import('../engine/shapes').then(m=>{m.quickShapes()})

// Pure data/WASM jobs ('squeeze', 'sounds') never load Three.js or shapes.ts!
function loadJob(job:keyof Jobs):Promise<Fn>{
 let p=loaded[job]
 if(!p){
  switch(job){
   case 'squeeze':p=import('./squeeze-there').then(m=>m.squeezeThere as Fn);break
   case 'sounds':p=import('../sound/packing').then(m=>m.packThere as Fn);break
   case 'ground':p=ensureShapes().then(()=>import('../soil-paint')).then(m=>m.paintThere as Fn);break
   case 'hair':p=ensureShapes().then(()=>import('../people/cast-strands')).then(m=>m.combed as Fn);break
   case 'fence':p=ensureShapes().then(()=>import('../arena/fences')).then(m=>m.drawFence as Fn);break
   case 'sand':p=ensureShapes().then(()=>import('../nature/arena-sand')).then(m=>m.layoutOf as Fn);break
   case 'flank':p=ensureShapes().then(()=>import('./flank')).then(m=>m.walkThere as Fn);break
   case 'fences':p=ensureShapes().then(()=>import('../nature/landmarks')).then(m=>m.fencesThere as Fn);break
   // The wings and the banks ask for each other. Whoever begins with the banks finds a list that is not there yet.
   case 'banks':p=ensureShapes().then(()=>import('../nature/landmarks')).then(()=>import('../nature/bank')).then(m=>m.banksThere as Fn);break
  }
  loaded[job]=p
 }
 return p
}

// Which of the jobs that wait goes next: the oldest, but a picture only when there is nothing else.
const firstOf=(jobs:readonly {job:string}[])=>Math.max(0,jobs.findIndex(j=>j.job!=='squeeze'))
type Asked={id:number,job:keyof Jobs,with:never}
type Init={wasmModule?:WebAssembly.Module,expectWasm?:boolean,at?:string}
// Large rows of numbers and raw ArrayBuffers are handed over and not copied.
const rows=(v:unknown,out=new Set<ArrayBuffer>())=>{
 if(v instanceof ArrayBuffer)out.add(v)
 else if(ArrayBuffer.isView(v)){if(v.buffer instanceof ArrayBuffer)out.add(v.buffer)}
 else if(v&&typeof v==='object')for(const q of Object.values(v))rows(q,out)
 return out
}
const page=self as unknown as {onmessage:((e:MessageEvent<Asked|Init>)=>void)|null,postMessage(m:unknown,give:Transferable[]):void}
// First comes {expectWasm:true, at} synchronously, then the shared WebAssembly.Module (or fallback URL).
// Whatever is asked meanwhile waits on `ready` so engine() is guaranteed initialized.
let ready:Promise<unknown>=Promise.resolve(),hasEngine=false
let resolveWasm:(()=>void)|undefined,wasmTimeout:ReturnType<typeof setTimeout>|undefined
async function initFromUrl(at:string){
 if(hasEngine)return
 const url=new URL('./engine.wasm',at)
 const resp=fetch(url)
 if(typeof WebAssembly.compileStreaming==='function'){
  try{const mod=await WebAssembly.compileStreaming(resp);if(!hasEngine){hasEngine=true;setEngine(new Engine(mod))}return}catch{}
 }
 const r=await resp
 if(r.ok&&!hasEngine){hasEngine=true;setEngine(new Engine(await WebAssembly.compile(await r.arrayBuffer())))}
}
page.onmessage=({data})=>{
 if('expectWasm' in data&&data.expectWasm){
  if(!hasEngine&&!resolveWasm){
   const fallbackAt=data.at
   ready=ready.then(()=>new Promise<void>(done=>{
    resolveWasm=()=>{clearTimeout(wasmTimeout);resolveWasm=undefined;done()}
    wasmTimeout=setTimeout(()=>{
     if(!hasEngine&&fallbackAt)void initFromUrl(fallbackAt).catch(()=>{}).finally(()=>resolveWasm?.())
     else resolveWasm?.()
    },5000)
   }))
  }
  return
 }
 if('wasmModule' in data&&data.wasmModule){
  if(!hasEngine){hasEngine=true;setEngine(new Engine(data.wasmModule))}
  resolveWasm?.()
  return
 }
 if('at' in data&&data.at){
  if(!hasEngine){
   const p=initFromUrl(data.at).catch(()=>{})
   if(resolveWasm)void p.finally(()=>resolveWasm?.())
   else ready=ready.then(()=>p)
  }
  return
 }
 waiting.push(data as Asked)
 ready=ready.then(next)
}
// Pictures are only wanted at the end of a build, and one takes up to a second and a half. What the builder may stand and wait for goes first.
// Before each job there is a moment for what has been asked meanwhile, or nobody here would hear of it.
const waiting:Asked[]=[]
async function next(){
 if(!waiting.length)return
 const moment=new MessageChannel();await new Promise<unknown>(r=>{moment.port1.onmessage=r;moment.port2.postMessage(0)});moment.port1.close()
 if(!waiting.length)return
 return work(waiting.splice(firstOf(waiting),1)[0])
}
async function work({id,job,with:asked}:Asked){
 try{
  const fn=await loadJob(job)
  const answer=await fn(asked)
  page.postMessage({id,answer},[...rows(answer)])
 }catch(e){page.postMessage({id,failed:(e as Error).message},[])}
}
