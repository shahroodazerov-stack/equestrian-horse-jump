// Where the vessels beside the fences stand, wherever the horses never pass. Pure, because
// the planting and the ways through the ring both ask. A gardener has a cart full of boxes and
// not one for every fence: the first fence and the one of the sponsor get a group, a line is
// planted where it begins, the inside of a turn stays open, and near a group stands nothing more.
import {entryOf} from './entry'
import {design} from './fence-style'
import type {Course,Gate} from '../../content/courses'
import {floorOf,inside} from '../../content/small'
const {hypot,atan2,min,max,sin,cos}=Math
// `turn` is how far a box is turned out of the line of the poles, `size` is a bed or the
// small thing that stands beside one.
export type Spot={g:Gate,side:number,x:number,v:number,turn:number,size:'bed'|'wing'}
export function borderSpots(c:Course):Spot[]{
 const out:Spot[]=[],floor=floorOf(c),jumps=c.g.filter(g=>g.k),gx=entryOf(c),seed=(c.circuit?.site??0)*5+jumps.length
 const put=(g:Gate,side:number,far:number,along:number,size:Spot['size'])=>{
  const d=side*(g.w/2+far),x=g.p[0]+d*g.d[1]+along*g.d[0],v=g.p[1]-d*g.d[0]+along*g.d[1],R=size==='bed'?0:-.45
  if(inside(floor,x,-v)<1.6+R||c.route.some(p=>hypot(x-p[0],v-p[1])<2.8+R))return false
  if(c.g.some(o=>o!==g&&hypot(x-o.p[0],v-o.p[1])<o.w/2+2.6+R)||out.some(o=>hypot(x-o.x,v-o.v)<2.45))return false
  // Turned a little to those who come in at the gate, as far as the poles allow.
  const own=atan2(-g.d[0],g.d[1]),to=atan2(gx-x,64+v),q=atan2(sin(to-own),cos(to-own)),by=((g.num*7+seed*3+(size==='wing'?2:0))%5)/4,turn=max(-.34,min(.34,q>1.6?q-Math.PI:q<-1.6?q+Math.PI:q))*(.12+.80*by)
  out.push({g,side,x,v,turn,size});return true
 }
 jumps.forEach((g,i)=>{
  const last=jumps[i-1],next=jumps[i+1],sponsor=design(c,g)?.kind==='sign',first=g.num===1&&g.part<2
  // Outside of the turn that follows: nobody rides there and everybody looks there.
  const bend=next?(next.p[0]-g.p[0])*g.d[1]-(next.p[1]-g.p[1])*g.d[0]:0,s=Math.abs(bend)>3?bend>0?-1:1:g.num%2?-1:1
  if(first){for(const e of [s,-s])put(g,e,3.05,.1*e,'bed');put(g,s,5.52,.45,'wing');return}
  // Later in a line and in a combination the eye should find poles.
  if(g.part>1||last&&hypot(g.p[0]-last.p[0],g.p[1]-last.p[1])<21&&g.d[0]*last.d[0]+g.d[1]*last.d[1]>.9&&!sponsor)return
  const close=out.some(o=>o.g!==g&&hypot(o.x-g.p[0],o.v-g.p[1])<11);if(close&&!sponsor)return
  const e=[-.35,.20,.0,.42][(g.num+seed)%4]
  if(!put(g,s,3.05+.5*((g.num*3+seed)%4)/3,e,'bed')&&!put(g,-s,3.05,e,'bed'))return
  if(sponsor||(g.num+seed)%4===1){const o=out[out.length-1];put(g,o.side,3.05+.5*((g.num*3+seed)%4)/3+2.45,e+(g.num%2?.35:-.3),'wing')}
 })
 return out
}
