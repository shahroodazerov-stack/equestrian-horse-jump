// How light a lawn is under the sun. In the films of the shows it has a lightness of 44 to 56 and is olive, from
// wherever the lens looks. Ours lay between 34 and 73: against the sun every blade glows (web/nature/show-turf.ts,
// web/lawn.ts), and with the sun in the back of the lens the same grass was darker than its own shade in a film.
// A real sward is thick and matted, and a leaf that glows stands before others that do not. So the light of the sun
// on it gives way where one looks towards the sun, and there is more of it where one looks away. Ground and blades
// get it in the same way, or a rug lies round the horse. What the sky gives stays, and with it the shade.
import * as T from 'three'
import {stops} from '../../content/circuit'
import type {Course} from '../../content/courses'
import {onVenue} from '../venue/parts'
import {lastLight} from './contact'

type Three=[number,number,number]
export type Lawn={
 toward:Three                      // times the sun on it, for a lens that looks towards the sun
 away:Three                        // and for one that has the sun in its back. From above it is the middle of both
 shade:number                      // times the light from all around
 tips:number                       // how much of the sun the upper half of a blade keeps
}
// red: how much of the red of that sun is left, where a lawn is greener in the pictures than its paint makes it, or more yellow.
const row=(sun:number,shade=1.1,red=1):Lawn=>({toward:[.50*sun*red,.50*sun,.60*sun],away:[1.42*sun*red,1.36*sun,1.36*sun],shade,tips:.70})
// Aachen is seen against the sun from the side; Dublin, Hickstead and Hamburg lie under bright stands and cloud, for which
// the lens closes a little.
// Under a high sun every level thing gets half as much light again as under one of thirty degrees: Aachen and Calgary give way to that.
export const lawns:Record<string,Lawn>={
 aachen:row(1.30,1.15,1.14),
 calgary:row(1.25,1.1,1.28),
 stgallen:row(1.12,1.1,1.22),
 hamburg:row(1.05,1.5,1.21),
 labaule:row(1.22,1.15,1.12),
 mexico:row(1.2,1.15,1.05),
 cascais:row(1.14,1.1,1.05),
 vejer:{toward:[.92,.97,1.05],away:[1.42,1.45,1.55],shade:1.1,tips:.70},
 dublin:row(1.18,1.15,.98),
 hickstead:row(1.25,1.1,1.25),
 falsterbo:row(1)
}
export const between=(a:number)=>{const t=Math.min(1,Math.max(0,(a+.9)/1.6));return t*t*(3-2*t)}
// Only under the sun of a day. Lamps and the last sun have been set with the paint as it is.
export const lawnFor=(c:Course):Lawn|undefined=>c.mode===1||c.mode===2||c.land||c.home||c.night||!c.circuit||c.circuit.sand||c.circuit.floodlights||c.circuit.hour==='evening'?undefined:lawns[stops[c.circuit.site].place??'']
export const lawnLight={lawnToward:{value:new T.Vector3(1,1,1)},lawnAway:{value:new T.Vector3(1,1,1)},lawnRest:{value:new T.Vector2(1,1)}}
// The share of the sun that a lens gets from it from the side, for sums without a picture.
export const fromTheSide=(l?:Lawn):Three=>l?l.toward.map((v,i)=>l.away[i]+(v-l.away[i])*between(0)) as Three:[1,1,1]
const done=new WeakSet<T.Material>()
onVenue('lawn',({scene,course})=>{
 const l=lawnFor(course),{lawnToward,lawnAway,lawnRest}=lawnLight
 lawnToward.value.set(...(l?.toward??[1,1,1]));lawnAway.value.set(...(l?.away??[1,1,1]));lawnRest.value.set(l?.shade??1,l?.tips??1)
 if(l)for(const name of ['Competition surface','Standing blades','Distant blades']){
  const m=(scene.getObjectByName(name) as T.Mesh|undefined)?.material as T.Material|undefined
  if(!m||done.has(m))continue
  done.add(m)
  lastLight(m,'-lawn','uniform vec3 lawnToward,lawnAway;uniform vec2 lawnRest;',`{
   #if NUM_DIR_LIGHTS > 0
    vec2 look_=-inverseTransformDirection(geometryViewDir,viewMatrix).xz,sun_=inverseTransformDirection(directionalLights[0].direction,viewMatrix).xz;
    reflectedLight.directDiffuse*=mix(lawnAway,lawnToward,smoothstep(-.9,.7,dot(look_,sun_)/max(length(sun_),1e-3)));
   #endif
   ${name==='Competition surface'?'':'reflectedLight.directDiffuse*=mix(1.,lawnRest.y,smoothstep(.2,.9,bladeUp));'}reflectedLight.indirectDiffuse*=lawnRest.x;}`,lawnLight)
 }
 return undefined
})
