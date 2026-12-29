// Outdoor venues are lit by two things only: a sun that casts shadows
// and the photographed sky. Both are measured in the same units, so the
// ratio between a sunlit and a shaded flank matches a real afternoon.
import * as T from 'three'
import type {Course} from '../content/courses'
import {floorOf} from '../content/small'
import {plate,rigFor,skyProbe,diffuseProbe,horizonColour,skyLevel,standLine,shareDiffuse,type Plate,type Rig} from './photo-sky'
import {illumination} from './venue'
import {treeLine} from './home/light'
import {distantSun,highFrom,shadeFar,shareSun,shadeOver,tallRadius,towered} from './sun-shadow'
import {nearAir,veiled} from './light/air'
import {spotFor} from './light/places'
import {stops} from '../content/circuit'
import {biomes} from './wild-lands'

export type Photo={plate:Plate,rig:Rig}
export function photographed(c:Course):Photo|undefined{
 if(stops[c.circuit?.site??0].scene==='hall')return
 const p=plate(c,illumination(c).sun)
 return p&&{plate:p,rig:rigFor(c)}
}
// Seen from under a roof, paths, boards and people dilute the green.
export const turf:[number,number,number]=[.094,.106,.062]
const sand:[number,number,number]=[.38,.332,.27],show:[number,number,number]=[.36,.346,.318],dry:[number,number,number]=[.15,.135,.065]

// Open country as a white fence in the shade sees it. Green leaves are a part of it: dry stalks,
// soil and dung lie between them, and the blades mirror the sky flat over the ground. The green
// of the map alone, 2.4 parts to one of red in Kentucky, made mint of every white board.
export function openLand(id:NonNullable<Course['land']>){
 const {rich,pale}=biomes[id],leaves=new T.Color(rich),bright=(v:readonly number[])=>.2126*v[0]+.7152*v[1]+.0722*v[2],power=bright(leaves.toArray())*.62
 const mixed=leaves.lerp(new T.Color(pale),.5).toArray(),to=power/bright(turf),of=power/bright(mixed)
 const c=turf.map((v,i)=>.25*mixed[i]*of+.75*v*to+.035) as [number,number,number],k=power/bright(c)
 return c.map(v=>v*k) as [number,number,number]
}

// What the ground of a place gives back of the light.
export const groundOf=(c:Course):[number,number,number]=>c.land?openLand(c.land):c.mode===2?dry:c.mode===1||c.circuit?.sand?stops[c.circuit?.site??0].scene==='glass'?show:sand:turf
// What horse and stands see around them, and the light on open ground.
export function surroundOf(c:Course,{plate:p,rig}:Photo){
 const axis=illumination(c).sun.clone().normalize()
 const floor=groundOf(c)
 const total=rig.sun*axis.y+rig.sky
 const surround=skyProbe(p,rig,axis,{ground:floor,total,...(c.home?{stands:treeLine,crowd:[.045,.060,.030]}:{stands:standLine(c),crowd:spotFor(c)?.round})})
 return {axis,total,surround}
}

export function lightVenue(sc:T.Scene,c:Course,{plate:p,rig}:Photo,low:boolean,rich:boolean){
 shareDiffuse();shareSun();nearAir()
 const {axis,total,surround}=surroundOf(c,{plate:p,rig})
 sc.environment=surround;sc.environmentIntensity=1
 sc.add(diffuseProbe(surround,1))
 const sun=new T.DirectionalLight(new T.Color(...rig.tint),rig.sun)
 sc.add(sun,sun.target)
 const xc=c.mode===2,dress=c.mode===1
 const wide=!low&&!xc&&!dress&&!!stops[c.circuit?.site??0].place
 const reach={...shadeOver(floorOf(c).north),mx:0,...wide?shadeFar[stops[c.circuit?.site??0].place!]:undefined};sc.userData.shadeReach=reach
 const distant=distantSun(sc,axis,low?1536:rich?4096:wide?3072:2048,xc?{x:85,z:85,mid:0,moving:true}:dress?{x:42,z:62,mid:-30,moving:false}:wide?{...reach,moving:false}:{x:74,z:88,mid:0,moving:false})
 if(rig.sun<1.2)distant.light.shadow.radius=3
 else if(rich&&!xc&&!dress&&towered.has(stops[c.circuit?.site??0].place??''))distant.light.shadow.radius=tallRadius(distant.light.shadow.camera)
 // Ribs and glass bars, 35 metres up.
 if(!low&&stops[c.circuit?.site??0].scene==='glass'){const s=distant.light.shadow;s.radius=highFrom+.17*s.mapSize.x/(s.camera.right-s.camera.left)}
 // Far things fade into the sky that the picture shows, so the air is as light as that.
 const air=rig.blue?horizonColour(p,skyLevel(p,axis,rig),rig.relief):horizonColour(p,rig.sky)
 // Where the haze is taken out of the sky (web/photo-sky.ts), it is not left in the air before the woods either.
 if(rig.clear){const L=.2126*air.r+.7152*air.g+.0722*air.b;air.lerp(new T.Color(.97*L*1.22,L*1.22,1.12*L*1.22),rig.clear*.9)}
 // With the sun in it, it is the colour of cream.
 if(rig.milky)air.setRGB(1.0,1.02,.88).multiplyScalar((.2126*horizonColour(p,skyLevel(p,axis,rig),rig.relief).r+.7152*horizonColour(p,skyLevel(p,axis,rig),rig.relief).g+.0722*horizonColour(p,skyLevel(p,axis,rig),rig.relief).b)*.86)
 // The sun is down: what hangs over the land is as dark as the land.
 if(rig.dusk)air.multiplyScalar(.40)
 sc.userData.exposure=rig.exposure
 // Beams between trees and stands need a low sun and moist air. Without both there are none.
 if(rig.disc&&rig.sun>2&&axis.y<.42&&rig.haze>.0004)sc.userData.shafts={sun:axis,key:new T.Vector3(...rig.tint).multiplyScalar(rig.sun*(.006+.012*Math.max(0,1-axis.y*1.6))*Math.min(1.5,.55+rig.haze*320))}
 // Mean radiance of open sky, used to rate the light in crevices.
 sc.userData.ambient=rig.sky/Math.PI
 // Unlit scenery stores its colour under a white of one.
 sc.userData.white=total/Math.PI
 return {sun,distant,fog:new T.FogExp2(air,rig.dusk?10+rig.haze:xc||dress?rig.haze:veiled(rig.haze,rig.milky))}
}
export function exposeUnlit(sc:T.Scene){
 const white=sc.userData.white as number|undefined
 if(!white)return
 const seen=new Set<T.Material>()
 sc.traverse(o=>{
  if(!(o instanceof T.Mesh||o instanceof T.Sprite))return
  seen.add(o.material as T.Material)
 })
 exposed(seen,sc)
}
// The same for things that come into a finished place.
export function exposed(materials:Iterable<T.Material>,sc:T.Scene){
 const white=sc.userData.white as number|undefined
 if(white)for(const m of materials)if(!m.userData.emitter&&(m instanceof T.MeshBasicMaterial||m instanceof T.SpriteMaterial)){
  // One that stays for the next place starts from its own colour each time.
  if(m.userData.kept)m.color.copy(m.userData.plain??=m.color.clone())
  m.color.multiplyScalar(white)
 }
}
