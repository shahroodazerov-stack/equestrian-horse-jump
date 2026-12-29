// Ground that horses and carts have gone over outside of the ring: the sand of a lane or a schooling ring, shell rock, gravel.
// The pictures are those of the footing in the ring, so the lane does not change its grain where it meets the ring.
//
//   sheet(s,sanded({colour:0xcbbda6,ridden:.7}),edge,.02,'Lane')
import * as T from 'three'
import {scan,sandMean} from '../../ground-scan'

export function sanded({colour,ridden=.6,damp=.2,big=1}:{colour:number,ridden?:number,damp?:number,big?:number}){
 const m=new T.MeshStandardMaterial({roughness:.97}),pic=scan('sand'),groomed=scan('sand-groomed'),deep=scan('sand-ridden');m.name='Riding sand'
 if(!pic||!groomed||!deep){m.color.set(colour);return m}
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{pic:{value:pic},groomed:{value:groomed},deep:{value:deep},tone_:{value:new T.Color(colour)},mean_:{value:new T.Vector3(...sandMean)},how_:{value:new T.Vector3(ridden,damp,big)}})
  s.vertexShader='varying vec3 at3;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nat3=(modelMatrix*vec4(transformed,1.)).xyz;')
  s.fragmentShader=`varying vec3 at3;uniform sampler2D pic,groomed,deep;uniform vec3 tone_,mean_,how_;vec2 tilt_;float deep_;
   float sh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float sn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(sh(i),sh(i+vec2(1.,0.)),f.x),mix(sh(i+vec2(0.,1.)),sh(i+1.),f.x),f.y);}\n`+s.fragmentShader.replace('#include <map_fragment>',`{
   vec2 q=vec2(at3.x,-at3.z)/how_.z;float away=smoothstep(20.,90.,length(vViewPosition)),large=sn(q*.09)*.5+sn(q*.31+4.)*.3+sn(q*1.1)*.2,on=clamp(how_.x+1.5*(large-.55),0.,1.);
   vec3 grain=mix(texture2D(pic,q*.62).rgb,texture2D(pic,q.yx*.171+.3).rgb,.4)/mean_,a=texture2D(groomed,q*.25).xyz,b=texture2D(deep,q*.25+.2).xyz,c=texture2D(deep,vec2(.8*q.x-.6*q.y,.6*q.x+.8*q.y)*.19).xyz,n=mix(a,mix(b,c,step(.5,large)),on);
   /* A low sun throws light from one side of a print to the other and the wind rounds its edge: at an evening the ridges stand half as high. */float low_=1.;
#if NUM_DIR_LIGHTS>0
low_=.5+.5*smoothstep(.2,.65,dot(directionalLights[0].direction,(viewMatrix*vec4(0.,1.,0.,0.)).xyz));
#endif
   float wet=smoothstep(.52,.80,sn(q*.17+9.)*.65+sn(q*.7)*.35)*how_.y;
   diffuseColor.rgb=tone_*(.55+.45*grain)*(.84+.32*large)*mix(1.,.66,wet)*mix(.82+.2*n.z,1.,away);/* Prints that horses have left lie soft and a little blown over, with the ripple of the grain on them; at full height they look like dried mud. */vec2 fine_=texture2D(groomed,q*.93+.4).xy*2.-1.;tilt_=((n.xy*2.-1.)*.62*low_+fine_*.34)*(1.-away*.85);deep_=mix(n.z,1.,away);}`)
   .replace('#include <normal_fragment_maps>','normal=normalize(normal+mat3(viewMatrix)*vec3(tilt_.x,0.,-tilt_.y));')
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularF90=.1;')
   .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=.6+.4*deep_;')
 }
 m.customProgramCacheKey=()=>'riding-sand-2';return m
}
