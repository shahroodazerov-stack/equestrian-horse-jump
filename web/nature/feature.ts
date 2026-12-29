// What the countryside adds to every place: water that answers to the horse, and holes
// that are as deep as he made them.
import * as T from 'three'
import {onVenue} from '../venue/parts'
import {worldModule} from '../physics/module'
import {depthOf,type Splash} from '../physics/water'
import {sandOf} from './arena-sand'
import {lay,living,rested} from './living-water'
import {livingPools} from './living-shaders'
import {runOf} from './run-of'
import {turfHoles} from './turf-holes'
import {plunging} from './plunge'
import './brushed' // leaves, dust and splinters of a fence that he touched
import './left-sods' // what the horses before him tore out of the lawn
import './long-grass' // what the mower leaves along boards and hedges
import './box-people' // the starter, his official and the groom at the start box

onVenue('living water',({scene,course,low})=>{
 rested()
 if(course.mode===1||!depthOf(course))return
 livingPools(scene)
 const near=scene.getObjectByName('River around the horse') as T.Mesh|undefined,flung=scene.getObjectByName('Thrown footing')
 if(flung)flung.userData.records=()=>!!worldModule()
 return {
  update(s,_cam,rails){
   const water=runOf(rails)?.water,there=lay(water,s[0],low)
   if(near){near.visible=there;if(there)near.userData.settle(living.liveAt.value.x,living.liveAt.value.y)}
   // In the country the whole splash is thrown by plunge.ts.
   if(water&&!course.land)(flung?.userData.pour as ((all:readonly Splash[],tick:number)=>void)|undefined)?.(water.splashes,s[0])
  },
  clear:rested,dispose:rested
 }
})
onVenue('plunge',({scene,course,low,sun})=>{
 const thrown=course.land?plunging(scene,course,low,sun):undefined
 return thrown&&{update:(s,cam,rails)=>thrown.update(s,cam,runOf(rails)),dispose:thrown.dispose}
})
// Performance keeps its painted prints.
onVenue('holes',({scene,course,low,sun})=>{
 if(course.mode===1||low||!worldModule())return
 const floor=(scene.getObjectByName('Competition surface') as T.Mesh|undefined)?.material as T.Material|undefined,sand=floor&&sandOf(floor)
 if(sand){sand.told=true;return {update(s,_cam,rails){const run=runOf(rails);if(run)sand.follow(run.ground,s[0])}}}
 if(floor)return
 const holes=turfHoles(scene,course,sun),old=['Fore impressions','Hind impressions','Divots'].flatMap(n=>scene.getObjectByName(n)??[])
 return {update(s,_cam,rails){const run=runOf(rails);for(const o of old)o.visible=!run;holes.mesh.visible=!!run;if(run)holes.follow(run.ground,s[0])},clear(){holes.clear()}}
})
