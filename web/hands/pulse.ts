// What a controller tells the hands, for each thing that happens in a ride. Nothing here
// knows the motors: a beat has a name (web/haptics.ts) and says how much of it there is.
//
// The rider can ride by it with closed eyes. Three thuds make the canter, and the third, where
// the leg belongs, is the clearest. Over the last strides before a fence it grows and counts
// him in. The answer to the leg is a round push when it met the stride, for then
// he goes on with it, and a dry knock on his ribs when it did not.
// A jump that came together is one deep push, nothing in the air, and a soft landing. One that
// did not lands hard and in two. A canter that is dying grows weak and uneven, and so the hands
// also hear when a gallop is lost in the open.
//   What lasts is felt as long as it lasts. While he pulls there is a tug on the rein in every stride,
// and the silence after it is his mouth letting go. A stumble is a leg that gives way and then the
// neck that takes the reins along. When he doubts the fence in front of him, two or three seconds before
// he would stop, the beat that counts him in does not grow, each stride begins with a stutter and the rein
// goes light: he is no longer going there with you. A leg can still save it. A stop is the whole horse against his forelegs, and then the rider.
import {Happens,St,tells} from '../../content/ride-events'
import type {RideEvent} from '../sim'
import {breathing} from '../coat'
import type {Feel} from '../haptics'
import {doubtOf} from '../ride/doubt'
import {swings} from '../feel'
export type Felt={kind:Feel,much:number,hands?:[number,number]}
// From version 30 on: how near the canter is to dying under a rider who does not carry it, and
// how well a jump came together, set as he leaves the ground.
const FADES=188,TOGETHER=189
// From riding 33 on: what each rein pulls at this very moment. It comes and goes with his head.
const PULL=[190,191] as const
const clip=(x:number,a=0,b=1)=>Math.min(b,Math.max(a,x))
// From how many strides on the third beat counts him in, and how much stronger the last one is.
const counts={from:3.6,more:1.7}
// From where on a jump is a good one, below which it lands in two, and how many ticks lie between.
const good=.6,split=.12,apart=17
// Ticks from the leg that gives way to the neck in the hand, and from the stop to the rider's own weight.
const neck=22,gather=42,falter=9
// How much he doubts, felt from a fifth on and whole at four.
const sucks=(s:Float32Array)=>clip((doubtOf(s)-.2)/.6)
// How much of him lies on his forelegs: at the end of a long day, and when he has lost his balance. The hind
// foot no longer pushes, the forefeet come down heavy, and that is what one feels before he stumbles.
const frontOf=(s:Float32Array)=>Math.max(.8*clip((.6-s[St.Tank]!)/.45),clip((.55-s[11]!)/.3))
// A horse that stands is breathing between the knees of the rider. The blow comes with the falling ribs, where
// the picture (web/pair.ts) and the ear (web/impacts.ts) have it too. A tired one does it with his whole trunk.
const out=.35
// Metres before the next fence within which he comes back out of the gallop on purpose, and how
// many ticks pass before the hands hear of a lost one again.
const open=30,again=600
export class Pulse{
 private top=0;private leg=0;private pulls=false;private fades=false;private doubts=false
 private late=0;private then:Felt|undefined;private odd=false;private speaks=false;private ran=0;private told=-999;private ribs=-1
 // How hard his flanks go, 0 as ever to 1, as the picture has it.
 heave=0
 // At the beginning of a ride, with the version of its riding.
 clear(version:number){this.top=this.leg=this.late=this.ran=this.heave=this.high=0;this.ribs=-1;this.then=undefined;this.told=-999;this.pulls=this.fades=this.doubts=this.odd=false;this.speaks=tells(version)}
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
    const well=clip(s[TOGETHER]!);if(well<split&&!water)this.after(apart,{kind:'knock',much:.9})
    return {kind:water?'water':'land',much:high*(1.15-.6*well)}
   }
   // Which leg it was: in front it is a click under the fingers, behind a blow in the seat.
   case Happens.Rattle:return aids?{kind:(e.limb??1)%2?'touch':'knock',much:clip(.4+(e.value??0)/.08)}:undefined
   case Happens.Rail:return {kind:'rail',much:1}
   case Happens.Refusal:if(aids)this.after(gather,{kind:'knock',much:.75});return {kind:'stop',much:1}
   case Happens.Water:return {kind:'stop',much:1}
   case Happens.Stumble:if(e.value<=.25)return
    if(!aids)return {kind:'stop',much:clip(.35+.65*e.value)}
    this.after(neck,{kind:'pull',much:clip(.55+.6*e.value)});return {kind:'slip',much:clip(.7+.6*e.value)}
   case Happens.Slip:return e.value>.2?{kind:'slip',much:clip(.4+.6*e.value)}:undefined
   case Happens.Unseated:case Happens.Spook:case Happens.Buck:return e.value>.25?{kind:'stop',much:clip(.35+.65*e.value)}:undefined
   case Happens.RiderFall:case Happens.Solid:return {kind:'stop',much:1}
  }
 }
 // After a fence his hind feet take him, a third of a second behind the forefeet: by so much of his weight. Softer than the landing, for it comes from behind the seat.
 takes(weights:number):Felt{return {kind:'hind',much:clip(.8+.55*weights,0,1.9)}}
 private after(ticks:number,f:Felt){this.late=ticks;this.then=f}
 private foot(e:RideEvent,s:Float32Array,aids:boolean):Felt|undefined{
  const canter=s[6]>=3,leads=canter&&e.limb===(s[8]!>0?3:1),hind=(e.limb??1)%2===0
  if(!aids)return canter&&!hind?{kind:leads?'lead':'hoof',much:1}:undefined
  // At a walk each foot by itself, softly: he is alive before he canters.
  if(s[6]===1)return {kind:hind?'hind':'hoof',much:.6}
  if(s[6]<2)return
  // Of the two hind feet only the one that begins the stride.
  if(canter&&hind&&e.limb!==(s[8]!>0?0:2))return
  // As the canter dies the beats grow weak, and every other time one of them is missing. The third
  // stays the clearest, for that is where the leg can still save it.
  const dies=this.speaks&&canter?clip(s[FADES]!):0
  // A long horse comes down from farther up than a short one, and that is felt in every foot.
  const swing=canter?swings(s):1,doubt=sucks(s),front=this.speaks?frontOf(s):0
  if(!leads){
   if(!hind){this.odd=!this.odd;if(dies>.4&&this.odd)return}
   if(hind&&doubt>.25&&!this.late)this.after(falter,{kind:'hoof',much:.7+.6*doubt})
   return {kind:hind?'hind':'hoof',much:swing*(1-.45*doubt)*(1-.65*dies)*(1+.4*clip((s[4]!-6)/4))*(hind?1-.5*front:1+.5*front)}
  }
  const left=s[St.Left],near=left>=0&&left<counts.from?1-left/counts.from:0,weigh=(at:number)=>Math.max(0,s[at]-.34)*1.3
  if(this.pulls)return {kind:'tug',much:.7+.6*clip(s[St.Against]!),hands:[weigh(St.ReinL),weigh(St.ReinR)]}
  return {kind:'lead',much:swing*(1+.35*front)*(1+counts.more*near*(1-doubt))*(1-.3*dies)*(1-.45*doubt),hands:[weigh(St.ReinL),weigh(St.ReinR)]}
 }
 // The rider's palm on his neck, in metres above the skin, once in a picture: each clap that one sees and hears.
 private high=0
 palm(at:number):Felt|undefined{
  if(at>.02){this.high=Math.min(.1,Math.max(this.high,at));return}
  if(at>.012||!this.high)return
  const much=.6+4*this.high;this.high=0;return {kind:'pat',much}
 }
 // What the fingers feel between the footfalls, left and right. Older riding does not know it.
 reins(s:Float32Array):[number,number]|undefined{return s[6]!>0&&s[PULL[0]]!+s[PULL[1]]!>.02?[s[PULL[0]]!*(1-.5*sucks(s)),s[PULL[1]]!*(1-.5*sucks(s))]:undefined}
 // After every step: what no event tells.
 step(s:Float32Array):Felt|undefined{
  const air=s[19]>=0,leg=s[St.Leg],was=this.leg;this.leg=leg
  if(air){this.top=Math.max(this.top,s[17]);return}
  // Across the country, with nothing in front of him, the gallop is falling back into a canter.
  const ran=this.ran;this.ran=s[6]
  if(this.speaks&&ran===4&&s[6]===3&&s[21]>open&&s[0]-this.told>again){this.told=s[0];return {kind:'fade',much:1}}
  const ribs=this.ribs;this.ribs=s[6]===0&&s[4]!<.3?breathing(s[0]!/120,s[7]!,s[4]!,this.heave):-1
  if(this.speaks&&ribs>=out&&this.ribs<out&&this.ribs>-1&&!this.late)return {kind:'breath',much:clip(.7+.5*Math.max(this.heave,clip((.6-s[St.Tank]!)/.45)),0,1.2)}
  if(this.late&&!--this.late){const f=this.then;this.then=undefined;return f}
  if(leg>.95&&was<=.95){const met=s[St.Beat];return met>.55?{kind:'leg',much:.55+.45*clip((met-.55)/.4)}:{kind:'dull',much:1}}
  // Each of these is told once, when it begins, and again only after it was over.
  const begins=(on:boolean,v:number,from:number,to:number)=>on?v>to:v>from
  const pulls=begins(this.pulls,s[St.Against],.45,.2),fades=begins(this.fades,s[FADES],.5,.2),doubts=begins(this.doubts,doubtOf(s),.35,.15)
  const felt:Felt|undefined=pulls&&!this.pulls?{kind:'pull',much:1}:doubts&&!this.doubts?{kind:'doubt',much:1}:fades&&!this.fades?{kind:'fade',much:1}:undefined
  this.pulls=pulls;this.fades=fades;this.doubts=doubts
  return felt
 }
}
