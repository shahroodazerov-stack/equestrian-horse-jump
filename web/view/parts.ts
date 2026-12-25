// A PLACE IS BUILT IN PARTS. All at once it holds the page for seconds: no button answers,
// nothing moves. So whoever builds gives way between two parts, and the page before a ride
// (interface/before-scene.ts) lets the browser draw and listen there. Whoever cannot wait
// takes all parts at once. The order of the work is the same, and so is the picture.
import {withDetail} from '../mesh'
export type Parts<T>=Generator<undefined,T,undefined>
export function whole<T>(work:Parts<T>):T{for(;;){const q=work.next();if(q.done)return q.value}}
// The choice of shapes holds for the parts alone, never for what the page does in between.
export function* detailed<T>(low:boolean,work:Parts<T>):Parts<T>{
 for(;;){const q=withDetail(low,()=>work.next());if(q.done)return q.value;yield}
}
// Work that may stand half done. `finish` is for everybody who needs the result now.
export function bench(){
 let left:Parts<void>|undefined,busy=false
 const step=()=>{
  if(!left||busy)return
  busy=true
  try{if(left.next().done)left=undefined}catch(e){left=undefined;throw e}finally{busy=false}
 }
 return {begin(work:Parts<void>){left=work},step,finish(){while(left&&!busy)step()},drop(){left=undefined},get open(){return !!left}}
}
