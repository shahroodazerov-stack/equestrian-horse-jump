// Runs the search for some rounds, one after the other, without holding up the page: on
// another thread, or where there is none in slices of a few milliseconds.
import {coreOf,ensureCore,hasCore} from '../../riding-core'
import type {Course} from '../../../content/courses'
import type {Mount} from '../../../content/horse'
import type {Ground} from '../../vault'
import {search,type Found,type Look,type Want} from './find'
import type {Answer} from './worker'

export type Job={course:Course,want:Want,mount:Mount,look:Look,seed:string,tries:number,version:number,ground:Ground,near?:number}
export type Told=(i:number,found?:Found)=>void
// How long a slice of the page's own thread is, in milliseconds, and the rest between two.
const slice=4,pause=12

// `told` comes once for each job. The function that comes back ends the search.
export function hunt(jobs:Job[],told:Told,core:(version:number)=>WebAssembly.Module=coreOf):()=>void{
 if(!jobs.length)return ()=>{}
 let slow:(()=>void)|undefined,other:Worker|undefined,stopped=false
 const start=(wasm:WebAssembly.Module)=>{
  if(stopped)return
  const here=(from=0)=>{if(!stopped)slow??=sliced(jobs,told,wasm,from)}
  if(typeof Worker==='undefined'){here();return}
  try{
   other=new Worker(new URL('./worker.ts',import.meta.url),{type:'module'});let done=0
   other.onmessage=(e:MessageEvent<Answer>)=>{if(++done===jobs.length)other?.terminate();if(!stopped)told(e.data.i,e.data.found)}
   other.onerror=other.onmessageerror=()=>{other?.terminate();here(done)}
   other.postMessage({core:wasm,jobs})
  }catch{here()}
 }
 const version=jobs[0].version
 if(core===coreOf&&!hasCore(version))void ensureCore(version).then(start,()=>{})
 else start(core(version))
 return ()=>{stopped=true;other?.terminate();slow?.()}
}
export function sliced(jobs:Job[],told:Told,core:WebAssembly.Module,from=0):()=>void{
 let i=from,on=true,s:ReturnType<typeof search>|undefined
 const go=()=>{
  const end=performance.now()+slice
  while(on&&performance.now()<end){
   const j=jobs[i];if(!j)return
   s??=search(j.course,j.want,j.mount,j.look,j.seed,j.tries,{core,version:j.version,ground:j.ground,near:j.near})
   const n=s.next();if(n.done){s=undefined;told(i++,n.value)}
  }
  if(on)setTimeout(go,pause)
 }
 setTimeout(go,0);return ()=>{on=false}
}
