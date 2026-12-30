// A SECOND CORE FOR A PLACE THAT IS BEING BUILT. The page builds with one core of the
// processor. What needs only numbers and gives only numbers can be worked out by another
// one meanwhile (second-core.ts), and lies there when the builder gets to it.
// Nothing depends on it. Without a second core the page does the work itself with the same code, and gets the same.
//
// Workers reuse the single compiled WebAssembly.Module (wasm-pool.ts) and transfer answers
// back via zero-copy Transferables with Promise-based completion — never spinning on
// Atomics.load or allocating 128 MB growable SharedArrayBuffers.
import {primeEngineModule,sendEngineModule} from '../engine/wasm-pool'
import type {Jobs} from './second-core'
import {pressed,type Parts} from './parts'
// `gives`: what is handed over and not copied. It is empty here afterwards.
type Ask=<K extends keyof Jobs>(job:K,with_:Parameters<Jobs[K]>[0],gives?:Transferable[])=>Later<Awaited<ReturnType<Jobs[K]>>>
export type Later<T>={
 // What the second core has made, or `own` if there is nothing. Asked for once.
 or(own:()=>Parts<T>):Parts<T>
 // The same for whoever cannot pause: what is finished already, or nothing (never spins).
 now():T|undefined
 // Whether the answer is there, or will never come. Does not wait.
 there():boolean
 // Async completion promise for callers that can await off-thread results directly.
 ready():Promise<T|undefined>
}
let cores:Worker[]|undefined|null,number=0
// With four cores there are two of them. The browser and the driver of the graphics card need some as well.
const many=()=>Math.max(1,Math.min(3,Math.floor((globalThis.navigator?.hardwareConcurrency??2)/2)))
type Waits={give(answer:unknown,done:boolean):void,at:Worker}
const open=new Map<number,Waits>()
// Kept for backwards compatibility with any caller inspecting constants.
export const state={asked:0,begun:1,done:2,failed:3} as const,head=16
// Which of the jobs that wait goes next: the oldest, but a picture only when there is nothing else.
export const firstOf=(jobs:readonly {job:string}[])=>Math.max(0,jobs.findIndex(j=>j.job!=='squeeze'))
// It is given up for good if it fails once: then everything goes as it always did.
const close=()=>{for(const c of cores??[])c.terminate();cores=null;for(const o of open.values())o.give(undefined,false);open.clear()}
export function second(){
 if(cores!==undefined||typeof Worker==='undefined')return cores??undefined
 try{
  const at=globalThis.location?.href
  if(at)primeEngineModule(at)
  cores=Array.from({length:many()},(_,i)=>{
   const c=new Worker(new URL('./second-core.ts',import.meta.url),{type:'module',name:'core '+(i+2)})
   if(at){c.postMessage({expectWasm:true,at});void sendEngineModule(c,at)}
   c.onmessage=({data:{id,answer,failed}})=>{const o=open.get(id);open.delete(id);if(failed)console.warn('Second core: '+failed);o?.give(answer,!failed)}
   c.onerror=e=>{e.preventDefault();console.warn('Second core: '+(e.message||'did not start'));close()};return c
  })
 }catch{close()}
 return cores??undefined
}
// Hands a job over and says whether somebody has taken it. `give` hears how it went.
function hand(job:keyof Jobs,with_:unknown,give:(answer:unknown,done:boolean)=>void,gives:Transferable[]=[]){
 const id=++number,all=second();if(!all)return
 // Whoever has the least to do gets it.
 const busy=(c:Worker)=>{let n=0;for(const o of open.values())if(o.at===c)n++;return n}
 const to=all.reduce((a,b)=>busy(b)<busy(a)?b:a)
 open.set(id,{give,at:to})
 try{to.postMessage({id,job,with:with_},gives);return id}catch{open.delete(id)}
}
// For what is wanted some time later, if at all: `take` gets the answer when it is there.
export const aside=<K extends keyof Jobs>(job:K,with_:Parameters<Jobs[K]>[0],take:(answer:Awaited<ReturnType<Jobs[K]>>)=>void)=>{hand(job,with_,(a,done)=>{if(done)take(a as Awaited<ReturnType<Jobs[K]>>)})}
export const later:Ask=(job,with_,gives)=>{
 let answer:unknown,here=false,waits=true
 let doneResolve:((v:unknown)=>void)|undefined
 let promise:Promise<unknown>|undefined
 const id=hand(job,with_,(a,done)=>{
  answer=a;here=done;waits=false
  doneResolve?.(done?a:undefined);doneResolve=undefined
 },gives)
 if(!id){waits=false}
 return {
  *or(own){
   while(id&&waits&&!pressed())yield
   if(id&&waits){open.delete(id);waits=false;doneResolve?.(undefined);doneResolve=undefined}
   if(!here)return yield* own()
   const got=answer as Awaited<ReturnType<Jobs[typeof job]>>;answer=undefined;here=false
   return got
  },
  now(){
   // Never busy-spin the main thread: take the answer if already delivered, else let caller fall back cleanly.
   if(id&&waits){open.delete(id);waits=false;doneResolve?.(undefined);doneResolve=undefined;return undefined}
   const got=here?answer as Awaited<ReturnType<Jobs[typeof job]>>:undefined;answer=undefined;here=false;return got
  },
  there(){
   return !waits
  },
  ready(){
   if(!waits){
    const got=here?answer as Awaited<ReturnType<Jobs[typeof job]>>:undefined
    answer=undefined;here=false
    return Promise.resolve(got)
   }
   promise??=new Promise<unknown>(r=>{doneResolve=r})
   return promise.then(v=>{answer=undefined;here=false;return v as Awaited<ReturnType<Jobs[typeof job]>>|undefined})
  }
 }
}
