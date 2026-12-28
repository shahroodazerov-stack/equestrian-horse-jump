// A PLACE IS BUILT IN PARTS. All at once it holds the page for seconds: no button answers,
// nothing moves. So whoever builds gives way between two parts, and the page before a ride
// (interface/before-scene.ts) lets the browser draw and listen there. Whoever cannot wait
// takes all parts at once. The order of the work is the same, and so is the picture.
import {withDetail} from '../detail'
import {between} from './between'
export type Parts<T>=Generator<undefined,T,undefined>
export function whole<T>(work:Parts<T>):T{const was=now;now=true;try{for(;;){const q=work.next();between();if(q.done)return q.value}}finally{now=was}}
// Somebody needs the result at once: nobody may wait for the second core then (second.ts).
let now=false
export const pressed=()=>now
// The same course, also when the page has written it down anew.
export const alike=(a:unknown,b:unknown)=>a===b||!!a&&!!b&&JSON.stringify(a)===JSON.stringify(b)
// The choice of shapes holds for the parts alone, never for what the page does in between.
export function* detailed<T>(low:boolean,work:Parts<T>):Parts<T>{
 for(;;){const q=withDetail(low,()=>work.next());if(q.done)return q.value;yield}
}
// Work that may stand half done. `finish` is for everybody who needs the result now.
export function bench(){
 let left:Parts<void>|undefined,busy=false,begun=false,next:(()=>Parts<void>)|undefined
 const step=()=>{
  if(!left||busy)return
  busy=begun=true
  try{if(left.next().done)left=undefined;between()}catch(e){left=undefined;throw e}finally{busy=false}
 }
 return {begin(work:Parts<void>){left=work;begun=false;next=undefined},
  // Something else after what has been begun. What nobody has begun is forgotten.
  follow(work:()=>Parts<void>){
   if(next){next=work;return}
   const old=begun?left:undefined
   next=work;begun=!!old
   left=function*():Parts<void>{if(old)yield* old;const now=next!;next=undefined;yield* now()}()
  },
  step,finish(){const was=now;now=true;try{while(left&&!busy)step()}finally{now=was}},drop(){left=next=undefined},get open(){return !!left}}
}
