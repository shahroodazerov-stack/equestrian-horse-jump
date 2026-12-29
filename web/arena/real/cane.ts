// Giant cane, Arundo donax, as it stands in the ditches behind the beach of Pampelonne (photograph 0111): stems of five or six metres that lean
// outwards from their foot, long blades that fold over and hang, and the buff plumes of last autumn above them all, against the sea.
// Every blade is a real one, folded along its middle. Two stands are built and set out many times, each turned and grown its own way.
import * as T from 'three'
import {lot} from '../lived'
import {air,breeze} from '../planters-leaves'
import type {Stage} from './stage'
import {aside} from './yard'
const {sin,cos,PI}=Math
type V3=[number,number,number]
export type Stand={x:number,z:number,y:number,h:number,seed:number}
const tone=(hex:number,m:number):V3=>{const c=new T.Color(hex);return [c.r*m,c.g*m,c.b*m]}
function stand(seed:number,low:boolean){
 // Built one metre high for one metre of cane: `own` holds how far a point gives way and the time of its stem.
 const pos:number[]=[],nor:number[]=[],col:number[]=[],own:number[]=[]
 const tri=(p:readonly V3[],n:V3,c:readonly V3[],w:readonly number[],beat:number)=>{for(let i=0;i<3;i++){pos.push(...p[i]);nor.push(...n);col.push(...c[i]);own.push(w[i],beat)}}
 const stems=low?7:19,leaves=low?6:13
 for(let i=0;i<stems;i++){
  const r=(j:number)=>lot([i,j,seed+401]),a=i*2.39996+r(1),R=.02+.155*Math.sqrt((i+.5)/stems),h=(.70+.34*r(2))*(i%5===4?.74:1),out=.03+.15*r(3),fx=R*cos(a),fz=R*sin(a),beat=r(4)*6.28,dry=r(5)<.16
  // The stem leans outwards the more the higher it is.
  const at=(t:number):V3=>[fx+cos(a)*out*t*t,h*t,fz+sin(a)*out*t*t],give=(t:number)=>t*t*.085,s=.0042,reed=tone(dry?0xb9a468:0x8f9a55,.8)
  for(let j=0;j<2;j++){const A=at(j/2),B=at((j+1)/2);for(const [u,v] of [[1,0],[-.5,.87]])tri([[A[0]-u*s,A[1],A[2]-v*s],[A[0]+u*s,A[1],A[2]+v*s],[B[0],B[1],B[2]]],[v,.25,-u],[reed,reed,reed],[give(j/2),give(j/2),give((j+1)/2)],beat)}
  for(let k=0;k<leaves;k++){
   const q=(j:number)=>lot([i*31+k,j,seed+907]),t=.20+.78*(k+.3+.6*q(1))/leaves,b=k*PI+a*3+(q(2)-.5)*1.5,L=(.105+.075*q(3))*(1.15-.35*t),w=low?.0068+.004*q(4):.0046+.0026*q(4),P=at(t),g=give(t),rise=.55+.55*q(5),c=cos(b),d=sin(b),old=t<.42&&q(6)<.5
   // Up from the stem, over, and down: three joints, the last one hangs.
   const J=(f:number,y:number):V3=>[P[0]+c*L*f,P[1]+L*y,P[2]+d*L*f],p0=J(0,0),p1=J(.46,.42*rise),p2=J(.86,.30*rise-.10),p3=J(1.06,-.34+.18*q(7)),lit=.60+.50*t,base=tone(old?0x9a8c55:q(8)<.3?0x8f9f55:0x6f8547,lit*.86),tip=tone(old?0xad9a64:0x93a35d,lit)
   const wide=(p:V3,m:number):[V3,V3]=>[[p[0]-d*w*m,p[1],p[2]+c*w*m],[p[0]+d*w*m,p[1],p[2]-c*w*m]],[a1,b1]=wide(p1,1),[a2,b2]=wide(p2,.72),up:V3=[c*-.35,.9,d*-.35],over:V3=[c*.45,.85,d*.45],hang:V3=[c*.85,.45,d*.85],G=[g,g+L*.05,g+L*.14,g+L*.24]
   tri([p0,b1,a1],up,[base,base,base],[G[0],G[1],G[1]],beat+k);tri([a1,b1,a2],over,[base,base,tip],[G[1],G[1],G[2]],beat+k);tri([b1,b2,a2],over,[base,tip,tip],[G[1],G[2],G[2]],beat+k);if(!low)tri([a2,b2,p3],hang,[tip,tip,tip],[G[2],G[2],G[3]],beat+k)
  }
  // The plume of last year: a loose brush, bent over to the side the wind comes to.
  if(r(6)<.40&&h>.72){
   const P=at(1),L=.046+.030*r(7),n=low?2:5,buff=tone(r(8)<.35?0xbdb7a4:0xa39c86,.90),dark=tone(0x837b66,.82),bend=.18+.34*r(9)
   for(let k=0;k<n;k++){const b=k*PI/n*2+r(10),c=cos(b),d=sin(b),w=.0032+.0018*r(11+k),lean=bend*(.6+.4*r(20+k)),M:V3=[P[0]+c*w*1.5+lean*L*.35,P[1]+L*(.42+.12*r(30+k)),P[2]+d*w*1.5],Q:V3=[P[0]+lean*L*.95+c*w,P[1]+L*(.80+.22*r(40+k)),P[2]+d*w*1.2],n_:V3=[c*.6,.6,d*.6],G=give(1)
    tri([P,[M[0]-d*w,M[1],M[2]+c*w],[M[0]+d*w,M[1],M[2]-c*w]],n_,[dark,buff,buff],[G,G+.012,G+.012],beat);tri([[M[0]-d*w,M[1],M[2]+c*w],[M[0]+d*w,M[1],M[2]-c*w],Q],n_,[buff,buff,buff],[G+.012,G+.012,G+.034],beat)}
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setAttribute('own',new T.Float32BufferAttribute(own,2));return g
}
let made:T.MeshStandardMaterial|undefined
function look(){
 if(made)return made
 const m=made=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.72,metalness:0,envMapIntensity:.6})
 // A gust walks through the cane from the sea side: one sees it come, stem after stem, and behind it they swing back.
 m.onBeforeCompile=s=>{s.uniforms.air=air;s.vertexShader='attribute vec2 own;uniform vec4 air;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  {vec3 at_=(instanceMatrix*vec4(position,1.)).xyz;float t=air.x,walk=dot(at_.xz,vec2(.11,.19)),gust=.5+.5*sin(t*.55-walk)+.35*sin(t*1.13-walk*2.3+1.);
   vec3 to_=vec3(.94,0.,.34)*(own.x*(.55*gust+.30*sin(t*1.9+own.y)*(.4+gust)))+vec3(sin(own.y),.5,cos(own.y))*own.x*.16*sin(t*5.1+own.y*3.);
   transformed+=transpose(mat3(instanceMatrix))*to_/max(dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),1e-4)*length(instanceMatrix[1].xyz);}`)
  s.fragmentShader=s.fragmentShader.replace('#include <lights_physical_pars_fragment>',`#include <lights_physical_pars_fragment>
   void RE_Cane(const in IncidentLight l,const in vec3 p,const in vec3 n,const in vec3 v,const in vec3 cn,const in PhysicalMaterial material,inout ReflectedLight r){
    RE_Direct_Physical(l,p,n,v,cn,material,r);r.directDiffuse+=max(0.,-dot(n,l.direction))*.70*l.color*BRDF_Lambert(material.diffuseColor*vec3(1.18,1.15,.62));
   }
   #undef RE_Direct
   #define RE_Direct RE_Cane`)}
 m.customProgramCacheKey=()=>'cane';m.name='Cane';return m
}
export function cane(s:Stage,list:readonly Stand[]){
 const d=new T.Object3D(),c=new T.Color()
 for(const k of [0,1]){
  const mine=list.filter((_,i)=>i%2===k),m=new T.InstancedMesh(stand(k*13+5,s.low),look(),mine.length)
  mine.forEach((q,i)=>{const r=(j:number)=>lot([q.seed,j,53]),wide=q.h*(.92+.34*r(1));d.position.set(q.x,q.y,q.z);d.rotation.set(0,r(2)*6.28,0);d.scale.set(wide,q.h,wide);d.updateMatrix();m.setMatrixAt(i,d.matrix);const t=.80+.34*r(3);m.setColorAt(i,c.setRGB(t*(.97+.10*r(4)),t,t*(.86+.16*r(5))))})
  m.name='Cane before the beach';m.receiveShadow=true;m.onBeforeRender=()=>breeze();aside(s).add(m)
 }
}

