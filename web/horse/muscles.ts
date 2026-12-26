// What the muscles of the horse do at this moment, for whoever draws its skin.
// work is written by the pose once a frame and read by the coat (web/hide.ts): for
// each group a number from 0, slack, to 1, as hard as it gets, left and right.
// shake is how far soft flesh lags behind the bones just now, in metres: up is above
// nought, bellySide above nought is to the right of the horse.
export const groups=[
 'shoulder',   // over and before the shoulder blade: draws the foreleg forward
 'triceps',    // behind the point of the shoulder: holds the foreleg that stands
 'breast',     // pectorals: brings the foreleg under and across
 'neck',       // the long muscles from withers to poll, left and right of the crest
 'loin',       // behind the saddle: lifts the forehand at the canter and before a jump
 'croup',      // gluteals: the push
 'thigh',      // before the stifle: brings the hind leg forward and straightens it
 'ham'         // behind, from the buttock to the gaskin: draws the ground backwards
] as const
export type Group=typeof groups[number]
// Two for each group, then the shakes.
export const at=(g:Group,right:boolean)=>2*groups.indexOf(g)+ +right
export const shakes=['bellyUp','bellySide','quartersLeft','quartersRight','armLeft','armRight','throat','breast','fold'] as const // fold: how deep the skin before the withers lies in folds
export type Shake=typeof shakes[number]
export const shakeAt=(k:Shake)=>2*groups.length+shakes.indexOf(k)
export const size=2*groups.length+shakes.length // 25
export const slack=()=>new Float32Array(size)

// ---- How hard each one works ------------------------------------------------------
// From wires on the skin of cantering and jumping horses (docs/gaits.md, B, E and J),
// counted from the moment the own hoof comes down, in shares of the stride:
//  triceps      from .20 before to .33 after, hardest at .15
//  gluteus      from .14 before to .33 after, hardest at .15. More in the trailing leg
//  biceps       from .06 before to .34 after, hardest at .165. More in the leading leg
//  splenius     both sides at once, hardest at .57 of the stride, where the leading
//               forefoot stands and the neck has to be caught
//  in the jump  the quarters all through the push, nearly nothing in the air, triceps from
//               the first forefoot on, the quarters again as the hind feet come down
// A foot stands longer at walk and trot, so there the same bursts are stretched. From 7 to
// 13 m/s they grow by 15 to 134 % [E]. Shoulder, breast, loin and the front of the thigh
// have no numbers in those studies and follow what their leg does.
import {clip} from '../mesh'
import type {Gaits} from './gait-trunk'

