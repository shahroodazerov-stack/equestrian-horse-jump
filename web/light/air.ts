// The air of a surveyed venue is true to scale: over 90 metres of ring it hides
// nothing. But dust, pollen and warm turf hang low over a show ground, and a
// long lens looks through all of it. This adds a thin veil that is there after
// a hundred metres and then grows no more, so the hills behind keep their own
// haze. It lifts the dark stands behind a dark horse.
import * as T from 'three'

const veil={share:215,most:.05,reach:75}
// A scene asks for it with a density below zero. The haze itself squares it, so
// the sign changes nothing else. Landscapes have mist of their own.
export const veiled=(haze:number)=>-haze
const line='float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );'
let hung=false
export function nearAir(){
 if(hung)return
 hung=true
 const chunk=T.ShaderChunk.fog_fragment
 if(!chunk.includes(line))throw Error('Unexpected fog shader')
 T.ShaderChunk.fog_fragment=chunk.replace(line,`${line}
  if(fogDensity<0.)fogFactor=1.-(1.-fogFactor)*(1.-min(-fogDensity*${veil.share}.,${veil.most.toFixed(2)})*(1.-exp(-vFogDepth*${(1/veil.reach).toFixed(5)})));`)
}
// The ring under lamps and what lies round it in the dark, for nightfall.ts. A
// density above one is the number of the place plus its haze.
let dark=false
export function houseLights(){
 if(dark)return
 dark=true
 const chunk=T.ShaderChunk.fog_fragment,start='#ifdef USE_FOG'
 if(!chunk.includes(start)||!chunk.includes(line))throw Error('Unexpected fog shader')
 T.ShaderChunk.fog_fragment=chunk.replace(line,`${line}
  if(fogDensity>.5){float thin=fract(fogDensity)*vFogDepth;fogFactor=1.-exp(-thin*thin);}`).replace(start,`#ifdef USE_FOG
  #if defined(FOG_EXP2)&&(defined(STANDARD)||defined(LAMBERT)||defined(PHONG))
  if(fogDensity>.5){
   vec3 at=cameraPosition-vViewPosition*mat3(viewMatrix);
   float out_=length(max(abs(at.xz)-vec2(43.5,58.5),0.)),up=smoothstep(5.,12.,at.y);
   // Geneva: a third of the light, and cold. Doha: gold from the edge of the shells.
   // The three bridges leave darker sand between them.
   if(fogDensity<1.5){float to=(abs(mod(at.z+60.,40.)-20.))/10.;gl_FragColor.rgb*=mix(vec3(.62+.44*exp(-to*to)),vec3(.15,.18,.28),max(smoothstep(0.,5.,out_),up*.8));}
   // The masts reach the middle best, and the last metres of sand are left to the shells.
   else gl_FragColor.rgb*=mix(vec3(1.-.42*smoothstep(.35,1.15,length(at.xz/vec2(46.,62.)))),vec3(.86,.56,.31),smoothstep(-2.,7.,out_-2.*(1.-up)));
  }
  #endif`)
}
