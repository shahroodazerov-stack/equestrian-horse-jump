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
import {begun} from './gait-trunk'
import type {Mood} from './reactions'
const smooth=(t:number)=>{const x=clip(t);return x*x*(3-2*x)}
// How high the trunk stands in the stride just now, -1 to 1.
export const highOf=(s:Float32Array)=>Math.tanh((s[16]-s[17])/.070)
export function quartersOf(m:Mood,s:Float32Array,free:number,version:number,throws=1){
 if(version<22||s[19]>=0)return
 const on=free*begun(s,version)*smooth((s[4]-4.3)/.8)*(1-smooth(clip(s[36]-.35)/.5));if(!on||version<23&&s[6]<3)return
 m.sink-=.018*(version<26?1:throws)*on*highOf(s)
 m.roll-=(version<25?.026:.008)*on*Math.tanh(9*(s[57]-s[49]))
}
// Half a dozen things let the croup down at the canter, each of them right by itself: the wave of the
// stride, the trunk that tips up, hips that close, a collected horse, a half-halt. Together it was 40 cm
// at the moment when both hind feet are under him, and then thigh and stifle vanish in the flank and a ball
// stands on two thin legs. A real croup goes down 10 to 15 cm from where it stands, and up by less than ten.
// Here are the metres that it has to come up or down again. Before the push and after a landing he may go as deep as the jump wants.
const stands=1.621,bent=(x:number,free:number,most:number)=>x>free?x-free-most*Math.tanh((x-free)/most):0
export function levelled(croup:number,s:Float32Array,landing:number,version:number){
 const on=version<22?0:begun(s,version)*(1-smooth(clip(s[36]-.35)/.5))*smooth(landing/.36);if(!on)return 0
 return on*(bent(stands-croup,.055,.105)-bent(croup-stands,.045,.070))
}
