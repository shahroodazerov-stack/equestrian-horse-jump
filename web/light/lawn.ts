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
 warm?:[number,number,number]       // a tint for the light that comes from everywhere: under a night sky it is blue, in the pictures the grass is not
 leaf?:Three                       // times the light on the standing blades beside the lens, where they come out in another colour than the lawn they stand on
 dry?:number                       // how patchy it is: paler and darker by the stride, and brown where hooves or a wheel have taken the leaf off. 0 where nothing is said
 sheen?:number                     // how much of the white gloss of the lamps a lens sees that looks towards them, 1 as the paint has it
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
 aachen:{toward:[1.52,1.34,.56],away:[3.20,2.66,1.24],shade:1.85,tips:.85},
 calgary:{toward:[1.92,1.34,.73],away:[4.4,2.86,1.65],shade:1.8,tips:.85},
 stgallen:{toward:[.98,.90,.66],away:[2.15,1.90,1.40],shade:1.5,tips:.85},
 hamburg:{toward:[.98,.88,.65],away:[2.15,1.85,1.35],shade:1.45,tips:.85},
 labaule:row(1,1.15,1.10),
 mexico:row(1.2,1.5,1.16),
 cascais:row(1.14,2.5,1.14),
 // The middle of thirty-one photographs of the spring tour is (127, 146, 64), and (165, 186, 90) on the clear mornings; ours was (106, 123, 47).
 vejer:{/* (168, 188, 92) on 0182 */toward:[1.84,1.77,2.10],away:[2.98,2.80,3.28],shade:2.6,tips:.80,dry:.5},
 dublin:{toward:[1.12,1.10,.92],away:[2.6,2.44,1.96],shade:2.7,tips:.85},
 hickstead:{toward:[1.05,.95,.71],away:[2.3,2.0,1.45],shade:1.7,tips:.85},
 // Grass on blown sand in July: straw in the green, and bare scuffs as long as a horse over all of the ring (0019, 0004).
 falsterbo:{...row(1,1.5,1.14),dry:1}
}
export const between=(a:number)=>{const t=Math.min(1,Math.max(0,(a+.9)/1.6));return t*t*(3-2*t)}
// Under white lamps, where pictures of a night at the place say so. At Markopoulo a watered lawn is green and rather pale: 113, 145, 66 behind the winners.
const lamps:Record<string,Lawn>={athens:{toward:[.70,.80,1.50],away:[.70,.80,1.50],shade:1,tips:1},
 // Cascais at nine in the evening: pale and yellow from wherever one looks, the masts leave no grey gloss on it, (198, 207, 121) in the middle of 0019 and (159, 167, 90) at the edge on 0023, where ours was (163, 168, 65).
 cascais:{/* (166, 177, 91) before the lens and (207, 214, 144) across the ring on 0019, (180, 191, 96) on 0378, and never two greens in one picture */toward:[1.86,1.86,3.30],away:[2.40,2.12,4.0],shade:2.9,warm:[1.31,1.12,.41],leaf:[.95,.95,.80],tips:.92,sheen:.14,/* the mower's week shows in it, 0013 of the press pictures */dry:.6}}
