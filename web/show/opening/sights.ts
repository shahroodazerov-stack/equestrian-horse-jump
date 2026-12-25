// What a place is known for, as the lens sees it from inside the ring: the point behind
// the rider when he greets the jury. Metres in the scene, `tall` and `half` are its height
// and half its width. A place without a row here has its fullest stand behind him.
import type {Course} from '../../../content/courses'
import {stops} from '../../../content/circuit'
import {floorAt} from '../../../content/small'
import type {At} from '../replay/stock'
export type Sight={at:At,tall:number,half:number}
const sights:Record<string,Sight>={
 // The stair of the Grand Palais, with the red carpet between its two arms.
 Paris:{at:[0,5,-floorAt(5).north-10],tall:13,half:15}
}
export const sightOf=(site:number):Sight|undefined=>sights[stops[site]?.city??'']
// How far beside what the place is known for somebody stands in the picture of a lens, from 0,
// right in front of it, to 1. Where nothing is known it is the stand on the long side.
export function beside(c:Course,lens:At,p:readonly number[]){
 const to=c.circuit&&sightOf(c.circuit.site)?.at||[62,5,p[2]],a=Math.atan2(to[0]-lens[0],to[2]-lens[2])-Math.atan2(p[0]-lens[0],p[2]-lens[2])
 return Math.min(1,Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))/.7)
}
