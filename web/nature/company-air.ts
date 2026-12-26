// A few seeds, petals or leaves come off whatever he brushes past. Which plant gives what is `sheds` in company-shapes.ts.
// The place of the horse is the head of his wake (wake.ts); only the squares round him are asked, and a plant gives once
// for each time he passes. The flight is worked out in the shader from the moment it began.
import * as T from 'three'
import {rand} from '../mesh'
import {wake} from '../wake'
import {breath} from './wind'
import type {C} from './company-shapes'

export type Giver={x:number,y:number,z:number,tall:number,over:boolean,ink:C}
const square=4,key=(x:number,z:number)=>Math.floor(x/square)*8192+Math.floor(z/square)
export function shedding(root:T.Object3D,list:readonly Giver[],clock:T.IUniform<number>,low:boolean){
 if(!list.length)return
 const n=low?90:360,g=new T.InstancedBufferGeometry(),a=(k:number)=>{const b=new T.InstancedBufferAttribute(new Float32Array(k*n),k);b.setUsage(T.DynamicDrawUsage);return b},born=a(4),fly=a(4),ink=a(3);born.array.fill(1e9)
 g.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,0,-.62,.12,0,.62,.12,1,0,0],3));g.setAttribute('normal',new T.Float32BufferAttribute([0,0,1,0,0,1,0,0,1,0,0,1],3));g.setIndex([0,1,2,1,3,2]);g.setAttribute('born',born);g.setAttribute('fly',fly);g.setAttribute('ink',ink);g.instanceCount=n
 const m=new T.MeshLambertMaterial({side:T.DoubleSide,name:'Off the stems'})
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{clock,breath});s.vertexShader='attribute vec4 born,fly;attribute vec3 ink;uniform float clock;uniform vec4 breath;varying vec3 ink_;\n'+s.vertexShader.replace('#include <beginnormal_vertex>',`ink_=ink;float t=clock-born.w,own=fly.w,life=2.6+2.2*own,a=t*(3.+5.*own)+own*40.,b=t*(2.4+3.*fract(own*7.))+own*23.;vec3 X=vec3(cos(a),0.,sin(a)),Y=vec3(-sin(a)*cos(b),sin(b),cos(a)*cos(b)),Z=cross(X,Y);vec3 objectNormal=Z;`)
   .replace('#include <begin_vertex>',`float on=step(0.,t)*step(t,life),e=(1.-exp(-2.6*t))/2.6,fall=.34+.55*fract(own*13.);
    vec3 at=born.xyz+vec3(fly.x*e,(fly.y+fall)*e-fall*t,fly.z*e)+vec3(breath.x,0.,breath.y)*breath.z*(1.1+.8*own)*t*min(1.,t)+.10*vec3(sin(t*3.1+own*50.),.4*sin(t*4.3+own*31.),cos(t*2.7+own*37.))*min(t,1.);
    vec3 transformed=at+(X*position.x+Y*position.y+Z*position.z)*(.017+.016*fract(own*5.))*on*smoothstep(0.,.08,t)*smoothstep(life,life-.5,t);`)
  s.fragmentShader='varying vec3 ink_;\n'+s.fragmentShader.replace('#include <map_fragment>','diffuseColor.rgb=ink_;').replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   #if NUM_DIR_LIGHTS>0
   reflectedLight.directDiffuse+=diffuseColor.rgb*directionalLights[0].color*RECIPROCAL_PI*.55*max(0.,-dot(normal,directionalLights[0].direction));
   #endif`)}
 m.customProgramCacheKey=()=>'off the stems'
 const o=new T.Mesh(g,m);o.name='Off the stems';o.frustumCulled=false;o.receiveShadow=true;o.userData.noShadow=true;o.visible=false
 const cells=new Map<number,number[]>(),last=new Float32Array(list.length).fill(-99);list.forEach((p,i)=>{const k=key(p.x,p.z);(cells.get(k)??cells.set(k,[]).get(k)!).push(i)})
 let at=0,was=-1,until=-1,q=rand(4242)
 o.userData.select=()=>{
  const h=wake.value[0],t=clock.value;if(t<was-.01){q=rand(4242);at=0;born.array.fill(1e9);last.fill(-99);until=-1;born.needsUpdate=true}was=t
  if(h.z>.28){let some=false;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const k of cells.get(key(h.x+square*i,h.y+square*j))??[]){
   const p=list[k];if(t-last[k]<6)continue;const dx=p.x-h.x,dz=p.z-h.y,d=Math.hypot(dx,dz);if(d>(p.over?3.4:3.1))continue
   last[k]=t;const go=wake.value[1],vx=h.x-go.x,vz=h.y-go.y,l=Math.hypot(vx,vz),fast=l>.01&&l<6?1/l:0,many=p.over?4:2+Math.floor(3.2*q());some=true
   for(let e=0;e<many;e++){const A=q()*6.283,R=p.over?1.7*Math.sqrt(q()):.28*Math.sqrt(q());born.setXYZW(at,p.x+R*Math.cos(A),p.y+p.tall*(.72+.24*q()),p.z+R*Math.sin(A),t+.12*q());fly.setXYZW(at,vx*fast*(1.6+2.2*q())*h.z+.7*(q()-.5)-dx*.12,p.over?.1:.35+.8*q(),vz*fast*(1.6+2.2*q())*h.z+.7*(q()-.5)-dz*.12,q());const v=.8+.45*q();ink.setXYZ(at,p.ink[0]*v,p.ink[1]*v,p.ink[2]*v);at=(at+1)%n}}
   if(some){until=t+5;born.needsUpdate=fly.needsUpdate=ink.needsUpdate=true}}
  o.visible=t<until}
 root.add(o)
}
