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
 rest?:Three                       // and its colour: under old trees and high stands a lawn in the shade is olive, not emerald
 tips:number                       // how much of the sun the upper half of a blade keeps
 warm?:[number,number,number]       // a tint for the light that comes from everywhere: under a night sky it is blue, in the pictures the grass is not
 leaf?:Three                       // times the light on the standing blades beside the lens, where they come out in another colour than the lawn they stand on
 sheen?:number                     // how much of the white gloss of the lamps a lens sees that looks towards them, 1 as the paint has it
 earth?:number                     // 1: bare earth in the lawn is lit by the sun as it is. Without it the print of a shoe in a lightened lawn is light orange
}
// red: how much of the red of that sun is left, where a lawn is greener in the pictures than its paint makes it, or more yellow.
const row=(sun:number,shade=1.1,red=1):Lawn=>({toward:[.50*sun*red,.50*sun,.60*sun],away:[1.42*sun*red,1.36*sun,1.36*sun],shade,tips:.70})
// Aachen is seen against the sun from the side; Dublin, Hickstead and Hamburg lie under bright stands and cloud, for which
// the lens closes a little.
// Shade on a lawn keeps 34 to 43 per cent of the light beside it in the photographs, where ours kept 12 to 26: hence the second number.
// Under a high sun every level thing gets half as much light again as under one of thirty degrees: Aachen and Calgary give way to that.
export const lawns:Record<string,Lawn>={
 // Watered every night in July: (107, 119, 64) on the picture of 2021, and no more yellow than that against the sun.
 athens:{toward:[.44,.48,.44],away:[.93,.92,.72],shade:1.1,tips:.75},
 // A low sun in July, seen from the stand on two photographs of the evening: (111, 119, 21) towards it and (178, 185, 65) with it in one's back. Its light has little blue
 // and goes through the leaves.
 aachen:{toward:[2.05,1.98,.86],away:[3.50,3.08,1.92],shade:1.62,tips:.85,earth:1},
 calgary:{toward:[.52,.55,.29],away:[1.34,1.16,.58],shade:1.6,tips:.80,earth:1},
 stgallen:{toward:[1.05,1.10,.76],away:[1.79,1.67,1.30],shade:1.5,tips:.80,earth:1},
 hamburg:{toward:[1.18,1.12,.98],away:[1.88,1.66,1.42],shade:1.45,tips:.76,earth:1},
 labaule:row(1,1.15,1.10),
 mexico:row(1.2,1.5,1.16),
 cascais:row(1.14,2.5,1.14),
 // The middle of thirty-one photographs of the spring tour is (127, 146, 64), and (165, 186, 90) on the clear mornings; ours was (106, 123, 47).
 vejer:{toward:[1.55,1.51,1.76],away:[2.52,2.40,2.77],shade:2.4,tips:.80},
 dublin:{toward:[.90,.88,.72],away:[3.10,2.95,2.36],shade:3.0,rest:[.94,.84,.60],tips:.85,earth:1},
 hickstead:{toward:[1.25,1.13,.81],away:[2.22,1.89,1.35],shade:1.7,tips:.85,earth:1},
 falsterbo:row(1,1.5,1.14)
}
export const between=(a:number)=>{const t=Math.min(1,Math.max(0,(a+.9)/1.6));return t*t*(3-2*t)}
// Under white lamps, where pictures of a night at the place say so. At Markopoulo a watered lawn is green and rather pale: 113, 145, 66 behind the winners.
const lamps:Record<string,Lawn>={athens:{toward:[.70,.80,1.50],away:[.70,.80,1.50],shade:1,tips:1},
 // Cascais at nine in the evening: pale and yellow from wherever one looks, the masts leave no grey gloss on it, (198, 207, 121) in the middle of 0019 and (159, 167, 90) at the edge on 0023, where ours was (163, 168, 65).
 cascais:{/* against the key mast every blade glows yellow, with it in one's back the wax on them turns grey: both came out beside the photographs, (148, 150, 55) and (133, 150, 96) */toward:[1.46,1.50,5.0],away:[1.80,1.54,1.95],shade:2.9,warm:[1.31,1.12,.41],leaf:[.95,.95,.80],tips:.92,sheen:.14}}
