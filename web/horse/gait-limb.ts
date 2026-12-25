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
export const rollOver=(fore:boolean,x:number,high:number,flex:number,speed=0,short=0)=>{
 const fast=Math.max(smooth((speed-6.3)/3),short)
 return .88*smooth(((fore?.39+.07*fast:-1.13+.11*fast)-x)/((fore?.47:.45)+(fore?.04:.09)*fast))*(1-smooth((high-.01)/.15))*(1-smooth(flex/1.1))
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
export const overshoot=(x:number,high:number)=>x<=1.31?0:.88*(x-1.31)*smooth((x-1.31)/.05)*smooth(high/.035)
// share is what this horse adds or takes off by its own way of going, at every gait.
export function swingLift(gaits:Gaits,preparation:number,loaded:number,air:boolean,share=0,usual=.6,trotting=0){
 return air?0:(usual*gaits.canter+trotting*gaits.trot+share*(.85*gaits.walk+gaits.trot+.7*gaits.canter))*(1-.6*gaits.gallop)*loaded*(1-smooth((preparation-.5)/.4))
}
