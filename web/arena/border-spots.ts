// The feet of the fences, for whoever looks for a way through the ring: where a group of plants
// stands (fence-feet.ts), as a bed beside the wing.
import {feetOf} from './fence-feet'
import type {Course,Gate} from '../../content/courses'
export type Spot={g:Gate,side:number,x:number,v:number}
export const borderSpots=(c:Course):Spot[]=>feetOf(c).filter(f=>f.side).map(({g,side,x,v})=>({g,side,x,v}))
