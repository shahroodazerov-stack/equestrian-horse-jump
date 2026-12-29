import {onVenue} from '../venue/parts'
import {worldModule} from '../physics/module'
import {runOf} from '../nature/run-of'
import type {Ground} from '../physics/ground'
import type {Impression} from '../footing'
import {clods} from './clods'

// What his hoofs throw up and leave lying behind him. Dressage has no jumps and no thrust that tears the ground.
onVenue('clods',({scene,course,low,sun})=>{
 if(course.mode===1||!worldModule())return
 const all=clods(scene,course,low,sun),flung=scene.getObjectByName('Thrown footing');let ground:Ground|undefined
 // The litres that a step tore loose, for grains and dust. The print is one of the newest.
 if(flung)flung.userData.lost=(m:Impression)=>{for(let g=ground,k=(g?.count??0)-1,n=0;g&&k>=0&&n<24;k--,n++){const p=g.print(k);if(p.limb===m.limb&&Math.abs(p.from-m.tick)<5)return p.to?p.litres:undefined}}
 return {update(s,_cam,rails){ground=runOf(rails)?.ground;all.lay(s[1],-s[2]);all.update(ground,s[0])},clear:all.clear,dispose:all.dispose}
})
