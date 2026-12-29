// One fence, again and again. A finished or paused round is taken up some eight
// seconds before the fence, on the same horse in the same canter. After the
// landing it says what it was and what it was the time before, and one press
// puts the pair back. It draws nothing and touches no page, so that the tests
// ride through it as a player does. It never counts for anything.
import type {Ride} from '../vault'
import type {RideEvent} from '../sim'
import {Happens} from '../../content/ride-events'
import type {Things} from '../ride/core'
import {again as takeUp,type Run} from '../run'
import {runUp} from './account'
import {peek,rideFrom} from './lesson-again'
import {judge,liftOf,near,phrase,round,instead,type Judged} from './verdict'
import {cm} from './trainer'
import {counted,tr} from '../../content/text'
const second=120,step=240 // the run keeps its state every two seconds
// How much of a stride he gives, longer or shorter, in one stride: `lengthen`
// in sim/tuning.h.
const change=.12
export type Told={lines:[string,string],good:boolean,fault:boolean,row:number}
export class FenceLoop{
 readonly run:Run
 readonly index:number
 readonly fence:string
 last?:Judged        // the try before this one. More are not kept
 count=0;right=0
 told?:Told
 row=0               // good ones without a bad one between them
 idle=0              // how often he came again without a press
 private readonly k:number
 private readonly own:boolean
 private due?:{at:number,lift?:RideEvent,stop?:RideEvent}
 private since=0     // when it was said
 // `n` counts the jumps of the round as the report does. `live` is a round that
 // is only held and goes on afterwards.
 constructor(wasm:WebAssembly.Module,ride:Ride,n:number,private horse:string,readonly live=false,ring?:Things){
  // Who jumps a fence that lies behind him is out. What there is to ride again
  // is the jump that counted.
  const all=round(ride),at=all.find((j,i)=>i<n&&j.index===all[n].index&&j.lift&&j.word!=='stop')??all[n]
  this.first=at;this.index=at.index;this.fence=at.fence
  const goal=at.lift?.tick??at.tick
  this.run=takeUp(wasm,ride,Math.max(1,goal-3*second),ring)
  this.k=place(this.run,all,at)
  this.own=this.run.follow
  this.back()
  this.run.from=Math.max(1,this.run.s[0])
 }
 private first:Judged
 // The pair stands before the fence again, as if nothing had been.
 private back(){
  const {run}=this
  rideFrom(run,this.k)
  run.round=undefined;run.follow=this.own
  this.told=this.due=undefined
 }
 again(alone=false){this.idle=alone?this.idle+1:0;this.back()}
 // Every event of the ride, in the middle of a step: only write down.
 event(e:RideEvent){
  if(this.told)return
  const s=this.run.s
  if(e.type===Happens.Refusal)this.due={at:s[0]+4,stop:e}
  // The new riding tells the whole story one stride after the landing, the old
  // one never, and there a rail is still on its way down.
  else if((e.type===Happens.Landing||e.type===Happens.Jumped)&&e.index===this.index)this.due={at:s[0]+(e.type===Happens.Jumped?1:this.run.version>=22?160:42),lift:liftOf(this.run.rec.events,e)}
 }
 // After every picture, when the simulation stands still. True when he has to
 // go back by himself: nobody pressed, and the next fence is near.
 frame():boolean{
  const {run}=this,s=run.s
  if(!this.told){
   if(this.due&&(s[0]>=this.due.at||run.finished)){const {lift,stop}=this.due,e=stop??lift;this.due=undefined;if(e)this.weigh(judge(run.rec,run.course,e))}
   else if(run.finished)this.miss()
   else if(s[24]>this.index&&s[19]<0&&!run.rec.events.some(e=>e.index===this.index&&e.tick>this.k*step))this.miss()
   else if(this.past())this.miss()
   return false
  }
  if(run.finished||s[4]<1)return false
  const on=(s[0]-this.since)/second,g=run.course.g[s[24]]
  return on>6||!!g&&on>2.6&&g.k>0&&s[21]<2.2*s[9]&&s[20]===s[24]&&s[19]<0
 }
 // Ridden past it, or nowhere at all.
 private past(){
  const {run}=this,s=run.s,g=run.course.g[this.index]
  if(s[24]!==this.index||s[19]>=0)return s[0]-this.k*step>30*second
  const x=s[1]-g.p[0],y=s[2]-g.p[1],along=x*g.d[0]+y*g.d[1]
  return along>1.6&&along<9&&Math.sin(s[3])*g.d[0]+Math.cos(s[3])*g.d[1]>.3||s[0]-this.k*step>22*second
 }
 private miss(){
  this.row=0;this.since=this.run.s[0];this.run.follow=true
  this.told={good:false,fault:true,row:0,lines:[tr`Past ${this.fence}. Look at the fence while you turn.`,this.before()]}
 }
 private weigh(j:Judged){
  const good=well(j),lines:[string,string]=[now(j,this.run,this.horse),this.before()]
  this.last=j;this.count++;if(good)this.right++;this.row=good?this.row+1:0;this.since=this.run.s[0]
  // He canters on by himself while somebody reads.
  this.run.follow=true
  if(this.row===3)lines[1]=this.live?tr`Three in a row. Back to your round.`:tr`Three in a row. Ride the whole round.`
  this.told={lines,good,fault:!!j.fault,row:this.row}
 }
 // What it was the time before. The first time that is the round itself.
 private before(){const j=this.last;return j?lastTime(j,this.horse):inRound(this.first,this.horse)}
 // One line for the report: how often, how many of them right.
 get sum(){
  const {count:n,right}=this
  if(!n)return ''
  return tr`Fence ${this.fence} again: ${right} of ${n} right.`
 }
}
// Right means: it stayed up, nothing touched, and he left the ground within a
// hand of the best spot.
export const well=(j:Judged)=>!j.fault&&j.word==='right'
const spare=(j:Judged)=>{const l=[j.fore,j.hind].filter((v):v is number=>v!==undefined);return l.length?Math.min(...l):undefined}
const off=(j:Judged)=>j.off!==undefined&&Math.abs(j.off)>=near?j.off:0
// Where he is taken up: in canter, on the ground, some eight seconds before,
// not close behind or before another take-off.
function place(run:Run,all:Judged[],at:Judged){
 const goal=at.lift?.tick??at.tick,wish=runUp(all,at),list:[number,number][]=[]
 for(let k=1;k<run.snaps.length;k++){
  const t=k*step,s=run.snaps[k]&&peek(run,k)
  if(!s||goal-t>16*second||goal-t<4*second||s[24]>at.index||s[19]>=0||s[5]<3||s[4]<4.2)continue
  const jumps=all.map(j=>j.lift?.tick??j.tick).filter(b=>b<goal-10&&t>b-2*second&&t<b+.9*second).length
  list.push([k,Math.abs(t-wish)+jumps*6*second+(s[11]<.6?3*second:0)])
 }
 // The first fence of a course can be too near to the start. Then he starts there.
 return list.sort((a,b)=>a[1]-b[1])[0]?.[0]??0
}
// What the rider did with the stride on the way to it, in seconds: above 0 longer.
function held(run:Run,tick:number){
 let sum=0
 for(let i=run.rec.steps.length-1,end=tick;i>=0&&end>tick-6*second;i--){
  const q=run.rec.steps[i];if(q.tick>=end)continue
  sum+=q.input[2]*(end-Math.max(q.tick,tick-6*second))/second;end=q.tick
 }
 return sum
}
// A distance is put right with the stride. How many of them it takes comes from
// what one of them gives, and a little more, because he needs a moment to take
// up another one. On 57 fences that were not used to find this figure, 48 came
// nearer, from 48 to 25 cm on average.
function mend(j:Judged,run:Run){
 const by=off(j),stride=j.lift?.approach?.[6]
 if(!by||run.version<22||!stride)return instead(j.why)
 // So little is less than one stride changes. Said anyway, it made it worse.
 if(Math.abs(by)<.2)return ''
 const n=Math.min(6,Math.max(1,Math.round(Math.abs(by)/(change*stride)+.8))),did=held(run,j.tick)
 return by<0?did>.3?tr`Lengthen less.`:tr`Shorten for ${counted(n,'stride')}.`:did<-.3?tr`Shorten less.`:tr`Lengthen for ${counted(n,'stride')}.`
}
function now(j:Judged,run:Run,horse:string){
 const by=off(j),room=spare(j),much=by<0?tr`${cm(by)} too close.`:by>0?tr`${cm(by)} too far off.`:''
 if(j.word==='stop')return join(tr`${horse} stopped.`,j.why==='none'?'':phrase(j.why)+'.',instead(j.why))
 if(j.word==='out')return join(tr`${horse} ran out.`,instead(j.why))
 if(j.word==='rail')return join(tr`Rail.`,much||j.why==='none'?much:phrase(j.why)+'.',much?mend(j,run):instead(j.why))
 if(j.word==='water'||j.word==='hit'||j.word==='log')return join(j.word==='water'?tr`In the water.`:j.word==='log'?tr`The log gave way.`:tr`${horse} hit it.`,instead(j.why))
 if(by)return join(much,mend(j,run))
 if(j.word==='lucky')return join(tr`Rattled.`,j.why==='none'?'':phrase(j.why)+'.',instead(j.why))
 return room===undefined||room<0?tr`Right.`:tr`Right. ${cm(room)} to spare.`
}
const join=(...parts:string[])=>parts.filter(Boolean).join(' ')
function lastTime(j:Judged,horse:string){
 const by=off(j),room=spare(j)
 return j.word==='stop'||j.word==='out'?tr`Last time: ${horse} stopped.`:j.word==='log'?tr`Last time: the log gave way.`:j.word==='rail'?by?by<0?tr`Last time: rail, ${cm(by)} too close.`:tr`Last time: rail, ${cm(by)} too far off.`:tr`Last time: rail.`
  :by?by<0?tr`Last time: ${cm(by)} too close.`:tr`Last time: ${cm(by)} too far off.`:room===undefined||room<0?tr`Last time: rattled.`:tr`Last time: ${cm(room)} to spare.`
}
function inRound(j:Judged,horse:string){
 const by=off(j),room=spare(j)
 return j.word==='stop'||j.word==='out'?tr`In the round: ${horse} stopped.`:j.word==='log'?tr`In the round: the log gave way.`:j.word==='rail'?by?by<0?tr`In the round: rail, ${cm(by)} too close.`:tr`In the round: rail, ${cm(by)} too far off.`:tr`In the round: rail.`
  :by?by<0?tr`In the round: ${cm(by)} too close.`:tr`In the round: ${cm(by)} too far off.`:room===undefined||room<0?tr`In the round: rattled.`:tr`In the round: ${cm(room)} to spare.`
}
