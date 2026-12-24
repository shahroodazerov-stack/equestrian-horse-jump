// The lamps and the haze of a venue: sun or floodlights, fill, rim and shadow.
import * as T from 'three'
import {stops} from '../../content/circuit'
import type {Course} from '../../content/courses'
import {bridgeFill,bridgeRim} from '../bridge-light'
import type {lightVenue} from '../daylit'
import {bankAxis} from '../floodlights'
import {fordLight} from '../ford'
import {fieldTrees} from '../groves'
import {fieldLight} from '../stadium-light'
import {bankShade,lampNear,nightfall} from '../light/nightfall'
import {veilOf} from '../light/places'
import {highFrom,softRadius} from '../sun-shadow'
import {followSun} from '../sun'
import {illumination} from './illumination'
type Measured=ReturnType<typeof lightVenue>|undefined
export function venueLight(sc:T.Scene,c:Course,o:{measured:Measured,light:ReturnType<typeof illumination>,sand:boolean,low:boolean,rich:boolean,fords:{ford?:T.MeshStandardMaterial}[],finish?:()=>void}){
 const {measured,light}=o
 // Separate hard summer sun from cooler diffuse light. Limit the
 // adjustment to the three open-air midday rings.
 const noon=(c.mode===0||c.mode===3)&&!c.night&&['athens','cable','harbour'].includes(stops[c.circuit?.site??0].scene)
 const indoor=stops[c.circuit?.site??0].scene==='hall'
 const main=measured?.sun??new T.DirectionalLight(indoor?0xf5f6ff:noon?0xfff0d8:light.key,indoor?1.09:c.night?2.42:light.soft?1.68:light.late?3.46:noon?4.04:2.88)
 if(!measured)sc.add(main,main.target,new T.HemisphereLight(noon?0xb9d9ff:light.fill,o.sand?0xffdfbe:0xd4c7a6,indoor?1.35:c.night?1.21:light.soft?2.05:noon?1.22:1.47))
 const rim=new T.DirectionalLight(indoor?0xffefdb:c.night?0xfff2cf:0xfff4d6,indoor?1.04:c.night?1.61:noon?.34:.7)
 if(measured){/* The photograph supplies all of the fill. */}
 else if(indoor){
  rim.position.copy(bridgeFill())
  const side=new T.DirectionalLight(0xe5f0ff,1.31)
  side.position.copy(bridgeRim())
  sc.add(side)
 }else if(c.night)rim.position.copy(bankAxis(-1,1))
 else rim.position.set(-light.sun.x,7,-light.sun.z*.46)
 if(!measured){sc.add(rim);fieldLight(sc,c,light.sun)}
 if(c.mode===2&&!c.land&&sc.environment instanceof T.DataTexture){
  const daylight=sc.environment
  o.fords.forEach(({ford},i)=>{
   if(!ford)return
   const reflected=fordLight(daylight,c.g[i],fieldTrees())
   ford.envMap=reflected
   ford.addEventListener('dispose',()=>reflected.dispose())
  })
 }
 if(c.mode===2&&c.land&&measured)sc.fog=measured.fog
 o.finish?.()
 sc.fog=measured?.fog??nightfall(sc,c,main,rim,o.rich)??new T.FogExp2(c.mode===2?0xb4cade:noon?0xc1d4e6:light.fog,c.night?.0042:light.late?.00235:noon?.00271:.00185)
 main.castShadow=true;main.shadow.mapSize.setScalar(o.low?512:o.rich?3072:1536);Object.assign(main.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:sc.userData.lampShadows||sc.userData.twoMasts?lampNear:.5,far:98})
 const sun=followSun(main,c.mode===1?21:31,light.sun)
 if(indoor)main.shadow.intensity=.71
 main.shadow.normalBias=.012;main.shadow.bias=-.00019
 if((sc.userData.lampShadows||sc.userData.twoMasts)&&o.rich)main.shadow.radius=softRadius(bankShade.wide,main.shadow.camera)
 // Behind cloud the shadow is soft, and that of a stand or a tree with it.
 const veil=measured&&!o.low?veilOf(c):0
 if(veil){
  main.shadow.radius=softRadius(veil,main.shadow.camera)
  const far=measured!.distant.light.shadow
  if(far.radius<highFrom)far.radius=highFrom+Math.min(9,2.2*veil*far.mapSize.x/(far.camera.right-far.camera.left))
 }
 return {main,sun}
}
