// What the riding and the poles have to know of the ring at home, without a word of text:
// the search for a round runs on a thread of its own, and no text can be loaded there.
import type {Course,Gate} from './courses'

export const freeId='yard-free'
// The first fence from the gate is the one that somebody puts up a hole whenever it was
// jumped clear, see web/yard/hole.ts. It is an upright with two poles over old planks, a
// third pole goes in under them from 1.15 m on and a fourth from 1.45 m, as anybody would.
export const rising=1,holeStep=.05
export const risingHere=(c:Course,g:Gate)=>c.id===freeId&&c.g[rising]===g
export const risingPoles=(h:number)=>({front:2+ +(h>1.145)+ +(h>1.445),back:0,room:.36})
