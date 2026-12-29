// The fan palm of the gardens of the south, Washingtonia: a thin trunk that goes on and on, at its top hardly twenty folded fans on long pale
// stalks, so that one sees the sky between them (Vejer, photograph 0182), light that comes through the blades from behind,
// and, under the head, the dry ones that nobody has cut yet. The feather palms of web/groves.ts are another plant.
import * as T from 'three'
import {lot} from '../lived'
import {air,breeze} from '../planters-leaves'
import type {Stage} from './stage'
import {aside} from './yard'
const {sin,cos,PI,max,min,hypot}=Math
type V3=[number,number,number]
// Where it stands, how high its head is, how wide the head, and how thick the trunk at the foot. `lean`: metres that the top stands off to +x.
export type Fan={x:number,z:number,y?:number,h:number,r?:number,girth?:number,lean?:number,skirt?:number}
const add=(a:V3,b:V3,k=1):V3=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],cross=(a:V3,b:V3):V3=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=(a:V3):V3=>{const l=hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l]}
export function fanPalms(s:Stage,list:readonly Fan[]){
 // How much of the wind a point takes: its share of the trunk, how far out on its fan it lies, and the time of that fan.
 const pos:number[]=[],nor:number[]=[],col:number[]=[],own:number[]=[],c=new T.Color(),low=s.low;let at_=(_:V3):[number,number,number]=>[0,0,0]
 const tri=(p:readonly V3[],n:readonly V3[],k:readonly [number,number,number][])=>{for(let i=0;i<3;i++){pos.push(...p[i]);nor.push(...n[i]);col.push(...k[i]);own.push(...at_(p[i]))}}
 const tone=(hex:number,m:number):[number,number,number]=>{c.setHex(hex);return [c.r*m,c.g*m,c.b*m]}
 list.forEach((q,n)=>{
  const d=(i:number,j:number)=>lot([i,j,n+61]),y0=q.y??0,R=q.r??1.75,g=q.girth??.27,h=q.h,lean=q.lean??.35,top=(t:number):V3=>[q.x+lean*t*t,y0+h*t,q.z+.14*sin(t*3+n)]
  at_=p=>{const t=(p[1]-y0)/h;return [t*t*h*.011,0,n]}
  // The trunk: grey and smooth where the old stalks have fallen, their stumps still on it below the head.
  const sides=low?6:14,rings=low?6:46,at=(i:number,j:number):[V3,V3]=>{const t=j/rings,a=2*PI*i/sides,r=g*(1+.62*max(0,1-t*5)**1.5)*(1-.30*t)*(t>.93?1.20+.10*((i+j)%2):1)*(1+.05*(d(i,j)-.5)),n_:V3=[cos(a),.05,sin(a)];return [add(top(t),[n_[0]*r,0,n_[2]*r]),n_]}
  const bark=(i:number,j:number)=>{const t=j/rings,q=d(i%sides,j+40);return t>.86?/* Under the head the feet of the last stalks still sit, red brown. */tone(q<.4?0x7d6a40:q<.7?0x5c4a30:0x8a8048,.70+.4*q):t>.40?low?tone(0xb39a7a,.8+.4*q):tone(0x6e5a45,.75+.5*q):t>.385?tone(0x8a6242,.8+.4*q):tone(0xbdb08f,(.90+.14*q)*(j%2?1:.95)*(t<.04?.8:1))}
  for(let j=0;j<rings;j++)for(let i=0;i<sides;i++){const A=at(i,j),B=at((i+1)%sides,j),C=at((i+1)%sides,j+1),D=at(i,j+1),ka=bark(i,j),kb=bark(i+1,j),kc=bark(i+1,j+1),kd=bark(i,j+1);tri([A[0],D[0],B[0]],[A[1],D[1],B[1]],[ka,kd,kb]);tri([B[0],D[0],C[0]],[B[1],D[1],C[1]],[kb,kd,kc])}
  // What the saw left of the stalks: a hand of fibre each, set in a screw round the trunk, the cut pale and the foot in the shade of the next one below.
  if(!low)for(let j=0,step_=.062,m=Math.floor(h*.56/step_);j<m;j++){const t0=.405+.56*(j+.5)/m,v=j/m,n_=11;for(let i=0;i<n_;i++){
   const e=d(i,j+300),f=d(i,j+500);if(e<.05)continue
   const a=(i+(j%2)*.5+j*.11+.22*(e-.5))/n_*2*PI,w=PI*g/n_*(.80+.34*f),[c0,s0]=[cos(a),sin(a)],out=.030+.030*f+.012*v,tall=step_*(1.05+.5*e)/h,r_=(t:number)=>g*(1-.30*t)*.985,P=top(t0-tall*.5),Q=top(t0+tall*.5),R0=r_(t0),R1=r_(t0)+out,at3=(o:V3,ra:number,s:number):V3=>[o[0]+c0*ra-s0*s,o[1],o[2]+s0*ra+c0*s]
   const A=at3(P,R0,-w*.86),B=at3(P,R0,w*.86),C=at3(Q,R1,w),D=at3(Q,R1,-w),E=at3(top(t0+tall*.62),R0,w*.9),F=at3(top(t0+tall*.62),R0,-w*.9),N:V3=[c0,-.25,s0],U:V3=[c0*.55,.83,s0*.55],l:V3=[c0*.8+s0*.6,-.1,s0*.8-c0*.6],k:V3=[c0*.8-s0*.6,-.1,s0*.8+c0*.6]
   const foot_=tone(e<.3?0x6b533c:0x7f654a,.62+.30*f),face_=tone(e<.22?0x8d6a48:e<.6?0xa88d6c:0xbda788,.78+.42*f),cut=tone(e>.80?0xb99c74:0xdccfb4,.80+.30*f)
   tri([A,D,B],[l,l,k],[foot_,face_,foot_]);tri([B,D,C],[k,N,k],[foot_,face_,face_]);tri([D,F,C],[U,U,U],[cut,cut,cut]);tri([C,F,E],[U,U,U],[cut,cut,cut])}}
  const heart=top(1),leaves=low?13:h<7?26:25,dead=q.skirt??(low?3:5),seg=low?6:h<7?26:14 // A low head is looked at from the saddle: its fans have the many narrow fingers they have in life.
  for(let i=0;i<leaves+dead;i++){
   const dry=i>=leaves,u=dry?(i-leaves)/dead:i/leaves,az=i*2.39996+.7*d(i,1),/* The young ones stand up in a tuft, only the last third lies out to the side. */up=dry?-1.26-.20*d(i,2):1.44-1.62*u**1.3+.36*(d(i,2)-.5),stalk=R*(dry?.24:.26+.36*Math.sqrt(u)+.18*d(i,3)),span=R*(dry?.24:(.46+.20*d(i,4))*(1-.16*u)),way:V3=[cos(az)*cos(up),sin(up),sin(az)*cos(up)],side:V3=[-sin(az),0,cos(az)],face=unit(cross(side,way))
   const beat=n*2.1+i*1.37,dead_=dry?.45:1;at_=p=>[h*.011,min(1.25,hypot(p[0]-heart[0],p[1]-heart[1],p[2]-heart[2])/R)*dead_*R*.055,beat]
   const foot=add(heart,[0,dry?-.10-.5*d(i,5):-.12*u,0]),hub=add(add(foot,way,stalk),[0,-.12*stalk*(1-Math.abs(sin(up))),0]),w=.026,P=tone(dry?0x9c7a44:0xb9bd74,.95);tri([add(foot,side,-w),add(foot,side,w),hub],[face,face,face],[P,P,P])
   // Every fan is folded along its ribs and split almost to the middle. The splits end in points, and the points hang.
   const fall=dry?0:max(0,u-.30)*.95*(.6+.8*d(i,11)),blade=unit(add(way,[0,-fall,0])),open=dry?.46:1.12+.52*d(i,6),sag=dry?.12:.12+.66*u*u,twist=.7*(d(i,7)-.5),m=(.78+.46*d(i,8))*(dry?.8:1)*(1-.12*u),inner=tone(dry?0x6f5a33:0x34451c,m*.90),mid_=tone(dry?0x857049:u>.88&&d(i,9)<.3?0x757a3c:0x5c7034,m*1.05),tip_=tone(dry?0xb09a68:0x8d9b50,m*1.0),out=unit(add(way,[0,.40,0]))
   const point=(a:number,r:number,fold:number,hang=0):V3=>{const x=cos(a),y=sin(a),p=add(add(hub,blade,x*r*span),side,y*r*span);return add(add(p,face,(fold*.045+twist*y*.3)*r*span),[0,-(sag*r*r*(.6+.4*Math.abs(y))+hang)*span,0])},n0=(k:number):V3=>unit(add(add([out[0]*.75,out[1]*.75,out[2]*.75],face,.45),side,k*.38))
   for(let j=0;j<seg;j++){
    const a=-open+2*open*j/seg,b=-open+2*open*(j+1)/seg,e=(a+b)/2,f=(b-a)*.36,reach=.86+.32*d(i*20+j,2),bend=dry?.02:.06+.30*d(i*20+j,3)**1.5+.24*u,slit=.33+.12*d(i*20+j,5),A=point(a,slit,-1),B=point(b,slit,-1),M=point(e,slit+.05,1),C=point(e-f*.62,.76,-.3,bend*.30),D=point(e+f*.62,.76,-.3,bend*.30),Q=point(e+.16*(d(i*20+j,1)-.5),reach,.1,bend),/* no finger has the light of the next one */own_=.74+.52*d(i*20+j,6),mid=mid_.map(x=>x*own_) as V3,tip=(d(i*20+j,7)<.13?[tip_[0]*1.25,tip_[1]*.98,tip_[2]*.8]:tip_).map(x=>x*own_) as V3
    if(low){tri([hub,A,B],[n0(0),n0(-1),n0(1)],[inner,mid,mid]);tri([A,Q,B],[n0(-1),n0(0),n0(1)],[mid,tip,mid]);continue}
    tri([hub,A,M],[n0(-.6),n0(-1),n0(-.6)],[inner,mid,mid]);tri([hub,M,B],[n0(.6),n0(.6),n0(1)],[inner,mid,mid])
    tri([A,C,M],[n0(-1),n0(-.8),n0(-.5)],[mid,mid,mid]);tri([M,D,B],[n0(.5),n0(.8),n0(1)],[mid,mid,mid]);tri([M,C,D],[n0(0),n0(-.7),n0(.7)],[mid,mid,mid]);tri([C,Q,D],[n0(-.7),n0(0),n0(.7)],[mid,tip,mid])
   }
  }
 })
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new T.Float32BufferAttribute(nor,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
 geo.setAttribute('own',new T.Float32BufferAttribute(own,3))
 const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.80,metalness:0,envMapIntensity:.62})
 // The top of a tall trunk goes slowly to and fro, every fan nods on its stalk, and its fingers rattle.
 m.onBeforeCompile=s=>{s.uniforms.air=air;s.vertexShader='attribute vec3 own;uniform vec4 air;varying float blade_;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  blade_=step(.0001,own.y);
  {float t=air.x,gust=.55+.45*sin(t*.37+own.z*.05+position.x*.04)+.30*sin(t*.83+position.z*.06);vec2 to_=vec2(cos(air.z),sin(air.z));
   transformed.xz+=to_*own.x*(.55*gust+.45*sin(t*.92+position.x*.03));
   float nod=sin(t*1.7+own.z),fine_=sin(t*7.3+own.z*3.+dot(position,vec3(5.1,3.7,4.3)));
   transformed+=(vec3(to_.x*.8,-.55*gust,to_.y*.8)*(.5+.5*nod)*gust+vec3(sin(own.z),.8,cos(own.z))*.22*nod+vec3(.10,.16,.10)*fine_*gust)*own.y;}`)
  // A blade is as thin as paper: against the sun it is brighter than with it, and yellow.
  s.fragmentShader='varying float blade_;\n'+s.fragmentShader.replace('#include <lights_physical_pars_fragment>',`#include <lights_physical_pars_fragment>
   void RE_Fan(const in IncidentLight l,const in vec3 p,const in vec3 n,const in vec3 v,const in vec3 cn,const in PhysicalMaterial material,inout ReflectedLight r){
    RE_Direct_Physical(l,p,n,v,cn,material,r);r.directDiffuse+=blade_*max(0.,-dot(n,l.direction))*.85*l.color*BRDF_Lambert(material.diffuseColor*vec3(1.25,1.20,.55));
   }
   #undef RE_Direct
   #define RE_Direct RE_Fan`)}
 m.customProgramCacheKey=()=>'fan palm'
 const mesh=new T.Mesh(geo,m);mesh.castShadow=true;mesh.receiveShadow=true;mesh.name='Fan palms';mesh.onBeforeRender=()=>breeze();aside(s).add(mesh);return mesh
}
