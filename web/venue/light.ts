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
import type {Show} from '../arena/real/rig'
import {lampRig} from '../engine/render/lamps'
import {hallLight} from '../hall-light'
import {bank,nightfall} from '../light/nightfall'
import {veilOf} from '../light/places'
import {nearAir} from '../light/air'
import {highFrom,shareSun,softRadius} from '../sun-shadow'
import {followSun,splitStaticShadows} from '../sun'
import {illumination} from './illumination'
type Measured=ReturnType<typeof lightVenue>|undefined
export function venueLight(sc:T.Scene,c:Course,o:{measured:Measured,light:ReturnType<typeof illumination>,sand:boolean,low:boolean,rich:boolean,fords:{ford?:T.MeshStandardMaterial}[],finish?:()=>void,show?:Show}){
 if(o.show)return showLight(sc,o.show,o)

 const {measured,light}=o
 // Separate hard summer sun from cooler diffuse light. Limit the
 // adjustment to the three open-air midday rings.
 const site=stops[c.circuit?.site??0]
 const noon=(c.mode===0||c.mode===3)&&!c.night&&['athens','cable','harbour'].includes(site.scene)
 const indoor=site.scene==='hall'
 const glass=site.scene==='glass'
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
 // 2048 over a 28m window gives 1.37 cm/texel (~9 texels per hoof) at 2.25x lower fill & 10.5 MB less VRAM than 3072.
 main.castShadow=true;main.shadow.mapSize.setScalar(o.low?512:o.rich?2048:1536);Object.assign(main.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:.5,far:98})
 // Cap distant shadow VRAM cleanly: cross-country double-buffers two moving sheets (2048x2 = 16.8 MB vs 67.1 MB),
 // and static outdoor arenas stay crisp at <= 3072 (18.9 MB vs 33.6 MB) with world-space blur radius preserved.
 if(measured?.distant){
  const far=measured.distant.light.shadow,was=far.mapSize.x
  const cap=c.mode===2?(o.low?1536:2048):(o.low?1536:3072)
  if(was>cap){
   far.mapSize.setScalar(cap)
   if(far.radius>=highFrom)far.radius=highFrom+(far.radius-highFrom)*cap/was
  }
 }
 // At night the key is one of the masts, with the same shadow as the others.
 const track=(sc.userData.lampShadows||sc.userData.twoMasts)&&o.rich?bank(sc,main,light.sun):followSun(main,c.mode===1?21:31,light.sun)
 if(indoor)main.shadow.intensity=.71
 main.shadow.normalBias=.012;main.shadow.bias=-.00019
 // Behind cloud the shadow is soft, and that of a stand or a tree with it.
 const veil=measured&&!o.low?veilOf(c):0
 if(veil){
  main.shadow.radius=softRadius(veil,main.shadow.camera)
  const far=measured!.distant.light.shadow
  if(far.radius<highFrom)far.radius=highFrom+Math.min(9,2.2*veil*far.mapSize.x/(far.camera.right-far.camera.left))
 }
 let split=false
 const sun=(x:number,y:number,z:number)=>{
  if(!split){
   split=true
   const far=measured?.distant?.light
   if(far&&!glass&&far.shadow.intensity>=.55){
    splitStaticShadows(sc,{hasFar:true,glass,xc:c.mode===2,land:!!c.land})
   }
  }
  track(x,y,z)
 }
 return {main,sun}
}
// A hall in a show: as many lamps as hang there, and one shadow for all of them that ends with the ring.
function showLight(sc:T.Scene,show:Show,o:{low:boolean,rich:boolean,finish?:()=>void}){
 // The card keeps the shaders of this evening for the next place, so they are those of a day from the start.
 shareSun();nearAir()
 const {key,fill}=show,from=new T.Vector3(...key.from).normalize(),main=new T.DirectionalLight(key.colour??0xffffff,key.power)
 const ring=show.ring??[18,37],rig=lampRig(sc,show.lamps,{ground:show.ground,ring,box:show.room})
 if(key.ring)rig?.within(...key.ring)
 sc.add(main,main.target,new T.HemisphereLight(fill.sky,fill.ground,fill.power))
 sc.environment=hallLight(false);sc.environmentIntensity=show.mirror??.1
 sc.userData.exposure=show.exposure;sc.userData.most=show.most
 if(show.black)sc.userData.punch=[.3,-show.black]
 o.finish?.()
 sc.fog=new T.FogExp2(show.fog?.colour??0x050507,show.fog?.density??.0012)
 main.castShadow=true;main.shadow.mapSize.setScalar(o.low?512:o.rich?2048:1536);Object.assign(main.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:12,far:76})
 main.shadow.intensity=key.shadow??.6;main.shadow.radius=o.low?2:softRadius(key.soft??.15,main.shadow.camera);main.shadow.normalBias=.012;main.shadow.bias=-.00019
 const track=followSun(main,31,from.multiplyScalar(44))
 const hallRing:readonly [number,number,number]=key.ring??[ring[0],ring[1],ring[1]]
 let split=false
 const sun=(x:number,y:number,z:number)=>{
  if(!split){split=true;splitStaticShadows(sc,{hasFar:false,hallRing})}
  track(x,y,z)
 }
 return {main,sun}
}
