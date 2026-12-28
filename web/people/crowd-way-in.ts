// The lane behind the gate is a place where people meet: a steward has stopped there for a
// word with somebody who rides later. They stand in the middle of the way. When a horse comes
// down the lane they look up, each goes to a side, and they look after him. Where they are
// follows from where the horse is and from nothing else, so they are as far in a replay, and
// they walk back when he has left the ring and gone by.
import {entryOf} from '../arena/entry'
import type {Course} from '../../content/courses'
import {stature} from './crowd-bodies'
import type {Round} from './crowd-crew'
import type {Guest} from './crowd-parties'
import {twoSteps} from './crowd-walk'

const {atan2,cos,hypot,max,min,sin,PI}=Math
const clip=(x:number)=>x<=0?0:x>=1?1:x,ease=(x:number)=>{const k=clip(x);return k*k*(3-2*k)}
type Disc={x:number,z:number,r:number}
// Metres down from the middle of the ring where they talk, how far each stands from the middle of the
// way then, and how far when he comes through. A horse and a camera need two metres to either side.
export const lane={at:70.9,talks:[.42,-.40],apart:[-.38,.40],aside:2.2}
// No one of the public comes as near to a lens as these two, so they are those whose clothes stand it:
// an official in a suit or in a field coat, and somebody in boots who rides later.
const official=[{figure:'job1',who:2},{figure:'standing2',who:2}],rides=[{figure:'standing13',who:13},{figure:'rail0',who:7}]
// Metres before the horse at which they look up, at which they go, and at which they stand at the side.
const looks=[11.2,9.4],goes=[8.9,4.1]
export function inTheWay(c:Course|undefined,round:Round,things:readonly Disc[]=[]):Guest[]{
 if(!c?.circuit||c.home||c.mode!==0&&c.mode!==3||!c.route.length)return []
 const site=c.circuit.site,gate=entryOf(c),free=(x:number,z:number)=>!things.some(o=>hypot(o.x-x,o.z-z)<o.r+.4),odd=site%2?-1:1
 const at=[0,1.4,2.8,-1.2].map(d=>lane.at+d).find(z=>[0,1].every(e=>free(gate+(e?-1:1)*odd*lane.aside,z+lane.apart[e]*1.6)));if(at===undefined)return []
 return [0,1].map(e=>{
  const side=(e?-1:1)*odd,a={x:gate+odd*lane.talks[e],z:at+lane.apart[e]},b={x:gate+side*(lane.aside+.15*e),z:at+lane.apart[e]*1.6},far=hypot(b.x-a.x,b.z-a.z),to=atan2(b.x-a.x,b.z-a.z)
  const other={x:gate+odd*lane.talks[1-e],z:at+lane.apart[1-e]},talks=atan2(other.x-a.x,other.z-a.z)
  const g:Guest={...a,y:0,yaw:talks,size:stature(.35+.4*e),phase:1.9+2.6*e+site*.73,shade:1,stand:true,...(e?rides:official)[site%2],follow:1.3,sheet:'standing',cloth:e?[0x3a4a5c,0x5d3a35,0x44523f][site%3]:0x565a44,mirror:false,tilt:0,packed:.1,sky:1,job:'lane',going:0,step:0}
  g.walk=()=>{
   // Metres that he still has to come. In the ring they are fewer than none.
   const left=round.pair-at-.25*e,u=clip((goes[0]-.7*e-left)/(goes[0]-goes[1])),k=u*u*(3-2*u)*.5+u*.5
   g.sees=1-clip((left-looks[1])/(looks[0]-looks[1]));g.sees=ease(g.sees)
   g.x=a.x+(b.x-a.x)*k;g.z=a.z+(b.z-a.z)*k;g.going=u<=0||u>=1?0:ease(u/.18)*ease((1-u)/.18);g.step=far*k/(twoSteps(g.phase)*g.size)*2*PI+e*PI
   // First towards the side, then round to him, and a little after him as he goes by.
   const across=side>0?-PI/2:PI/2,him=atan2(gate-b.x,round.pair-b.z),off=atan2(sin(him-across),cos(him-across)),ends=across+max(-.6,min(.6,off)),turn=(p:number,q:number,w:number)=>p+atan2(sin(q-p),cos(q-p))*w
   g.yaw=turn(turn(talks,to,.72*ease(u/.35)),ends,ease((u-.55)/.45))
   // Once he is through the gate they wish him well.
   g.glad=ease((-left-3)/2.5)*ease((16+5*e+left)/3)
  };g.walk(0);return g
 })
}
