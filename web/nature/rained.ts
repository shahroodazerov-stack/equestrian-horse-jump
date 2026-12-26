// Rain on what lies and grows in a landscape. The blades that stand in the turf get wet by web/light/soak.ts and lose up to two
// fifths of their light; the drawn turf under them, the fallen leaves and the bare soil have to go the same way, or a wet meadow
// stands on dry ground. Then the wet gives back the sky, and in the ribbon that forty horses have trodden (treads.ts) it stands
// in puddles with the grass coming through. The mud of the line itself has its own water: mire.ts and track.ts.
import * as T from 'three'
import type {Course} from '../../content/courses'
import {conditionsOf,everWet} from '../light/conditions'
import {lands} from '../light/places'
import {onVenue} from '../venue/parts'
import {weather} from './track'
const soaks=(wet:number)=>{const t=Math.min(1,wet/.45);return 1-.44*t*t*(3-2*t)}
export const rained=(land?:string)=>{const night=lands[land??'']?.damp??0;return {night,turf:soaks(1)/soaks(night)}}
// How much of the rain has come down, from 0 to 1. On a fair day `weather.x` is the damp that the night has left, and this is 0:
// that morning is painted already.
const share=(night:number,at='weather')=>`max(clamp((${at}.x-${(night+.02).toFixed(3)})/${(.80-night*.8).toFixed(3)},0.,1.),min(1.,${at}.z*2.5)*.85)`
// In the fragment shader of wild-ground.ts, before `damp` darkens what the river has wetted.
export const rainedShader=(land:string|undefined,sandy:boolean)=>{const {night,turf}=rained(land);return `{float rained_=${share(night)}*step(depth,0.);
     if(rained_>.01){
      // First in spots, then everywhere; the crests of grass and soil dry first.
      float spots_=noise(q*.41+61.)*.6+noise(q*1.9+17.)*.4,here_=clamp(rained_*1.5-.5*spots_,0.,1.)*(1.-damp);
      // Under a closed sky the blades beside him hang in the shade of each other. The drawn turf knows nothing of that, and from
      // fifteen metres on a wet meadow was as pale as in the sun: it goes down with them, and a little to the blue.
      col*=mix(vec3(1.),mix(${sandy?'vec3(.60,.585,.58)':'vec3(.56,.525,.485)'},${turf.toFixed(3)}*mix(vec3(.92,.94,.98),vec3(.57,.61,.66),smoothstep(3.,21.,d)),${sandy?'0.':'clamp(g_,0.,1.)'}),here_);
      // Against the light each wet blade is a line of sky.
      film=max(film,here_*mix(${sandy?'.30':'.34'},.05+.20*pow(max(0.,dot(normalize(q-cameraPosition.xz),normalize(sunAt.xz))),4.),clamp(g_,0.,1.))*(.45+.55*smoothstep(.62,.35,cavity)));
      ${sandy?'':`float low2_=noise(q*.37+12.)*.52+noise(q*1.15+4.)*.31+noise(q*3.9)*.17,flat2_=smoothstep(.10,.03,tilt),pool2_=smoothstep(.600,.635,low2_+.20*ribbon_+.10*(rained_-1.)+.05*(fine2_-.5))*smoothstep(.12,.5,ribbon_)*flat2_*(1.-rock)*(1.-mown*.5)*(1.-puddle_);
      // Blades come up through it one by one; from afar it is half a mirror.
      float through2_=mix(smoothstep(.36,.60,noise(q*vec2(43.,37.))),.62,smoothstep(3.,12.,d));pool2_*=through2_;
      col*=1.-.55*pool2_;film=max(film,pool2_);puddle_=max(puddle_,pool2_);slope_*=1.-.92*pool2_;cavity=mix(cavity,1.,.6*pool2_);`}
     }}`}
// WHAT GROWS THERE gets wet as well. Petals lie close and hang, and a wet leaf turns part of its light back into itself: what is
// bright loses most, or a yellow tree and red flowers burn in a grey day as they do in the sun. Only a ride with water in it asks
// for this; every other keeps its shaders.
const grows=/^(Planting|Undergrowth|Wild grass|Leaves|Wood|Boughs|Trees|Company|Far tufts|Seed heads|Twigs)/,wet=new WeakSet<T.Material>()
export function drench(root:T.Object3D,course:Course){
 if(!course.land||!everWet(conditionsOf(course)))return
 const {night}=rained(course.land),skins=new Set<T.Material>()
 root.traverse(o=>{if(o instanceof T.Mesh&&grows.test(o.name))for(const m of [o.material].flat() as T.Material[])skins.add(m)})
 for(const m of skins){
  if(wet.has(m)||!(m instanceof T.MeshStandardMaterial||m instanceof T.MeshLambertMaterial))continue
  wet.add(m);const compile=m.onBeforeCompile,key=m.customProgramCacheKey
  m.customProgramCacheKey=()=>key.call(m)+'-rained'+night
  m.onBeforeCompile=(s,r)=>{
   compile.call(m,s,r)
   const at=['#include <lights_physical_fragment>','#include <lights_lambert_fragment>'].find(a=>s.fragmentShader.includes(a));if(!at)return
   s.uniforms.rainedNow=weather
   s.fragmentShader='uniform vec3 rainedNow;\n'+s.fragmentShader.replace(at,`{float w_=${share(night,'rainedNow')};if(w_>.01){vec3 a_=diffuseColor.rgb;float m_=max(a_.r,max(a_.g,a_.b));a_=mix(a_,dot(a_,vec3(.3,.6,.1))*vec3(.92,1.,1.10),.14)*mix(.80,.48,smoothstep(.12,.55,m_));diffuseColor.rgb=mix(diffuseColor.rgb,a_,w_);}}\n`+at)
  }
  m.needsUpdate=true
 }
}
onVenue('drench',({scene,course})=>{drench(scene,course);return undefined})
