import {drawable} from '../view/drawable'
// The photograph of the wood and the hills, the one that stands behind the field of
// the yard. web/yard/barn/meadow-set.ts lights it again for the hour.
let image:HTMLImageElement|undefined,going:Promise<void>|undefined
export const loadWood=()=>going??=(async()=>{const i=new Image();i.src='./stable/wood.webp';await drawable(i);image=i})().catch(e=>{going=undefined;throw e})
export const wood=()=>image
