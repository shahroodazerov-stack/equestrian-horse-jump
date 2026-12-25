// What a place is known for, in metres of the scene. The rows are written by those who built
// the places: rings in arenas.ts, courses in the country in country.ts, the best thing first.
import type {At} from '../replay/stock'
// push goes towards it, slide goes past it, rise comes up over what stands before it, and
// tilt begins at its top.
export type Move='push'|'slide'|'rise'|'tilt'
export type Known={
 // For whoever reads the table.
 what:string,
 // Its middle, its height and half its width.
 at:At,tall:number,half:number,
 // Where a lens stands best, if somebody knows it. Otherwise a clear view is looked for. From
 // there the lens is as long as the thing is far, and `fov` says so where more belongs to it.
 from?:At,fov?:number,move?:Move}
