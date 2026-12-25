// The part of a swinging foreleg that the riding core leaves to the picture. The
// core lifts the forefoot of a canter by 19 cm. On Muybridge's plate the sole
// comes up to about 31 cm, and only then does the knee fold as far as it does
// in a real horse (docs/gaits.md). The lift is a share of the height that the
// foot already has, so that a foot on the ground stays exactly where it is, and
// it has gone before the horse leaves the ground, where the core has the feet.
import {clip} from '../mesh'
import type {Gaits} from './gait-trunk'

const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
// A walking horse carries its feet low and flat: the fetlock moves through 58
// degrees in front and 60 behind, not through the 85 that the core's curl gives. The
// longer steps from version 23 on bend it more by themselves. At the trot a hind fetlock
// folds farther than the core has it.
export const curl=(gaits:Gaits,fore:boolean,long=false)=>1-(long?fore?.68:.34:fore?.52:.24)*gaits.walk+(fore?0:long?.50:.16)*gaits.trot
// The leg folds as it leaves the ground behind and opens again as it reaches
// forward. x is where the foot is, .699 m stands under the shoulder.
export const folding=(x:number)=>1-.72*smooth((x-.72)/.42)
// The heel comes up while the toe still bears, as soon as the leg behind him gets too short:
// the hoof rolls over its toe and leaves the ground standing almost upright. x is where the
// foot is, high its height over the ground. He keeps the heel down for three quarters of the
// stance: while the fetlock is down (fetlock.ts) the leg is long enough for it. From there on the curl of the core takes over.
// At a gallop he begins sooner, or it would be a snap, and so does a leg that is too short for
// where its hoof stands (short in fetlock.ts).
export const rollOver=(fore:boolean,x:number,high:number,flex:number,speed=0,short=0,picks=false)=>{
 const fast=Math.max(smooth((speed-6.3)/3),short)
 // The fast foreleg of a canter. Off the ground the core curls the hoof in the course of six ticks, and what it had rolled over its toe was gone after two: between
 // them it tipped back by fifteen degrees, the fetlock went backwards and was then whipped forward by 12 cm in a tick, and the knee with it. Now one goes over into the other.
 // It also begins four centimetres sooner than below: a hoof that was still half flat when it had to leave flew up in a tick.
 if(fore&&picks)return .88*smooth((.43+.07*fast-x+.5*Math.min(.2,high))/(.47+.04*fast))*(1-smooth(flex/1.05))
 // Out of a jump the hind hoof trails behind him, sole to the sky, for as long as the leg is at full stretch. It was laid flat within four ticks of leaving the
 // ground: the hock was pulled back by five centimetres in each of them, and stopped dead.
 return .88*smooth(((fore?.39+.07*fast:-1.13+.11*fast)-x)/((fore?.47:.45)+(fore?.04:.09)*fast))*(1-smooth((high-.01)/(picks?.42:.15)))*(1-smooth(flex/1.1))
}
// The second forefoot of a landing comes down 25 cm farther on than the first, and from version
// 23 on the core brings it there within two ticks of the touch. In the picture it has set out for
// that place in the last tenth of a second of the flight. time is nought at the touch.
// Once it stands it stays: what is left of the reach would push it over the ground. The core
// of version 25 puts the foot down without that reach, so there he draws it back again before
// it lands, as a horse does.
export const receiving=(time:number,x:number,stands:boolean,revision:number)=>stands||time<-.17||time>.05?0:
 revision<25?.11*smooth((time+.11)/.11)*(1-smooth((x-.85)/.21)):.08*smooth((time+.17)/.09)*(1-smooth((time+.075)/.08))
// The core swings a forefoot up to 15 cm farther than where it will stand and draws it back. No
// leg is that long. This is what the picture takes off again while the foot is clear of the ground.
export const overshoot=(x:number,high:number)=>{const over=Math.max(0,x-1.31);return .92*over*over/(over+.03)*smooth(high/.16)}
// And it lifts a forefoot off the ground at three metres a second from one tick to the next: the knee, that had gone back and hardly up, was thrown up by
// eight centimetres. Metres that it is lower at first. It counts behind him only, where he picks it up, and not where he puts it down.
export const picked=(x:number,high:number)=>high<=0?0:high*LAG/(high+LAG)*smooth((.62-x)/.17)
const LAG=.02
// The lift that the picture adds is a share of the height that the foot has. It comes in with the first sixteen centimetres, or the hoof leaves the ground at twice the speed.
// Who goes off without having got ready still has it in the air, and there the foot is three times as high as in a stride: it was carried up to
// the elbow, half a metre above the core. What is more than a stride has does not count.
export const strideHigh=(high:number)=>high<.30?high*smooth(high/.16):.30+.08*(1-Math.exp((.30-high)/.08))
// share is what this horse adds or takes off by its own way of going, at every gait.
export function swingLift(gaits:Gaits,preparation:number,loaded:number,air:boolean,share=0,usual=.6,trotting=0){
 return air?0:(usual*gaits.canter+trotting*gaits.trot+share*(.85*gaits.walk+gaits.trot+.7*gaits.canter))*(1-.6*gaits.gallop)*loaded*(1-smooth((preparation-.5)/.4))
}
// When each foot comes down on the right lead, as beat() in the riding core, and how long it stands.
const beats=[[],[0,.25,.5,.75],[0,.5,.5,0],[0,.235,.235,.48],[0,.38,.19,.575]]
// Downhill the ground behind him is higher than the ground under him. As a foot leaves it there, the
// core counts that height twice and takes a tenth of a second to forget it: at the gallop a hind foot
// was 12 cm higher from one tick to the next and the stifle shut by 38 degrees. Here are the metres
// too many, for riding 26 to 29: from 30 on the core has it right. hill is the height of the ground x metres ahead over the ground under him, high the
// height of the foot over its own ground, stands the share of the stride that this foot stands.
export function twiceHill(s:Float32Array,i:number,stands:number,high:number,hill:(x:number)=>number){
 const gait=s[6];if(gait<1||s[19]>=0||s[4]<.5||s[15]>>i&1||high<=0)return 0
 const k=gait<3||s[8]>0?i:(i+2)%4,open=smooth((s[4]-7.1)/.76),from=gait<3?beats[gait][k]:beats[3][k]+(beats[4][k]-beats[3][k])*open
 const past=s[7]-from-stands-Math.floor(s[7]-from),ticks=Math.max(1,Math.ceil(120*past/s[10]-.01));if(ticks>=12)return 0
 // A foot that comes up before its time is on its way already.
 const more=hill((i%2?.699:-.805)-.5*Math.min(1.40,s[4]/s[10]*stands))
 return more<=0?0:Math.min(.85*high,more*smooth(1-ticks/12))
}
