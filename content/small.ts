import type {Course} from './courses'
// How large the ring of a show is, in metres from the middle: `half` to a long side,
// `north` to the far end, `south` to the end with the gate, as far as a horse can go.
// The rail stands a metre further out. `gate` says where the gate is across the ring.
export type Floor={half:number,north:number,south:number,gate:number}
const field:Floor={half:44,north:59,south:59,gate:-30}
// A hall is as large as it is. In the great nave a horse has 44 by 100 m, a field
// has 88 by 118. The gate end stays where every ring has it, the others come nearer.
export const floors:Record<number,Floor>={5:{half:22,north:41,south:59,gate:-13}}
// Geneva follows as soon as its courses fit.
export const planned:Record<number,Floor>={...floors,8:{half:25,north:31,south:59,gate:-16}}
export const floorAt=(site?:number):Floor=>site===undefined?field:floors[site]??field
export const floorOf=(c?:Pick<Course,'circuit'|'home'>):Floor=>floorAt(c?.home?undefined:c?.circuit?.site)
// Boards, walls and seats turn with the side they belong to: 0 is the far end, 1 the left,
// 2 the end with the gate, 3 the right. In that frame x runs along the rail and z into the
// ring, and its origin is the foot of the middle of the ring (0, 0) on the rail, `d` metres
// away. The gate end lies further off than the far end, so a long side does not end at
// -x and x but at `from` and `to`, and its middle is `mid`.
export type Side={d:number,from:number,to:number,mid:number,half:number}
export function sideOf(f:Floor,side:number):Side{
 const w=f.half+1,n=f.north+1,s=f.south+1,[d,from,to]=side===0?[n,-w,w]:side===1?[w,-s,n]:side===2?[s,-w,w]:[w,-n,s]
 return {d,from,to,mid:(from+to)/2,half:(to-from)/2}
}
// How far a point of the ring lies inside the rail, less than nothing outside it.
export const inside=(f:Floor,x:number,z:number)=>Math.min(f.half+1-Math.abs(x),z+(f.north+1),f.south+1-z)
// How far a point lies outside the straight part of the ring, where the horses that work
// along the rail turn on an arc of ten metres. What is worn beside the rail reads it.
export function bend(f:Floor){
 const w=f.half-11,n=f.north-11,s=f.south-11
 return (x:number,z:number)=>{const u=Math.max(Math.abs(x)-w,0),v=Math.max(z-s,-z-n,0);return Math.sqrt(u*u+v*v)}
}
// How much of a field this ring is, 1 for a field.
export const share=(f:Floor)=>f.half*(f.north+f.south)/(field.half*(field.north+field.south))
// The painted maps of the ground, the wear and the light keep the frame of a field, 90 by
// 120 m round the middle, in every ring. A smaller one lies inside it: its floor is cut off
// at the rail and shows only its own part of the map.
export const sheet={x:45,z:60}
