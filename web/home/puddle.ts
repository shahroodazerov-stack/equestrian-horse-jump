// Where every horse comes in the ground is lower, and the water stands there from
// October to June. Some more of it lies beside the way out of the gate. It shows what
// stands over it: the sky, the wood, the barn, whoever stands or rides behind it.
import * as T from 'three'
import {rand} from '../mesh'
import {daylightAtHome,murk,nowAtHome} from './light'
import {barn} from './plan'
const {cos,sin,PI}=Math
// x, z, half length across and along, seed. The first one lies in the gate.
const lies:readonly (readonly [number,number,number,number,number])[]=[
 [-26.9,58.2,1.55,.74,515],[-22.3,38.2,1.35,2.45,88],[-24.4,34.9,.55,.95,41],[-20.4,42.2,.62,.80,17],[-35.2,29.5,.75,1.9,63]
]
export type Mirror={wood:T.ShaderMaterial|undefined,air:T.Color,trainer:{x:number,z:number}|undefined}
export function puddle(root:T.Object3D,m_:Mirror,low:boolean){
 const {wet,week}=nowAtHome(),w=((week%52)+52)%52,dry=w>22&&w<40&&wet<.35,p:number[]=[],a:number[]=[],i:number[]=[],c:number[]=[]
 for(const [x,z,rx,rz,seed] of dry?lies.slice(0,1):lies){
  const n=low?22:46,rings=low?[0,.50,.90,1,1.10]:[0,.50,.86,1,1.5],q=rand(seed),wob=Array.from({length:7},()=>[.05+.10*q(),1+Math.floor(5*q()),q()*6.3]),o=p.length/3
  // Outside the water the sand is soaked, and that shows further than the water does.
  for(let r=0;r<rings.length;r++)for(let k=0;k<n;k++){const t=2*PI*k/n;let e=1;for(const [s,f,h] of wob)e+=s*sin(f*t+h);p.push(x+rx*e*rings[r]*cos(t),.007,z+rz*e*rings[r]*sin(t));a.push((low?[.90,.90,.90,.84,0]:[.94,.92,.86,.5,0])[r]);c.push(1-rings[r]/1.5)}
  for(let r=1;r<rings.length;r++)for(let k=0;k<n;k++){const u=o+(r-1)*n+k,v=o+(r-1)*n+(k+1)%n;i.push(u,v,u+n,v,v+n,u+n)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(p.map((_,j)=>j%3===1?1:0),3));g.setAttribute('color',new T.Float32BufferAttribute(a.flatMap(v=>[.30,.25,.19,v]),4));g.setAttribute('water',new T.Float32BufferAttribute(c,1));g.setIndex(i)
 const m=new T.MeshStandardMaterial({vertexColors:true,transparent:true,depthWrite:false,roughness:low?.16:.045,metalness:0,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,envMapIntensity:(low?.13:.62)*murk(daylightAtHome())})
 // Who is mirrored: the trainer, and the horse with whoever sits on him.
 const pair={value:new T.Vector4(0,-99,0,0)},she={value:new T.Vector2(m_.trainer?.x??0,m_.trainer?.z??-999)},from=m_.wood?.uniforms
 if(!low)m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{pair,she,airAt:{value:m_.air},wood:from?.map??{value:null},key_:from?.key??{value:new T.Vector3(1,1,1)},sun_:from?.sun??{value:new T.Vector3(0,1,0)},fill_:from?.fill??{value:1}})
  s.vertexShader='attribute float water;varying float water_;varying vec3 at_;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n water_=water;at_=(modelMatrix*vec4(position,1.)).xyz;')
  s.fragmentShader=`varying float water_;varying vec3 at_;uniform vec4 pair;uniform vec2 she;uniform vec3 airAt,key_,sun_;uniform float fill_;uniform sampler2D wood;
   float ph_(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float pn_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ph_(i),ph_(i+vec2(1,0)),f.x),mix(ph_(i+vec2(0,1)),ph_(i+1.),f.x),f.y);}
   // How much of a pole of this height and thickness the ray meets.
   float pole_(vec3 o,vec3 d,vec2 at,float r,float h0,float h1){vec2 k=normalize(d.xz),to=at-o.xz;float along=dot(to,k),off=abs(to.x*k.y-to.y*k.x),y=along*d.y/max(1e-4,length(d.xz));return along>0.?smoothstep(r,r*.72,off)*smoothstep(h0-.05,h0+.05,y)*smoothstep(h1+.05,h1-.05,y):0.;}
  `+s.fragmentShader.replace('#include <opaque_fragment>',`
   {
    // The edge runs in and out of the prints, and round it the sand has drunk its fill.
    float shore=water_+.20*(pn_(at_.xz*2.3)-.5)+.17*(pn_(at_.xz*7.1+5.)-.5)+.07*(pn_(at_.xz*19.)-.5),wet_=smoothstep(.335,.385,shore),damp_=smoothstep(.02,.30,shore);
    vec3 E=normalize(at_-cameraPosition),R=reflect(E,vec3(0.,1.,0.));
    // A breath of wind goes over it.
    R=normalize(R+vec3(sin(at_.x*31.+at_.z*17.),0.,cos(at_.z*37.-at_.x*11.))*.010);
    float el=asin(clamp(R.y,-1.,1.))*57.29578,u=atan(R.z,R.x)*.15915494,fres=.022+.978*pow(1.-clamp(-E.y,0.,1.),5.);
    ${m_.wood?`vec4 t=texture2D(wood,vec2(u,clamp((el+4.)/40.,.002,.998)),1.5);vec3 c=pow(t.rgb,vec3(2.2));c=c/max(vec3(.012),1.-c)*(key_*.22+vec3(.90,.98,1.12)*fill_)/1.75;
    // Far hills are as pale in the water as they are over it.
    float far_=smoothstep(.55,.70,u<0.?u+1.:u);c=mix(c,airAt,mix(.30,.62,far_));vec4 there=vec4(c,smoothstep(.2,.8,t.a)*step(el,35.8));`:'vec4 there=vec4(0.);'}
    // The barn: a wall under a long roof.
    if(R.x<-.001){float t=(${barn.x1.toFixed(2)}-at_.x)/R.x,z=at_.z+R.z*t,y=R.y*t,s=(${((barn.x0+barn.x1)/2).toFixed(2)}-at_.x)/R.x,zr=at_.z+R.z*s,yr=R.y*s;
     float wall=step(${barn.z0.toFixed(1)},z)*step(z,${barn.z1.toFixed(1)})*step(y,${barn.eave.toFixed(2)}),roof=step(${barn.z0.toFixed(1)},zr)*step(zr,${barn.z1.toFixed(1)})*step(yr,${barn.ridge.toFixed(2)})*(1.-wall)*step(${(barn.eave*.96).toFixed(2)},y);
     there=mix(there,vec4(vec3(.055,.045,.036)*(key_*.10+fill_),1.),wall);there=mix(there,vec4(vec3(.115,.058,.040)*(key_*.22+fill_),1.),roof);}
    float who=pole_(at_,R,she,.23,.0,1.72),horse=max(max(pole_(at_,R,pair.xy,.36+.55*pair.z,.62,1.62),pole_(at_,R,pair.xy,.23,1.5,2.42)),pole_(at_,R,pair.xy,.16+.45*pair.z,.0,.9)*.8);
    there=mix(there,vec4(vec3(.022,.021,.022)*(fill_+.4),1.),who);there=mix(there,vec4(vec3(.045,.026,.018)*(fill_+.4),1.),horse);
    // The sky comes from the light round the place. What stands before it takes it away.
    vec3 own=reflectedLight.directDiffuse+reflectedLight.indirectDiffuse,sky=reflectedLight.indirectSpecular+reflectedLight.directSpecular;
    outgoingLight=own*mix(.62,.40,wet_)+(mix(sky*1.15,there.rgb*fres*1.5,there.a)*wet_+sky*.10*damp_);
    // Where it mirrors one does not see the sand under it.
    diffuseColor.a=mix(damp_*.74,clamp(.80+fres*1.2,0.,1.),wet_)*smoothstep(0.,.06,water_);
   }
   #include <opaque_fragment>`)
 }
 m.customProgramCacheKey=()=>'home-puddle'+low+!!m_.wood
 const o=new T.Mesh(g,m);o.name='Puddle at the gate';o.receiveShadow=true;o.renderOrder=1;o.userData.noShadow=true;root.add(o)
 return {
  // The trainer goes elsewhere in the next lesson.
  stand(x:number,z:number){she.value.set(x,z)},
  // The middle of the horse, and how broad he looks from here: 0 end on, 1 from the side.
  step(s:Float32Array){pair.value.set(s[1],-s[2],Math.abs(sin(s[3])),0)}
 }
}
