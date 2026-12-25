// What a place is known for, as the lens sees it from inside the ring: the point behind
// the rider when he greets the jury. Metres in the scene, `tall` and `half` are its height
// and half its width. A place without a row here has its fullest stand behind him.
import {stops} from '../../../content/circuit'
import type {At} from '../replay/stock'
export type Sight={at:At,tall:number,half:number}
const sights:Record<string,Sight>={
 // The stair of the Grand Palais, with the red carpet between its two arms.
 Paris:{at:[0,5,-69],tall:13,half:15}
}
export const sightOf=(site:number):Sight|undefined=>sights[stops[site]?.city??'']
