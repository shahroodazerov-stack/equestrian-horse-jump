// Monaco never stops building. On photograph 0183 three tower cranes stand over the upper town: a red one on the left, a yellow one whose jib
// points at the harbour, and on the right a blue mast with a jib in red and white. Each turns a while, stands a while with its load, turns back.
import * as T from 'three'
import {air,breeze} from '../planters-leaves'
import type {P3} from '../body'

const {hypot,min,max}=Math
// The root of an arena gives every mesh the shade of its stands and takes the mesh's own shader for it: hand over a group that stands aside.
export type TowerCrane={x:number,z:number,foot:number,top:number,mast:number,jib:readonly number[],long:number,
 // Where the jib points at rest, how far it swings from there, how many seconds until it is back, and where in all that it is now.
 yaw:number,swing:number,round:number,at:number}
export function towerCranes(root:T.Object3D,list:readonly TowerCrane[],low:boolean){
 const P:number[]=[],N:number[]=[],C:number[]=[],H:number[]=[],I:number[]=[],c=new T.Color(),u=new T.Vector3(),v=new T.Vector3(),w=new T.Vector3(),n=new T.Vector3()
 for(const [i,q] of list.entries()){
  const turns=(a:P3,e:P3,t:number,colour:number,moving:boolean)=>{
   // A bar with four sides from a to e. What turns is kept round the middle of its mast; the shader puts it there.
   u.set(e[0]-a[0],e[1]-a[1],e[2]-a[2]);if(u.length()<.01)return;u.normalize();v.set(0,1,0);if(Math.abs(u.y)>.9)v.set(1,0,0);w.crossVectors(u,v).normalize();v.crossVectors(w,u);c.setHex(colour)
   for(let k=0;k<4;k++){const s=[[1,1],[1,-1],[-1,-1],[-1,1]] as const,b=P.length/3,[s0,s1]=[s[k],s[(k+1)%4]];n.copy(v).multiplyScalar(s0[0]+s1[0]).addScaledVector(w,s0[1]+s1[1]).normalize()
    for(const [p,o] of [[a,s0],[a,s1],[e,s1],[e,s0]] as const){P.push(p[0]+(v.x*o[0]+w.x*o[1])*t/2,p[1]+(v.y*o[0]+w.y*o[1])*t/2,p[2]+(v.z*o[0]+w.z*o[1])*t/2);N.push(n.x,n.y,n.z);C.push(c.r,c.g,c.b);H.push(q.x,q.z,moving?1+i:0)}
    I.push(b,b+1,b+2,b,b+2,b+3)}}
  const h=q.top-q.foot,m=.95,bay=low?6:3.4,leg=.24,thin=.15,b=(x:number,y:number,z:number):P3=>[x,q.foot+y,z]
  for(const x of [-m,m])for(const z of [-m,m])turns(b(x,0,z),b(x,h,z),leg,q.mast,false)
  for(let y=0,j=0;y<h-bay*.5;y+=bay,j++){const s=j%2?1:-1,y1=min(h,y+bay);for(const o of [-m,m]){turns(b(-m*s,y,o),b(m*s,y1,o),thin,q.mast,false);turns(b(o,y,m*s),b(o,y1,-m*s),thin,q.mast,false);if(!low){turns(b(-m,y1,o),b(m,y1,o),thin,q.mast,false);turns(b(o,y1,-m),b(o,y1,m),thin,q.mast,false)}}}
  // The turntable, the cabin beside it, the head, the jib with three chords, the arm behind with its blocks of concrete, the ropes that hold both.
  const J=(j:number)=>q.jib[j%q.jib.length],L=q.long,back=L*.27,peak=7.5
  turns(b(0,h,0),b(0,h+1.4,0),2.3,0x6d7276,true);turns(b(1.7,h-.6,1.5),b(1.7,h+1.7,1.5),1.7,0xd9dcdc,true)
  for(const o of [-.7,.7])for(const e of [-.7,.7])turns(b(e,h+1.2,o),b(0,h+peak,0),.18,J(0),true)
  const step=low?6:3;for(let x=1,j=0;x<L-.1;x+=step,j++){const x1=min(L,x+step),k=J(j>>1),lo=h+1.3,hi=h+2.75-.5*x/L;for(const o of [-.75,.75]){turns(b(x,lo,o),b(x1,lo,o),.20,k,true);turns(b(x,lo,o),b((x+x1)/2,hi,0),thin,k,true);turns(b((x+x1)/2,hi,0),b(x1,lo,o),thin,k,true)}turns(b(x,hi,0),b(x1,hi,0),.20,k,true)}
  for(const o of [-.8,.8])turns(b(-1,h+1.4,o),b(-back,h+1.4,o),.26,J(0),true);turns(b(-back+2.6,h+.4,0),b(-back,h+.4,0),2.5,0x8f8c86,true)
  turns(b(0,h+peak,0),b(L*.62,h+2.6,0),.09,0x3a3d40,true);turns(b(0,h+peak,0),b(-back+1,h+1.6,0),.09,0x3a3d40,true)
  // The trolley, two falls of rope, the hook, and a skip of concrete under it.
  const t=L*(.42+.17*i),drop=max(9,h*(.34+.13*i));turns(b(t-.9,h+1.0,0),b(t+.9,h+1.0,0),.8,0x3a3d40,true);for(const o of [-.25,.25])turns(b(t+o,h+1,0),b(t+o,h-drop,0),.07,0x2f3234,true);turns(b(t,h-drop-1.7,0),b(t,h-drop,0),1.1,i%2?0x8a8f92:0xb9702c,true)
 }
 const g=new T.BufferGeometry(),set=(k:string,a:number[],s:number)=>g.setAttribute(k,new T.Float32BufferAttribute(a,s));set('position',P,3);set('normal',N,3);set('color',C,3);set('hub',H,3);g.setIndex(I)
 const m=new T.MeshStandardMaterial({name:'Tower cranes',vertexColors:true,roughness:.62,metalness:.1}),way=list.map(q=>new T.Vector4(q.yaw,q.swing,2*Math.PI/q.round,q.at))
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{air,way:{value:way}})
  s.vertexShader=`attribute vec3 hub;uniform vec4 air;uniform vec4 way[${list.length}];\n`+s.vertexShader.replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
   // It gathers way slowly, turns, and rests at both ends.
   mat2 slew_=mat2(1.);if(hub.z>.5){vec4 w_=way[int(hub.z-.5)];float a_=w_.x+w_.y*smoothstep(-.42,.42,sin(air.x*w_.z+w_.w));slew_=mat2(cos(a_),sin(a_),-sin(a_),cos(a_));}
   objectNormal.xz=slew_*objectNormal.xz;`).replace('#include <begin_vertex>','#include <begin_vertex>\n   transformed.xz=slew_*transformed.xz+hub.xy;')}
 m.customProgramCacheKey=()=>'tower-cranes'+list.length
 const o=new T.Mesh(g,m);o.name='Tower cranes over the town';o.frustumCulled=false;o.onBeforeRender=()=>breeze();root.add(o);return o
}
