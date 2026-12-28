// How much light is left in the shade of a stand, and what a roof of cloth hands on.
//
// Eleven photographs of rings, courts and paddocks (notes.md of the department, slice 12):
// in the picture shade lies 23 to 67 steps of lightness under the sun beside it, the
// middle one 59, and it is a little cooler and never blue-black. Before the film that is
// a tenth to two fifths of the light in the sun. A clear sky alone gives a sixth.
import * as T from 'three'
import type {Course} from '../../content/courses'
import {stops} from '../../content/circuit'
import {rigFor} from '../photo-sky'
import {illumination} from '../venue/illumination'
import {onVenue} from '../venue/parts'
import {ringOnly} from './nightfall'

export const limits=[.10,.42] as const
// White cloth lets an eighth of the sun through, and what the lit sand throws up against
// it comes back down, warm. Iron and tiles let nothing through.
export const through:Record<string,number>={miami:.20,mexico:.18,rio:.14}
const clothOf=(c:Course)=>c.mode===1||c.mode===2||c.land?0:through[stops[c.circuit?.site??0].place??'']??0
export function shadeOf(c:Course){
 const rig=rigFor(c),axis=illumination(c).sun,sun=rig.sun*axis.y/axis.length(),cloth=clothOf(c)
 return sun>.6?{left:(rig.sky+cloth*sun)/(rig.sky+sun),cloth}:undefined
}
// A ring of the tour. Across the country and at home the pair rides past what stands anywhere.
export const shutRing=(c:Course)=>(c.mode===0||c.mode===3)&&!c.land&&!c.home&&!!stops[c.circuit?.site??0].place
onVenue('shade',({scene,course,low})=>{
 const cloth=clothOf(course),far=scene.getObjectByName('Distant shadow') as T.DirectionalLight|undefined
 if(low||!far)return
 // The closer map stands round the pair, the distant one holds every tree and every roof. What stands outside
 // the ring was drawn into both: eighteen calls in each picture, for nothing anyone could see.
 if(cloth||shutRing(course))ringOnly(scene)
 // The closer map would lay a roof of cloth over the ring once more, and as black as before.
 if(cloth)far.shadow.intensity=Math.min(far.shadow.intensity,1-cloth)
 return undefined
})
