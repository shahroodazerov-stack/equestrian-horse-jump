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
 // After weeks without rain: what the straw in the turf does to its colour, and how much of the lawn has turned, from 0 to 1. It
 // goes in patches, first where the soil is thin and where people have walked.
 dry?:readonly [Three,number]
}
// red: how much of the red of that sun is left, where a lawn is greener in the films than its paint makes it.
const row=(sun:number,shade=1.1,red=1):Lawn=>({toward:[.50*sun*red,.50*sun,.60*sun],away:[1.42*sun*red,1.36*sun,1.36*sun],shade,tips:.70})
// Aachen is seen against the sun from the side; Dublin, Hickstead and Hamburg lie under bright stands and cloud, for which
// the lens closes a little.
// Under a high sun every level thing gets half as much light again as under one of thirty degrees: Aachen and Calgary give way to that.
export const lawns:Record<string,Lawn>={
 aachen:row(.80,1.1,.88),
 calgary:row(.84,1.1,1.02),
 stgallen:row(1),
 hamburg:row(.86,1.5,.92),
 labaule:{...row(1.0,1.10),dry:[[1.42,1.12,1.75],.34]},
 dublin:row(1.10,1.15,.93),
 hickstead:row(.86),
 falsterbo:row(1),
 chantilly:{...row(1.12,1.15),dry:[[2.05,1.36,2.0],.66]},
}
export const between=(a:number)=>{const t=Math.min(1,Math.max(0,(a+.9)/1.6));return t*t*(3-2*t)}
// Only under the sun of a day. Lamps and the last sun have been set with the paint as it is.
export const lawnFor=(c:Course):Lawn|undefined=>c.mode===1||c.mode===2||c.land||c.home||c.night||!c.circuit||c.circuit.sand||c.circuit.floodlights||c.circuit.hour==='evening'?undefined:lawns[stops[c.circuit.site].place??'']
export const lawnLight={lawnToward:{value:new T.Vector3(1,1,1)},lawnAway:{value:new T.Vector3(1,1,1)},lawnRest:{value:new T.Vector2(1,1)},lawnDry:{value:new T.Vector4(1,1,1,0)}}
// The share of the sun that a lens gets from it from the side, for sums without a picture.
export const fromTheSide=(l?:Lawn):Three=>l?l.toward.map((v,i)=>l.away[i]+(v-l.away[i])*between(0)) as Three:[1,1,1]
const done=new WeakSet<T.Material>()
onVenue('lawn',({scene,course})=>{
 const l=lawnFor(course),{lawnToward,lawnAway,lawnRest,lawnDry}=lawnLight
 lawnToward.value.set(...(l?.toward??[1,1,1]));lawnAway.value.set(...(l?.away??[1,1,1]));lawnRest.value.set(l?.shade??1,l?.tips??1);lawnDry.value.set(...(l?.dry?.[0]??[1,1,1] as Three),l?.dry?.[1]??0)
 if(l)for(const name of ['Competition surface','Standing blades','Distant blades']){
  const m=(scene.getObjectByName(name) as T.Mesh|undefined)?.material as T.Material|undefined
  if(!m||done.has(m))continue
  done.add(m)
  lastLight(m,'-lawn',`uniform vec3 lawnToward,lawnAway;uniform vec2 lawnRest;uniform vec4 lawnDry;
   float strawH(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
   float straw(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(strawH(i),strawH(i+vec2(1.,0.)),f.x),mix(strawH(i+vec2(0.,1.)),strawH(i+1.),f.x),f.y);}`,`{
   if(lawnDry.w>0.){
    vec2 on_=(cameraPosition-inverseTransformDirection(vViewPosition,viewMatrix)*length(vViewPosition)).xz;
    float d_=straw(on_*.045)*.42+straw(on_*vec2(.21,.17)+7.)*.33+straw(on_*.9)*.25;
    vec3 dye_=mix(vec3(1.08,1.05,1.05),lawnDry.rgb,smoothstep(1.02-lawnDry.w,1.42-lawnDry.w,d_+.22));
    reflectedLight.directDiffuse*=dye_;reflectedLight.indirectDiffuse*=dye_;}
   #if NUM_DIR_LIGHTS > 0
    vec2 look_=-inverseTransformDirection(geometryViewDir,viewMatrix).xz,sun_=inverseTransformDirection(directionalLights[0].direction,viewMatrix).xz;
    reflectedLight.directDiffuse*=mix(lawnAway,lawnToward,smoothstep(-.9,.7,dot(look_,sun_)/max(length(sun_),1e-3)));
   #endif
   ${name==='Competition surface'?'':'reflectedLight.directDiffuse*=mix(1.,lawnRest.y,smoothstep(.2,.9,bladeUp));'}reflectedLight.indirectDiffuse*=lawnRest.x;}`,lawnLight)
 }
 return undefined
})
