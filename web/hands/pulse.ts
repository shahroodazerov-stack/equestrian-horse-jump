// What a controller tells the hands, for each thing that happens in a ride. Nothing here
// knows the motors: a beat has a name (web/haptics.ts) and says how much of it there is.
//
// The rider can ride by it with closed eyes. Three thuds make the canter, and the third, where
// the leg belongs, is the clearest. Over the last strides before a fence it grows and counts
// him in. The answer to the leg is crisp when it met the stride and dull when it did not.
// A jump that came together is one deep push, nothing in the air, and a soft landing. One that
// did not lands hard and in two. A canter that is dying grows weak and uneven, and so the hands
// also hear when a gallop is lost in the open.
import {Happens,St} from '../../content/ride-events'
import type {RideEvent} from '../sim'
import type {Feel} from '../haptics'
export type Felt={kind:Feel,much:number,hands?:[number,number]}
// From version 30 on: how near the canter is to dying under a rider who does not carry it, and
// how well a jump came together, set as he leaves the ground.
const tells=30,FADES=188,TOGETHER=189
const clip=(x:number,a=0,b=1)=>Math.min(b,Math.max(a,x))
// From how many strides on the third beat counts him in, and how much stronger the last one is.
const counts={from:3.6,more:1.7}
// From where on a jump is a good one, below which it lands in two, and how many ticks lie between.
const good=.6,split=.12,apart=17
// Metres before the next fence within which he comes back out of the gallop on purpose, and how
// many ticks pass before the hands hear of a lost one again.
const open=30,again=600
export class Pulse{
 private top=0;private leg=0;private pulls=false;private fades=false;private doubts=false
 private late=0;private odd=false;private speaks=false;private ran=0;private told=-999
 // At the beginning of a ride, with the version of its riding.
 clear(version:number){this.top=this.leg=this.late=this.ran=0;this.told=-999;this.pulls=this.fades=this.doubts=this.odd=false;this.speaks=version>=tells}
 // `aids`: he rides with the aids of a rider, from version 25 on, and not before a judge.
 event(e:RideEvent,s:Float32Array,aids:boolean,water=false):Felt|undefined{
  switch(e.type){
   case Happens.Step:return this.foot(e,s,aids)
   case Happens.Start:case Happens.Finish:return {kind:'bell',much:1}
   case Happens.TakeOff:this.top=0;this.late=0
    if(aids&&this.speaks&&s[TOGETHER]!>=good)return {kind:'lift',much:.7+.5*s[TOGETHER]!}
    return {kind:'takeoff',much:e.jump?.55+.65*clip(e.jump.impulsion??.5):1}
   // From high up he comes down harder.
   case Happens.Landing:{
    const high=.55+.55*clip(this.top/1.5);if(!aids||!this.speaks)return {kind:water?'water':'land',much:aids?high:1}
    const well=clip(s[TOGETHER]!);if(well<split&&!water)this.late=apart
    return {kind:water?'water':'land',much:high*(1.15-.6*well)}
   }
   // Which leg it was: in front it is a click under the fingers, behind a blow in the seat.
   case Happens.Rattle:return aids?{kind:(e.limb??1)%2?'touch':'knock',much:clip(.4+(e.value??0)/.08)}:undefined
   case Happens.Rail:return {kind:'rail',much:1}
   case Happens.Refusal:case Happens.Water:return {kind:'stop',much:1}
   case Happens.Slip:return e.value>.2?{kind:'slip',much:clip(.4+.6*e.value)}:undefined
   case Happens.Stumble:case Happens.Unseated:case Happens.Spook:case Happens.Buck:return e.value>.25?{kind:'stop',much:clip(.35+.65*e.value)}:undefined
   case Happens.RiderFall:case Happens.Solid:return {kind:'stop',much:1}
  }
 }
 private foot(e:RideEvent,s:Float32Array,aids:boolean):Felt|undefined{
  const canter=s[6]>=3,leads=canter&&e.limb===(s[8]!>0?3:1),hind=(e.limb??1)%2===0
  if(!aids)return canter&&!hind?{kind:leads?'lead':'hoof',much:1}:undefined
  if(s[6]<2)return
  // Of the two hind feet only the one that begins the stride.
  if(canter&&hind&&e.limb!==(s[8]!>0?0:2))return
  // As the canter dies the beats grow weak, and every other time one of them is missing. The third
  // stays the clearest, for that is where the leg can still save it.
  const dies=this.speaks&&canter?clip(s[FADES]!):0
  if(!leads){
   if(!hind){this.odd=!this.odd;if(dies>.4&&this.odd)return}
   return {kind:hind?'hind':'hoof',much:1-.65*dies}
  }
  const left=s[St.Left],near=left>=0&&left<counts.from?1-left/counts.from:0,weigh=(at:number)=>Math.max(0,s[at]-.34)*1.3
  return {kind:'lead',much:(1+counts.more*near)*(1-.3*dies),hands:[weigh(St.ReinL),weigh(St.ReinR)]}
 }
 // After every step: what no event tells.
 step(s:Float32Array):Felt|undefined{
  const air=s[19]>=0,leg=s[St.Leg],was=this.leg;this.leg=leg
  if(air){this.top=Math.max(this.top,s[17]);return}
  // Across the country, with nothing in front of him, the gallop is falling back into a canter.
  const ran=this.ran;this.ran=s[6]
  if(this.speaks&&ran===4&&s[6]===3&&s[21]>open&&s[0]-this.told>again){this.told=s[0];return {kind:'fade',much:1}}
  if(this.late&&!--this.late)return {kind:'knock',much:.9}
  if(leg>.95&&was<=.95){const met=s[St.Beat];return met>.55?{kind:'leg',much:.55+.45*clip((met-.55)/.4)}:{kind:'dull',much:1}}
  // Each of these is told once, when it begins, and again only after it was over.
  const begins=(on:boolean,v:number,from:number,to:number)=>on?v>to:v>from
  const pulls=begins(this.pulls,s[St.Against],.45,.2),fades=begins(this.fades,s[FADES],.5,.2),doubts=begins(this.doubts,s[St.Wavers],.5,.2)
  const felt:Felt|undefined=pulls&&!this.pulls?{kind:'pull',much:1}:doubts&&!this.doubts?{kind:'doubt',much:1}:fades&&!this.fades?{kind:'fade',much:1}:undefined
  this.pulls=pulls;this.fades=fades;this.doubts=doubts
  return felt
 }
}
