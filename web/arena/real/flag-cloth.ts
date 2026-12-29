// The cloth of flags in the wind. All flags of a list are one mesh and one draw; the card works out how each lies.
// A flag is a strip of cloth that neither stretches nor shrinks: it is laid from the pole outwards in eight short
// lengths, and each turns a little further than the one before. So it gets shorter where it folds, hangs down where
// the wind lets go, and its lower half comes after the upper one.
import * as T from 'three'
import {flag} from '../../flags'
import {canvasTexture,rand} from '../../mesh'
import type {P3} from '../body'
type Art=Record<string,(c:CanvasRenderingContext2D)=>void>
// at: the upper corner at the pole. dir: where the wind blows to, 0 is +x and a quarter turn +z.
// force: 1 stands out, .5 the wind of a summer afternoon, .2 hangs.
// art: a flag that no nation has, painted on 60 by 40. All that share a `team` share it.
// hung: a flag that hangs by its short side from a rail or the edge of a roof. `at` is then its upper right corner as one looks at it, `dir` runs
// from there along the rail, w is how far it hangs down, and `hung` how much of that the air moves it at its foot: .07 under a roof.
// tall: a narrow cloth tied to its pole from top to bottom. Its `art` lies on its side: 60 is the height of the cloth from its foot up, 40 its
// width from the pole out, so that a name is written like any other and reads upwards.
export type Flown={at:P3,w:number,h?:number,team:string,dir:number,force:number,art?:(c:CanvasRenderingContext2D)=>void,hung?:number,tall?:boolean}
const cloth=`uniform float time_;attribute vec4 from_;attribute vec3 size_;attribute vec4 part_;varying vec3 lies_;
 vec3 last_;
 vec3 hung_(vec2 q){
  float s=from_.w,air=-size_.z*size_.x,go=time_*(1.05+.25*sin(s*3.)),puff=.55+.45*sin(time_*.31-dot(from_.xz,vec2(.045,.031))+s*.4);
  float out_=air*puff*(q.x*q.x*(.75*sin(go+s)+.35*sin(go*1.93+s*2.+q.y*1.6)+.35)+.30*q.x*sin(q.x*6.2-time_*2.1+s*4.+q.y*2.3)),side_=air*.30*q.x*q.x*sin(go*.71+s*5.);
  vec2 r=vec2(cos(part_.z),sin(part_.z));return vec3(r.x*(q.y*size_.y+side_)-r.y*out_,-q.x*size_.x,r.y*(q.y*size_.y+side_)+r.x*out_);}
 vec3 fly_(vec2 q){
  if(size_.z<0.){vec3 p=hung_(q);last_=hung_(q+vec2(.02,0.))-p;return p;}
  float s=from_.w,go=part_.z+.22*sin(s*9.1)+.18*sin(time_*.23+s)+.09*sin(time_*.71+s*2.3),c=cos(go),d=sin(go);
  // A gust comes across the ring: whoever stands in its way first is lifted first.
  float gust=.5+.5*sin(time_*.42-dot(from_.xz,vec2(cos(part_.z),sin(part_.z)))*.055+1.1*sin(time_*.117+s*.25)),f=min(1.,size_.z*(.55+.55*gust));
  float down=1.42*(1.-f)*(1.-f*.35)+.03,amp=mix(1.10,.78,f),speed=2.1+5.2*size_.z,du=q.x/float(STEPS);vec3 p=vec3(0.);
  for(int i=0;i<STEPS;i++){
   float u=(float(i)+.5)*du,ph=u*8.6-time_*speed+q.y*(1.1+.5*sin(s*3.))+s*5.,a=amp*smoothstep(-.02,.55,u);
   float turn=a*(sin(ph)+.38*sin(ph*2.17+s*3.+q.y*2.2)+.30*sin(ph*.41+s)),dip=down*(.62+.5*u)+.34*u*sin(ph*.62+1.+s*3.)+.16*q.y*u*sin(ph*1.3+s);
   last_=vec3(cos(turn)*cos(dip),-sin(dip),sin(turn)*cos(dip));p+=last_*du;}
  p*=size_.x;p.y-=q.y*size_.y;p.z+=.07*q.y*q.x*size_.x*sin(time_*speed*.5+s*4.);
  last_=vec3(last_.x*c-last_.z*d,last_.y,last_.x*d+last_.z*c);
  return vec3(p.x*c-p.z*d,p.y,p.x*d+p.z*c);}\n`
