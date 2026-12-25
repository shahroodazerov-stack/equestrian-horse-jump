// Which ride a picture belongs to. Whoever draws a state hands over the poles of its
// ride, so the poles lead to the water and the holes of the same ride: live, in a
// replay, in the round of a rival and in a picture tool alike.
import type {Water} from '../physics/water'
import type {Ground} from '../physics/ground'
import type {Brush} from '../physics/brush'
export type Underfoot={water:Water,ground:Ground,brush?:Brush}
const rides=new WeakMap<object,Underfoot>()
export const belongs=(rails:object,run:Underfoot)=>{rides.set(rails,run)}
export const runOf=(rails?:object)=>rails&&rides.get(rails)
// The same for the state that is drawn. A pair that comes in through the gate, greets the jury, goes round after the
// prize-giving or jumps once more in slow motion has a ride of its own beside the one that counts. Its horse
// has to know which, or he comes in without ears, without weight and without a thought (web/horse/feature.ts).
const states=new WeakMap<object,object>()
export const shows=(run:object,...drawn:readonly object[])=>{for(const s of drawn)states.set(s,run)}
export const rideBehind=<R extends object>(s:object)=>states.get(s) as R|undefined
