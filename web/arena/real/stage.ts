// What a place gets that builds its whole ring itself, and what it gives back. Such a place has
// `real:true` in content/circuit.ts or content/grounds.ts and a `whole` in its settings
// (web/arena/places.ts). Then nothing that is the same everywhere is built there: no standard rail,
// boards, stands, masts, gate, village, garden or hall. What is left to the game are the lawn or the
// sand, the fences of the course with their plants, the survey behind it all, the sky, the crowd in
// the seats that the place reports, and the light. See web/venue/real.ts.
import type * as T from 'three'
import type {Course} from '../../../content/courses'
import {stops} from '../../../content/circuit'
import {floorAt,type Floor} from '../../../content/small'
import type {Bay,Patron} from '../../terrace'
import type {Show} from './rig'
import type {Flown} from './flag-cloth'
import type {hallScreen} from './screen'
export type Stage={
 sc:T.Scene,
 // Everything that stands still goes in here. It throws the shadow of the arena, and light bounces from it.
 root:T.Group,
 c:Course,site:number,floor:Floor,
 // Performance, and the full picture of Cinematic.
 low:boolean,rich:boolean,
 night:boolean,evening:boolean,sun:T.Vector3,
 // Who stands or sits anywhere, the shells of single seats [x, y, z, 1, 1, 1, colour, turn], and
 // blocks of the public that wave flags. All in metres of the world.
 guests:Patron[],chairs:number[][],bays:Bay[],
 // Flags on their poles, in metres of the world: web/venue/real.ts puts the cloth of all of them up and lets the wind at it.
 flown:Flown[]
 // What moves by itself for as long as the ring stands: called for every picture with the seconds of the ride.
 moves?:((seconds:number)=>void)[]
}
// A screen: middle, which way it faces (0 looks to +z) and its size. The first shows the class, the others the same.
export type Wall={x:number,y:number,z:number,yaw:number,w:number,h:number,
 // A disc instead of a square, and a card of its own where the two are not of one shape.
 round?:boolean,board?:ReturnType<typeof hallScreen>}
export type Built={
 screens?:Wall[],
 // What they show, where it is not the wall of web/led-wall.ts.
 board?:ReturnType<typeof hallScreen>,
 // Once for every picture with the state of the ride, and once a twentieth of a second with the tick.
 step?:(s:Float32Array)=>void,seldom?:(tick:number)=>void,
 // What stands fixed inside the ring and a horse goes round: x, z, radius, height.
 things?:{x:number,z:number,r:number,h:number}[]
 // The light of a hall, which has no other: web/arena/real/rig.ts.
 show?:Show
}
export type Whole=(s:Stage)=>Built|void|Generator<undefined,Built|void,undefined>
export const isReal=(site?:number)=>site!==undefined&&!!stops[site]?.real
// A round from before the ring had its true size is shown in the wide one it was ridden in. What people have put down just inside the boards
// of today would then stand in the middle of it, in the way of the horse.
export const today=(s:Pick<Stage,'floor'|'site'>)=>s.floor===floorAt(s.site)
export const realCourse=(c:Course)=>c.mode!==1&&c.mode!==2&&!c.home&&isReal(c.circuit?.site)
