// What grows on a trunk that nobody has moved for years: moss in cushions, first in the furrows of the bark and on the
// shoulder where the rain stays, thin or gone on the side that dries; grey-green lichen in round spots between it. It is
// drawn by the bark itself, so it follows every furrow and there is no edge where a cushion was laid on.
import type * as T from 'three'
import {rework} from './living-shaders'

const head=`uniform float mossy_;varying vec3 mossAt_;float grown_=0.;vec3 pile_=vec3(0.);
 float m31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
 float soft3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(m31(i),m31(i+vec3(1,0,0)),f.x),mix(m31(i+vec3(0,1,0)),m31(i+vec3(1,1,0)),f.x),f.y),mix(mix(m31(i+vec3(0,0,1)),m31(i+vec3(1,0,1)),f.x),mix(m31(i+vec3(0,1,1)),m31(i+vec3(1,1,1)),f.x),f.y),f.z);}
`
// The answer is the dampness of the land: 0 a dry hill, 1 a wood where it rains every week.
export function overgrown(m:T.Material){
 const damp={value:.5}
 rework(m,'mossy',{mossy_:damp},head,[
  ['#include <color_fragment>',`#include <color_fragment>
  {vec3 P=mossAt_;float up=(vec4(normalize(vNormal),0.)*viewMatrix).y*(gl_FrontFacing?1.:-1.),far_=length(fwidth(P)),hollow=1.-smoothstep(.10,.72,texture2D(normalMap,vNormalMapUv).z);
   float fine=soft3(P*19.),hair=mix(.5,soft3(P*vec3(170.,120.,170.)),1.-smoothstep(.002,.009,far_)),patch_=soft3(P*.62+7.),mid=soft3(P*3.3+31.);
   float amount=mossy_*1.05*patch_+.40*mid+.26*fine+.40*up+.30*hollow-1.05;grown_=smoothstep(.0,.20,amount);
   // Lichen sits in round spots on dry bark, in the light.
   vec3 q=P*13.,c=floor(q);float spot=9.;for(int i=0;i<8;i++){vec3 o=c+vec3(float(i&1),float((i>>1)&1),float(i>>2))+step(.5,q-c)-1.;float k=m31(o+.5);if(k>.30+.50*mossy_*.3){vec3 r=o+.5+.5*(vec3(k,fract(k*17.3),fract(k*41.7))-.5)-q;spot=min(spot,length(r)/(.20+.42*fract(k*7.7)));}}
   float crust=(1.-smoothstep(.72,1.,spot+.55*(fine-.5)))*smoothstep(-.35,.3,up)*step(.42,soft3(P*1.9+3.))*(1.-.6*hollow);
   diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.235,.262,.200),vec3(.36,.37,.30),fine)*(.62+.5*hair),crust*.72);
   // Young tips are yellow and catch the light, what lies under them is nearly black.
   float tip=smoothstep(.12,1.,hair*.50+.42*fine+.25*(amount-.1));vec3 green=mix(vec3(.030,.040,.009),mix(vec3(.082,.108,.018),vec3(.150,.140,.030),mid),tip)*(.55+.45*clamp(vColor.g*1.1,0.,1.));
   diffuseColor.rgb=mix(diffuseColor.rgb,green,grown_);pile_=(vec3(hair,soft3(P*vec3(120.,170.,120.)+5.),soft3(P*140.+9.))-.5)*(1.-smoothstep(.002,.012,far_));}`],
  ['#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,1.,grown_);'],
  // A cushion fills the furrow under it and has a surface of its own.
  ['normal=normalize(tbn*vec3(slope,1.));','normal=normalize(tbn*vec3(slope*(1.-.72*grown_),1.)+(viewMatrix*vec4(pile_,0.)).xyz*1.25*grown_);'],
  ['reflectedLight.directDiffuse*=mix(.68,1.,cavity);','cavity=mix(cavity,1.,.62*grown_);reflectedLight.directDiffuse*=mix(.68,1.,cavity);'],
 ],[['#include <common>','#include <common>\nvarying vec3 mossAt_;'],['#include <begin_vertex>',`#include <begin_vertex>
  {vec4 m_=vec4(transformed,1.);
  #ifdef USE_BATCHING
  m_=batchingMatrix*m_;
  #endif
  #ifdef USE_INSTANCING
  m_=instanceMatrix*m_;
  #endif
  mossAt_=(modelMatrix*m_).xyz;}`]])
 return damp
}
