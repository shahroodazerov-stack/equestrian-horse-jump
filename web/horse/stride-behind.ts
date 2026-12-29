// What the stride of the canter does to his quarters beyond the wave of the back, for the one who
// rides behind him and sees nothing else. Trunk and forelegs stay as they are: a withers that rises
// more would pull the foreleg out of the body, a croup may rise as far as the hind legs reach, and
// it does so while both of them are in the air or folded.
//  up and down  the croup is lifted by the push after the trunk has gone up and sinks deeper over
//               the hind foot that lands first. A real one travels 16 to 24 cm (docs/gaits.md A), at
//               a lively canter more than the withers.
//  the hips     the side of the leading hind leg is carried high as the leg swings through and
//               drops when it takes the weight.
// All of it hangs on the feet and on the height that the core gives the trunk, so it goes through a
// change of lead, into a fence and out of one without a corner.
import {clip} from '../mesh'
import {changeOf,hindsOf,readiness,resigned} from './gait-change'
import {begun} from './gait-trunk'
import type {Mood} from './reactions'
import {since as strides} from '../jump/landing'
import {ebbs,was} from '../jump/takeoff'
const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
// How far the core has him off the ground. Who trots on out of a landing on riding 26 or 30 gets two centimetres of it once more, a fifth
// of a second after he has touched, and loses them again in one tick, and the croup went with them. He stands on the ground there.
export const liftOf=(s:Float32Array,version:number,landing:number)=>(version===26||version>=30)&&s[19]<0&&landing>.2&&landing<.5?0:s[17]
// How high the trunk stands in the stride just now, -1 to 1.
export const highOf=(s:Float32Array)=>Math.tanh((s[16]-s[17])/.070)
// How much of the canter's swing is in his quarters just now: nothing at a trot, and it goes as he gets ready for a fence.
export function swingOf(s:Float32Array,free:number,version:number){
 // Who goes off without having got ready still carries his croup high out of the stride: he takes it along into the air.
 const air=s[19]>=0?s[19]*s[43]:-1;if(version<22||air>=0&&(version<strides||air>.12))return 0
 return free*(1-smooth(air/.12))*begun(s,version)*smooth((s[4]-4.3)/.8)*(1-smooth(clip((air<0?readiness(s,version):was(readiness(s,version),air))-.35)/.5)*(air<0?1:ebbs(readiness(s,version),air,.12)))
}
export function quartersOf(m:Mood,s:Float32Array,free:number,version:number,throws=1){
 const on=swingOf(s,free,version);if(!on||version<23&&s[6]<3)return
 m.sink-=on*(version<26?.018*highOf(s):.036*throws*Math.tanh((s[16]-s[17])/.15))
 m.roll-=(version<25?.026:.008)*on*Math.tanh(9*hindsOf(s,version))
}
// Half a dozen things let the croup down at the canter, each of them right by itself: the wave of the
// stride, the trunk that tips up, hips that close, a collected horse, a half-halt. Together it was 40 cm
// at the moment when both hind feet are under him, and then thigh and stifle vanish in the flank and a ball
// stands on two thin legs. A real croup goes down 10 to 15 cm from where it stands, and up by less than ten.
// Here are the metres that it has to come up or down again. Before the push and after a landing he may go as deep as the jump wants.
// Out of a big jump he comes down with his croup high and lets it down over the hind feet. It is only then that the stride has it: it
// was held up for a fifth of a second and then let go, and it fell twice as fast from one tick to the next.
// From 26 on that is a curve and no lid. The lid cut 15 to 20 cm off a wave that was twice as large, and in most strides the croup went
// up in a tenth of a second, stood still for as long, fell and stood still again, like a lift between two floors. Now the farther it wants
// to go the less of it he gets, and it rolls in one round wave.
const stands=1.621,bent=(x:number,free:number,most:number)=>x>free?x-free-most*Math.tanh((x-free)/most):0
// air is how long he has been off the ground, below nought before that: who goes off without having got ready takes it along
// and lets go of it there. At a gallop across country the croup fell by up to 10 cm in the tick of the take-off.
// bounce says how much of that wave there is on a long and on a short stride (ring-form.ts).
export function levelled(croup:number,s:Float32Array,landing:number,version:number,air=-1,bounce=1){
 // In a hurried last stride it let go of him at the moment when the wave of the canter threw the croup up anyway, and that was one jerk: it begins earlier.
 // Who says no to it instead does not get it back at once either: the croup rose by a hand's breadth in a tenth of a second.
 const gone=(ready:number)=>smooth(version<strides?clip(ready-.35)/.5:clip(ready-.10)/.6),no=resigned(s,version),stops=version<26?undefined:changeOf(s,version).no
 // Nor before he has stopped: he sits on his hocks for it, and is let up when the canter is over.
 const sits=stops?smooth(stops.since/.18)*(1-smooth((stops.since-.6)/.5)):0
 const off=air<0?gone(readiness(s,version)):gone(was(readiness(s,version),air))*ebbs(readiness(s,version),air,.15),on=version<22?0:begun(s,version)*(1-Math.max(off,no?no.left*gone(no.ready):0))*(1-sits)*(air<0?1:1-smooth(air/.15))*smooth((landing-(version<strides?0:.10))/.36);if(!on)return 0
 if(version<26)return on*(bent(stands-croup,.055,.105)-bent(croup-stands,.045,.070))
 const over=croup-stands,most=over<0?.090:.062;return on*(bounce*most*Math.asinh(over/most)-over)
}
