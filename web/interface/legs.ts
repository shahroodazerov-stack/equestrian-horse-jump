// The legs of the rider and the stride of the horse, from version 26 on, where a press
// pushes the horse only while a hind foot is on its way forward. It is best when its middle
// falls a little after half the stride and when it is short. What went wrong is told the way a rider
// feels it: too soon, too late, or held too long. No page in here.
import {St} from '../../content/ride-events'
import type {Ride} from '../vault'
export type Miss='soon'|'late'|'held'
// From here on the simulation calls a press a good one, and a press is no longer a tap.
export const meets=.55,tap=.2
const stays=.6
// How far the middle of a press lies from the best place, as a share of a stride: below 0
// too soon. `phase` at the first moment of it, `rate` in strides a second, `held` in seconds.
// From riding 30 on the best place is a little later, so that who presses on the third beat is right.
export const middle=(version:number)=>version>=30?.61:.5
export const beside=(phase:number,rate:number,held:number,best=.5)=>{const x=(phase+rate*held/2-best+1.5)%1-.5;return x}
export const missOf=(beat:number,off:number,held:number):Miss|undefined=>beat>=meets?undefined:held>tap?'held':off<0?'soon':'late'
const pressed=(input:readonly number[]|undefined)=>(input?.[8]??0)>0||(input?.[9]??0)>0
// Every press of a ride: from which tick to which.
export function presses(steps:Ride['steps'],end:number):[number,number][]{
 const out:[number,number][]=[];let from=0
 for(const {tick,input} of steps){const on=pressed(input);if(on&&!from)from=tick;else if(!on&&from){out.push([from,tick]);from=0}}
 if(from)out.push([from,end]);return out
}
// Strides of the round in the canter on the ground, and what the legs did in them. A stride
// without a leg is no mistake: how many there are is how fast he rides.
export type Legs={strides:number,met:number,soon:number,late:number,held:number}
// Follows a ride step by step, while it is ridden or when it is run once more.
export class Count{
 readonly legs:Legs={strides:0,met:0,soon:0,late:0,held:0}
 private before=0;private at=0;private phase=0;private rate=1;private best?:Miss|'met'
 private readonly list:[number,number][]
 constructor(steps:Ride['steps'],end:number,private version=0){this.list=presses(steps,end)}
 step(s:Float32Array){
  const p=s[7]%1,canters=s[5]>=3&&s[6]>=3&&s[19]<0&&s[25]>=0&&!s[28]
  for(;this.at<this.list.length;this.at++){
   const [from,to]=this.list[this.at]
   if(s[0]<=from){this.phase=p;this.rate=s[10]}
   if(s[0]<to)break
   const held=(to-from)/120,miss=missOf(s[St.Beat],beside(this.phase,this.rate,held,middle(this.version)),held)
   if(canters&&this.best!=='met')this.best=miss??'met'
  }
  // One that stays on for longer than a stride lets go of nothing.
  const on=this.list[this.at];if(on&&s[0]-on[0]>stays*120&&!this.best)this.best='held'
  // The stride ends where the next one begins.
  if(canters&&p<this.before-.5){this.legs.strides++;if(this.best)this.legs[this.best]++;this.best=undefined}
  if(!canters)this.best=undefined
  this.before=p
 }
}
// How many strides had a leg, and the commonest thing that was wrong with it.
export const given=(l:Legs)=>l.met+l.soon+l.late+l.held
export const mostly=(l:Legs)=>(['soon','late','held'] as const).reduce((a,b)=>l[b]>l[a]?b:a)
// One word while he rides, after the same mistake three times in a row. A good leg takes it
// away, and then she is quiet for a while: what he does about it needs time.
const often=3,shown=1.6,quiet=6
export class Word{
 private from=0;private phase=0;private rate=1;private row=0;private kind?:Miss;private said=-99;private last=-99
 constructor(private version=0){}
 look(s:Float32Array,steps:Ride['steps']):Miss|undefined{
  const last=steps.at(-1)
  // Behind the finish nothing is written down any more, and a leg may still be on.
  if(!last){this.from=0;return}
  const on=pressed(last.input),t=s[0]/120
  if(on&&!this.from){this.from=last.tick;this.rate=s[10];this.phase=((s[7]-s[10]*(s[0]-last.tick)/120)%1+1)%1}
  if(!on&&this.from){
   const held=(last.tick-this.from)/120,miss=missOf(s[St.Beat],beside(this.phase,this.rate,held,middle(this.version)),held);this.from=0
   if(s[6]>=3&&s[19]<0){
    this.row=miss&&miss===this.kind?this.row+1:miss?1:0;this.kind=miss
    // Another mistake than the last one: the old word goes, and the new one has to come again.
    if(this.row<often)this.said=-99;else this.tell(t)
   }
  }
  if(this.from&&s[0]-this.from>stays*120){this.kind='held';this.row=often;this.tell(t)}
  return s[6]>=3&&s[19]<0&&t-this.said<shown?this.kind:undefined
 }
 private tell(t:number){if(t-this.last<shown+quiet)return;this.said=this.last=t}
}
