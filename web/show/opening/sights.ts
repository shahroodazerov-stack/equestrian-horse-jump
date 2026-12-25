// What a place is known for, as the lens sees it from inside the ring: the point behind
// the rider when he greets the jury. Metres in the scene, `tall` and `half` are its height
// and half its width. A place without a row here has its fullest stand behind him.
import type {Course} from '../../../content/courses'
import {stops} from '../../../content/circuit'
import {floorAt,floorOf} from '../../../content/small'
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
// How far beside what the place is known for somebody stands in the picture of a lens, from 0,
// right in front of it, to 1. Where nothing is known it is the stand on the long side.
export function beside(c:Course,lens:At,p:readonly number[]){
 const to=sightOf(c)?.at||[62,5,p[2]],a=Math.atan2(to[0]-lens[0],to[2]-lens[2])-Math.atan2(p[0]-lens[0],p[2]-lens[2])
 return Math.min(1,Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))/.7)
}
