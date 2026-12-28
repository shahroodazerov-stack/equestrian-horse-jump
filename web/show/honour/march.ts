// Three horses that canter one behind the other. Each is a ride of its own in the
// simulation, over a course without fences, so legs, hooves and speed are true. The
// ride that was scored is never touched, and nobody keeps these.
import {stateSize} from '../../../content/ride-events'
import type {Course} from '../../../content/courses'
import {shows} from '../../nature/run-of'
import {PoseBuffer} from '../../pose'
import {Run} from '../../run'
import {empty,type RideEvent} from '../../sim'
import {nowhere} from '../../ride/core'
import {led} from '../way-out'
import {along,station,stride,type Lane,type Stand} from './place'
// Start and finish lie far away, so that no bell rings and nothing is counted.
export function bare(c:Course):Course{
 const far=(k:number)=>({...c.g[k?c.g.length-1:0],p:[nowhere+40*k,nowhere] as [number,number]})
 return {...c,g:[far(0),far(1)],entry:undefined}
}
// Metres between two of them, nose to nose.
export const gap=6.4
// And round the whole ring, where one of them is ridden: behind him there is a lens as well.
export const loose=(yours:boolean)=>yours?10.5:7.8
const yields=.35,turns=.24
export class Marcher{
 readonly run:Run
 readonly pose=new PoseBuffer()
 // Metres along the lane, after the last tick.
 at=0
 private canters=false
 private front?:number
 private lead=5.6
 private speed=0
 // The tick of the simulation at which the picture begins.
 private first=0
 constructor(wasm:WebAssembly.Module,course:Course,build:number,version:number,help:number,private readonly lane:Lane,start:number,phase:number){
  // Nobody has hands and legs of his own here: the horse is ridden for all of them.
  this.run=new Run(wasm,course,build,led(version,help),0,0,undefined,{version});this.run.follow=true;this.run.line=lane.way;shows(this.run,this.run.s,this.pose.display)
  const s=this.run.s,put=along(lane.way,start)
  // He strikes off somewhere else and is set down in his place at the canter, each
  // of them in another part of the stride. The line lies straight ahead of that place, or he
  // would steer at a point behind him and come into the picture leaning.
  const ahead=Array.from({length:9},(_,k):[number,number]=>[put.p[0]+4*k*Math.sin(put.yaw),put.p[1]+4*k*Math.cos(put.yaw)])
  for(let i=0;i<900+phase&&!(this.canters&&i>=520+phase);i++){this.hold(s);this.step(0,()=>{},ahead);s[1]=put.p[0];s[2]=put.p[1];s[3]=put.yaw}
  s[1]=put.p[0];s[2]=put.p[1];s[3]=put.yaw;this.at=start;this.run.j=0;this.first=s[0]
 }
 // Behind a cut he goes on from another place, on a way of his own `aside` metres to the right of the lane. He
 // keeps to it by himself, without a rein.
 put(d:number,aside=0){
  const {p,yaw}=along(this.lane.way,d),s=this.run.s;s[1]=p[0]+aside*Math.cos(yaw);s[2]=p[1]-aside*Math.sin(yaw);s[3]=yaw
  this.run.follow=false
  this.at=d;this.front=undefined;this.lead=s[4];this.run.j=Math.max(0,Math.floor(d/stride)-1);this.pose.previous.set(s);this.pose.display.set(s)
 }
 // Beside another he gives way with his whole body too, a hand's breadth in each stride, so that nobody drifts
 // against the next one's boot.
 private keep(aside:number){
  const {p,yaw}=along(this.lane.way,this.at),s=this.run.s,x=Math.cos(yaw),v=-Math.sin(yaw),off=aside-(s[1]-p[0])*x-(s[2]-p[1])*v,go=Math.max(-yields,Math.min(yields,1.5*off))/120
  s[1]+=go*x;s[2]+=go*v
  // And his nose comes back to the way, or one who has fallen to a side goes on doing so for three strides more.
  const to=Math.atan2(Math.sin(yaw-s[3]),Math.cos(yaw-s[3]));s[3]+=Math.max(-turns,Math.min(turns,2*to))/120
 }
 private hold(s:Float32Array){this.canters=s[6]>=3&&s[4]>4.6;this.speed=s[4]}
 private step(pace:number,heard:(e:RideEvent)=>void,line?:[number,number][],turn=0,tight=false,held=0){
  const {run}=this,s=run.s,c=empty();c[6]=run.rec.help;c[1]=pace;c[0]=turn;c[3]=held
  if(line)run.line=line
  // Up through the gaits with one aid at a time.
  // Whoever has run up on the one in front comes back to the trot until there is room again.
  if(tight&&s[5]===3)c[5]=2;else if(!tight&&s[5]<3&&s[0]%10===0)c[5]=1
  this.pose.previous.set(s);run.step(c,heard)
  if(line)run.line=this.lane.way
 }
 // One tick. `ahead` is where the one in front is, `flow` the pace of the first. On the way
 // round the ring there are `reins`: the turn, the most pace for the place where he is, and
 // the pace a rider asks for. He may close up or hang back, but nobody goes past the winner.
 tick(ahead:number|undefined,heard:(e:RideEvent)=>void,flow=0,reins?:{turn:number,most:number,pace?:number,gap:number,level?:boolean,own?:number}){
  if(reins?.own!==undefined)this.keep(reins.own)
  // How fast the one in front goes, over the last half second. When he comes back before a bend,
  // whoever is close behind him sits up at once.
  if(ahead!==undefined&&Math.abs(ahead-(this.front??ahead))>1)this.front=ahead
  if(ahead!==undefined){this.lead+=((ahead-(this.front??ahead))*120-this.lead)*.016;this.front=ahead}
  // At the end of the lap he comes up beside him, on ground of his own, and then goes as fast as he does.
  // Now and then a horse has an idea of his own and runs on. Side by side the hand holds him then as well, or he would be
  // past the winner before the picture is over, and the winner would leave the others behind.
  if(reins?.level&&ahead!==undefined){
   const near=ahead-this.at-reins.gap,asks=.55*near+.5*(this.lead-this.run.s[4])
   this.step(Math.max(-1,Math.min(reins.most,asks)),heard,undefined,reins.turn,false,Math.max(0,Math.min(1,-1.5*asks-.3)));this.at=station(this.lane.way,this.run.s[1],this.run.s[2],this.at);return
  }
  const lag=ahead===undefined?0:ahead-this.at-(reins?.gap??gap),calm=reins&&ahead!==undefined?.6*Math.max(0,this.run.s[4]-this.lead):0,own=flow+.45*lag-calm,close=ahead===undefined?1:.7*(lag+2)-calm-Math.max(0,6.4-ahead+this.at),pace=reins?Math.min(reins.pace??own,reins.most,close):own
  this.step(Math.max(-1,Math.min(1,pace)),heard,undefined,reins?.turn??0,!!reins&&ahead!==undefined&&ahead-this.at<4.9,reins?.own===undefined?0:Math.max(0,Math.min(1,1.3*(this.run.s[4]-6.1))))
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
