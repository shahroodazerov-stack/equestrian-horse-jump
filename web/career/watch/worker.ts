// Looks for the rounds that can be watched on a thread of its own, one after the other,
// while the page before the start is open.
import {find,type Found} from './find'
import type {Job} from './hunt'
export type Answer={i:number,found?:Found}
const out=self as unknown as {postMessage:(a:Answer)=>void}
self.addEventListener('message',(e:MessageEvent<{core:WebAssembly.Module,jobs:Job[]}>)=>{
 const {core,jobs}=e.data
 jobs.forEach((j,i)=>out.postMessage({i,found:find(j.course,j.want,j.mount,j.look,j.seed,j.tries,{core,version:j.version,ground:j.ground,near:j.near})}))
})