// The six whose evening has the lens of their day (web/light/places.ts) keep its lawn as well, or it came out nearly black.
const later=new Set(['aachen','calgary','dublin','hickstead','hamburg','stgallen'])
// Else only under the sun of a day. Lamps and the last sun have been set with the paint as it is.
export const lawnFor=(c:Course):Lawn|undefined=>c.circuit?.floodlights&&!c.circuit.sand&&c.mode!==1&&c.mode!==2&&!c.land&&!c.home?lamps[stops[c.circuit.site].place??'']:c.mode===1||c.mode===2||c.land||c.home||c.night||!c.circuit||c.circuit.sand||c.circuit.floodlights||c.circuit.hour==='evening'&&!later.has(stops[c.circuit.site].place??'')?undefined:lawns[stops[c.circuit.site].place??'']
export const lawnLight={lawnToward:{value:new T.Vector3(1,1,1)},lawnAway:{value:new T.Vector3(1,1,1)},lawnRest:{value:new T.Vector4(1,1,1,1)},lawnWarm:{value:new T.Vector3(1,1,1)},lawnLeaf:{value:new T.Vector3(1,1,1)},lawnSheen:{value:1},lawnEarth:{value:0}}
// The share of the sun that a lens gets from it from the side, for sums without a picture.
export const fromTheSide=(l?:Lawn):Three=>l?l.toward.map((v,i)=>l.away[i]+(v-l.away[i])*between(0)) as Three:[1,1,1]
const done=new WeakSet<T.Material>()
onVenue('lawn',({scene,course})=>{
 const l=lawnFor(course),{lawnToward,lawnAway,lawnRest,lawnWarm,lawnLeaf,lawnSheen,lawnEarth}=lawnLight
 lawnToward.value.set(...(l?.toward??[1,1,1]));lawnAway.value.set(...(l?.away??[1,1,1]));lawnRest.value.set(...((l?.rest??[1,1,1]).map(v=>v*(l?.shade??1)) as Three),l?.tips??1);lawnSheen.value=l?.sheen??1;lawnEarth.value=l?.earth??0;lawnWarm.value.set(...(l?.warm??[1,1,1]));lawnLeaf.value.set(...(l?.leaf??[1,1,1]))
 if(l)for(const name of ['Competition surface','Standing blades','Distant blades']){
  const m=(scene.getObjectByName(name) as T.Mesh|undefined)?.material as T.Material|undefined
  if(m)litLikeLawn(m,name!=='Competition surface')
 }
 return undefined
})
// Whatever lies on a lawn and is made of it has its light: the sods of web/nature/left-sods.ts as well. Of a leaf the tips keep less.
// `bare`: where on it is earth, 0 to 1.
export function litLikeLawn(m:T.Material,leaf:boolean,bare=leaf?'':'earth_'){
 if(done.has(m))return
 done.add(m)
 lastLight(m,'-lawn','uniform vec3 lawnToward,lawnAway,lawnWarm,lawnLeaf;uniform vec4 lawnRest;uniform float lawnSheen,lawnEarth;',`{
   #if NUM_DIR_LIGHTS > 0
    vec2 look_=-inverseTransformDirection(geometryViewDir,viewMatrix).xz,sun_=inverseTransformDirection(directionalLights[0].direction,viewMatrix).xz;
    vec3 gain_=mix(lawnAway,lawnToward,smoothstep(-.9,.7,dot(look_,sun_)/max(length(sun_),1e-3)));${bare&&`gain_=mix(gain_,min(gain_,vec3(1.15)),(${bare})*lawnEarth);`}reflectedLight.directDiffuse*=gain_;
   #endif
   ${leaf?'reflectedLight.directDiffuse*=lawnLeaf*mix(1.,lawnRest.w,smoothstep(.2,.9,bladeUp));':''}reflectedLight.indirectDiffuse*=lawnRest.xyz*lawnWarm;reflectedLight.directSpecular*=lawnSheen;reflectedLight.indirectSpecular*=lawnSheen;}`,lawnLight)
}
