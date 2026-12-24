// How a horse of the career is turned out when it comes into the ring. The yard
// knows two things about its coat: the bloom that good weeks and your brush have
// left, and the dust that nobody took out. The coat of the ridden horse reads
// them as two numbers. A horse in ordinary hands looks as it always has.
import {clip,mix} from '../mesh'
import type {Life} from './life'

// `gloss` multiplies the shine of the coat, 1 being that of every horse so far.
// `soil` is how much of the ground it carries at the bell, on the legs and
// under the belly first, as if it had been ridden for a while already: 0 to .45.
export type Kept=[gloss:number,soil:number]
export function turnedOut(l:Pick<Life,'body'|'field'|'did'>,at?:number):Kept{
 const {shine,dirt}=l.body,brushed=at!==undefined&&l.did?.[0]===at&&(l.did[1]&1)===1
 const gloss=shine<50?mix(.70,1,clip((shine-24)/26)):mix(1,1.34,clip((shine-50)/24)),dust=brushed?0:clip((dirt-20)/26)
 // Dust lies on the shine and takes most of it away. Who lives out brings mud.
 return [Math.round(100*gloss*(1-.24*dust))/100,Math.round(100*dust*(l.field===2?.45:.32))/100]
}
