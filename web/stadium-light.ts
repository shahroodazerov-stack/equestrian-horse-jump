import {floorFill} from './ground-light'
import {terrainLight} from './sky-probe'
import {athensLight} from './athens-light'
import {hallLight} from './hall-light'
import * as T from 'three'
import {stops} from '../content/circuit'
import type {Course} from '../content/courses'

// Lighting for the two halls and for floodlit nights. Every venue under an
// open sky takes its light from the photographed sky in daylit.ts.
export function fieldLight(scene:T.Scene,c:Course,pos:T.Vector3){
 if(c.mode===1||c.mode===2){
  const sky=scene.children.find((o):o is T.Group=>o instanceof T.Group&&o.userData.horizon)
  const fill=scene.children.find((o):o is T.HemisphereLight=>o instanceof T.HemisphereLight)
  if(!sky||!fill||c.night)return
  scene.environment=terrainLight(sky,c.mode===1,pos)
  scene.environmentIntensity=.59
  fill.intensity*=.74
  return
 }
 const which=stops[c.circuit?.site??0].scene
 // Vision control opens the iris under lamps until white boards sit just
 // below clipping.
 scene.userData.exposure=which==='hall'?1.75:which==='glass'?1.2:c.night?1.7:1
 if(which==='glass'||which==='hall'){
  const glass=which==='glass'
  const sky=scene.children.find((o):o is T.HemisphereLight=>o instanceof T.HemisphereLight)
  if(!sky)return
  scene.environment=hallLight(glass)
  scene.environmentIntensity=glass?.31:.394
  sky.intensity*=glass?.50:.48
  return
 }
 if(c.night&&stops[c.circuit?.site??0].place==='athens'){
  const sky=scene.children.find((o):o is T.HemisphereLight=>o instanceof T.HemisphereLight)
  if(!sky)return
  scene.environment=athensLight(!!c.circuit?.sand)
  scene.environmentIntensity=.64
  sky.intensity*=.52
  return
 }
 if(c.night)return
 // The photographed sky could not be loaded. A plain hemisphere has to do.
 const late=['alpine','villa','royal'].includes(which)
 const sky=scene.children.find((o):o is T.HemisphereLight=>o instanceof T.HemisphereLight)
 sky?.groundColor.copy(floorFill(c.circuit?.site??0,!!c.circuit?.sand,late))
}
