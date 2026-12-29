// The weather of a ride in a venue: which surfaces get wet, and how wet they
// are at this moment. A dry ride builds and changes nothing here.
import type * as T from 'three'
import {bole,canopy,cut,gaps,sap} from '../near-trees'
import {bed,lamplit} from '../arena/planters-leaves'
import {weather as trodden} from '../nature/track'
import {onVenue} from '../venue/parts'
import {stops} from '../../content/circuit'
import './contact'
import {eased} from './nooks'
import './shade'
import './bounce'
import './lawn'
import {driftSky} from './drift'
import {conditionsOf,dry,everWet,weather,weatherAt,wetAt} from './conditions'
import {lowMist} from './low-mist'
import {floods} from './floods'
import {moodFor} from './moods'
import {show} from './nightfall'
import {dampOf,sandAt,turfTone} from './places'
import {puddles} from './puddles'
import {footingHue} from '../wear'
import {palace} from './palace'
import {rainfall} from './rain'
import {driftClouds,turnLight} from './turn'
import {soak,soakFor,soakWith,sunOnWet,wetBy,type Kind} from './soak'

onVenue('mood',({scene,course})=>{
 const mood=scene.userData.mood=moodFor(course);canopy.value.fromArray(mood?.canopy??[1,1,1,0]);gaps.value.fromArray(mood?.gaps??[1,1]);cut.value.fromArray(mood?.cut??[0,0]);sap.value.fromArray(mood?.sap??[1,1,1]);bole.value=mood?.bole??1;eased.value=mood?.nook??1;bed.value.fromArray(mood?.bed??(mood?.film?[1.5,1.4,1.3]:mood?.canopy?[4,3,1.8]:[1,1,1]));lamplit.value.fromArray(course.night&&floods[stops[course.circuit?.site??-1]?.place??'']?.leaf||[1,1,1])
 const floor=(scene.getObjectByName('Competition surface') as T.Mesh|undefined)?.material as T.MeshStandardMaterial|undefined
 footingHue.value.setScalar(1)
 if(floor&&(course.circuit?.sand||course.mode===1)){const own=sandAt(course),most=.2126*own[0]+.7152*own[1]+.0722*own[2];floor.color.setRGB(...own);footingHue.value.set(...own).divideScalar(most)}
 else if(floor&&(course.mode===0||course.mode===3)&&!course.land)floor.color.setRGB(...turfTone)
 return undefined
})
// The house lights go down in Geneva, and Doha switches its lamps on.
onVenue('night',({scene,course,low})=>show(scene,course,low))
// Paris from three in the afternoon to the prize-giving at eight.
onVenue('palace',({scene,course,sun,rich})=>palace(scene,course,sun,rich))
// Shadows of clouds drift over the place, wherever a photographed sky lights it.
onVenue('clouds',({scene,course})=>{
 const light=scene.getObjectByName('Distant shadow') as T.DirectionalLight|undefined,drift=light&&driftClouds(light,course)
 drift?.(0)
 return drift&&{update:s=>drift(s[0]/120)}
})
// And the clouds that throw them drift as well.
onVenue('drift',({scene,course})=>{
 const drift=driftSky(scene,course);drift?.(0)
 return drift&&{update:s=>drift(s[0]/120)}
})
// Mist in the low ground.
onVenue('mist',({scene,course})=>lowMist(scene,course))
// A shower that comes or goes during the ride takes the light with it.
onVenue('turn',({scene,course,sun})=>{
 const turn=turnLight(scene,course,sun)
 return turn&&{update:s=>turn.update(s[0]/120),dispose:turn.dispose}
})
onVenue('wet',({scene,course,low,sun})=>{
 // Some places are still damp from the night. The horse feels nothing of it.
 const damp=dampOf(course),own=conditionsOf(course),dew=damp>own.wet&&!own.wet&&!own.rain&&!own.change?.rain,wet=soakFor(damp>own.wet?{...course,conditions:{...(course.conditions??dry),wet:damp}}:course,low,undefined,dew)
 const skin=(name:string,kind:Kind)=>{const o=scene.getObjectByName(name) as T.Mesh|undefined;if(o)soak(o.material as T.Material,kind)}
 if(!course.land)skin('Competition surface',course.circuit?.sand||course.mode===1?'sand':'turf')
 skin('Standing blades','foliage');skin('Distant blades','foliage')
 // The track through a landscape draws its own mud and puddles.
 trodden.value.x=0
 // Hooves throw up what the weather made of the ground. Dew is not enough for that.
 wetBy(everWet(own)?tick=>wetAt(own,tick/120):undefined)
 if(!wet)return
 // Only rain draws the place a second time for its puddles. Where the ground is damp from the
 // night they show the sky and the stands, which every material has already.
 const w=own,now=weather(),floor=course.land||low?undefined:scene.getObjectByName('Competition surface') as T.Mesh|undefined,mirror=floor&&everWet(own)?puddles(scene,floor):undefined
 return {dispose:()=>mirror?.dispose(),update:s=>{
  const seconds=s[0]/120
  weatherAt(w,seconds,now);now.wet=Math.max(now.wet,damp);soakWith(now,seconds);sunOnWet(course.night?.18:(sun.intensity-1)/4);trodden.value.x=now.wet;trodden.value.z=now.rain
 }}
})
onVenue('rain',({scene,course,low,sun})=>rainfall(scene,course,low,sun))
