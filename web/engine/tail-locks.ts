// The page's side of engine/anim/hair/locks.h: every lock of a tail along the lines that web/tail.ts has found.
import {Anim,animModule} from './anim'
import type {Bar} from '../clearance'
// As LocksIn in C++, number by number.
const names=['open','gale','fans','bursts','soaked','damp','wet','held','puffs','frays','trails','step','keeps','air0','air1','stirs','wind','sx','sy','dockZ','back','rise'] as const
const WAVE=0,SLOW=12,NAMED=16,HOCK=NAMED+names.length,SITS=HOCK+4,BARS=SITS+17,FLAGS=BARS+60
export type Now=Record<typeof names[number],number>
export function tailLocks(count:number,joints:number,fine:number,lines:number,curves:boolean){
 const module=animModule();if(!module)return
 const a=new Anim(module),l=a.call.locks_make(count,joints,fine,lines,+curves),part=(i:number)=>a.call.locks_part(l,i),verts=9*count*joints;a.seal()
 const f=a.floats(part(11),FLAGS),flags=a.ints(part(11)+4*FLAGS,2)
 return {
  position:a.floats(part(6),verts),normal:a.floats(part(7),verts),flow:a.floats(part(8),verts),curves:curves?a.floats(part(9),8*count*joints):undefined,ends:a.floats(part(10),3*count),
  spun:a.floats(part(3),3*(fine+1)*lines),middle:a.floats(part(4),3*(fine+1)),cross:a.floats(part(5),9*(fine+1)),
  given:a.floats(part(0),30*count*joints),steps:a.ints(part(1),3*count*joints),own:a.floats(part(2),6*count),
  // given, steps and own are filled now.
  ready(){a.call.locks_ready(l)},
  lay(t:number,now:Now,hocks:readonly {x:number,y:number}[],sits:readonly number[],bars:readonly Bar[],ropes:boolean,whole:boolean){
   const {sin,cos}=Math;let i=WAVE;for(const w of [4.2,10,3.7,9,7.1,11.3]){f[i++]=cos(w*t);f[i++]=sin(w*t)}
   f[SLOW]=sin(1.7*t);f[SLOW+1]=cos(1.7*t);f[SLOW+2]=sin(1.3*t);f[SLOW+3]=cos(1.3*t)
   for(let k=0;k<names.length;k++)f[NAMED+k]=now[names[k]]
   f[HOCK]=hocks[0].x;f[HOCK+1]=hocks[0].y;f[HOCK+2]=hocks[1].x;f[HOCK+3]=hocks[1].y
   for(let k=0;k<17;k++)f[SITS+k]=sits[Math.min(15,k)]
   for(let k=0,o=BARS;k<6;k++){const {a:p,delta:d,inverse,radius,taper,side}=bars[k];f[o++]=p.x;f[o++]=p.y;f[o++]=p.z;f[o++]=d.x;f[o++]=d.y;f[o++]=d.z;f[o++]=inverse;f[o++]=radius;f[o++]=taper;f[o++]=side}
   flags[0]=+ropes;flags[1]=+whole;a.call.locks_lay(l)
  }
 }
}
