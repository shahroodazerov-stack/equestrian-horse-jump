// The short course in the ring at home, to be ridden again and again like the ones at
// a show (`dash` in drawn.ts): a safe way round the outside of each turn and one inside.
//   homeDash(110)            the course at 1.10 m
//   dashCourse('dash-home-110')   the same out of a saved ride
import {raised} from './classes'
import {drawnAlone} from './drawn'
import {homeRing} from './home-ring'
import type {Course} from './courses'

const built=new Map<string,Course>()
export const homeDash=(tall:number):Course=>dashCourse('dash-home-'+tall)!
export function dashCourse(id:string):Course|undefined{
 const had=built.get(id),m=/^dash-home-(\d{2,3})$/.exec(id),tall=m?+m[1]:0;if(had||tall<80||tall>150||tall%5)return had
 const made:Course={...raised(drawnAlone('dash199')!,tall),id,mode:0,...homeRing};built.set(id,made);return made
}
