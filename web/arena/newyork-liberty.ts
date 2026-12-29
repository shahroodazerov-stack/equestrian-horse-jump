// What one sees through the arch at the gate: the statue in the harbour, 1.9 kilometres to the west. Whoever photographs
// the pair that comes in has it over the horse. She stands where the map has her and as large as she is, 46 metres on a
// foot of 47, which is not three degrees of the picture. She looks out to sea, so from here one has her a little from her left.
//
// The figure is a model by gravityjack (docs/assets.md), brought down to what this distance shows by
// tools/assets/places/liberty.py. Foot, fort and the trees of the island are built here after pictures from the ring.
import * as T from 'three'
import {group} from '../mesh'
import {Body} from './body'
import {Face} from './joinery'
import {settle,paint} from './surfaces'
import {distant} from './sward'
import type {Stage} from './real/stage'
import {lot} from './real/garden'

const {PI,sin,cos,round}=Math
export const spot={x:-1277,z:1403,ground:-1.4}
// The lens sees no further than 1800 metres. So she stands a sixth of the way nearer to the middle of the ring, and is as much smaller.
const near=.85
// Two sizes in one file: how many corners and how many indices each has, then place, way up and colour of every corner.
export function figure(b:ArrayBuffer,low:boolean){
 const [v0,i0,v1,i1]=new Uint16Array(b,0,4),size=(v:number,i:number)=>{const n=16*v+6*i;return n+(8-n%8)%8},at=8+(low?size(v0,i0):0),v=low?v1:v0,n=low?i1:i0,g=new T.BufferGeometry()
 const p=new Int16Array(b,at,4*v),q=new Float32Array(3*v);for(let i=0;i<v;i++)for(let k=0;k<3;k++)q[3*i+k]=p[4*i+k]/600
 g.setAttribute('position',new T.BufferAttribute(q,3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(b,at+8*v,4*v),4,true));g.setAttribute('color',new T.BufferAttribute(new Uint8Array(b,at+12*v,4*v),4,true));g.setIndex(new T.BufferAttribute(new Uint16Array(b,at+16*v,3*n),1));return g
}
// The sky stands nearer than the island, so all of this is drawn after it.
const far=(o:T.Mesh,m:T.MeshStandardMaterial)=>{m.transparent=true;o.material=distant(m,1.9,1.12);o.renderOrder=-14;o.frustumCulled=false;o.castShadow=o.receiveShadow=false;o.userData.noShadow=true}
export function liberty(s:Stage){
 const {low}=s,g=group(s.root),b=new Body(),f=new Face(b,0,0,0,PI/2),S=paint('stone',0xa99c8b),D=paint('stone',0x6f675d),dark=paint('render',0x2b2a29);g.name='Liberty Island';g.scale.setScalar(near);g.position.set(spot.x*near,2+(spot.ground-2)*near,30+(spot.z-30)*near)
 const tier=(a:number,c:number,y:number,h:number,m=S)=>{for(const r of [0,1,2,3]){const q=f.turned(0,0,0,r*PI/2);b.quad(m,q.at(-a,y,a),q.at(a,y,a),q.at(c,y+h,c),q.at(-c,y+h,c))}b.quad(m,f.at(-c,y+h,c),f.at(c,y+h,c),f.at(c,y+h,-c),f.at(-c,y+h,-c))}
 // The old fort is a star of eleven points, ten metres high.
 for(let i=0;i<22;i++){const P=(k:number,y:number)=>{const a=2*PI*k/22,r=k%2?43:58;return f.at(r*sin(a),y,r*cos(a))};b.quad(D,P(i,0),P(i+1,0),P(i+1,10),P(i,10))}
 tier(15,13.6,10,3);tier(13.2,10.6,13,6.8);tier(9.9,9.5,19.8,2);tier(9.1,8.9,21.8,3.4);tier(9.4,9.4,25.2,.5);tier(8.3,7.5,25.7,7.4)
 // The loggia: four pillars on every side, and night between them.
 tier(6.3,6.2,33.1,7.6,dark);tier(7.7,7.7,33.1,.7);if(!low)for(const r of [0,1,2,3]){const q=f.turned(0,0,0,r*PI/2);for(const u of [-6.45,-2.4,2.4,6.45]){const w=u>3||u<-3?.95:.75;q.box(S,u-w,u+w,33.8,40.7,5.9,7.4,'kb')}}
 else for(const u of [-6.4,6.4])for(const o of [-6.4,6.4])f.box(S,u-1,u+1,33.8,40.7,o-1,o+1,'b')
 tier(7.6,7.6,40.7,1);tier(8.6,8.8,41.7,1.1);tier(8.7,8.7,42.8,.9);tier(6.5,6.2,43.7,3.25)
 b.into(g);settle(g,{cast:false});g.traverse(o=>{if(o instanceof T.Mesh){const m=o.material as T.MeshStandardMaterial,c=m.clone();c.onBeforeCompile=m.onBeforeCompile;c.customProgramCacheKey=m.customProgramCacheKey;delete c.userData.kept;far(o,c)}})
 {const p:number[]=[],c:number[]=[],n:number[]=[],ix:number[]=[],m=low?60:190,q=new T.Color(),put=(x:number,y:number,z:number,k:number,h:number)=>{q.set(h).multiplyScalar(k);p.push(x,y,z);n.push(.8,.6,-.1);c.push(q.r,q.g,q.b)}
  // The quay, then old planes and a few younger trees before them: every crown a heap of its own, light where the sky is and dark towards its foot.
  for(let i=0;i<=40;i++){const u=-150+7.5*i,x=30-.0011*u*u;put(x+8,-3,-u,1,0x9a9183);put(x+8,.7,-u,1,0x9a9183);put(x-7,.8,-u,.7,0x6f7a4a);if(i<40)for(let k=0;k<2;k++){const a=3*i+k;ix.push(a,a+3,a+4,a,a+4,a+1)}}
  const seg=low?6:9,rows=low?3:5;for(let i=0;i<m;i+=low?4:3){const t=(i+.5)/m,u=-146+292*t+3*lot(i,3),back=i%2,edge=Math.min(1,.35+5*t,.35+5*(1-t)),H=edge*(8.6+3.6*lot(i,5)+2.4*back),R=edge*(3.4+2.2*lot(i,6)),x=30-.0011*u*u-(back?5:0),from=p.length/3,tone=.58+.30*lot(i,8),hue=lot(i,9)<.25?0x6d7440:0x57693c
   for(let a=0;a<=rows;a++)for(let k=0;k<seg;k++){const e=-1.1+2.67*a/rows,b_=2*PI*k/seg+.4*a,q_=1+.42*(lot(i*31+a*7,k,2)-.5),y=H*.58+H*.42*sin(e)*q_;put(x+R*cos(e)*q_*cos(b_),Math.max(.6,y),-u+R*cos(e)*q_*sin(b_)*1.1,tone*(.46+.62*(y/H)**1.5)*(.86+.28*lot(i,a,k)),hue)}
   for(let a=0;a<rows;a++)for(let k=0;k<seg;k++){const A=from+a*seg+k,B=from+a*seg+(k+1)%seg;ix.push(A,A+seg,B+seg,A,B+seg,B)}}
  const w=new T.BufferGeometry();w.setAttribute('position',new T.Float32BufferAttribute(p,3));w.setAttribute('normal',new T.Float32BufferAttribute(n,3));w.setAttribute('color',new T.Float32BufferAttribute(c,3));w.setIndex(ix)
  const o=new T.Mesh(w);far(o,new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide}));o.name='Trees of the island';g.add(o)}
 // Copper that has been in salt air for a hundred and forty years.
 const o=new T.Mesh(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([0,0,0,0,0,0,0,0,0],3)).setAttribute('normal',new T.Float32BufferAttribute([0,1,0,0,1,0,0,1,0],3)).setAttribute('color',new T.Float32BufferAttribute([0,0,0,1,0,0,0,1,0,0,0,1],4)))
 far(o,new T.MeshStandardMaterial({color:0xa9b4bc,vertexColors:true,roughness:.72}));o.name='The statue in the harbour';o.position.y=46.9;g.add(o)
 void fetch('./places/liberty.bin').then(r=>r.arrayBuffer()).then(d=>{const old=o.geometry;o.geometry=figure(d,low);old.dispose()},e=>console.warn('No statue in the harbour',e))
}
