// The weather of a ride in a venue: which surfaces get wet, and how wet they
// are at this moment. A dry ride builds and changes nothing here.
import type * as T from 'three'
import {weather as trodden} from '../nature/track'
import {onVenue} from '../venue/parts'
import {conditionsOf,weather,weatherAt} from './conditions'
import {soak,soakFor,soakWith,type Kind} from './soak'

onVenue('wet',({scene,course,low})=>{
 const wet=soakFor(course,low)
 const skin=(name:string,kind:Kind)=>{const o=scene.getObjectByName(name) as T.Mesh|undefined;if(o)soak(o.material as T.Material,kind)}
 if(!course.land)skin('Competition surface',course.circuit?.sand||course.mode===1?'sand':'turf')
 skin('Standing blades','foliage');skin('Distant blades','foliage')
 // The track through a landscape draws its own mud and puddles.
 trodden.value.x=0
 if(!wet)return
 const w=conditionsOf(course),now=weather()
 return {update:s=>{
  const seconds=s[0]/120
  weatherAt(w,seconds,now);soakWith(now,seconds);trodden.value.x=now.wet
 }}
})
