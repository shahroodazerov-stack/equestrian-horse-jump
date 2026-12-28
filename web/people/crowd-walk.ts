// How people walk: nine real walkers, each with his own step (tools/assets/people/walk.py). Whoever goes to his seat or across the
// ring goes like one of them, and comes as far with two steps as that one does, so that no foot slides.
import {data,far,joints,waves} from './crowd-walks'
export {joints}
let kept:Float32Array|undefined
const read=()=>{const s=atob(data),v=new Int16Array(Uint8Array.from(s,c=>c.charCodeAt(0)).buffer);return Float32Array.from(v,q=>q/8192)}
// Whoever is in a hurry takes long steps, as three of them do.
const long=far.map((v,i)=>[v,i]).sort((a,b)=>b[0]-a[0]).slice(0,3).map(q=>q[1])
const walker=(seed:number,brisk=false)=>{const n=Math.floor(Math.abs(seed)*7.31);return brisk?long[n%3]:n%far.length}
// Thigh and shin of the one that the walkers are fitted to. Longer legs take longer steps, and fewer of them.
export const legs=.738
// Metres in two steps with these legs.
export const twoSteps=(seed:number,brisk=false)=>far[walker(seed,brisk)]
// Where each joint is, with the left heel coming down at 0 and the right one at half a turn or so.
export function walk(to:Float32Array,at:number,seed:number,brisk=false){
 kept??=read();const n=1+2*waves,c=Math.cos(at),s=Math.sin(at);let p=walker(seed,brisk)*joints*n
 for(let j=0;j<joints;j++,p+=n){let v=kept[p],a=c,b=s;for(let k=0;k<waves;k++){v+=kept[p+1+2*k]*a+kept[p+2+2*k]*b;const a_=a*c-b*s;b=a*s+b*c;a=a_}to[j]=v}
}
