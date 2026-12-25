// The way in. Before the clock of the ride has begun, the pair comes down the lane
// behind the gate at a trot, the gate swings open before them, and they stop where
// the ride begins. It is a ride of its own in the simulation, so that legs, hooves
// and speed are true, and the ride that will be scored knows nothing of it.
import type {Course,P} from '../../content/courses'
import {stateSize} from '../../content/ride-events'
import {floorOf} from '../../content/small'
import {entryOf} from '../arena/entry'
import {shows} from '../nature/run-of'
import {PoseBuffer} from '../pose'
import {Run} from '../run'
import {empty,type RideEvent} from '../sim'
import {free,open} from './ground'
import {ownBody} from '../ride/core'
import {bare} from './honour/march'
import {sight} from './replay/shots'
import {led} from './way-out'
import type {At} from './replay/stock'
const {sin,cos,hypot,min,max,abs,PI}=Math
// Metres down the lane at the first picture, and the length of the whole in seconds.
const back=19.5
export const lasts=7
// The simulation knows no ground outside the boards, so there he rides so many metres
// further in, and is seen where he belongs.
const deep=24
// The gate belongs to the arena, the start line to the course. Where the two lie side
// by side he stops at the start, otherwise he turns along the boards towards it and the
// picture leaves him on his way.
const beside=(c:Course)=>abs(c.spawn[0]-entryOf(c))<3
export class RideIn{
 readonly run:Run
 readonly pose=new PoseBuffer()
 // Ticks since the first picture.
 ticks=0
 private readonly end?:P
 private readonly inward:number
 constructor(wasm:WebAssembly.Module,readonly course:Course,horse:number,version:number,mount?:Run['rec']['mount'],
  // So many metres further down the lane he begins.
  further=0){
  const inward=this.inward=deep+further,[x,y0]=course.spawn,y=y0+inward,a=course.yaw,gate=entryOf(course),from:P=[gate,y-back-further],post=inward-61
  this.end=beside(course)?[x,y]:undefined
  const run=this.run=new Run(wasm,{...bare(course),spawn:from,yaw:0},horse,0,0,0,undefined,{version,mount}),s=run.s
  // Straight down the lane, then to the place and the direction in which the ride begins.
  const path:P[]=[];for(let v=from[1]-2;v<post;v+=.5)path.push([gate,v])
  if(!this.end){
   const to=x<gate?-1:1,R=4.5,v=post+1.2;path.push([gate,v])
   for(let b=.1;b<PI/2;b+=.1)path.push([gate+to*R*(1-cos(b)),v+R*sin(b)])
   for(let u=R;u<abs(x-gate)+R+6;u+=.5)path.push([gate+to*u,v+R])
  }else{
   const n=Math.ceil((y-post)/.5);for(let i=0;i<=n;i++){const t=i/n,u=t*t*(3-2*t);path.push([gate+(x-gate)*u,post+(y-post)*t])}
   for(let d=.5;d<9;d+=.5)path.push([x+sin(a)*d,y+cos(a)*d])
  }
  run.follow=true;run.line=path;shows(run,this.shown)
  // He is trotting when he comes into the picture.
  for(let i=0;i<420;i++){this.ride(2,()=>{});s[1]=from[0];s[2]=from[1];s[3]=0}
  run.j=0;this.pose.previous.set(s)
 }
 private ride(gait:number,heard:(e:RideEvent)=>void){
  const {run}=this,s=run.s,c=empty();c[6]=led(run.version,run.rec.help)
  if(s[0]%12===0&&s[5]!==gait)c[5]=s[5]<gait?1:gait?2:4
  this.pose.previous.set(s);run.step(c,heard)
 }
 get left(){const s=this.run.s;return !this.end?Infinity:hypot(this.end[0]-s[1],this.end[1]-s[2])*(s[2]>this.end[1]?-1:1)}
 // Each event at the place where it is seen. On his own feet he needs longer to stand still.
 tick(heard:(e:RideEvent)=>void){this.ticks++;const d=this.left,[walk,halt]=this.run.version>=ownBody?[7,4.8]:[2.6,.8];this.ride(d>walk?2:d>halt?1:0,e=>heard({...e,v:e.v-this.inward}))}
 // What is drawn, `part` of a tick after the last one.
 sample(part:number){const s=this.shown;s.set(this.pose.sample(this.run.s,part));s[2]-=this.inward;return s}
 private readonly shown=new Float32Array(stateSize)
}
// The lens stands inside the ring, low and near the way in, and looks at the gate.
export function porch(c:Course):At{
 const gate=entryOf(c),[u,w]=beside(c)?c.spawn:[gate+(c.spawn[0]<gate?-.7:.7),-56],see:At[]=[[gate,1.4,71],[gate,1.4,64],[u,1.4,-w]]
 let best:At=[gate+4,1.35,43],cost=1e9
 for(const up of [1.3,1.9,2.8])for(const far of [12,14,10.5,16.5,19])for(let k=-8;k<=8;k++){
  if(!k)continue
  const a=k*.11,x=u+far*sin(a),v=w+far*cos(a);if(abs(x)>floorOf(c).half-3||free(c,x,v)<.6)continue
  const at:At=[x,up,-v],room=min(...see.map(q=>min(sight(c,at,q),open(c,at,q))))
  // A little from the side, so that one sees the horse and not only his chest.
  const price=30*max(0,.3-room)+abs(abs(a)-.38)*2+abs(far-13)*.12+.5*(up-1.3)+(x*gate>gate*gate?.25:0)
  if(price<cost){cost=price;best=at}
 }
 return best
}
