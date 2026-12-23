// What somebody finds who walks a course: metres, strides, and the ground
// between the last fence and the finish. Halvard and Luana give advice from
// here, so it is true for the course that is about to be ridden.
import {along} from '../../web/contest'
import type {Course} from '../courses'

// A line between two fences where the strides do not come out even. `less` is
// forward, `more` is waiting. Take-off and landing take a stride between them.
export type Question={a:number,b:number,metres:number,less:number,more:number,exact:number}
const canter=3.65
export function question(c:Course):Question|undefined{
 if(c.mode===1||c.mode===2)return
 let best:Question|undefined,off=1
 for(let i=2;i<c.g.length-2;i++){
  const a=c.g[i],b=c.g[i+1];if(!a.k||!b.k||b.part>1||a.k===2)continue
  const d=Math.hypot(b.p[0]-a.p[0],b.p[1]-a.p[1]),x=(b.p[0]-a.p[0])/d,y=(b.p[1]-a.p[1])/d
  if(d>31||x*a.d[0]+y*a.d[1]<.96||x*b.d[0]+y*b.d[1]<.96)continue
  const exact=(d-canter)/canter,left=Math.abs(exact-Math.floor(exact)-.5)
  if(exact>3&&left<.22&&left<off){off=left;best={a:a.num,b:b.num,metres:Math.round(d),less:Math.floor(exact),more:Math.ceil(exact),exact}}
 }
 return best
}
// What suits a build: 0 even, 1 a long stride, 2 a short one.
export const suits=(q:Question,build:number)=>build===1?q.less:build===2?q.more:Math.round(q.exact)
export function toFinish(c:Course){
 let i=c.g.length-1;while(i>0&&!c.g[i].k)i--
 return Math.round(c.len*(1-along(c,i)))
}
export const lastNumber=(c:Course)=>Math.max(...c.g.filter(g=>g.k).map(g=>g.num))
// How far a horse gets in so many seconds at the pace of a round.
export const inCentimetres=(c:Course,time:number,s:number)=>Math.round(Math.abs(s)*c.len/time*100)
