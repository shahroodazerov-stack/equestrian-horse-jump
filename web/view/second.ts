// A SECOND CORE FOR A PLACE THAT IS BEING BUILT. The page builds with one core of the
// processor. What needs only numbers and gives only numbers can be worked out by another
// one meanwhile (second-core.ts), and lies there when the builder gets to it.
// Nothing depends on it. Without a second core the page does the work itself with the same code, and gets the same.
//
// A page that builds without a pause, because somebody has pressed start, hears no message. So the
// answer is written into memory that both share, and the page looks there. Work that has begun is
// waited for: it began earlier and is done sooner than it could be done again.
import {read} from '../engine/kept'
import type {Jobs} from './second-core'
import {pressed,type Parts} from './parts'
// `gives`: what is handed over and not copied. It is empty here afterwards.
type Ask=<K extends keyof Jobs>(job:K,with_:Parameters<Jobs[K]>[0],gives?:Transferable[])=>Later<Awaited<ReturnType<Jobs[K]>>>
export type Later<T>={
 // What the second core has made, or `own` if there is nothing. Asked for once.
 or(own:()=>Parts<T>):Parts<T>
 // The same for whoever cannot pause: what is finished or begun, or nothing.
 now():T|undefined
 // Whether the answer is there, or will never come. Does not wait.
 there():boolean
}
let cores:Worker[]|undefined|null,number=0
// With four cores there are two of them. The browser and the driver of the graphics card need some as well.
const many=()=>Math.max(1,Math.min(3,Math.floor((globalThis.navigator?.hardwareConcurrency??2)/2)))
type Waits={give(answer:unknown,done:boolean):void,shared?:SharedArrayBuffer,at:Worker}
const open=new Map<number,Waits>()
// The head of the shared memory: what goes on there, and how many bytes the answer has.
export const state={asked:0,begun:1,done:2,failed:3} as const,head=16
// Which of the jobs that wait goes next: the oldest, but a picture only when there is nothing else.
export const firstOf=(jobs:readonly {job:string}[])=>Math.max(0,jobs.findIndex(j=>j.job!=='squeeze'))
const most=1<<27
const share=()=>{try{return typeof SharedArrayBuffer==='undefined'?undefined:new (SharedArrayBuffer as unknown as new(n:number,o:{maxByteLength:number})=>SharedArrayBuffer)(head,{maxByteLength:most})}catch{return}}
const from=(s:SharedArrayBuffer)=>read(new Uint8Array(s,head,new Int32Array(s,0,2)[1]).slice() as Uint8Array<ArrayBuffer>)
// It is given up for good if it fails once: then everything goes as it always did.
const close=()=>{for(const c of cores??[])c.terminate();cores=null;for(const o of open.values())o.give(undefined,false);open.clear()}
export function second(){
 if(cores!==undefined||typeof Worker==='undefined')return cores??undefined
 try{
  cores=Array.from({length:many()},(_,i)=>{
   const c=new Worker(new URL('./second-core.ts',import.meta.url),{type:'module',name:'core '+(i+2)});if(globalThis.location)c.postMessage({at:location.href})
   c.onmessage=({data:{id,answer,failed}})=>{const o=open.get(id);open.delete(id);if(failed)console.warn('Second core: '+failed);o?.give(o.shared&&!failed?from(o.shared):answer,!failed)}
   c.onerror=e=>{e.preventDefault();console.warn('Second core: '+(e.message||'did not start'));close()};return c
  })
 }catch{close()}
 return cores??undefined
}
// Hands a job over and says whether somebody has taken it. `give` hears how it went.
function hand(job:keyof Jobs,with_:unknown,give:(answer:unknown,done:boolean)=>void,gives:Transferable[]=[]){
 const id=++number,all=second();if(!all)return
 // Whoever has the least to do gets it.
 const busy=(c:Worker)=>[...open.values()].filter(o=>o.at===c).length,to=all.reduce((a,b)=>busy(b)<busy(a)?b:a)
 let shared=share();if(shared&&!('grow' in shared))shared=undefined
 open.set(id,{give,shared,at:to})
 try{to.postMessage({id,job,with:with_,shared},gives);return id}catch{open.delete(id)}
}
// For a page that hears nothing: looks into the shared memory until the answer is there.
function look(id:number){
 const o=open.get(id);if(!o?.shared)return
 const at=new Int32Array(o.shared,0,2),until=performance.now()+4000;let now
 while((now=Atomics.load(at,0))===state.begun&&performance.now()<until);
 if(now===state.done){open.delete(id);o.give(from(o.shared),true)}
}
// For what is wanted some time later, if at all: `take` gets the answer when it is there.
export const aside=<K extends keyof Jobs>(job:K,with_:Parameters<Jobs[K]>[0],take:(answer:Awaited<ReturnType<Jobs[K]>>)=>void)=>{hand(job,with_,(a,done)=>{if(done)take(a as Awaited<ReturnType<Jobs[K]>>)})}
export const later:Ask=(job,with_,gives)=>{
 let answer:unknown,here=false,waits=true
 const id=hand(job,with_,(a,done)=>{answer=a;here=done;waits=false},gives)
 return {*or(own){
  while(id&&waits&&!pressed())yield
  if(id&&waits)look(id)
  if(id)open.delete(id)
  if(!here)return yield* own()
  const got=answer as Awaited<ReturnType<Jobs[typeof job]>>;answer=undefined;here=false
  return got
 },now(){
  if(id&&waits)look(id)
  if(id)open.delete(id)
  const got=here?answer as Awaited<ReturnType<Jobs[typeof job]>>:undefined;answer=undefined;here=false;return got
 },there(){
  const o=id&&waits?open.get(id):undefined;return !o||!!o.shared&&Atomics.load(new Int32Array(o.shared,0,2),0)>=state.done
 }}
}
