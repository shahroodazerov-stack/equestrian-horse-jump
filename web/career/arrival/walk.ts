// The horse that sees a ring for the first time: at a walk on a long rein, down the lane
// and through the gate, or up to a fence that it remembers. It is a ride of its own in the
// simulation, as in web/show/ride-in.ts, so legs, hooves and speed are true and no hoof
// slides. Where it stops, it stops with its own last steps.
import type {Course,P} from '../../../content/courses'
import {St,stateSize} from '../../../content/ride-events'
import {shows} from '../../nature/run-of'
import {PoseBuffer} from '../../pose'
import {Run} from '../../run'
import {empty,type RideEvent} from '../../sim'
import {bare} from '../../show/honour/march'
import {led} from '../../show/way-out'
const {sin,cos}=Math
// The simulation knows no ground outside the boards of a ring. He walks where it has
// some, and is seen where he belongs.
const middle=-26
// Metres that he still comes after the aid to halt.
const last=.9
// `from` is where the first picture finds him and `yaw` where he goes. After `halt` metres
// he stands, and after `wait` seconds he goes on, if there is a wait at all.
export type Way={from:P,yaw:number,halt?:number,wait?:number}
export class Walk{
 readonly run:Run
 readonly pose=new PoseBuffer()
 // Ticks since the first picture, and the tick at which he stood still.
 ticks=0
 private stood?:number
 private readonly off:P
 private readonly dir:P
 constructor(wasm:WebAssembly.Module,course:Course,horse:number,version:number,mount:Run['rec']['mount'],readonly way:Way){
  const {from,yaw}=way,d=this.dir=[sin(yaw),cos(yaw)],start:P=course.mode===2?from:[middle*d[0],middle*d[1]]
  this.off=[from[0]-start[0],from[1]-start[1]]
  const run=this.run=new Run(wasm,{...bare(course),spawn:start,yaw},horse,0,0,0,undefined,{version,mount}),s=run.s,path:P[]=[]
  for(let q=-2;q<=48;q+=.5)path.push([start[0]+q*d[0],start[1]+q*d[1]])
  run.follow=true;run.line=path;shows(run,this.shown)
  // He is walking when he comes into the picture.
  for(let i=0;i<480;i++){this.ride(1,()=>{});s[1]=start[0];s[2]=start[1];s[3]=yaw}
  run.j=0;this.pose.previous.set(s)
 }
 private ride(gait:number,heard:(e:RideEvent)=>void){
  const {run}=this,s=run.s,c=empty();c[6]=led(run.version,run.rec.help)
  if(s[0]%12===0&&s[5]!==gait)c[5]=s[5]<gait?1:gait?2:4
  this.pose.previous.set(s);run.step(c,heard)
 }
 // Metres that he has come since the first picture.
 get gone(){const s=this.run.s,{from}=this.way;return (s[1]+this.off[0]-from[0])*this.dir[0]+(s[2]+this.off[1]-from[1])*this.dir[1]}
 // Each event at the place where it is seen.
 tick(heard:(e:RideEvent)=>void=()=>{}){
  this.ticks++
  const {halt=Infinity,wait=Infinity}=this.way,there=this.gone>halt-last
  if(this.stood===undefined&&there&&this.run.s[4]<.03)this.stood=this.ticks
  this.ride(there&&!(this.still>wait)?0:1,e=>heard({...e,u:e.u+this.off[0],v:e.v+this.off[1]}))
 }
 // Seconds since he stood still, below nought before it.
 get still(){return this.stood===undefined?-1:(this.ticks-this.stood)/120}
 // What is drawn, `part` of a tick after the last one.
 sample(part=1){
  const s=this.shown;s.set(this.pose.sample(this.run.s,part,this.run.rec.version));s[1]+=this.off[0];s[2]+=this.off[1]
  // A bare ring has nothing to look at. What he looks at comes from look.ts.
  s[St.LookHow]=0;return s
 }
 private readonly shown=new Float32Array(stateSize)
}