const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)},tau=2*Math.PI
const wrap=(x:number)=>x-Math.floor(x)
// Up from a, hardest at b, gone at c, once in a stride. a may lie before nought.
const burst=(q:number,a:number,b:number,c:number)=>{const x=wrap(q-a)+a;return x<b?smooth((x-a)/(b-a)):1-smooth((x-b)/(c-b))}
const twice=(q:number,a:number,b:number,c:number)=>burst(wrap(2*q)/2,a,b,c)
// When each foot comes down, as beat() in the riding core: left hind, left fore, right
// hind, right fore. Canter and gallop are those of the right lead.
const beats={walk:[0,.25,.5,.75],trot:[0,.5,.5,0],canter:[0,.235,.235,.48],gallop:[0,.38,.19,.575]}
export type Effort={
 phase:number;rate:number   // of the stride, 0 to 1, and strides a second
 speed:number;lead:number;gaits:Gaits
 changed:number             // seconds since the canter changed its lead, or Infinity
 on:number                  // the wave of the stride: 0 in the air, back to 1 over the landing
 since:number;until:number  // seconds since the push of a jump began and to the first forefoot, below nought after it. Without a jump Infinity
 push:number;size:number    // seconds of push, and how big the jump is: 1 at 1.60 m
 ready:number               // gathered for the take-off, 0 to 1
 grade:number;brake:number  // slope of the ground, up is above nought, and how much he is held back
 rein?:readonly [number,number] // contact of the left and the right rein: .5 soft, 1 hard. He leans on it with that side of his neck
 turn:number;held:number    // radians a second to the right, and radians the neck is held above its habit
}
// The foot of one side at every gait. For .12 s after a change of lead the muscle goes over
// from what it did to what it does. f gets the share of the stride since the hoof came down,
// how long it stands and whether it leads (.5 where nobody does).
function leg(e:Effort,i:number,f:(q:number,duty:number,leads:number)=>number){
 const {walk,trot,canter,gallop}=e.gaits,at=(lead:number)=>{
  const k=lead>0?i:(i+2)%4,first=beats.canter[k]+(beats.gallop[k]-beats.canter[k])*gallop
  // How long the core lets it stand, a little less than real horses: the bursts keep to what is seen.
  return f(wrap(e.phase-first),.34-.09*gallop,lead*(i<2?-1:1)>0?1:0)
 }
 const lead=e.lead||1,over=smooth(e.changed/.12)
 return (walk&&walk*f(wrap(e.phase-beats.walk[i]),.63,.5))+(trot&&trot*f(wrap(e.phase-beats.trot[i]),.43,.5))+
  (canter&&canter*(over<1?at(-lead)*(1-over)+at(lead)*over:at(lead)))
}
// What the muscles of a standing horse do to keep it on its legs. And between two gaits,
// where the phase jumps and nothing may follow it, what they do on the average.
const tone=[.05,.13,.06,.12,.08,.07,.10,.06],even=[.20,.24,.18,.20,.20,.22,.26,.20]
function work(out:Float32Array,e:Effort){
 const {walk,trot,canter,gallop}=e.gaits,{phase:p,on}=e,moving=smooth(e.speed/1)
 const drive=.27*walk+.46*trot+canter*(.70+.036*Math.max(0,e.speed-5.8)),up=Math.max(0,e.grade),down=Math.max(0,-e.grade)
 const between=clip(1-walk-trot-canter),pull=1.3+.15*e.brake,big=.75+.25*clip(e.size)
 // The jump in seconds, so that the first and the last arc of the game both fit.
 const jumps=Math.abs(e.since)<9,s=jumps?e.since:9,u=jumps?e.until:9,near=smooth((e.ready-.45)/.55)*(jumps&&u>0?0:1)
 const shove=jumps?smooth(.3+s/.08)*(1-smooth((s-e.push+.02)/.10))*big:0
 const fold=jumps?smooth((s-.35*e.push)/.12)*(1-smooth((s-e.push-.14)/.16)):0
 const open=jumps?smooth((.26-u)/.14)*smooth((u+.02)/.10):0,held=jumps?smooth((.13-u)/.14)*(1-smooth((-u-.12)/.22)):0
 // In the air everything rests, more than in a horse that stands.
 const rest=moving*(1-.45*(jumps?smooth((s-e.push)/.1)*smooth((u-.05)/.1):0))
 for(let side=0;side<2;side++){
  const sign=side?1:-1,hind=2*side,fore=hind+1
  const triceps=leg(e,fore,(q,d,l)=>burst(q,-.20+.05*l,.15*d/.4,.33*d/.4))
  const croup=leg(e,hind,(q,d,l)=>(1-.15*l)*burst(q,-.14+.03*l,.15*d/.4,.33*d/.4))
  const ham=leg(e,hind,(q,d,l)=>(.80+.20*l)*burst(q,-.09,.165*d/.4,(.32+.04*l)*d/.4))
  const forward=leg(e,fore,(q,d,l)=>(.75+.25*l)*burst(q,d-.10,d+.09,d+.34)+.30*burst(q,-.02,.3*d,.8*d))
  const thigh=leg(e,hind,(q,d)=>.75*burst(q,-.02,.35*d,.95*d)+.70*burst(q,d-.04,d+.11,d+.32))
  const breast=leg(e,fore,(q,d)=>burst(q,-.16,.05*d/.4,.26*d/.4))
  // The other forefoot takes the landing first, the leading one a moment later.
  // He may change it in the very moment he lands, and then one goes over into the other as in leg().
  const over=smooth(e.changed/.12),late=.067*(e.lead*sign>0?over:1-over),lands=jumps?smooth((.10-u-late)/.11)*(1-smooth((-u-late-.09)/.20))*big:0
  const under=jumps?smooth((-.13-u-late)/.12)*(1-smooth((-u-late-.32)/.25)):0
  // On the inside of a turn neck and loin are short and hold it there.
  const inside=clip(sign*e.turn*1.2)*clip(e.speed/3),outside=clip(-sign*e.turn*1.2)*clip(e.speed/3)
  const turn_=.07*(e.lead*sign>0?1:-1)*(2*over-1),hold=smooth((clip((e.rein?.[side]??.5)-.5)-.04)/.34)
  // The waves of the stride, which stand still in the air, and what the jump asks for.
  const wave=[
   drive*forward,
   drive*triceps*(1+1.6*down)*pull,
   drive*.90*breast,
   // One after the other: the side of the leading foreleg, which stands last and has the neck to catch, comes .14 of a stride later.
   // Both at once, as the wires say of the mean of many horses, was one swell across the whole crest for whoever sits behind it.
   canter*(1-.5*outside)*(.36+.50*drive)*burst(p,.37+turn_,.57+turn_,.80+turn_)+trot*.26*twice(p,.02,.18,.40)+walk*.22*twice(p,.10,.27,.45),
   (canter*(.35+.65*drive)*burst(p,-.22,-.02,.24)+trot*.34*twice(p,.10,.28,.46)+walk*.20*twice(p,.08,.24,.45))*(1+.35*near)+.8*up*moving,
   (drive*1.05*(1+2.2*up)*pull+.30*near)*croup,
   drive*.95*thigh*(1+1.2*up+1.2*down)*pull,
   (drive*1.05*(1+2.0*up)+.30*near)*ham
  ],jump=[
   .55*fold+.35*open,.95*lands+.35*open,.70*lands,.85*held,.45*near+.90*shove+.40*open,
   .22*near+shove+.45*under,.28*near+.85*shove+.45*under+.18*fold,.12*near+.95*shove+.28*open+.35*under
  ],stance=[0,0,.20*inside*moving,1.7*Math.max(0,e.held)+.44*inside*moving+.42*hold,.12*inside*moving,0,0,0]
  for(let i=0;i<wave.length;i++){
   const x=tone[i]*rest+on*(moving*between*even[i]+wave[i])+jump[i]+stance[i]
   // The last tenth is hard to reach.
   out[2*i+side]=x<.7?Math.max(0,x):.7+.3*Math.tanh((x-.7)/.3)
  }
 }
}

