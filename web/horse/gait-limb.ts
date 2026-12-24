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
// longer steps from version 23 on bend it more by themselves.
export const curl=(gaits:Gaits,fore:boolean,long=false)=>1-(long?fore?.68:.52:fore?.52:.24)*gaits.walk
// The leg folds as it leaves the ground behind and opens again as it reaches
// forward. x is where the foot is, .699 m stands under the shoulder.
export const folding=(x:number)=>1-.72*smooth((x-.72)/.42)
// share is what this horse adds or takes off by its own way of going, at every gait.
export function swingLift(gaits:Gaits,preparation:number,loaded:number,air:boolean,share=0,usual=.6){
 return air?0:(usual*gaits.canter+share*(.85*gaits.walk+gaits.trot+.7*gaits.canter))*(1-.6*gaits.gallop)*loaded*(1-smooth((preparation-.5)/.4))
}
