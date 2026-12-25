// He trots to the place in front of the jury, halts and salutes. It is a ride of its own in
// the simulation, over a ring without fences, so legs, hooves and speed are true, and the
// ride that will be scored knows nothing of it.
import type {Course} from '../../../content/courses'
import {stateSize} from '../../../content/ride-events'
import {PoseBuffer} from '../../pose'
import {Run} from '../../run'
import {ownBody} from '../../ride/core'
import {coreOf} from '../../riding-core'
import {shows} from '../../nature/run-of'
import {empty,type RideEvent} from '../../sim'
import {bare} from '../honour/march'
import {led} from '../way-out'
import type {Mark} from './mark'
const {hypot,sin,cos}=Math
// Ticks from the halt to the salute. Then it is the rider's, see people/ride-moments.ts, and the
// bell follows when the hand is on its way back to the reins.
const settles=30,bows=2.25*120
// Metres before the place where he comes back to a walk and where he halts. On his own feet a
// horse needs longer to stand still, and the longer the faster he comes.
const ends=(own:boolean,speed:number)=>own?[.46*speed*speed+2,.46*speed*speed]:[2.4,.8]
export class Arrive{
 readonly run:Run
 readonly pose=new PoseBuffer()
 // Ticks since the first picture.
 ticks=0
 // The tick at which he stood still.
 private stood=-1
 constructor(readonly course:Course,horse:number,version:number,readonly mark:Mark,mount?:Run['rec']['mount'],core=coreOf(version)){
  const [from]=mark.way,run=this.run=new Run(core,{...bare(course),spawn:from,yaw:mark.yaw},horse,0,0,0,undefined,{version,mount}),s=run.s
  run.follow=true;run.line=mark.way;shows(run,this.out)
  // He is trotting when he comes into the picture.
  for(let i=0;i<420;i++){this.ride(2,()=>{});s[1]=from[0];s[2]=from[1];s[3]=mark.yaw}
  run.j=0;this.pose.previous.set(s)
 }
 private ride(gait:number,heard:(e:RideEvent)=>void,rein=0){
  const {run}=this,s=run.s,c=empty();c[3]=rein;c[6]=led(run.version,run.rec.help)
  if(s[0]%12===0&&s[5]!==gait)c[5]=s[5]<gait?1:gait?2:4
  this.pose.previous.set(s);run.step(c,heard)
 }
 // Metres to the place, below zero behind it.
 get left(){const s=this.run.s,{at,yaw}=this.mark;return (at[0]-s[1])*sin(yaw)+(at[1]-s[2])*cos(yaw)}
 tick(heard:(e:RideEvent)=>void){
  this.ticks++;const d=this.left,own=this.run.version>=ownBody,v=this.run.s[4],[walk,halt]=ends(own,v)
  // The hand helps when he would come too far.
  this.ride(d>walk?2:d>halt?1:0,heard,own?Math.min(.9,Math.max(0,halt-d)):0)
  if(this.stood<0&&d<2&&this.run.s[4]<.3)this.stood=this.ticks
 }
 // Seconds of the salute, below zero before it.
 get salute(){return this.stood<0?-1:(this.ticks-this.stood-settles)/120}
 // He has greeted them, and the bell may ring.
 get greeted(){return this.stood>=0&&this.ticks>=this.stood+settles+bows}
 get stands(){return this.stood>=0}
 sample(part:number){const s=this.out;s.set(this.pose.sample(this.run.s,part,this.run.rec.version));return s}
 private readonly out=new Float32Array(stateSize)
}
export const away=(a:readonly number[],b:readonly number[])=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
