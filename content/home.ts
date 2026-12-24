// The training ring at the player's own yard. Lessons, the exercises of the week, the
// line of the next show, the jump-off against a guest and the practice round are ridden here.
// This file is the one place that says which courses those are. It changes only
// where a course stands: route, fences and ids stay, so that saved rides still play.
import {arc,gate,length,line,type Course,type Gate,type P} from './courses'
import {formerly,lessons} from './lessons'
import {tr} from './text'

// --- the free ride --------------------------------------------------------------------
// The ride compares the number of a jump with the number that comes next. All jumps
// here have the same one, so any of them may come next. The line of the start lies
// just inside the gate, because no horse jumps before he has crossed it. The finish
// lies far outside. `spare` are jumps that nobody can reach. Each stands for one more
// leap before the ride has counted all of them, see the note for Riding in the report.
export const freeId='yard-free'
const spare=44,up:P=[0,1],down:P=[0,-1]
const far=(g:Gate)=>Math.abs(g.p[0])>60||Math.abs(g.p[1])>90
// The fences of a course that really stand in the ring.
export const standing=(c:Course)=>c.g.map((g,i)=>({g,i})).filter(q=>!far(q.g))
// The first fence from the gate is the one that somebody puts up a hole whenever it was
// jumped clear, see web/yard/hole.ts. It is an upright with two poles over old planks, a
// third pole goes in under them from 1.15 m on and a fourth from 1.45 m, as anybody would.
export const rising=1,holeStep=.05
export const risingHere=(c:Course,g:Gate)=>c.id===freeId&&c.g[rising]===g
export const risingPoles=(h:number)=>({front:2+ +(h>1.145)+ +(h>1.445),back:0,room:.36})
export function freeRide(high=.85):Course{
 const jump=(p:P,d:P,h:number,l=0,style=0)=>gate(p,d,1,h,l,style)
 const fences=[
  jump([-29,8],up,high,0,0),jump([24,-20],up,.70,0,3),jump([2,14],down,.80,.75,5),
  // Out and in with one stride between them.
  jump([27,14],up,.70,0,2),jump([27,21.6],up,.75,0,4),
  // Three poles on the ground, a stride from one to the next.
  jump([-9,-24],down,.2,0,1),jump([-9,-31],down,.2,0,1),jump([-9,-38],down,.2,0,1)
 ]
 // Poles of three and a half metres, as they lie in most yards. The others are from shows.
 fences[rising-1].w=3.5
 const route:P[]=[[-30,-58]]
 line(route,[-30,22]);arc(route,-14,22,16,Math.PI,0);line(route,[2,-14]);arc(route,14,-14,12,Math.PI,2*Math.PI);line(route,[26,30])
 const g=[gate([-30,-56.5],up),...fences,...Array.from({length:spare},(_,i)=>jump([400+12*i,400],up,.7)),gate([-30,-460],up,1)]
 return {id:freeId,name:tr`Ride at home`,mode:0,night:false,home:true,question:tr`No clock and no order. Ride what you like.`,g,route,spawn:[-30,-74],yaw:0,len:length(route),limit:3600}
}

// --- who stands here ----------------------------------------------------------------------
const taught=new Set([...lessons,...formerly].map(c=>c.id))
const exercise=(id:string)=>/^(home-[a-z]+-\d+(-body)?|way-.+|duel-\d.*)$/.test(id)
// Training on the flat ground of a ring. A show, a dressage test, a night class
// and the open country have places of their own.
export const atHome=(c:Course)=>!!c.home||c.mode===0&&!c.circuit&&!c.land&&!c.night&&(taught.has(c.id)||exercise(c.id)||c.id===freeId)
// The way such a course is drawn: on the sand of the yard. The ride itself never
// sees this copy, it keeps the bed that its record was made on.
const drawn=new WeakMap<Course,Course>()
export function asHome(c:Course):Course{
 if(c.home&&c.circuit||!atHome(c))return c
 let q=drawn.get(c);if(!q)drawn.set(c,q={...c,home:true,circuit:{site:0,mount:c.entry?.mount??0,sand:true}});return q
}
// Horses enter by the gate at the near end of the left long side.
export const entrance={x:-30,z:60} as const
