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
