// The water of a crossing: brown and shallow, lit through the surface by
// the sky it mirrors. The mesh runs a little past the waterline, where
// wet earth takes over from the pool.
import * as T from 'three'

export function pondWater(){
 const clock={value:0}
 const m=new T.MeshStandardMaterial({name:'Pond water',roughness:.045,metalness:0,transparent:true,depthWrite:false,vertexColors:true,side:T.DoubleSide,envMapIntensity:1.1})
 m.onBeforeCompile=s=>{
  s.uniforms.clock=clock
  s.vertexShader='varying vec3 pondAt;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n pondAt=(modelMatrix*vec4(transformed,1.)).xyz;')
  s.fragmentShader=`uniform float clock;varying vec3 pondAt;
   float ph(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   // Value noise with its slope.
   vec3 pn(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.),d=30.*f*f*(f*(f-2.)+1.);float a=ph(i),b=ph(i+vec2(1,0)),c=ph(i+vec2(0,1)),e=ph(i+1.);
    return vec3(a+(b-a)*u.x+(c-a)*u.y+(a-b-c+e)*u.x*u.y,d*(vec2(b-a,c-a)+(a-b-c+e)*u.yx));}
   float wetness;
  `+s.fragmentShader.replace('#include <color_fragment>',`
   float depth=vColor.a+.20*(pn(pondAt.xz*1.9).x-.5)+.09*(pn(pondAt.xz*6.7).x-.5);
   wetness=smoothstep(.50,.54,depth);
   float deep=smoothstep(.52,.98,depth);
   float silt=pn(pondAt.xz*.8+vec2(.05*clock,0.)).x*.6+pn(pondAt.xz*2.6-vec2(0.,.04*clock)).x*.4;
   vec3 body=mix(vec3(.130,.098,.056),vec3(.046,.046,.026),deep)*(.8+.4*silt);
   vec3 margin=vec3(.082,.062,.040)*(.75+.5*pn(pondAt.xz*14.).x);
   diffuseColor=vec4(mix(margin,body,wetness),mix(.78*smoothstep(.22,.50,depth),mix(.70,.97,deep),wetness));
  `).replace('#include <normal_fragment_maps>',`
   {
    vec2 p=pondAt.xz;float reach=length(vViewPosition),calm=1./(1.+reach*.05);
    vec2 g=pn(p*1.1+vec2(.31,.12)*clock).yz*.050+pn(vec2(p.x*.86-p.y*.5,p.x*.5+p.y*.86)*2.7-vec2(.28,.44)*clock).yz*.055+pn(p*6.9+vec2(-.5,.8)*clock).yz*.045*calm;
    normal=normalize(normal-mat3(viewMatrix)*vec3(g.x,0.,g.y)*.62*wetness);
   }
  `).replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.42,roughness,wetness);')
  .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=mix(.35,.62,wetness);')
  .replace('#include <opaque_fragment>',`
   // A steep mirror hides the bed. Near the feet the bed shows through.
   diffuseColor.a=mix(diffuseColor.a,1.,wetness*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),4.));
   #include <opaque_fragment>`)
 }
 m.customProgramCacheKey=()=>'pond'
 return {material:m,set(tick:number){clock.value=tick/120}}
}