// Else only under the sun of a day. Lamps and the last sun have been set with the paint as it is.
export const lawnFor=(c:Course):Lawn|undefined=>c.circuit?.floodlights&&!c.circuit.sand&&c.mode!==1&&c.mode!==2&&!c.land&&!c.home?lamps[stops[c.circuit.site].place??'']:c.mode===1||c.mode===2||c.land||c.home||c.night||!c.circuit||c.circuit.sand||c.circuit.floodlights||c.circuit.hour==='evening'?undefined:lawns[stops[c.circuit.site].place??'']
export const lawnLight={lawnToward:{value:new T.Vector3(1,1,1)},lawnAway:{value:new T.Vector3(1,1,1)},lawnRest:{value:new T.Vector3(1,1,1)},lawnWarm:{value:new T.Vector3(1,1,1)},lawnLeaf:{value:new T.Vector3(1,1,1)},lawnDry:{value:0}}
// The share of the sun that a lens gets from it from the side, for sums without a picture.
export const fromTheSide=(l?:Lawn):Three=>l?l.toward.map((v,i)=>l.away[i]+(v-l.away[i])*between(0)) as Three:[1,1,1]
const done=new WeakSet<T.Material>()
onVenue('lawn',({scene,course})=>{
 const l=lawnFor(course),{lawnToward,lawnAway,lawnRest,lawnWarm,lawnLeaf,lawnDry}=lawnLight
 lawnDry.value=l?.dry??0
 lawnToward.value.set(...(l?.toward??[1,1,1]));lawnAway.value.set(...(l?.away??[1,1,1]));lawnRest.value.set(l?.shade??1,l?.tips??1,l?.sheen??1);lawnWarm.value.set(...(l?.warm??[1,1,1]));lawnLeaf.value.set(...(l?.leaf??[1,1,1]))
 if(l)for(const name of ['Competition surface','Standing blades','Distant blades']){
  const m=(scene.getObjectByName(name) as T.Mesh|undefined)?.material as T.Material|undefined
  if(m)litLikeLawn(m,name!=='Competition surface')
 }
 return undefined
})
// Whatever lies on a lawn and is made of it has its light: the sods of web/nature/left-sods.ts as well. Of a leaf the tips keep less.
export function litLikeLawn(m:T.Material,leaf:boolean){
 if(done.has(m))return
 done.add(m)
 lastLight(m,'-lawn',`uniform vec3 lawnToward,lawnAway;uniform vec3 lawnRest,lawnWarm,lawnLeaf;uniform float lawnDry;
  float lawnLot_(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
  float lawnLump_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(lawnLot_(i),lawnLot_(i+vec2(1.,0.)),f.x),mix(lawnLot_(i+vec2(0.,1.)),lawnLot_(i+vec2(1.,1.)),f.x),f.y);}`,`{
   if(lawnDry>0.){
    // Where on the lawn: the same for the ground and for the blade that stands on it, or a rug lies round the horse.
    vec2 at_=((vec4(-vViewPosition,0.)*viewMatrix).xyz+cameraPosition).xz+vec2(400.,400.);float reach_=length(vViewPosition),near_=1.-smoothstep(60.,170.,reach_);
    float wide_=.55*lawnLump_(at_/5.7)+.45*lawnLump_(at_/2.1+17.),worn_=lawnLump_(at_/11.+80.),bare_=smoothstep(.655,.79,.60*lawnLump_(at_/vec2(1.5,.95)+5.)+.40*lawnLump_(at_/.37+31.)+.26*(worn_-.5));
    reflectedLight.directDiffuse*=mix(vec3(1.),mix(vec3(.80,.86,.80),vec3(1.17,1.10,.98),smoothstep(.25,.75,wide_)),lawnDry)*mix(vec3(1.),vec3(.70,.52,.60),lawnDry*bare_*mix(.50,1.,near_));
   }
   #if NUM_DIR_LIGHTS > 0
    vec2 look_=-inverseTransformDirection(geometryViewDir,viewMatrix).xz,sun_=inverseTransformDirection(directionalLights[0].direction,viewMatrix).xz;
    reflectedLight.directDiffuse*=mix(lawnAway,lawnToward,smoothstep(-.9,.7,dot(look_,sun_)/max(length(sun_),1e-3)));
   #endif
   ${leaf?'reflectedLight.directDiffuse*=lawnLeaf*mix(1.,lawnRest.y,smoothstep(.2,.9,bladeUp));':''}reflectedLight.indirectDiffuse*=lawnRest.x*lawnWarm;reflectedLight.directSpecular*=lawnRest.z;reflectedLight.indirectSpecular*=lawnRest.z;}`,lawnLight)
}
