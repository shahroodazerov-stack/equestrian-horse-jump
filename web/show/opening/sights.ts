// What a place is known for, as the lens sees it from inside the ring: the point behind
// the rider when he greets the jury. Metres in the scene, `tall` and `half` are its height
// and half its width. A place without a row here has its fullest stand behind him.
import type {Course} from '../../../content/courses'
import {stops} from '../../../content/circuit'
import {floorAt,floorOf} from '../../../content/small'
import {arenas} from '../arrival/arenas'
import type {At} from '../replay/stock'
export type Sight={at:At,tall:number,half:number}
const sights:Record<string,Sight>={
 // The stair of the Grand Palais, with the red carpet between its two arms.
 Paris:{at:[0,5,-69],tall:13,half:15}
}
// It moves with the far end of the ring, which is nearer in a hall of its own size.
export function sightOf(c:Course):Sight|undefined{
 const q=c.circuit&&sights[stops[c.circuit.site]?.city??''];if(!q)return
 return {...q,at:[q.at[0],q.at[1],q.at[2]+floorAt().north-floorOf(c).north]}
}
// What stands behind him while he greets the jury: the first thing a place is known for, or the
// one with this number where the first hangs over the ring or stands so near that it is a wall.
const greeted:Record<string,number>={Geneva:1,Hamburg:2,Hickstead:2}
export function landmark(c:Course):Sight|undefined{
 const city=c.circuit&&stops[c.circuit.site]?.city
 return sightOf(c)??(city?arenas[city]?.[greeted[city]??0]:undefined)
}
// How far beside what the place is known for somebody stands in the picture of a lens, from 0,
// right in front of it, to 1. Where nothing is known it is the stand on the long side.
export function beside(c:Course,lens:At,p:readonly number[]){
 const to=sightOf(c)?.at||[62,5,p[2]],a=Math.atan2(to[0]-lens[0],to[2]-lens[2])-Math.atan2(p[0]-lens[0],p[2]-lens[2])
 return Math.min(1,Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))/.7)
}
