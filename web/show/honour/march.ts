// Three horses that canter one behind the other. Each is a ride of its own in the
// simulation, over a course without fences, so legs, hooves and speed are true. The
// ride that was scored is never touched, and nobody keeps these.
import {stateSize} from '../../../content/ride-events'
import type {Course} from '../../../content/courses'
import {PoseBuffer} from '../../pose'
import {Run} from '../../run'
import {empty,type RideEvent} from '../../sim'
import {along,station,type Lane,type Stand} from './place'
// Start and finish lie far away, so that no bell rings and nothing is counted.
export function bare(c:Course):Course{
 const far=(k:number)=>({...c.g[k?c.g.length-1:0],p:[900+40*k,900] as [number,number]})
 return {...c,g:[far(0),far(1)],entry:undefined}
}
// Metres between two of them, nose to nose.
export const gap=7.6
export class Marcher{
 readonly run:Run
 readonly pose=new PoseBuffer()
 // Metres along the lane, after the last tick.
 at=0
 private canters=false
 private speed=0
 // The tick of the simulation at which the picture begins.
 private first=0
 constructor(wasm:WebAssembly.Module,course:Course,build:number,version:number,help:number,private readonly lane:Lane,start:number,phase:number){
  this.run=new Run(wasm,course,build,help,0,0,undefined,{version});this.run.follow=true;this.run.line=lane.way
  const s=this.run.s,put=along(lane.way,start)
  // He strikes off somewhere else and is set down in his place at the canter, each
  // of them in another part of the stride.
  for(let i=0;i<900+phase&&!(this.canters&&i>=520+phase);i++){this.hold(s);this.step(0,()=>{},[...lane.way.slice(0,2)] as [number,number][]);s[1]=put.p[0];s[2]=put.p[1];s[3]=put.yaw}
  s[1]=put.p[0];s[2]=put.p[1];s[3]=put.yaw;this.at=start;this.run.j=0;this.first=s[0]
 }
 private hold(s:Float32Array){this.canters=s[6]>=3&&s[4]>4.6;this.speed=s[4]}
 private step(pace:number,heard:(e:RideEvent)=>void,line?:[number,number][]){
  const {run}=this,s=run.s,c=empty();c[6]=run.rec.help;c[1]=pace
  if(line)run.line=line
  // Up through the gaits with one aid at a time.
  if(s[5]<3&&s[0]%10===0)c[5]=1
  this.pose.previous.set(s);run.step(c,heard)
  if(line)run.line=this.lane.way
 }
 // One tick. `ahead` is where the one in front is, `flow` the pace of the first.
 tick(ahead:number|undefined,heard:(e:RideEvent)=>void,flow=0){
  const lag=ahead===undefined?0:ahead-this.at-gap
  this.step(ahead===undefined?flow:Math.max(-1,Math.min(1,flow+.45*lag)),heard)
  this.at=station(this.lane.way,this.run.s[1],this.run.s[2],this.at)
 }
 get seconds(){return (this.run.s[0]-this.first)/120}
}
// How a horse stands that waits for its rosette: the state of a ride before its first
// tick, at another place.
export function standing(wasm:WebAssembly.Module,course:Course,build:number,version:number,at:Stand):Float32Array{
 const s=new Float32Array(stateSize);s.set(new Run(wasm,course,build,0,0,0,undefined,{version}).s)
 s[1]=at.at[0];s[2]=at.at[1];s[3]=at.yaw
 return s
}
