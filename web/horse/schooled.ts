// The dressage horse: what the body does in the figures that only a schooled horse goes, from riding 29 on. The core
// gives the pace, the feet and how much of the trot goes upwards (St.Lofty) or of the canter round (St.Round). Until
// now all that gathers a horse hung on his pace. In the piaffe that is nought, so there he stood like one who waits
// for his rider and trod from one foot to the other.
//  piaffe     he sits: the croup goes down, haunches and hocks shut, withers and poll stay the highest points. The
//             trunk goes up and down by half as much as in the passage. Measured are 6.9 cm, 11.1 and 7.7 at a slow
//             trot, and that the hind legs give by 8 % of their length and the forelegs by 1.5 (docs/gaits.md).
//  pirouette  the same quarters at the canter, which carry him round and come up a little and no more.
//  canter     the croup has a wave of its own, as in the arena, small as long as he is gathered. In the extension he is allowed
//             to grow longer: the neck goes out and the nose with it.
import {clip} from '../mesh'
import {St} from '../../content/ride-events'
import {begun} from './gait-trunk'
import {changeOf,steady} from './gait-change'
import type {Mood} from './reactions'
const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)},ramp=(x:number,a:number,b:number)=>smooth((x-a)/(b-a))
export const school=29
// Whether this is a dressage horse at all: from riding 30 on the ring and the country share a number with him.
export const taught=(s:Float32Array,version:number)=>version===school||version>school&&s[40]===1
// How much of a trot he treads without going on, 0 to 1: a piaffe, and half of it a passage that hardly gets anywhere.
export const spot=(s:Float32Array,version:number)=>!taught(s,version)||s[19]>=0?0:changeOf(s,version).share[2]*ramp(s[St.Lofty],.20,.70)*(1-ramp(s[4],.30,1.50))
// Gathered he stays between his rider's leg and hand at any pace, down to none: out of the piaffe, into the passage and
// into the canter he would let go of himself for half a second else. 0 to 1, and nought at the halt.
export function gathered(s:Float32Array,version:number){
 if(!taught(s,version)||s[19]>=0)return 0
 const {share}=changeOf(s,version);return (share[2]+share[3])*ramp(steady(s,13),.30,.90)
}
export function schooled(m:Mood,s:Float32Array,free:number,version:number){
 if(!taught(s,version)||s[19]>=0)return
 // On the head of living horses (head-mean.ts) the line from forehead to nose stands 2.8 degrees steeper on the same joint.
 // He carries it higher by that, so that the nose stays as far in front of the plumb line as it was measured on real ones.
 m.head+=free*(.049+.056*gathered(s,version))
 const {share}=changeOf(s,version),v=s[4],rise=s[16]-s[17],high=clip(rise/.075,-1,1),lofty=free*share[2]*steady(s,St.Lofty)
 // The sign for a gathered horse (aids.ts) keeps the croup level, as the canter wants it. In the passage it goes along.
 if(lofty)m.sink-=.026*lofty*high
 const sits=free*spot(s,version)
 if(sits){m.up-=.38*sits*rise;m.sink+=.018*sits;m.tuck+=.08*sits;m.pitch+=.012*sits;m.neck+=.05*sits;m.head+=.01*sits;m.step-=.45*sits}
 const canter=free*begun(s,version)
 if(canter){
  const round=canter*ramp(s[St.Round],.10,.60),out=canter*ramp(v,4.5,6.0)
  m.sink+=.020*round;m.tuck+=.06*round;m.pitch+=.012*round
  m.sink-=canter*(.045+.015*round)*high
  m.neck-=canter*(.030+.020*out)*high+.03*out;m.head+=.05*canter+.19*out
 }
 // Nobody has gathered him yet, and he carries himself all the same. In the extended trot he grows longer, and at the
 // walk more than anywhere: there the neck goes down and out from the withers, and the back swings under it.
 const plain=free*(1-smooth((steady(s,St.Frame)-.50)/.25))*ramp(v,.4,1.2),wide=free*share[2]*ramp(v,3.9,4.8),far=free*share[1]*ramp(v,1.62,1.92)
 m.neck+=.13*plain*(share[1]+share[2])-.08*wide-.12*far;m.head+=-.06*plain*(share[1]+share[2])+.15*wide+.09*far
}
