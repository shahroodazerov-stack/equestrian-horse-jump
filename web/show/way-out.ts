// Where a horse goes when the round is over: out of the last line in a wide
// bend, past the fences and away from the boards, long enough to come back to
// a walk. Pure geometry, so that it can be tried on every course.
import type {Course,P} from '../../content/courses'
import type {Run} from '../run'
import {packAssists,unpackAssists} from '../../content/ride-events'
import {empty,type RideEvent} from '../sim'
import {free,open} from './ground'
import {home,ways,type Way} from './plan'
import {sight} from './replay/shots'
import type {At} from './replay/stock'
const {sin,cos,hypot,min,abs,PI}=Math
export {step} from './plan'
// Of the good ways the first one that a camera on the ground can see. `wide` is how far the
// horse may leave the line that is drawn for him, in metres.
export function wayOut(c:Course,u:number,v:number,yaw:number,wide=0):Way&{shot?:Tripod}{
 const list=ways((x,y)=>free(c,x,y)-wide,u,v,yaw,home,8),best=list[0]
 for(const w of list){if(w.cost>best.cost+9)break;const shot=tripod(c,w.path);if(shot)return {...w,shot}}
 return best
}

// --- The camera on the ground ------------------------------------------------------
// It stands inside the ring where he comes towards it and then goes by, never so
// near that the picture loses his head, and nothing is in front of it.
export type Tripod={at:At,near:number}
export function tripod(c:Course,path:readonly P[]):Tripod|undefined{
 const way=[32,38,44,50,56,60].map(i=>path[i]).filter(Boolean),mid=way[2],by=path.slice(24)
 let best:Tripod|undefined,cost=1e9
 for(const up of [1.55,2.7,4.2,6])for(const far of [11,13,9.5,15.5,18])for(let k=0;k<20;k++){
  const a=k*PI/10,x=mid[0]+far*sin(a),v=mid[1]+far*cos(a);if(abs(x)>40||abs(v)>53)continue
  const near=min(...by.map(p=>hypot(p[0]-x,p[1]-v)));if(near<6.5||free(c,x,v)<.7)continue
  const at:At=[x,up,-v];if(way.some(p=>{const to:At=[p[0],1.3,-p[1]];return sight(c,at,to)<.1||open(c,at,to)<.5}))continue
  // From the front at first: the way he goes against the way to the lens.
  const seen=(i:number)=>{const p=way[i],q=way[i+1],d=hypot(x-p[0],v-p[1]);return ((q[0]-p[0])*(x-p[0])+(q[1]-p[1])*(v-p[1]))/3/d}
  const price=.35*(up-1.55)+abs(far-12)*.12+2.4*abs(seen(0)-.86)+1.3*abs(seen(3)-.45)
  if(price<cost){cost=price;best={at,near}}
 }
 return best
}

// --- The ride goes on -----------------------------------------------------------
// The stored ride has ended and stays as it is. The horse does not know that: he
// canters round the bend, comes back to a trot and walks on a long rein.
export const seconds=8.4
// Seconds after the finish, and what the rider does from then on.
const plan=[{from:0,pace:-.4,collect:.35,down:0},{from:2.1,pace:0,collect:.2,down:1},{from:4.9,pace:0,collect:0,down:2}]
export class RideOut{
 readonly path:P[]
 readonly shot?:Tripod
 private readonly time:number
 private readonly faults:number
 private readonly first:number
 private downs=0
 private readonly help:number
 constructor(private readonly run:Run,course:Course){
  const s=run.s,r=run.rec
  this.time=s[26];this.faults=s[27];this.first=s[0]
  // From version 26 on a horse comes back to a trot and a walk by the leg and the hand alone
  // for whoever rides without that help, and here nobody has a hand on him: he would trot on.
  this.help=r.version<26?r.help:packAssists({...unpackAssists(r.help),takeOff:true},r.version)
  // On that riding the bend is not held to the hand's breadth.
  const way=wayOut(course,s[1],s[2],s[3],r.version<26?0:2);this.path=way.path;this.shot=way.shot
  // From here on nothing is written into the ride that was scored.
  run.rec={...r,steps:[],marks:[],events:r.events.slice(),result:{...r.result}}
  run.replaying=false;run.line=this.path;run.j=0;run.follow=true
 }
 get at(){return (this.run.s[0]-this.first)/120}
 tick(heard:(e:RideEvent)=>void){
  const {run}=this,s=run.s,c=empty(),now=plan[this.at<plan[1].from?0:this.at<plan[2].from?1:2]
  c[1]=now.pace;c[4]=now.collect;c[6]=this.help
  if(this.downs<now.down){c[5]=2;this.downs++}
  // The finish has stopped the clock of the simulation. It runs on for the legs.
  s[29]=0;run.step(c,heard);s[29]=1;s[26]=this.time;s[27]=this.faults
 }
}