// ---- What shakes --------------------------------------------------------------------
// Flesh hangs on the bones like a weight on a spring and swings on after every blow. The
// answer of such a spring is known as a formula, so nothing has to be added up from one
// picture to the next: every blow of the last strides is asked for what is left of it, and
// a seek, slow motion and a pause show the same horse.
//  belly     4.4 swings a second. Follows the height of the trunk (.075 m at the canter)
//            as slowly as such a spring must, floats when a jump takes its weight away and
//            falls 2.5 cm at the landing
//  quarters  6.5 a second, upper arm 7.5, breast 6, throat 5. Each blow comes from a hoof
// How many swings, and how fast they die, is by eye from slow films. A muscle that works
// is hard and shakes half as much.
const swing=(t:number,f:number,z:number)=>t<=0?0:smooth(t*f/.16)*Math.exp(-z*tau*f*t)*Math.sin(tau*f*t)
// The same spring after its rest has moved by one, 0 to 1 with a swing beyond.
const settle=(t:number,f:number,z:number)=>t<=0?0:1-Math.exp(-z*tau*f*t)*(Math.cos(tau*f*t)+z*Math.sin(tau*f*t))
const BELLY=4.4
function tremble(out:Float32Array,e:Effort){
 const {walk,trot,canter,gallop}=e.gaits,{phase:p,on}=e,T=1/Math.min(3.4,Math.max(.7,e.rate)),a=tau*p,first=2*groups.length
 // What is left of the last three times this hoof came down.
 const blows=(i:number,f:number,z:number)=>leg(e,i,q=>swing(q*T,f,z)+swing((q+1)*T,f,z)+swing((q+2)*T,f,z))
 const blow=.0016*walk+.0058*trot+canter*(.0072+.0034*gallop)
 const jumps=Math.abs(e.since)<9,s=e.since,u=e.until,big=.75+.25*clip(e.size)
 // A wave of the trunk n times in a stride makes the belly go farther by this share of it.
 // The quick last stride before a fence is over before the belly can follow.
 const share=(n:number)=>{const w=n*Math.min(1/T,1.9)/BELLY;return Math.min(.6,w*w/(1-Math.min(.6,w*w)))}
 const float=on*(canter*-.055*share(1)*Math.cos(a-1.85-.25)-trot*.05*share(2)*.28*Math.cos(2*a-1.8-.35)+walk*.012*share(2)*Math.sin(2*a-.2))
 const ring=[1,3].reduce((n,i)=>n+blows(i,7,.16),0)*blow*.35*on
 out[first+shakes.indexOf('bellyUp')]=float-ring+(jumps?big*(-.011*settle(s-.02,BELLY,.24)+.023*settle(s-e.push,BELLY,.24)-.025*settle(-u-.005,BELLY,.20)+.013*settle(-u-.19,BELLY,.24)):0)
 // Out of the turn, and against the ribs that go from side to side at the walk.
 out[first+shakes.indexOf('bellySide')]=-.0045*Math.tanh(e.speed*e.turn/5)*on-on*(walk*.0045*Math.cos(a-.9)+canter*.0032*(e.lead||1)*Math.sin(a-.4)*(e.changed<.3?smooth(e.changed/.3):1))
 for(let side=0;side<2;side++){
  const late=e.lead*(side?1:-1)>0?.067:0,hard=(k:number)=>1-.5*clip(out[2*k+side])
  // A hind foot of the push lets go all at once, and .2 to .3 s after the first forefoot the hind feet land.
  out[first+2+side]=-(blow*on*blows(2*side,6.5,.13)+(jumps?big*(.0100*swing(-u-.22-late,6.5,.12)-.0060*swing(s-e.push,6.5,.14)):0))*hard(5)
  out[first+4+side]=-(blow*.85*on*blows(2*side+1,7.5,.14)+(jumps?.0110*big*swing(-u-late,7.5,.13):0))*hard(1)
 }
 const fores=(f:number,z:number)=>blows(1,f,z)+blows(3,f,z)
 out[first+shakes.indexOf('throat')]=-.60*blow*on*fores(5,.15)-(jumps?.0110*big*swing(-u-.01,5,.14):0)
 out[first+shakes.indexOf('breast')]=-.75*blow*on*fores(6,.15)-(jumps?.0130*big*swing(-u,6,.14):0)
}
// Both into the 25 numbers. A pure function of this one moment.
export function exert(out:Float32Array,e:Effort){work(out,e);tremble(out,e);out[shakeAt('fold')]=.0030*Math.max(0,shortened(e))}

