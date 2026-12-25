// He trots to the place in front of the jury, halts and salutes. It is a ride of its own in
// the simulation, over a ring without fences, so legs, hooves and speed are true, and the
// ride that will be scored knows nothing of it.
import type {Course} from '../../../content/courses'
import {stateSize} from '../../../content/ride-events'
import {saluteAt} from '../../grip'
import {PoseBuffer} from '../../pose'
import {Run} from '../../run'
import {coreOf} from '../../riding-core'
import {empty,type RideEvent} from '../../sim'
import {bare} from '../honour/march'
import type {Mark} from './mark'
const {hypot,sin,cos}=Math
// A horse with a body of his own, from 26 on, waits for legs and reins that nobody has here.
// So the ride before the ride is done with the last riding that listens to a gait.
export const shown=(version:number)=>Math.min(version,25)
// Ticks from the halt to the salute. It lasts for 192 of them, and the bell follows.
const settles=42,bows=192
export class Arrive{
 readonly run:Run
 readonly pose=new PoseBuffer()
 // Ticks since the first picture.
 ticks=0
 // The tick at which he stood still.
 private stood=-1
 constructor(readonly course:Course,horse:number,version:number,readonly mark:Mark,mount?:Run['rec']['mount'],core=coreOf(shown(version))){
  const [from]=mark.way,run=this.run=new Run(core,{...bare(course),spawn:from,yaw:mark.yaw},horse,0,0,0,undefined,{version:shown(version),mount}),s=run.s
  run.follow=true;run.line=mark.way
  // He is trotting when he comes into the picture.
  for(let i=0;i<420;i++){this.ride(2,()=>{});s[1]=from[0];s[2]=from[1];s[3]=mark.yaw}
  run.j=0;this.pose.previous.set(s)
 }
 private ride(gait:number,heard:(e:RideEvent)=>void){
  const {run}=this,s=run.s,c=empty()
  if(s[0]%12===0&&s[5]!==gait)c[5]=s[5]<gait?1:gait?2:4
  this.pose.previous.set(s);run.step(c,heard)
 }
 // Metres to the place, below zero behind it.
 get left(){const s=this.run.s,{at,yaw}=this.mark;return (at[0]-s[1])*sin(yaw)+(at[1]-s[2])*cos(yaw)}
 tick(heard:(e:RideEvent)=>void){
  this.ticks++;const d=this.left;this.ride(d>2.4?2:d>.8?1:0,heard)
  if(this.stood<0&&d<2&&this.run.s[4]<.12)this.stood=this.ticks
 }
 // Between nothing and one: the hand goes down and the head follows.
 get salute(){return this.stood<0?0:saluteAt(this.ticks,this.stood+settles)}
 // He has greeted them, and the bell may ring.
 get greeted(){return this.stood>=0&&this.ticks>=this.stood+settles+bows}
 get stands(){return this.stood>=0}
 sample(part:number){const s=this.out;s.set(this.pose.sample(this.run.s,part));return s}
 private readonly out=new Float32Array(stateSize)
}
export const away=(a:readonly number[],b:readonly number[])=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
