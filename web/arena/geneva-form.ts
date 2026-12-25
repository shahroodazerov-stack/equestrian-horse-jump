// The hall of Geneva round its ring, every size once. Metres in the arena, y up.
// The ring comes from content/small.ts. A steel bowl stands round three sides of it: lower
// rows from the boards up to a gangway, a black wall with doors, and steep rows above that.
// The far end is the stage with the lake (geneva-lake.ts).
import {floorAt} from '../../content/small'
import type {P3} from './body'
const {sin,cos,PI}=Math
const field=floorAt(8)
export const ring={x:field.half+1,far:-field.north-1,near:field.south+1,gate:field.gate}
// o: from the rail to the first edge, y: the first tread, up and back: one row.
export const lower={o:3.62,y:1.5,rows:10,up:.42,back:.82},upper={o:13.3,y:8.2,rows:13,up:.55,back:.80}
export const gangway=lower.y+(lower.rows-1)*lower.up
// What the bowl measures behind its last row, and how high its people reach.
export const bowl={o:upper.o+upper.rows*upper.back,top:upper.y+upper.rows*upper.up}
// A side as in content/small.ts: 0 the far end, 1 left, 2 the gate, 3 right. o runs away from the ring.
export const distance=(side:number)=>side===0?-ring.far:side===2?ring.near:ring.x
export const onSide=(side:number,u:number,y:number,o:number):P3=>{const a=side*PI/2,d=distance(side)+o;return [u*cos(a)-d*sin(a),y,-u*sin(a)-d*cos(a)]}
// Trusses across the ring with the lamps for the fences, at no even distance: they hang where
// the roof has a node. web/light/nightfall.ts aims a beam from the nearest one at every fence.
export const bridges=[{z:-21,y:17.6},{z:5,y:18.1},{z:30,y:17.6},{z:52,y:18.3}]
export const headAt=(x:number)=>Math.max(-25.5,Math.min(25.5,Math.round((x-4.5)/9)*9+4.5))
export const halo={x:0,z:13.5,rx:14.2,rz:25.5,y:14.7,tilt:.9}
// The flat space frame under the roof, and the lamps below it.
export const frame={x:60,z0:-80,z1:80,low:23.7,high:25.7}
// The lake: its level, the lip where it runs over towards the ring, the shore, and the set behind.
export const lake={y:3.2,lip:-36.7,x0:-12.6,x1:10.4,shore:-45.2,depth:22,half:34,sky:-68.6,top:23.6}
export const jet={x:4.6,z:-41.6,high:17.2}