// ---- The neck between withers and poll ----------------------------------------------
// Two joints alone made a plank of it, that nods. A living one is long and thin as it reaches down and away over the first
// hind foot, short, thick and round as it comes back up at the rider over the leading foreleg; it shrinks before the fence,
// stretches over it, and is caught at the landing. In a turn it is a bow and not a hinge: its middle stays outside.
//  side  metres that the middle of the neck stands to the right of the line from the withers to the poll
//  up    metres that the crest stands above it
//  wide  its breadth, 1 at rest
// How short he is: 1 at the end of a stride of the canter, below nought as he reaches.
function shortened(e:Effort){
 const {walk,trot,canter,gallop}=e.gaits,a=tau*e.phase,jumps=Math.abs(e.since)<9,s=e.since,u=e.until,flies=jumps&&u>0
 const strides=-e.on*(canter*(1-.25*gallop)*(Math.cos(a-2.1)+.18*Math.cos(2*a-3.6))+.30*trot*Math.cos(2*a-.9)+.40*walk*Math.cos(2*a-2.4))
 // The core lets go of its readiness in the first fifth of a second in the air: until then he was as ready as this.
 const ready=smooth((Math.min(1,e.ready+(flies?5*s:0))-.12)/.75)*(flies?1-smooth(s/.24):1)
 const big=.75+.25*clip(e.size),far=flies?smooth((s-.02)/.30)*smooth((u-.02)/.24):0,caught=jumps?smooth((.05-u)/.17)*(1-smooth((-u-.16)/.40)):0
 return strides*(1-.75*ready)*(1-caught)+.80*ready-1.35*big*far+1.05*big*caught
}
export type Neck={side:number,up:number,wide:number}
export function neckOf(e:Effort,to:Neck={side:0,up:0,wide:1}):Neck{
 const {canter}=e.gaits,k=shortened(e),moving=smooth(e.speed/1.2),jumps=Math.abs(e.since)<9
 // For a third of a second after a change he goes over from the one side to the other.
 const lead=(e.lead||1)*(2*smooth(e.changed/.34)-1),pull=e.rein?e.rein[1]-e.rein[0]:0
 const bend=moving*1.15*Math.tanh(1.3*e.turn)+.75*Math.tanh(2.6*pull),free=jumps&&e.until>0?smooth(1-e.since/.25)+smooth(1-e.until/.2):1
 to.side=-(.031*Math.tanh(bend)*Math.min(1,free)+canter*e.on*lead*(.003+.007*Math.cos(tau*(e.phase-.62))))
 to.up=k>0?.016*k:.007*k
 to.wide=1+(k>0?.095:.10)*k
 return to
}