export function fly(root:T.Object3D,list:readonly Flown[],o:{low:boolean,own?:Art,seed?:number}){
 const {low}=o,r=rand(o.seed??811),flown=list.filter(f=>f.team),teams=[...new Set(flown.map(f=>f.team))],n=flown.length,time={value:0}
 if(!n)return (_:number)=>{}
 const cols=Math.min(teams.length,6),rows=Math.ceil(teams.length/cols),big=Math.max(...flown.map(f=>Math.max(f.w,(f.h??0)*.8)))>2.4,W=low?96:flown.some(f=>f.tall)?384:big?288:192,H=W*2/3
 const map=canvasTexture(cols*W,rows*H,c=>teams.forEach((t,i)=>{c.save();c.translate(i%cols*W,Math.floor(i/cols)*H);c.beginPath();c.rect(0,0,W,H);c.clip();c.scale(W/60,H/40);const art=o.own?.[t]??flown.find(f=>f.team===t)?.art;if(art)art(c);else flag(c,t);c.restore()}))
 const g=new T.PlaneGeometry(1,1,low?7:big?22:16,low?2:big?7:5).translate(.5,-.5,0),from=new Float32Array(4*n),part=new Float32Array(4*n),size=new Float32Array(3*n),room=new T.Box3()
 flown.forEach((f,i)=>{const q=teams.indexOf(f.team),h=f.h??f.w/1.5,p=new T.Vector3(...f.at);from.set([...f.at,r()*6.3],4*i);part.set([(q%cols)/cols,1-Math.floor(q/cols)/rows,f.dir,f.tall?1:0],4*i);size.set([f.w,h,(f.hung?-f.hung:f.force)*(.9+.2*r())],3*i);room.expandByPoint(p.clone().addScalar(f.w+h)).expandByPoint(p.addScalar(-f.w-h))})
 const own=new T.InstancedBufferGeometry();own.index=g.index;for(const a of ['position','normal','uv'])own.setAttribute(a,g.getAttribute(a));own.instanceCount=n
 own.setAttribute('from_',new T.InstancedBufferAttribute(from,4));own.setAttribute('part_',new T.InstancedBufferAttribute(part,4));own.setAttribute('size_',new T.InstancedBufferAttribute(size,3));own.boundingBox=room;own.boundingSphere=room.getBoundingSphere(new T.Sphere())
 const m=new T.MeshStandardMaterial({map,roughness:.72,side:T.DoubleSide,envMapIntensity:.7})
 m.onBeforeCompile=s=>{
  s.uniforms.time_=time;s.uniforms.cell_={value:new T.Vector2(1/cols,1/rows)}
  s.vertexShader='uniform vec2 cell_;\n'+cloth.replaceAll('STEPS',low?'5':'8')+s.vertexShader
   .replace('#include <beginnormal_vertex>','vec2 q_=vec2(position.x,-position.y);vec3 p_=fly_(q_),e_=last_,b_=fly_(q_+vec2(0.,.05))-p_;vec3 objectNormal=normalize(cross(b_,e_));lies_=vec3(q_*size_.xy,from_.w);')
   .replace('#include <begin_vertex>','vec3 transformed=from_.xyz+p_;')
   .replace('#include <uv_vertex>','#include <uv_vertex>\nvMapUv=part_.xy+(part_.w>.5?vec2(uv.y,-uv.x):vec2(uv.x,uv.y-1.))*cell_;')
  s.fragmentShader=`varying vec3 lies_;
  float ha_(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  float no_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ha_(i),ha_(i+vec2(1.,0.)),f.x),mix(ha_(i+vec2(0.,1.)),ha_(i+1.),f.x),f.y);}
  `+s.fragmentShader
   // The hem along three sides is double, and the strip of white canvas at the pole holds the rope.
   .replace('#include <map_fragment>','#include <map_fragment>\nfloat hoist_=1.-smoothstep(.030,.036,lies_.x);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.71,.68),hoist_);')
   .replace('#include <normal_fragment_maps>',low?'#include <normal_fragment_maps>':`#include <normal_fragment_maps>
   {// Creases that run out from the two corners at the pole, and the soft ones of cloth that lay folded.
    float wide_=max(fwidth(lies_.x),fwidth(lies_.y)),near_=1.-smoothstep(.012,.05,wide_);
    if(near_>0.){vec2 p=lies_.xy;float s=lies_.z*17.,r=length(p),a=atan(p.y,p.x+.03);
     float h_=.050*smoothstep(0.,.25,r)*exp(-r*.8)*no_(vec2(a*7.+s,r*1.1))+.034*no_(vec2(dot(p,vec2(4.2,1.9))+s,dot(p,vec2(-.7,1.6))))+.007*no_(p*vec2(17.,9.)+s);
     vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1)*faceDirection;
     normal=normalize(abs(det)*normal-near_*sign(det)*(dFdx(h_)*r1+dFdy(h_)*r2));}}`)
   // Of the sun that falls on the back of thin cloth two thirds come through it.
   .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   #if NUM_DIR_LIGHTS > 0
   reflectedLight.directDiffuse+=directionalLights[0].color*max(0.,-dot(normal,directionalLights[0].direction))*diffuseColor.rgb*.24*(1.-.6*hoist_);
   #endif
   // The sky on the other side shines through as well.
   reflectedLight.indirectDiffuse*=1.40;`)}
 m.customProgramCacheKey=()=>'flag cloth '+low
 const mesh=new T.Mesh(own,m);mesh.name='Flags in the wind';mesh.castShadow=false;mesh.receiveShadow=true;root.add(mesh)
 return (seconds:number)=>{time.value=seconds}
}
