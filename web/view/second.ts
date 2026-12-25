// A SECOND CORE FOR A PLACE THAT IS BEING BUILT. The page builds with one core of the
// processor. What needs only numbers and gives only numbers can be worked out by another
// one meanwhile (second-core.ts), and lies there when the builder gets to it.
// Nothing depends on it. Without a second core, or if it has not answered when somebody
// presses start, the page does the work itself with the same code, and gets the same.
import type {Jobs} from './second-core'
import {pressed,type Parts} from './parts'
type Ask=<K extends keyof Jobs>(job:K,with_:Parameters<Jobs[K]>[0])=>Later<ReturnType<Jobs[K]>>
export type Later<T>={
 // What the second core has made, or `own` if there is nothing. Asked for once.
 or(own:()=>Parts<T>):Parts<T>
}
let core:Worker|undefined|null,number=0
const open=new Map<number,(answer:unknown,done:boolean)=>void>()
// It is given up for good if it fails once: then everything goes as it always did.
const close=()=>{core?.terminate();core=null;for(const give of open.values())give(undefined,false);open.clear()}
export function second(){
 if(core!==undefined||typeof Worker==='undefined')return core??undefined
 try{
  core=new Worker(new URL('./second-core.ts',import.meta.url),{type:'module'})
  core.onmessage=({data:{id,answer,failed}})=>{const give=open.get(id);open.delete(id);if(failed)console.warn('Second core: '+failed);give?.(answer,!failed)}
  core.onerror=e=>{e.preventDefault();close()}
 }catch{core=null}
 return core??undefined
}
// Hands a job over and says whether somebody has taken it. `give` hears how it went.
function hand(job:keyof Jobs,with_:unknown,give:(answer:unknown,done:boolean)=>void){
 const id=++number,to=second();if(!to)return
 open.set(id,give)
 try{to.postMessage({id,job,with:with_});return id}catch{open.delete(id)}
}
// For what is wanted some time later, if at all: `take` gets the answer when it is there.
export const aside=<K extends keyof Jobs>(job:K,with_:Parameters<Jobs[K]>[0],take:(answer:ReturnType<Jobs[K]>)=>void)=>{hand(job,with_,(a,done)=>{if(done)take(a as ReturnType<Jobs[K]>)})}
export const later:Ask=(job,with_)=>{
 let answer:unknown,here=false,waits=true
 const id=hand(job,with_,(a,done)=>{answer=a;here=done;waits=false})
 return {*or(own){
  while(id&&waits&&!pressed())yield
  if(id)open.delete(id)
  if(!here)return yield* own()
  const got=answer as ReturnType<Jobs[typeof job]>;answer=undefined;here=false
  return got
 }}
}
