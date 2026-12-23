// The part of a swinging foreleg that the riding core leaves to the picture. The
// core lifts the forefoot of a canter by 19 cm. On Muybridge's plate the sole
// comes up to about 31 cm, and only then does the knee fold as far as it does
// in a real horse (docs/gaits.md). The lift is a share of the height that the
// foot already has, so that a foot on the ground stays exactly where it is, and
// it has gone before the horse leaves the ground, where the core has the feet.
import {clip} from '../mesh'
import type {Gaits} from './gait-trunk'

const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
export function swingLift(gaits:Gaits,preparation:number,loaded:number,air:boolean){
 return air?0:.6*gaits.canter*(1-.6*gaits.gallop)*loaded*(1-smooth((preparation-.5)/.4))
}
