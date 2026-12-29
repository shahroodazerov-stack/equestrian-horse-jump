import type {Material,Mesh} from 'three'
import {onVenue} from '../venue/parts'
import {worldModule} from '../physics/module'
import {runOf} from '../nature/run-of'
import type {Ground} from '../physics/ground'
import type {Impression} from '../footing'
import {clods} from './clods'
import {sandOf} from '../nature/arena-sand'
import type {Rails} from '../rail-motion'
import type {Thud} from '../thrown'
import {thudsAt,type Fell} from './thuds'

// What his hoofs throw up and leave lying behind him. Dressage has no jumps and no thrust that tears the ground.
onVenue('clods',({scene,course,low,sun})=>{
 if(course.mode===1||!worldModule())return
 const all=clods(scene,course,low,sun),flung=scene.getObjectByName('Thrown footing');let ground:Ground|undefined
 // The litres that a step tore loose, for grains and dust. The print is one of the newest.
 if(flung)flung.userData.lost=(m:Impression)=>{for(let g=ground,k=(g?.count??0)-1,n=0;g&&k>=0&&n<24;k--,n++){const p=g.print(k);if(p.limb===m.limb&&Math.abs(p.from-m.tick)<5)return p.to?p.litres:undefined}}
 return {update(s,_cam,rails,late=0){ground=runOf(rails)?.ground;all.lay(s[1],-s[2]);all.update(ground,s[0]+late)},clear:all.clear,dispose:all.dispose}
})

// And what the poles do to it as they come down.
onVenue('thuds',({scene,course})=>{
 if(course.mode!==0&&course.mode!==3)return
 const mesh=scene.getObjectByName('Thrown footing'),material=(scene.getObjectByName('Competition surface') as Mesh|undefined)?.material as Material|undefined
 let all:Fell[]=[],of:Rails|undefined,seen=0
 return {update(s,_cam,rails){
  // Two who ride side by side each have fences of their own. The view shows both and keeps no blows (web/view/side-by-side.ts).
  if(!rails?.knocks)return
  if(rails!==of){all=[];of=rails;seen=0;if(material)sandOf(material)?.trough(all)}
  const tick=Math.floor(s[0]);if(tick===seen)return
  if(tick<seen)all=all.filter(q=>q.tick<=tick)
  else for(let t=seen+1;t<=tick;t++)all.push(...thudsAt(rails,course,t,all))
  for(let i=all.length-1;i>=0&&tick-all[i].tick<90;i--)(mesh?.userData.thud as ((q:Thud)=>void)|undefined)?.(all[i])
  seen=tick;if(material)sandOf(material)?.trough(all.filter(q=>q.deep))
 },clear(){all=[];of=undefined}}
})
