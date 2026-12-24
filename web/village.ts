// The show village: everything that stands between the grandstands and the
// town on a show day. Marquees, hospitality terraces, traders, the warm-up
// ring, lorries, stables and cars, each on open, level ground of the survey.
import * as T from 'three'
import {V,bake,box,group,mesh,rand,rod,canvasTexture} from './mesh'
import {pane,glazing} from './glazing'
import {attend,cast} from './crowd'
import {sow,potted} from './flora'
import {ponies} from './ponies'
import {glance} from './arena/glance'
import {courted,forecourt} from './arena/forecourt'
import {greenery} from './arena/forecourt-green'
import {identity} from './arena/identity'
import {laneOf} from './passage'
import type {Place} from './estate'

export type Fair={cloth?:number,trim:number,second?:number,timber?:number,halls?:number,shops?:number,lorries?:number,boxes?:number,cars?:number,warm?:number[],field?:boolean,sand?:number,palms?:boolean,hedges?:boolean,cameras?:[number,number,number][],open?:boolean[],clear?:number[],axis?:number,rows?:Row[],under?:number}
// Trees set out along the ring: kind, height, spacing and distance from the rail.
export type Row={kind:'pine'|'olive'|'cypress'|'palm',h:number,gap:number,off:number,sides:number[]}
type Ground={height:(x:number,z:number)=>number,wet:(x:number,z:number)=>number,paved:(x:number,z:number)=>number,inside:(q:number[],x:number,z:number)=>boolean}
export type Light={sun:T.Vector3,night:boolean,evening:boolean,low:boolean,white:number}
type Spot={x:number,z:number,yaw:number,y:number,drop:number,w:number,deep:number}
const {sin,cos,PI,hypot,min,max,abs,floor,round,atan2}=Math
const steel=0x8f989c,pale=0xe7e4da,dark=0x23292d,glow=new T.Color(1,.66,.34)

// ---------------------------------------------------------------- open ground
const cell=2,reach=190,N=2*reach/cell
function plot(d:Place,g:Ground,clear:number[]){
 const busy=new Uint8Array(N*N),trees=new Uint8Array(N*N),paved=new Uint8Array(N*N),[c0,c1,c2,c3]=clear
 const at=(v:number)=>floor((v+reach)/cell),X=(i:number)=>-reach+(i+.5)*cell
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const x=X(i),z=X(j),k=j*N+i
  if(x>-46-c1&&x<46+c3&&z>-61-c0&&z<61+c2||g.wet(x,z)>-5)busy[k]=1
  paved[k]=Number(g.paved(x,z)>.5)
 }
 for(const b of [...d.buildings]){
  let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<b.p.length;i+=2){x0=min(x0,b.p[i]);x1=max(x1,b.p[i]);z0=min(z0,b.p[i+1]);z1=max(z1,b.p[i+1])}
  if(x0>reach||x1<-reach||z0>reach||z1<-reach)continue
  for(let j=max(0,at(z0-3));j<=min(N-1,at(z1+3));j++)for(let i=max(0,at(x0-3));i<=min(N-1,at(x1+3));i++){
   const x=X(i),z=X(j);if([[0,0],[3,0],[-3,0],[0,3],[0,-3]].some(([a,c])=>g.inside(b.p,x+a,z+c)))busy[j*N+i]=1}
 }
 for(let i=0;i<d.trees.length;i+=5){const a=at(d.trees[i]),b=at(d.trees[i+2]);if(a>=0&&b>=0&&a<N&&b<N)trees[b*N+a]++}
 for(const m of d.marks??[])if(m.k!=='moorings'&&m.k!=='shell')for(let j=at(m.z-14);j<=at(m.z+14);j++)for(let i=at(m.x-14);i<=at(m.x+14);i++)if(i>=0&&j>=0&&i<N&&j<N)busy[j*N+i]=1
 const taken:number[][]=[]
 // The best free rectangle near a wish. The front is turned to the ring.
 function find(w:number,deep:number,ax:number,az:number,far:number,{hard=0,margin=3,slope=1.5,turn,wood=5}:{hard?:number,margin?:number,slope?:number,turn?:number,wood?:number}={}):Spot|undefined{
  let best:Spot|undefined,cost=1e9
  for(let z=az-far;z<=az+far;z+=4)for(let x=ax-far;x<=ax+far;x+=4){
   const away=hypot(x-ax,z-az);if(away>far||abs(x)>reach-w/2||abs(z)>reach-w/2)continue
   for(const side of [0,1]){
    if(turn!==undefined&&side!==turn)continue
    const a=(side?deep:w)/2+margin,b=(side?w:deep)/2+margin
    let bad=false,wood_=0,road=0,n=0,lo=1e9,hi=-1e9
    for(let v=z-b;v<=z+b&&!bad;v+=cell)for(let u=x-a;u<=x+a;u+=cell){
     const i=at(u),j=at(v);if(i<0||j<0||i>=N||j>=N||busy[j*N+i]){bad=true;break}
     wood_+=trees[j*N+i];road+=paved[j*N+i];n++
    }
    if(bad)continue
    for(const [p,q] of [[-1,-1],[1,-1],[-1,1],[1,1],[0,0]]){const y=g.height(x+p*a,z+q*b);lo=min(lo,y);hi=max(hi,y)}
    if(hi-lo>slope)continue
    const c=away+wood*wood_+(hi-lo)*14+hard*(1-road/n)*40+(hard<0?-hard*road/n*40:0);if(c>=cost)continue
    const yaw=side?(x>0?-PI/2:PI/2):z>0?PI:0
    cost=c;best={x,z,yaw,y:hi-.07,drop:hi-lo+.3,w,deep}
   }
  }
  if(best){
   const side=abs(sin(best.yaw))>.5,a=(side?deep:w)/2+margin*.5,b=(side?w:deep)/2+margin*.5;taken.push([best.x-a,best.x+a,best.z-b,best.z+b])
   for(let v=best.z-b;v<=best.z+b;v+=cell)for(let u=best.x-a;u<=best.x+a;u+=cell)busy[at(v)*N+at(u)]=1
  }
  return best
 }
 const block=(x0:number,x1:number,z0:number,z1:number)=>{taken.push([x0,x1,z0,z1]);for(let v=z0;v<=z1;v+=cell)for(let u=x0;u<=x1;u+=cell){const i=at(u),j=at(v);if(i>=0&&j>=0&&i<N&&j<N)busy[j*N+i]=1}}
 // Nothing is built on a line of sight, but its trees may stay.
 const bar=(x0:number,x1:number,z0:number,z1:number)=>{for(let v=z0;v<=z1;v+=cell)for(let u=x0;u<=x1;u+=cell){const i=at(u),j=at(v);if(i>=0&&j>=0&&i<N&&j<N)busy[j*N+i]=1}}
 return {find,block,bar,free:(x:number,z:number)=>{const i=at(x),j=at(z);return i>=0&&j>=0&&i<N&&j<N&&!busy[j*N+i]},taken}
}

// ---------------------------------------------------------------- canvas
// All cloth in one mesh. The fourth colour says how much lamplight comes
// through the weave after dusk.
class Canvas{
 p:number[]=[];c:number[]=[];i:number[]=[]
 sheet(rows:T.Vector3[][],paint:T.Color|number,lit=0){
  const at=this.p.length/3,m=rows[0].length,k=paint instanceof T.Color?paint:new T.Color(paint)
  rows.forEach((row,j)=>row.forEach((v,i)=>{this.p.push(v.x,v.y,v.z);this.c.push(k.r,k.g,k.b,lit);if(i&&j){const q=at+j*m+i;this.i.push(q-m-1,q-1,q-m,q-m,q-1,q)}}))
 }
 build(root:T.Group,light:Light){
  if(!this.i.length)return
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,4));g.setIndex(this.i);g.computeVertexNormals()
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.78,side:T.DoubleSide}),lamp=light.night?.42:light.evening?.5:.03
  m.onBeforeCompile=s=>{
   s.uniforms.lamp={value:glow.clone().multiplyScalar(lamp*light.white)}
   s.vertexShader='varying vec3 clothAt;varying float litBy;\n'+s.vertexShader.replace('#include <color_vertex>','vColor=vec4(color.rgb,1.);litBy=color.a;').replace('#include <project_vertex>','#include <project_vertex>\nclothAt=(modelMatrix*vec4(transformed,1.)).xyz;')
   s.fragmentShader='uniform vec3 lamp;varying vec3 clothAt;varying float litBy;\nfloat ch(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float cn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ch(i),ch(i+vec2(1.,0.)),f.x),mix(ch(i+vec2(0.,1.)),ch(i+1.),f.x),f.y);}\n'+s.fragmentShader
    .replace('#include <color_fragment>',`diffuseColor.rgb*=vColor.rgb;
     // Rain leaves runs and a green tint where the canvas never dries.
     float run_=cn(vec2(clothAt.x*1.7+clothAt.z*1.3,clothAt.y*.35)),spot_=cn(clothAt.xz*.8+clothAt.y);
     diffuseColor.rgb*=.90+.10*spot_;diffuseColor.rgb*=mix(vec3(1.),vec3(.80,.80,.72),smoothstep(.62,.95,run_)*.5);`)
    .replace('#include <normal_fragment_maps>',`{float a=cn(clothAt.xz*2.3+clothAt.y*1.1),b=cn(clothAt.xz*2.3+clothAt.y*1.1+vec2(.13,0.)),d=cn(clothAt.xz*2.3+clothAt.y*1.1+vec2(0.,.13));normal=normalize(normal+mat3(viewMatrix)*vec3(a-b,0.,a-d)*.55);}`)
    .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*lamp*litBy;')
  }
  m.customProgramCacheKey=()=>'village-canvas'
  const o=new T.Mesh(g,m);o.name='Marquee canvas';o.receiveShadow=true;root.add(o)
 }
}
type Bench={trees?:number[][],gate?:number,g:T.Group,cloth:Canvas,r:()=>number,light:Light,fair:Fair,bulbs:number[],pools:number[][],flags:number[][],horses:Pony[]}
export type Pony={x:number,y:number,z:number,yaw:number,coat:number,gait:'stand'|'walk'|'trot'|'canter',track?:{x:number,z:number,a:number,b:number,yaw:number,speed:number,phase:number}}
const world=(g:T.Object3D,x:number,y:number,z:number)=>{g.updateWorldMatrix(true,false);return V(x,y,z).applyMatrix4(g.matrixWorld)}
function lantern(b:Bench,g:T.Group,x:number,y:number,z:number,size=.07,pool=0){const p=world(g,x,y,z);b.bulbs.push(p.x,p.y,p.z,size);if(pool)b.pools.push([p.x,world(g,x,0,z).y+.05,p.z,pool])}
// A string of bulbs hung between two points.
function festoon(b:Bench,g:T.Group,a:T.Vector3,c:T.Vector3,sag=.7,gap=.75){
 const n=max(3,round(a.distanceTo(c)/gap)),at=(t:number)=>a.clone().lerp(c,t).add(V(0,-4*sag*t*(1-t),0));let last=at(0)
 for(let i=1;i<=n;i++){const p=at(i/n);if(!b.light.low||i%2===0){rod(g,0x2b2b2a,last,p,.008,.008,3);last=p}if(i<n)lantern(b,g,p.x,p.y-.07,p.z,.045)}
}
const crowdAt=(b:Bench,g:T.Group,x:number,y:number,z:number,yaw:number,who?:number)=>attend(g,V(x,y,z),yaw,{stand:true,phase:b.r()*6.283,size:.93+.13*b.r(),shade:.92,...(who===undefined?{}:{who})})

// A peaked garden tent on four posts, the roof drawn up in a curve.
function pagoda(b:Bench,g:T.Group,x:number,z:number,s=5,{paint=b.fair.cloth??0xf4f1e8,back=false,counter=false,tables=false,band=b.fair.trim}:{paint?:number,back?:boolean,counter?:boolean,tables?:boolean,band?:number}={}){
 const h=2.55,top=4.55+s*.12,w=s/2,frame=group(g,x,0,z),q=b.light.low?4:7,col=new T.Color(paint)
 frame.updateWorldMatrix(true,false)
 for(const i of [-1,1])for(const j of [-1,1]){box(frame,0xdfe1de,i*(w-.05),h/2,j*(w-.05),.09,h,.09);box(frame,0x5b6164,i*(w-.05),.03,j*(w-.05),.34,.06,.34)}
 for(let k=0;k<4;k++){
  const c=cos(k*PI/2),d=sin(k*PI/2),P=(u:number,y:number,v:number)=>V(x+c*u+d*v,y,z-d*u+c*v).applyMatrix4(g.matrixWorld),rows:T.Vector3[][]=[]
  for(let j=0;j<=q;j++){const t=j/q,y=h+(top-h)*(.30*t+.70*t**3.1),a=w*(1-t)*1.02+.035;rows.push(Array.from({length:q+1},(_,i)=>P((i/q*2-1)*a,y-.05*sin(PI*i/q)*(1-t),a)))}
  b.cloth.sheet(rows,col,.55)
  // The valance hangs in scallops.
  const n=b.light.low?6:15,l=w*1.02+.035;b.cloth.sheet([Array.from({length:n+1},(_,i)=>P((i/n*2-1)*l,h+.01,l+.01)),Array.from({length:n+1},(_,i)=>P((i/n*2-1)*l,h-.24-.07*(i%2),l+.03))],k%2?col:new T.Color(band),.4)
  if(back&&k===2||back&&!tables&&k!==0){const e:T.Vector3[][]=[];for(const y of [h-.1,1.2,.03])e.push(Array.from({length:6},(_,i)=>P((i/5*2-1)*(w-.06),y,w-.09+.05*sin(i*2.4+k))));b.cloth.sheet(e,col.clone().multiplyScalar(.97),.75)}
 }
 rod(frame,0xc9ccc9,V(0,top-.06,0),V(0,top+.55,0),.03,.012,6);b.flags.push([...world(frame,.02,top+.46,0).toArray(),.62,.34,band])
 lantern(b,frame,0,h+.32,0,.11,s*.95)
 if(counter){
  box(frame,b.fair.timber??0x8a6a49,0,.52,w-.7,s-.9,1.04,.42);box(frame,0xd9c9a8,0,1.06,w-.68,s-.75,.05,.56);for(let i=0;i<5;i++)box(frame,0x5d452e,-(s-1)/2+.2+i*(s-1.3)/4,.52,w-.48,.03,.98,.02)
  for(let i=0;i<9;i++){const u=(b.r()-.5)*(s-1.2);rod(frame,[0x2f5a3a,0xb98a3b,0xe9e3d4,0x8c2f2a][floor(b.r()*4)],V(u,1.09,w-.72+.2*(b.r()-.5)),V(u,1.09+.12+.18*b.r(),w-.72),.035,.028,6)}
  for(let j=0;j<2;j++){box(frame,0x7b5d3f,0,1.25+j*.5,-w+.3,s-.8,.04,.3);for(let i=0;i<14;i++)box(frame,[0xd8c9a2,0x9c3b32,0x35506b,0x55704a,0xe8e2d4,0xb98042][floor(b.r()*6)],-(s-1)/2+i*(s-1)/13,1.38+j*.5,-w+.3,.13+.1*b.r(),.18+.12*b.r(),.16)}
  crowdAt(b,frame,-.7,.02,w-1.35,.2);if(s>4)crowdAt(b,frame,.8,.02,w-1.4,-.3)
  for(let i=0,n=2+floor(b.r()*3);i<n;i++)crowdAt(b,frame,(b.r()-.5)*(s-1),.02,w+.35+.8*b.r(),PI+(b.r()-.5)*.9)
 }
 if(tables)for(const [u,v] of [[-w*.45,.3],[w*.45,-.4]]){table(b,frame,u,v);}
}
// A bar table under a white cloth, with whoever is talking around it.
function table(b:Bench,g:T.Group,x:number,z:number,y=0,people=true){
 rod(g,0xf0ede4,V(x,y+.04,z),V(x,y+1.06,z),.30,.22,b.light.low?6:10);rod(g,0xfbf9f3,V(x,y+1.06,z),V(x,y+1.10,z),.36,.36,b.light.low?8:14)
 rod(g,0x4d7a4b,V(x+.06,y+1.1,z),V(x+.06,y+1.25,z),.05,.06,6);for(let i=0;i<3;i++)rod(g,[0xd9536a,0xf3efe4,0xe7b13e][i],V(x+.06+.05*sin(i*2.1),y+1.24,z+.05*cos(i*2.1)),V(x+.06+.05*sin(i*2.1),y+1.31,z+.05*cos(i*2.1)),.045,.04,5)
 for(let i=0;i<2;i++)rod(g,0xe9d9a4,V(x-.15+.1*i,y+1.1,z-.12),V(x-.15+.1*i,y+1.27,z-.12),.02,.03,5)
 if(people)for(let i=0,n=2+floor(b.r()*3),o=b.r()*6;i<n;i++){const a=o+i*6.283/n+.4*b.r();crowdAt(b,g,x+.72*sin(a),y,z+.72*cos(a),a+PI)}
}
function parasol(b:Bench,g:T.Group,x:number,z:number,y:number,paint:number,R=1.75){
 rod(g,0xb9966a,V(x,y,z),V(x,y+2.75,z),.03,.028,7);rod(g,0x72685a,V(x,y,z),V(x,y+.1,z),.28,.26,10)
 const o=world(g,x,y,z),k=8,row=(s:number,h:number)=>Array.from({length:k+1},(_,i)=>V(o.x+s*cos(i*2*PI/k),o.y+h,o.z+s*sin(i*2*PI/k)))
 b.cloth.sheet([row(.02,2.82),row(R*.5,2.58),row(R,2.24),row(R*1.005,2.06)],paint,.5)
}
// Clear-span marquee. Glass along the front, or open to the lawn, on a
// timber floor that carries on as a terrace.
function hall(b:Bench,s:Spot,w:number,deep:number,open:boolean){
 const {fair,light,r}=b,root=group(b.g,s.x,s.y,s.z);root.rotation.y=s.yaw;root.updateWorldMatrix(true,true)
 const M=root.matrixWorld,P=(x:number,y:number,z:number)=>V(x,y,z).applyMatrix4(M),n=round(w/5),bay=w/n,base=.32,eave=base+2.95,ridge=eave+deep*.235,back=-deep/2-2.4,face=back+deep,edge=face+5.2,q=light.low?4:9
 const canvas=new T.Color(fair.cloth??0xf4f1e8),wood=fair.timber??0xa98a63
 box(root,0x4a4238,0,base/2-s.drop/2,(back+edge)/2,w+.3,base+s.drop-.06,edge-back);const planks=light.low?5:15
 for(let i=0;i<planks;i++){const d=(edge-face)/planks;box(root,new T.Color(wood).multiplyScalar(.86+.22*r()).getHex(),0,base-.02,face+(i+.5)*d,w+.36,.05,d-.018)}
 box(root,0xb9a37e,0,base-.03,(back+face)/2,w,.05,deep);box(root,0xe6e0d2,0,base-.012,(back+face)/2+.8,w-2,.03,deep-3.4)
 for(const e of [-1,1])for(let k=0;k<2;k++)box(root,wood,e*w*.3,.1+k*.11-s.drop*.0,edge+.45-k*.3,2.6,.12,.32)
 // Roof in bays, each a little slack between its frames.
 for(const e of [-1,1])for(let i=0;i<n;i++){
  const rows:T.Vector3[][]=[];for(let j=0;j<=4;j++){const t=j/4;rows.push(Array.from({length:q+1},(_,k)=>{const u=k/q,z=(back+face)/2+e*(deep/2+.3)*(1-t);return P(-w/2+(i+u)*bay,eave-.06+(ridge-eave+.06)*t-.07*sin(PI*u)*sin(PI*min(1,t+.15)),z)}))}
  b.cloth.sheet(rows,canvas,.42)
  const m=light.low?4:9,z=(back+face)/2+e*(deep/2+.31);b.cloth.sheet([Array.from({length:m+1},(_,k)=>P(-w/2+(i+k/m)*bay,eave-.03,z)),Array.from({length:m+1},(_,k)=>P(-w/2+(i+k/m)*bay,eave-.36-.06*(k%2),z+.03*e))],i%2?canvas:new T.Color(fair.trim),.35)
 }
 for(const e of [-1,1]){
  b.cloth.sheet([[P(e*w/2,eave-.1,back),P(e*w/2,eave-.1,(back+face)/2),P(e*w/2,eave-.1,face)],[P(e*w/2,eave,back),P(e*w/2,ridge,(back+face)/2),P(e*w/2,eave,face)]],canvas,.62)
  b.cloth.sheet([0,1,2].map(j=>Array.from({length:9},(_,i)=>P(e*(w/2-.02+.03*sin(i*2.1)),base+j*1.47,back+i*deep/8))),canvas,.8)
  for(let i=0;i<floor(deep/3.4);i++){const o=group(root,e*w/2,base+1.55,back+1.7+i*3.4);o.rotation.y=e*PI/2;pane(o,0x53646a,0,0,0,1.7,1.5,.06);box(o,0xe9e6dc,0,.8,.04,1.86,.09,.05);box(o,0xe9e6dc,0,-.8,.04,1.86,.09,.05);for(const t of [-1,0,1])box(o,0xe9e6dc,t*.89,0,.04,.07,1.6,.05)}
 }
 b.cloth.sheet([0,1,2].map(j=>Array.from({length:n*4+1},(_,i)=>P(-w/2+i*bay/4,base+j*1.47,back+.03*sin(i*2.1)))),canvas,.8)
 for(let i=0;i<=n;i++){
  const x=-w/2+i*bay;for(const z of [back,face])box(root,0xc9cdcc,x,base+1.45,z,.13,2.95,.2)
  for(const e of [-1,1]){const l=hypot(deep/2,ridge-eave),o=box(root,0xc9cdcc,x,(eave+ridge)/2-.09,(back+face)/2+e*deep/4,.1,.17,l);o.rotation.x=e*atan2(ridge-eave,deep/2)}
 }
 if(!open){
  for(let i=0;i<n*2;i++){const x=-w/2+(i+.5)*bay/2;if(i===n-1||i===n){box(root,0x6d5a42,x,base+1.4,face-1.2,bay/2,2.8,.05);continue}pane(root,0x5b6d74,x,base+1.42,face-.02,bay/2-.09,2.72,.06);box(root,0x3a4042,x+bay/4,base+1.4,face+.04,.07,2.8,.09)}
  for(const h of [.08,2.1,2.78])box(root,0x3a4042,0,base+h,face+.04,w,.07,.09);box(root,0x3f3428,0,base+1.4,face-3.2,w-.3,2.8,.06)
 }else{
  // Chandeliers, round tables and a long bar in front of the cloth.
  box(root,0x6b4c33,0,base+.55,back+1.5,w*.62,1.1,.6);box(root,0xe9dfc8,0,base+1.12,back+1.5,w*.64,.05,.74);box(root,0x3b2a1d,0,base+1.5,back+.34,w*.6,2.1,.22)
  for(let i=0,k=light.low?10:30;i<k;i++){const x=(i/(k-1)-.5)*w*.57;box(root,[0x2f5a3a,0xc28f3c,0xe8e1cf,0x7d2c2b,0x3a5876][floor(r()*5)],x,base+1.32+.62*(i%3)*.8,back+.52,.09,.26,.09)}
  for(let i=0;i<3;i++)crowdAt(b,root,(i-1)*w*.18,base,back+.95,0,cast.steward[i])
  for(let i=0;i<6;i++)crowdAt(b,root,(r()-.5)*w*.55,base,back+2.3+.5*r(),PI+(r()-.5))
 }
 for(let i=0;i<n;i++){const x=-w/2+(i+.5)*bay;rod(root,0x55504a,V(x,ridge-.1,(back+face)/2),V(x,eave+.12,(back+face)/2),.012,.012,4);const R=.5;for(let k=0;k<6;k++)lantern(b,root,x+R*cos(k*PI/3),eave-.02,(back+face)/2+R*sin(k*PI/3),.05);const ring_=mesh(root,new T.TorusGeometry(R,.025,5,16),0x8a6c3d,x,eave+.03,(back+face)/2);ring_.rotation.x=PI/2
  b.pools.push([...P(x,base+.02,face+.6).toArray(),4.6]);if(open)b.pools.push([...P(x,base+.02,(back+face)/2).toArray(),4.4])}
 const seats=max(2,round(w/5.6));if(open)for(let i=0;i<seats;i++)for(const z of [face-2.4,(back+face)/2-.6])if(r()<.86)table(b,root,-w/2+(i+.5)*w/seats+.4*(r()-.5),z,base)
 // The terrace: parasols, tables, planters and a rope between brass posts.
 const spots=max(2,floor(w/4.6));for(let i=0;i<spots;i++){const x=-w/2+(i+.5)*w/spots,z=face+2.5+.3*(r()-.5);parasol(b,root,x,z,base,i%3===1?fair.trim:fair.cloth??0xf4f1e8);table(b,root,x+.75,z+.35,base);if(r()<.7)table(b,root,x-.85,z-.25,base)}
 const posts=max(4,round(w/2.4));for(let i=0;i<=posts;i++){const x=-w/2+i*w/posts;if(abs(abs(x)-w*.3)<1.4)continue;rod(root,0xb8934a,V(x,base,edge-.18),V(x,base+.96,edge-.18),.024,.024,6);rod(root,0xd2ae62,V(x,base+.95,edge-.18),V(x,base+1.02,edge-.18),.045,.045,8)
  if(i<posts&&abs(abs(x+w/posts)-w*.3)>=1.4){let last=V(x,base+.9,edge-.18);for(let k=1;k<=4;k++){const t=k/4,p=V(x+t*w/posts,base+.9-.22*4*t*(1-t),edge-.18);rod(root,fair.trim,last,p,.02,.02,5);last=p}}}
 for(let i=0;i<=posts;i++)if(i%2===0||abs(abs(-w/2+i*w/posts)-w*.3)<2.2)sow(root,i%4?'pot':'urn',V(-w/2+i*w/posts,base,edge-.62),r()*6,1.15,potted[(i+round(w))%potted.length])
 for(let i=0,k=round(w/1.6);i<k;i++){const x=-w/2+(i+.5)*w/k;if(abs(abs(x)-w*.3)>1.7)sow(root,(['bed0','bed1','bed2'] as const)[i%3],V(x,-s.drop*.5,edge+.85),i*1.7,.9,potted[(i*3)%potted.length])}
 for(const e of [-1,1]){festoon(b,b.g,P(e*w/2,eave+.1,face+.2),P(e*w/2,base+2.6,edge-.1),.3,.6);rod(root,0x7e776b,V(e*w/2,base,edge-.1),V(e*w/2,base+2.7,edge-.1),.035,.03,6)}
 festoon(b,b.g,P(-w/2,base+2.6,edge-.1),P(0,base+2.75,edge-.1),.55,.7);festoon(b,b.g,P(0,base+2.75,edge-.1),P(w/2,base+2.6,edge-.1),.55,.7);rod(root,0x7e776b,V(0,base,edge-.1),V(0,base+2.8,edge-.1),.035,.03,6)
 for(let i=0,k=round(w*.55);i<k;i++)crowdAt(b,root,(r()-.5)*(w-1),base,face+.5+(edge-face-1.1)*r(),(r()-.5)*2.4)
}

// ---------------------------------------------------------------- wheels
const body=(g:T.Group,line:number[][],w0:(y:number)=>number,paint:number)=>{
 // A side profile given thickness, narrower towards the roof.
 if(T.ShapeUtils.isClockWise(line.map(([x,y])=>new T.Vector2(x,y))))line=[...line].reverse()
 const n=line.length,p:number[]=[],i:number[]=[],shape=new T.Shape(line.map(([x,y])=>new T.Vector2(x,y))),tri=T.ShapeUtils.triangulateShape(shape.getPoints(),[])
 for(const s of [-1,1]){const o=p.length/3;for(const [x,y] of line)p.push(x,y,s*w0(y));for(const [a,b,c] of tri)i.push(...(s>0?[o+a,o+b,o+c]:[o+a,o+c,o+b]))}
 for(let k=0;k<n;k++){const a=line[k],b=line[(k+1)%n],o=p.length/3;p.push(a[0],a[1],-w0(a[1]),a[0],a[1],w0(a[1]),b[0],b[1],-w0(b[1]),b[0],b[1],w0(b[1]));i.push(o,o+2,o+1,o+1,o+2,o+3)}
 const e=new T.BufferGeometry();e.setAttribute('position',new T.Float32BufferAttribute(p,3));e.setIndex(i);const f=e.toNonIndexed();f.computeVertexNormals()
 return mesh(g,f,paint)
}
const wheel=(g:T.Group,x:number,z:number,R:number,wide:number,n:number)=>{rod(g,0x17181a,V(x,R,z-wide/2),V(x,R,z+wide/2),R,R,n);for(const s of [-1,1])rod(g,0xb4b9bb,V(x,R,z+s*wide*.5),V(x,R,z+s*(wide*.5+.012)),R*.6,R*.5,n)}
function car(b:Bench,g:T.Group,x:number,y:number,z:number,yaw:number,paint:number,tall:boolean){
 const o=group(g,x,y,z);o.rotation.y=yaw;const h=tall?.24:0,n=b.light.low?8:14,l=tall?2.3:2.2
 body(o,[[-l,.42],[-l,.86+h*.4],[-l+.12,1+h*.5],[-l+.65,1.04+h*.55],[l-1.35,.98+h*.5],[l-.35,.86+h*.45],[l,.68+h*.3],[l,.36],[l-.4,.26],[-l+.3,.26]],y=>.90-.05*max(0,y-.7),paint)
 const roof=1.42+h;body(o,tall?[[-l+.12,1+h*.5],[-l+.35,roof],[-l+.7,roof+.05],[.35,roof+.04],[.62,roof-.05],[l-1.3,.98+h*.5]]:[[-l+.5,1.02],[-.95,roof-.04],[-.5,roof],[.2,roof-.01],[.5,roof-.08],[l-1.28,.97]],y=>.87-.34*max(0,y-1-h*.5),0x1c252a)
 box(o,paint,tall?-.75:-.18,roof+.035,0,tall?1.9:.86,.03,1.12);for(const s of [-1,1]){box(o,paint,tall?-.3:-.2,(1+roof)/2+h*.2,s*.79,.07,roof-1.02-h*.3,.05).rotation.x=s*-.3;box(o,0xf3f0e2,l-.1,.74+h*.3,s*.62,.2,.13,.34);box(o,0x9d1f1c,-l+.03,.84+h*.4,s*.66,.08,.13,.3);box(o,paint,.72,1.04+h*.5,s*.98,.16,.12,.2)
  wheel(o,-l+.86,s*.80,.335+h*.12,.22,n);wheel(o,l-.86,s*.80,.335+h*.12,.22,n)}
 box(o,0xd9d9d4,l+.01,.45,0,.02,.11,.46);box(o,0xd9d9d4,-l-.01,.62,0,.02,.11,.46)
}
const coats=[0xd8dadb,0x1d2226,0x5b6168,0x20364f,0x8d2723,0xe9e7e0,0x2f4a3b,0x7f8a92,0x3b3f45,0xa9a08d]
// A six-horse lorry with its ramp down, hay nets and buckets beside it.
function lorry(b:Bench,g:T.Group,x:number,y:number,z:number,yaw:number,paint:number,band:number,ramp:boolean){
 const o=group(g,x,y,z);o.rotation.y=yaw;o.updateWorldMatrix(true,false);const n=b.light.low?8:16
 box(o,0x2a2d30,-.2,.78,0,10.4,.3,2.1)
 body(o,[[-5.5,.95],[-5.5,3.72],[-5.3,3.86],[2.75,3.86],[2.75,.95]],()=>1.265,paint);body(o,[[2.75,2.55],[2.75,3.86],[3.3,3.84],[4.5,3.3],[4.72,2.95],[4.4,2.62]],()=>1.2,paint)
 body(o,[[2.85,.62],[2.85,2.62],[4.55,2.62],[4.78,1.75],[4.95,1.55],[5,.5]],()=>1.22,paint)
 const glass=box(o,0x1a2328,4.69,2.14,0,.05,.98,2.1);glass.rotation.z=.245;for(const s of [-1,1]){box(o,0x1a2328,3.95,2.12,s*1.222,.95,.78,.03);box(o,0x23282b,4.65,2.05,s*1.5,.1,.62,.24);box(o,0xf4f0df,5.0,.92,s*.86,.06,.22,.42);box(o,0xd98a2b,5.0,.92,s*1.12,.06,.16,.1)}
 box(o,0x2b3033,5.0,1.2,0,.05,.42,1.5);box(o,0x3b4145,5.0,.55,0,.12,.3,2.4)
 for(const s of [-1,1]){
  // Sweeping bands in the owner's colours along the coachwork.
  const p=[[-5.5,1.2],[-5.5,1.75],[-1,1.55],[2.75,2.45],[2.75,2.0],[-.6,1.2]],q=[[-5.5,1.86],[-5.5,1.98],[-1,1.72],[2.75,2.72],[2.75,2.56],[-1,1.62]]
  for(const [l,c] of [[p,band],[q,0xc7a45a]] as const){const e=new T.ShapeGeometry(new T.Shape(l.map(([u,v])=>new T.Vector2(u,v)))),m=mesh(o,e,c,0,0,s*1.268);if(s<0){m.rotation.y=PI;e.scale(-1,1,1);e.index!.array.reverse()}}
  for(let i=0;i<4;i++){box(o,0x1f282d,-4.7+i*1.5,3.15,s*1.27,.72,.46,.03);box(o,0xbfc3c3,-4.7+i*1.5,3.15,s*1.263,.82,.56,.02)}
  box(o,0x50565a,-.4,.62,s*1.2,4.4,.5,.08);wheel(o,3.75,s*1.03,.5,.3,n);for(const u of [-3.6,-2.45])wheel(o,u,s*.95,.5,.5,n)
  for(let i=0;i<6;i++)box(o,0xd98a2b,-5.2+i*1.5,1.0,s*1.275,.1,.05,.02)
 }
 box(o,0xc9cccb,1.6,2.0,1.275,.85,1.9,.03);box(o,0x596063,1.6,.72,1.5,.9,.06,.5);box(o,0x596063,1.6,.42,1.72,.9,.06,.4);b.cloth.sheet([[V(-1.4,3.5,1.28),V(2.4,3.5,1.28)],[V(-1.4,3.02,3.7),V(2.4,3.02,3.7)],[V(-1.4,2.82,3.72),V(2.4,2.82,3.72)]].map(q=>q.map(v=>v.applyMatrix4(o.matrixWorld))),band,.35)
 for(const u of [-1.3,2.3])rod(o,0xc9cccb,V(u,0,3.62),V(u,3.02,3.62),.025,.025,5);lantern(b,o,.5,2.9,2.4,.06,3.6)
 if(ramp){
  const r=box(o,0x5b5146,-6.9,.52,0,3.0,.09,2.2);r.rotation.z=.36;for(let i=0;i<8;i++){const k=box(o,0x83735c,-5.75-i*.36,.96-i*.135,0,.06,.06,2.1);k.rotation.z=.36}
  for(const s of [-1,1]){const k=box(o,paint,-6.6,1.35,s*1.18,2.3,1.35,.05);k.rotation.z=.36}
  box(o,0x120f0d,-5.52,2.3,0,.04,2.5,2.2)
 }
 for(const [u,v] of [[.6,3.1],[1.3,3.25],[-.6,3.0]]){rod(o,0x3d3a36,V(u,.45,v),V(u,.47,v),.27,.27,8);for(const s of [-1,1])rod(o,0x9ba0a1,V(u-.22*s,0,v),V(u+.22*s,.45,v),.015,.015,4)}
 rod(o,[0x2f6fa8,0xb93a35,0x3d8a55][floor(b.r()*3)],V(-.9,0,1.75),V(-.9,.34,1.75),.15,.18,9);mesh(o,new T.SphereGeometry(.34,8,7),0x9c8a4d,-2.6,1.7,1.42).scale.set(.8,1.25,.6)
}
// Rows of canvas stables with half doors, most with someone looking out.
function stables(b:Bench,s:Spot,w:number,deep:number){
 const root=group(b.g,s.x,s.y,s.z);root.rotation.y=s.yaw;root.updateWorldMatrix(true,true);const M=root.matrixWorld,P=(x:number,y:number,z:number)=>V(x,y,z).applyMatrix4(M),n=round(w/3.3),bay=w/n,h=2.6,top=h+deep*.2,{fair,r,light}=b,paint=new T.Color(fair.cloth??0xf4f1e8)
 for(const e of [-1,1]){
  for(let i=0;i<n;i+=2){const u0=-w/2+i*bay,u1=min(w/2,u0+2*bay),rows:T.Vector3[][]=[];for(let j=0;j<=3;j++)rows.push(Array.from({length:5},(_,k)=>P(u0+(u1-u0)*k/4,h+(top-h)*j/3-.06*sin(PI*k/4),e*(deep/2+1.1)*(1-j/3))));b.cloth.sheet(rows,i%4?paint:paint.clone().lerp(new T.Color(fair.trim),.0),.25)}
  b.cloth.sheet([[P(e*w/2,h,-deep/2),P(e*w/2,top,0),P(e*w/2,h,deep/2)],[P(e*w/2,.02,-deep/2),P(e*w/2,.02,0),P(e*w/2,.02,deep/2)]],paint,.3)
  for(let i=0;i<n;i++){
   const x=-w/2+(i+.5)*bay,z=e*deep/2,leaf=[fair.trim,0x3f4c3e][i%2]
   box(root,0x8e7a5c,x-bay/2,h/2,z,.12,h,.12);box(root,0x2b2119,x,h/2,z-e*.6,bay-.1,h,.05);box(root,0xa5875d,x-bay*.32,.62,z,bay*.34,1.24,.06);box(root,0xa5875d,x-bay*.32,1.85,z,bay*.34,1.4,.05)
   box(root,leaf,x+bay*.16,.62,z,bay*.6,1.22,.07);for(const v of [.12,1.12])box(root,0xd9d2c0,x+bay*.16,v,z+e*.05,bay*.6,.07,.03);const c=box(root,0xd9d2c0,x+bay*.16,.62,z+e*.05,bay*.68,.07,.025);c.rotation.z=.55
   if(r()<.72){const p=P(x+bay*.16,-.02,z-e*.95);b.horses.push({x:p.x,y:p.y,z:p.z,yaw:s.yaw+(e>0?0:PI)+(r()-.5)*.3,coat:r(),gait:'stand'})}
   if(r()<.5)rod(root,[0x2f6fa8,0xb93a35,0x3d8a55,0x2b2f33][floor(r()*4)],V(x-bay*.3,0,z+e*.45),V(x-bay*.3,.34,z+e*.45),.15,.18,9)
   if(r()<.35)box(root,0xc7ab62,x-bay*.25,.25,z+e*.9,.95,.42,.48).rotation.y=r()*.5
   if(i%2===0)lantern(b,root,x,h-.15,z+e*.4,.055,3.2)
  }
 }
 for(let i=0;i<5;i++)crowdAt(b,root,(r()-.5)*w,0,(r()<.5?-1:1)*(deep/2+1.2+r()*1.4),r()*6.3,cast.crew[i%2])
}
// The ring where the next riders loosen up: the ground, the rail and the paints of
// the place, two practice fences, a trough, shade and seats for those who watch.
// [ground, shade over the seats, seats]. One row per arena.
type Warm=[ground:'sand'|'turf',shade:'awning'|'trees'|'parasols'|'sail'|'roof',seats:'bank'|'benches'|'bales']
const warms:Record<number,Warm>={0:['sand','sail','benches'],1:['turf','trees','bank'],2:['sand','roof','bales'],3:['turf','awning','bank'],4:['sand','trees','benches'],6:['sand','sail','benches'],7:['sand','awning','benches'],9:['turf','awning','benches'],10:['turf','trees','bank'],11:['sand','trees','benches'],12:['sand','trees','benches'],
 13:['sand','parasols','benches'],14:['turf','trees','bank'],15:['sand','roof','benches'],16:['turf','roof','bales'],17:['turf','trees','bank'],18:['turf','parasols','bales'],19:['sand','awning','benches'],20:['sand','parasols','benches'],21:['sand','roof','benches'],22:['sand','awning','benches'],23:['sand','parasols','benches'],
 24:['sand','roof','benches'],25:['sand','roof','benches'],26:['sand','sail','bales'],27:['sand','awning','benches'],28:['sand','parasols','benches'],29:['turf','awning','benches'],30:['sand','trees','bales'],31:['turf','sail','benches']}
function warmUp(b:Bench,s:Spot,w:number,deep:number,sand:number,site=0){
 const {r,fair,light}=b,root=group(b.g,s.x,s.y,s.z),[ground,shade,seats]=warms[site]??warms[1],[edge,paint,cap,,post]=laneOf(site),id=identity(site),turf=ground==='turf',{low}=light;root.rotation.y=s.yaw;root.updateWorldMatrix(true,true)
 // The way in lies where the lane from the gate ends, if it ends at this side.
 const gate=V(b.gate??1e6,0,s.z).applyMatrix4(root.matrixWorld.clone().invert()).x,lx=abs(sin(s.yaw))<.1&&abs(gate)<w/2-2.8?gate:0
 const M=root.matrixWorld,P=(x:number,y:number,z:number)=>V(x,y,z).applyMatrix4(M),tone=(c:number,k:number)=>new T.Color(c).multiplyScalar(k).getHex()
 const map=canvasTexture(1024,Math.round(1024*deep/w),x=>{const W=x.canvas.width,H=x.canvas.height;x.fillStyle='#fff';x.fillRect(0,0,W,H);const q=x.getImageData(0,0,W,H),a=q.data;for(let i=0;i<a.length;i+=4){const X=i/4%W,Y=floor(i/4/W),v=turf?214+(floor(X/93)%2?14:-10)+(r()-.5)*62:228+18*sin(Y*.9+3*sin(X*.01))+(r()-.5)*34-26*(sin(X*.013+Y*.02)*sin(Y*.017-X*.006)>.55?1:0);a[i]=a[i+1]=a[i+2]=v}x.putImageData(q,0,0)
  // Hooves wear a track along the rail and before the fences.
  x.globalAlpha=turf?.20:.11;x.fillStyle=turf?'#c9a878':'#2c2115';for(let i=0;i<5200;i++){const t=r()*6.283,k=.74+.2*(r()+r()-1);x.beginPath();x.ellipse(W/2+W*.47*k*cos(t),H/2+H*.47*k*sin(t),4+3*r(),3+2*r(),t,0,7);x.fill()}})
 const soil=turf?0x5d7a34:sand,bed=box(root,soil,0,-s.drop/2+.03,0,w,s.drop+.06,deep);bed.castShadow=false
 const floor_=new T.Mesh(new T.PlaneGeometry(w-.3,deep-.3),new T.MeshStandardMaterial({color:soil,map,roughness:.95}));floor_.rotation.x=-PI/2;floor_.position.y=.075;floor_.receiveShadow=true;floor_.name='Warm-up sand'
 floor_.applyMatrix4(root.matrixWorld);b.g.add(floor_)
 // The rail is the one of the lane (web/passage.ts), with a way in towards the gate.
 for(const [len,cx,cz,a] of [[w,0,deep/2,0],[w,0,-deep/2,0],[deep,w/2,0,PI/2],[deep,-w/2,0,PI/2]]){
  const f=group(root,cx,0,cz),n=round(len/2.4),d=len/n;f.rotation.y=a
  for(let i=0;i<=n;i++){const x=-len/2+i*d,tall=i%4===0;if(cz>0&&abs(x-lx)<2)continue;box(f,tall?post:edge==='rope'||edge==='cane'?cap:paint,x,tall?.70:.62,0,tall?.20:.11,tall?1.40:1.25,tall?.20:.11);if(tall)box(f,cap,x,1.43,0,.28,.06,.28)
   if(i===n||cz>0&&abs(x+d/2-lx)<2.6)continue;const m=x+d/2
   if(edge==='wall'){box(f,paint,m,.42,0,d,.84,.26);box(f,cap,m,.88,0,d,.08,.38);box(f,cap,m,1.18,0,d,.07,.07)}
   else if(edge==='boards'){for(const y of [.32,.62,.92])box(f,paint,m,y,.05,d,.24,.05);box(f,cap,m,1.18,.05,d,.13,.06)}
   else if(edge==='pales'){for(const y of [.30,1.0])box(f,paint,m,y,0,d,.08,.05);for(let j=0;j<(low?5:11);j++)box(f,paint,x+(j+.5)*d/(low?5:11),.66,.04,.06,1.16,.025);box(f,cap,m,1.27,.03,d,.05,.06)}
   else if(edge==='rope'){for(const y of [.55,1.08]){let last=V(x,y,0);for(let k=1;k<=4;k++){const t=k/4,q=V(x+t*d,y-.4*t*(1-t),0);rod(f,paint,last,q,.024,.024,5);last=q}}}
   else if(edge==='cane'){for(let j=0;j<(low?6:16);j++)box(f,tone(paint,.86+.05*((j*7)%5)),x+(j+.5)*d/(low?6:16),.60,.03,d/(low?6:16)-.012,1.12,.04);for(const y of [.25,1.0])box(f,cap,m,y,.07,d,.07,.04)}
   else for(const [y,k] of [[.45,.94],[.82,1],[1.18,1.04]])box(f,tone(paint,k),m,y,.06,d,.13,.05)}
 }
 // One upright and one crossed pair, in the paints of the show.
 for(const [x,z,yaw,c,e2,y] of [[-w*.17,.6,.1,id.paint[0],id.paint[2],1.10],[w*.19,-.8,-.12,id.paint[2],id.paint[0],.95]]){
  const f=group(root,x,.07,z),white=0xf5f2ea;f.rotation.y=yaw+PI/2;for(const e of [-1,1]){box(f,white,e*1.95,.8,0,.1,1.6,.1);box(f,white,e*2.55,.55,0,.08,1.1,.08);for(let i=0;i<5;i++)box(f,i%2?white:c,e*2.25,.22+i*.21,0,.56,.13,.05);box(f,e2,e*2.25,1.36,0,.62,.09,.07);box(f,0xd8d3c4,e*2.2,.04,0,.8,.08,.6);b.flags.push([...world(f,e*1.95,1.95,0).toArray(),.3,.2,e<0?0xf4f1e8:0xc3262b]);rod(f,0xe8e4d8,V(e*1.95,1.5,0),V(e*1.95,2.06,0),.012,.012,4)}
  const pole=(a:T.Vector3,q:T.Vector3,k:number)=>{for(let i=0;i<6;i++)rod(f,i%2?white:k,a.clone().lerp(q,i/6),a.clone().lerp(q,(i+1)/6),.05,.05,low?6:9)}
  if(y>1)for(let k=0;k<3;k++)pole(V(-1.88,y*(1-k*.36)+.02,0),V(1.88,y*(1-k*.36)+.02,0),k===1?e2:c);else{pole(V(-1.88,y+.1,.06),V(1.88,.16,.06),c);pole(V(-1.88,.16,-.06),V(1.88,y+.1,-.06),e2);pole(V(-1.88,y+.14,-.95),V(1.88,y+.14,-.95),c);for(const e of [-1,1])box(f,white,e*1.95,.72,-.95,.1,1.44,.1)}
  pole(V(-1.88,.06,y>1?1.5:1.7),V(1.88,.06,y>1?1.5:1.7),e2);for(let i=0;i<2;i++)crowdAt(b,f,(i?1:-1)*3.1,-.02,(r()-.5)*2,r()*6,i?undefined:cast.crew[0])
 }
 const ring=(k:number,gait:Pony['gait'],speed:number,way:number,i:number)=>b.horses.push({x:s.x,y:s.y+.075,z:s.z,yaw:0,coat:r(),gait,track:{x:s.x,z:s.z,a:(w/2-3.2)*k,b:(deep/2-3)*k,yaw:s.yaw,speed:speed*way,phase:i*1.13+r()}})
 ring(1,'canter',5.6,1,0);ring(.96,'canter',5.9,1,2.6);ring(.78,'walk',1.65,-1,1);ring(.60,'walk',1.6,1,4);ring(.98,'canter',5.2,1,4.4);ring(.86,'walk',1.7,1,3)
 // Where the ground falls away the terrace goes on under the seats, with a ramp down to the lane.
 if(s.drop>.45){const c=turf?0x55702f:0x8f7a55,q=box(root,c,lx,-s.drop/2-.04,deep/2+7.4,5.2,.12,hypot(4.6,s.drop));box(root,c,0,-s.drop/2-.03,deep/2+2.7,w+1.4,s.drop,5.4);q.rotation.x=atan2(s.drop,4.6);for(const e of [-1,1])box(root,0x8a6a48,lx+e*2.7,-s.drop*.25,deep/2+6.6,.14,s.drop*.9,2.6)}
 // At the way in: the steward with the list on a board, a trough with a pump, buckets.
 const z=deep/2;{const o=group(root,lx+3.6,0,z+.9);o.rotation.y=-.25;for(const e of [-1,1])box(o,id.paint[0],e*.62,.95,0,.08,1.9,.08);box(o,id.paint[0],0,1.95,0,1.42,.12,.12);box(o,0x1d2a26,0,1.32,0,1.18,1.12,.05);for(let i=0;i<8;i++)for(const e of [-1,1]){box(o,i?0xe9e6da:0xe0b45a,-.30,1.76-i*.125,e*.032,.10+.32*r(),.035,.01);box(o,0xe9e6da,.38,1.76-i*.125,e*.032,.16,.035,.01)}}
 crowdAt(b,root,lx+2.55,0,z+.7,PI-.2,cast.steward[site%3]);crowdAt(b,root,lx+4.7,0,z+1.7,PI+.4)
 {const o=group(root,lx-4.6,0,z+1.1),stone=edge==='wall'?tone(cap,.94):0x8f8a80,wood=turf||edge==='rails';if(wood){for(let k=0;k<3;k++)for(const e of [-1,1])box(o,tone(0x8a6a48,.9+.08*k),0,.20+k*.17,e*.36,2.4,.16,.06);for(const e of [-1,1])box(o,0x7a5c3e,e*1.2,.36,0,.08,.60,.80)}else{for(const e of [-1,1]){box(o,stone,0,.32,e*.36,2.5,.64,.14);box(o,stone,e*1.2,.32,0,.14,.64,.6)}}box(o,0x33464a,0,.50,0,2.3,.02,.62);box(o,post,1.55,.62,0,.16,1.24,.16);rod(o,0x3a4144,V(1.55,1.0,0),V(1.0,.95,0),.03,.025,7);rod(o,0x3a4144,V(1.0,.96,0),V(.98,.80,0),.03,.03,7)
  for(const [u,v,c] of [[-1.7,.2,id.paint[0]],[-2.05,-.15,id.paint[2]]])rod(o,c,V(u,0,v),V(u,.32,v),.14,.17,low?7:12)}
 // Seats along the long side that looks at the ring, and their shade.
 const n=low?3:5,L=w*.78/n;for(let i=0;i<n;i++){
  const u=-w*.39+(i+.5)*L;if(abs(u-lx)<7.3||abs(u-gate)<8||w<36)continue;const o=group(root,u,0,z+2.7);o.updateWorldMatrix(true,true)
  if(seats==='bank')for(let k=0;k<3;k++){box(o,turf?0x64803a:0xa88a5c,0,.20+k*.19,k*.95+.2,L-.6,.40+k*.38,.95);box(o,0xa58a63,0,.43+k*.38,k*.95-.1,L-.8,.06,.30)}
  else for(let k=0;k<2;k++)if(seats==='bales')for(let j=0;j<3;j++){const q=box(o,tone(0xcaa85c,.92+.12*r()),(j-1)*L*.28,.24+k*.02,k*1.3,1.15,.48,.52);q.rotation.y=(r()-.5)*.14}else{for(let j=0;j<3;j++)box(o,tone(fair.timber??0xa98a63,.95+.07*j),0,.46,k*1.3-.14+j*.14,L*.8,.04,.12);for(let j=0;j<2;j++)box(o,tone(fair.timber??0xa98a63,1),0,.70+j*.16,k*1.3+.26,L*.8,.11,.03);for(const e of [-1,0,1]){box(o,0x3a4144,e*L*.36,.22,k*1.3,.05,.44,.40);box(o,0x3a4144,e*L*.36,.65,k*1.3+.24,.05,.5,.04)}}
  const rows=seats==='bank'?3:2,dz=seats==='bank'?.95:1.3,sit=seats==='bank'?.38:0;for(let k=0;k<rows;k++)for(let j=0;j<(low?1:3);j++)if(r()<.72)crowdAt(b,o,(j-1)*L*.27+(r()-.5)*.5,k*sit+(sit?.02:-.02),k*dz+(sit?.25:.75),PI+(r()-.5)*.5)
  const Q=(x:number,y:number,v:number)=>V(x,y,v).applyMatrix4(o.matrixWorld),c1=id.paint[0],c2=0xf5f0e2
  if(shade==='awning'){const m=low?4:8;for(let j=0;j<m;j++){const a=-L/2+.15+j*(L-.3)/m,q=a+(L-.3)/m,c=j%2?c2:c1;b.cloth.sheet([[Q(a,2.65,-.9),Q(q,2.65,-.9)],[Q(a,3.0,1),Q(q,3.0,1)],[Q(a,3.45,3),Q(q,3.45,3)]],c,.5);b.cloth.sheet([[Q(a,2.66,-.9),Q((a+q)/2,2.66,-.9),Q(q,2.66,-.9)],[Q(a,2.42,-.93),Q((a+q)/2,2.30,-.93),Q(q,2.42,-.93)]],j%2?c1:c2,.4)}for(const e of [-1,1])for(const [v,h] of [[-.85,2.65],[2.95,3.45]])rod(o,0xe9e6dc,V(e*(L/2-.2),0,v),V(e*(L/2-.2),h,v),.04,.04,6)}
  else if(shade==='roof'){for(const e of [-1,1])for(const v of [-.7,2.7])box(o,post,e*(L/2-.25),1.4,v,.15,2.8,.15);for(const [v,y,t] of [[-.15,3.12,.36],[2.15,3.12,-.36]]){const q=box(o,site===24?0x3c4a48:site===25?0x44494c:site===2?0x7c2c24:site===21?0x6e7780:0x7a5c44,0,y,v,L+.5,.09,2.75);q.rotation.x=-t}box(o,cap,0,3.60,1,L+.6,.12,.2);for(const v of [-.7,2.7])box(o,cap,0,2.78,v,L,.14,.12);lantern(b,o,0,2.6,.2,.09,3.4)}
  else if(shade==='sail'){const k=low?4:7,c=i%2?c1:c2;b.cloth.sheet(Array.from({length:k+1},(_,j)=>Array.from({length:k+1},(_,l)=>{const u2=l/k,v2=j/k;return Q((u2-.5)*(L-.3)*(1-.12*sin(PI*v2)),2.7+1.1*(u2*(1-v2)+v2*(1-u2)),-1+4*v2+.3*(.5-v2)*sin(PI*u2))})),c,.5);for(const [e,v,h] of [[-1,-1,2.75],[1,-1,3.85],[-1,3,3.85],[1,3,2.75]])rod(o,0xeceae2,V(e*(L/2-.15),0,v),V(e*(L/2-.15),h,v),.05,.04,7)}
  else if(shade==='parasols')for(const e of [-1,1])parasol(b,o,e*L*.24,.75,0,(i+(e>0?1:0))%2?c1:c2,1.9)
 }
 if(shade==='trees')for(let i=0;i<n;i++){const u=-w*.39+(i+.5)*L;if(abs(u-lx)>6.5)b.trees?.push(P(u,0,z+5.6).toArray())}
 for(let i=0,k=low?10:24;i<k;i++){const u=(r()-.5)*w,e=r()<.6?-1:1;if(e>0&&abs(u-lx)<6)continue;crowdAt(b,root,u,-.03,e*(deep/2+.6+.8*r()),e>0?PI+(r()-.5)*.6:(r()-.5)*.6)}
 for(const e of [-1,1])for(const f of [-1,1]){rod(root,0x6f7779,V(e*w/2,0,f*(deep/2+.8)),V(e*w/2,7.6,f*(deep/2+.8)),.07,.05,8);const h=box(root,0xc9cccb,e*(w/2-.3),7.6,f*(deep/2+.6),.9,.32,.4);h.rotation.y=atan2(-f*deep,e*w);lantern(b,root,e*(w/2-.4),7.52,f*(deep/2+.4),.17,9)}
}
// Lattice tower for a camera, dressed in cloth, or a crane on its trolley.
function lens(b:Bench,x:number,z:number,crane:boolean){
 const g=group(b.g,x,-.04,z);g.rotation.y=atan2(-x,-z);g.updateWorldMatrix(true,false)
 if(crane){
  box(g,0x2b2f32,0,.28,0,1.5,.16,1.1);for(const i of [-1,1])for(const j of [-1,1])wheel(g,i*.65,j*.52,.2,.12,10);rod(g,0x3b4043,V(0,.3,0),V(0,2.05,0),.13,.1,10);box(g,0x22272a,0,2.1,0,.42,.3,.42)
  const a=V(0,1.35,-2.6),c=V(0,4.9,7.6);for(const [u,v] of [[-.13,0],[.13,0],[0,.24]])rod(g,0x33393d,a.clone().add(V(u,v,0)),c.clone().add(V(u*.6,v*.6,0)),.028,.022,6)
  for(let i=0;i<16;i++){const p=a.clone().lerp(c,i/16),q=a.clone().lerp(c,(i+1)/16);rod(g,0x4b5256,p.clone().add(V(i%2?-.13:.13,0,0)),q.clone().add(V(0,.22,0)),.012,.012,4);rod(g,0x4b5256,p.clone().add(V(i%2?.13:-.13,0,0)),q.clone().add(V(i%2?-.13:.13,0,0)),.012,.012,4)}
  for(let i=0;i<5;i++)rod(g,0x1d2124,V(-.36+i*.15,1.32,-2.75),V(-.24+i*.15,1.32,-2.75),.23,.23,14)
  box(g,0x1b1f22,0,4.45,7.75,.34,.3,.72);rod(g,0x15181a,V(0,4.45,8.05),V(0,4.43,8.42),.11,.14,12);rod(g,0x33393d,V(0,4.9,7.6),V(0,4.55,7.7),.05,.05,6);box(g,0xb3322c,0,4.63,7.6,.06,.05,.06)
  crowdAt(b,g,-.55,.04,-2.2,.1,cast.crew[0]);crowdAt(b,g,.7,.04,-.9,-.2,cast.crew[1]);box(g,0x16191b,-.2,1.62,-2.35,.42,.28,.05)
 }else{
  const h=3.9;for(const i of [-1,1])for(const j of [-1,1])rod(g,steel,V(i*1.15,0,j*1.15),V(i*1.15,h+2.6,j*1.15),.03,.03,6)
  for(let k=0;k<3;k++)for(let e=0;e<4;e++){const a=e*PI/2,p=(u:number,y:number)=>V(1.15*(cos(a)*u+sin(a)),y,1.15*(-sin(a)*u+cos(a)));rod(g,steel,p(-1,k*1.3+.1),p(1,k*1.3+.1),.022,.022,5);rod(g,steel,p(k%2?1:-1,k*1.3+.1),p(k%2?-1:1,(k+1)*1.3),.018,.018,5)}
  box(g,0x7f6b4e,0,h,0,2.5,.08,2.5);box(g,b.fair.trim,0,h-.55,1.2,2.4,.95,.02);for(const e of [-1,1])box(g,b.fair.trim,e*1.2,h-.55,0,.02,.95,2.4);for(const y of [.55,1.05])for(const e of [-1,1]){rod(g,pale,V(-1.15,h+y,e*1.15),V(1.15,h+y,e*1.15),.02,.02,5);rod(g,pale,V(e*1.15,h+y,-1.15),V(e*1.15,h+y,1.15),.02,.02,5)}
  const M=g.matrixWorld,q=(x:number,y:number,z:number)=>V(x,y,z).applyMatrix4(M);b.cloth.sheet([[q(-1.4,h+2.45,-1.4),q(1.4,h+2.45,-1.4)],[q(-1.4,h+2.75,0),q(1.4,h+2.75,0)],[q(-1.4,h+2.45,1.4),q(1.4,h+2.45,1.4)],[q(-1.4,h+2.22,1.42),q(1.4,h+2.22,1.42)]],b.fair.cloth??0xf4f1e8,.4)
  rod(g,0x24282b,V(0,h,.5),V(0,h+1.15,.5),.05,.035,7);box(g,0x181b1e,0,h+1.32,.55,.3,.34,.7);rod(g,0x101214,V(0,h+1.32,.9),V(0,h+1.32,1.3),.12,.15,14);box(g,0x3a4044,0,h+1.62,.35,.2,.24,.22);crowdAt(b,g,.05,h+.04,-.3,0,cast.crew[0]);if(b.r()<.7)crowdAt(b,g,-.75,h+.04,.2,.4)
 }
}
function lampPost(b:Bench,x:number,y:number,z:number,style:number){
 const g=group(b.g,x,y,z);g.updateWorldMatrix(true,false);const c=0x24302b,n=b.light.low?6:10
 rod(g,c,V(0,0,0),V(0,.5,0),.13,.1,n);rod(g,c,V(0,.5,0),V(0,3.5,0),.055,.04,n);for(const y of [.52,2.9])rod(g,c,V(0,y,0),V(0,y+.08,0),.085,.085,n)
 if(style){rod(g,c,V(-.55,3.25,0),V(.55,3.25,0),.025,.025,6);for(const e of [-1,1]){rod(g,c,V(e*.52,3.25,0),V(e*.52,3.42,0),.02,.03,6);lantern(b,g,e*.52,3.6,0,.17,e>0?6.5:0)}}
 else{rod(g,c,V(0,3.5,0),V(0,3.58,0),.15,.2,6);lantern(b,g,0,3.82,0,.19,7);rod(g,c,V(0,4.06,0),V(0,4.24,0),.24,.03,6);rod(g,c,V(0,4.24,0),V(0,4.36,0),.02,.012,5);for(let k=0;k<4;k++){const a=k*PI/2+PI/4;rod(g,c,V(.15*cos(a),3.58,.15*sin(a)),V(.21*cos(a),4.07,.21*sin(a)),.012,.012,4)}}
}
// A clipped hedge. Leaves are drawn in the shader, the shape is hand cut.
export function hedgerow(root:T.Group,list:number[][],low:boolean){
 if(!list.length)return
 const p:number[]=[],i:number[]=[],r=rand(811)
 for(const [x0,z0,x1,z1,y,h,w] of list){
  const l=hypot(x1-x0,z1-z0),n=max(1,round(l/(low?1.6:.45))),dx=(x1-x0)/l,dz=(z1-z0)/l,o=p.length/3,line=[[-1,0],[-1.04,.35],[-1.02,.8],[-.86,.97],[-.3,1.01],[.3,1.0],[.86,.97],[1.02,.8],[1.04,.35],[1,0]],m=line.length
  for(let k=0;k<=n;k++)line.forEach(([u,v])=>{const a=w/2*u*(1+.09*(r()-.5))*(k===0||k===n?.86:1),t=k/n*l;p.push(x0+dx*t-dz*a,y-.1+v*(h+.1)*(1+.03*(r()-.5)),z0+dz*t+dx*a)})
  for(let k=1;k<=n;k++)for(let j=1;j<m;j++){const q=o+k*m+j;i.push(q-m-1,q-m,q-1,q-m,q,q-1)}
  for(const k of [0,n])for(let j=1;j<m-1;j++){const q=o+k*m;i.push(...(k?[q,q+j,q+j+1]:[q,q+j+1,q+j]))}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(i);g.computeVertexNormals()
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.62,side:T.DoubleSide})
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 at3,n3;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nat3=(modelMatrix*vec4(transformed,1.)).xyz;n3=normal;')
  s.fragmentShader=`varying vec3 at3,n3;vec3 lean_;float deep_;
   vec3 h3(vec2 p){return fract(sin(vec3(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)),dot(p,vec2(419.2,371.9))))*43758.5453);}
   vec4 leaves(vec2 q){vec2 i=floor(q);float best=9.;vec3 own=vec3(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=i+vec2(x,y);vec3 h=h3(o);vec2 d=o+h.xy-q;float a=6.283*h.z;d=vec2(d.x*cos(a)+d.y*sin(a),(d.y*cos(a)-d.x*sin(a))*2.);float k=dot(d,d)+.25*h.x;if(k<best){best=k;own=h;}}return vec4(own,best);}
  `+s.fragmentShader.replace('#include <map_fragment>',`{vec3 w=abs(n3);vec2 q=w.y>max(w.x,w.z)?at3.xz:w.x>w.z?at3.zy:at3.xy;float px=length(fwidth(q));
    vec4 a=leaves(q*26.),b=leaves(q*9.+4.);float near_=smoothstep(.030,.008,px),mid=smoothstep(.10,.03,px);
    float tone=mix(.5,a.x,near_)*.55+mix(.5,b.y,mid)*.45,gap=mix(.35,min(1.,a.w*1.1),near_)*.6+mix(.35,min(1.,b.w),mid)*.4;
    diffuseColor.rgb=mix(vec3(.018,.042,.010),vec3(.075,.135,.026),tone)*(1.25-.95*gap);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.11,.135,.03),step(.93,a.y)*near_*.7);
    lean_=(a.xyz-.5)*near_*.9+(b.xyz-.5)*mid*.5;deep_=(1.-.6*gap)*smoothstep(-.1,.5,at3.y-floor(at3.y)+.8);}`)
   .replace('#include <normal_fragment_maps>','normal=normalize(normal+mat3(viewMatrix)*lean_);').replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=deep_;reflectedLight.indirectSpecular*=.3;')}
 m.customProgramCacheKey=()=>'village-hedge'
 const o=new T.Mesh(g,m);o.name='Clipped hedges';o.receiveShadow=true;root.add(o)
}
// Small flags in one draw, all on the same breeze.
function bunting(root:T.Group,list:number[][],low:boolean){
 if(!list.length)return ()=>{}
 const g=new T.PlaneGeometry(1,1,low?3:7,2).translate(.5,0,0) as T.BufferGeometry,inst=new T.InstancedMesh(g,new T.MeshStandardMaterial({roughness:.8,side:T.DoubleSide}),list.length),time={value:0},c=new T.Color()
 list.forEach(([x,y,z,w,h,paint],i)=>{inst.setMatrixAt(i,new T.Matrix4().makeRotationY(-.55).scale(V(w,h,w)).setPosition(x,y,z));inst.setColorAt(i,c.set(paint))})
 ;(inst.material as T.MeshStandardMaterial).onBeforeCompile=s=>{s.uniforms.time=time;s.vertexShader='uniform float time;\n'+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position;{float a=dot(instanceMatrix[3].xz,vec2(1.7,2.3)),t=time*(5.2+.8*sin(a))+a;transformed.z+=.13*position.x*sin(position.x*7.-t)+.05*position.x*sin(position.x*13.-t*1.7);transformed.y-=.16*position.x*position.x*(.8+.4*sin(t*.31));}`)}
 inst.name='Village flags';inst.frustumCulled=false;root.add(inst)
 return (t:number)=>{time.value=t}
}

// ---------------------------------------------------------------- the plan
// The rail of an open side: guests leaning on it, flowers at its foot, tables
// under parasols, and a hedge with flags and lights at their back. The side
// with the gate leaves a lane for the horses, the far end room for the tractor
// and the water wagon of web/arena/ring-life.ts.
function ringside(b:Bench,ground:Ground,side:number,entry=0,court?:{seats:string,hedge:boolean}){
 const {r,fair}=b,{low}=b.light,gate=side===2,w=side%2?59:44,edge=side%2?45:60,g=group(b.g,side===1?-edge:side===3?edge:0,0,side===0?-edge:side===2?edge:0),hedges:number[][]=[]
 g.rotation.y=[0,PI/2,PI,-PI/2][side];g.updateWorldMatrix(true,true)
 const at=(x:number,z:number)=>{const p=world(g,x,0,z);return {x:p.x,z:p.z,y:ground.height(p.x,p.z)-.07,dry:ground.wet(p.x,p.z)<-3}},clear=(x:number)=>gate?abs(x+entry)>8.4:side!==0||abs(abs(x)-37.4)>4.4
 for(let x=-w+1+r();x<w-1;){
  // People come in twos and threes, and leave room between.
  for(let n=1+floor(r()*3.4);n>0&&x<w-1;n--,x+=.62+.3*r()){const p=at(x,-1.95);if(clear(x)&&p.dry&&(!low||r()<.5))crowdAt(b,g,x,p.y,-1.9-.35*r(),(r()-.5)*.7)}
  x+=.5+2.6*r()*r()
 }
 for(let x=-w+3;x<w-2;x+=6.4)if(clear(x-1.2)&&clear(x+1.2)&&at(x,-1.1).dry)for(let i=-1;i<=1;i++)sow(g,'patch',V(x+i*1.02,at(x,-1.1).y,-1.05-.1*(i&1)),r()*6,V(.95,1.15,.8),[potted[1],potted[3],potted[4],potted[0]][(round(x/6.4)+i+20)%4],1.25)
 const step=(2*w-6)/round((2*w-6)/7.4);let k=0
 for(let x=-w+3;x<w-2.9;x+=step,k++){
  const p=at(x,-5.3),q=at(x+step/2,-8.6);if(!clear(x)||!p.dry)continue
  if(court?.seats==='none')continue
  if(k%3!==2){if(court?.seats!=='bare')parasol(b,g,x,-5.3,p.y,k%2?fair.cloth??0xf4f1e8:fair.trim);table(b,g,x+.8,-5.1,p.y);if(r()<.7)table(b,g,x-.85,-5.6,p.y)}
  else{for(let n=0;n<4;n++){box(g,fair.timber??0xa98a63,x-1.5+n,p.y+.45,-4.9,.44,.05,.42);box(g,fair.timber??0xa98a63,x-1.5+n,p.y+.78,-5.12,.44,.36,.04);for(const [u,v] of [[-.18,-.16],[.18,-.16],[-.18,.16],[.18,.16]])box(g,dark,x-1.5+n+u,p.y+.22,-4.9+v,.03,.44,.03)}}
  if(x+step/2>w-2||!clear(x+step/2)||!q.dry||court&&!court.hedge)continue
  const a=at(x+step/2-2.5,-8.6),c=at(x+step/2+2.5,-8.6);hedges.push([a.x,a.z,c.x,c.z,min(a.y,c.y)-.03,1.15,.8])
  for(const e of [-1,1])sow(g,'urn',V(x+step/2+e*3.1,q.y,-8.5),r()*6,1.2,potted[(k+3)%potted.length])
  // Tall flags stand behind the hedge, with a string of lights between them,
  // but not where the houses of the forecourt stand.
  if(court)continue
  const f=at(x,-9.5),h=7.4;rod(g,0xe9ebe8,V(x,f.y,-9.5),V(x,f.y+h,-9.5),.055,.03,8);rod(g,0xd2ae62,V(x,f.y+h,-9.5),V(x,f.y+h+.12,-9.5),.06,.03,8);b.flags.push([...world(g,x,f.y+h-.08,-9.5).toArray(),1.9,1.2,k%2?fair.trim:fair.second??0xf4f1e8])
  if(clear(x+step)&&x+step<w-2.8)festoon(b,g,V(x,f.y+3.5,-9.45),V(x+step,at(x+step,-9.5).y+3.5,-9.45),.5,.72)
  const l=world(g,x,f.y+.05,-7.4);b.pools.push([l.x,l.y,l.z,4.4])
 }
 return fair.hedges===false?[]:hedges
}
// In front of a grandstand there is only room for a ribbon of flowers at the rail.
function kerb(b:Bench,side:number){
 const w=side%2?56:41,edge=side%2?45.62:60.62,step=b.light.low?14:7.1,g=group(b.g,side===1?-edge:side===3?edge:0,-.07,side===0?-edge:0);g.rotation.y=[0,PI/2,PI,-PI/2][side];g.updateWorldMatrix(true,true)
 for(let x=-w,k=side;x<=w;x+=step,k++)for(let i=-1;i<=1;i++)sow(g,'patch',V(x+i*.98,.04,.05*(i&1)),k*1.7+i*2.1,V(.9,i?1.05:1.35,.66),[potted[1],potted[3],potted[4],potted[0]][(k+(i?0:1))%4],1.25)
}
export function village(sc:T.Scene,parent:T.Group,d:Place,fair:Fair,ground:Ground,light:Light){
 const g=group(parent),r=rand(6301),b:Bench={g,cloth:new Canvas(),r,light,fair,bulbs:[],pools:[],flags:[],horses:[]},clear=(d.clear??[22,22,30,22]).map((v,i)=>fair.open?.[i]?min(v,13):max(v,fair.clear?.[i]??0)),map=plot(d,ground,clear),{low}=light
 g.name='Show village'
 const [c0,c1,c2,c3]=clear,E=46+c3,W=-46-c1,S=61+c2,F=-61-c0,hedges:number[][]=[]
 const put=(s:Spot)=>{const o=group(g,s.x,s.y,s.z);o.rotation.y=s.yaw;o.updateWorldMatrix(true,true);return o}
 // The forecourt and the lane out to the warm-up ring keep their ground.
 const own=sc.userData.gateSite!==undefined&&courted(sc.userData.gateSite);if(own)map.block(-46,46,60,87)
 // Where the riders wait, near the gate.
 const [wx,wz]=fair.warm??[E*.55,S+26],gx:number=sc.userData.gateAt??0,wsite:number=sc.userData.gateSite??0
 // At the end of the lane if there is room for it, or else where the place had it.
 const field=()=>{const z=108,h=[-22,22].flatMap(u=>[-12,12].map(v=>ground.height(gx+3+u,z+v))),hi=max(...h);map.block(gx-20,gx+26,z-14,z+14);return {x:gx+3,z,yaw:PI,y:hi-.07,drop:hi-min(...h)+.3,w:40,deep:25}}
 const warm=(sc.userData.gateSite===undefined?undefined:fair.field?field():map.find(46,28,gx+5,max(S+17,107),17,{turn:0,slope:1.8,wood:4,margin:6})??map.find(38,24,gx+4,max(S+15,104),22,{turn:0,slope:2.4,wood:3,margin:5})??map.find(30,20,gx+3,102,26,{slope:3.2,wood:2,margin:2}))??map.find(46,28,wx,wz,90,{hard:-1,slope:1.3})??map.find(36,22,wx,wz,110,{slope:1.8,wood:2});b.trees=[];b.gate=gx;if(warm)warmUp(b,warm,warm.w,warm.deep,fair.sand??0xc6a878,wsite)
 // Hospitality on the corners first, then wherever the ring can be seen.
 // An open side first: that is where the ring is looked at from a table.
 if(fair.open?.[0]||fair.axis){const a=fair.axis??15;map.bar(-a,a,F-110,F+2)}
 const wishes=[...fair.open?.[0]?[[-33,F-12],[33,F-12]]:[],...fair.open?.[3]?[[E+12,-20],[E+12,26]]:[],...fair.open?.[1]?[[W-12,-20],[W-12,26]]:[],[W-8,F-4],[E+8,F-4],[E+10,S-12],[W-10,S-12],[W-14,0],[E+14,0],[0,F-14]]
 for(let i=0,n=fair.halls??5;i<n;i++){const [x,z]=wishes[i%wishes.length],w=[25,20,30,15,20][i%5],s=map.find(w,17.5,x,z,46,{slope:1.4})??map.find(15,16.5,x,z,60,{slope:1.8});if(s)hall(b,s,s.w,10,i%2===0)}
 // A street of traders with lights strung across.
 for(let k=0,n=fair.shops??3;k<n;k++){
  const s=map.find(34,16,[E+20,W-20,0][k%3],[S-34,S-40,S+34][k%3],74,{hard:.5,slope:1.6});if(!s)continue
  const o=put(s);for(const e of [-1,1])for(let i=0;i<5;i++){const c=group(o,-13.6+i*6.8,0,e*6);c.rotation.y=e>0?PI:0;c.updateWorldMatrix(true,true);stall(b,c,i+k*2+(e>0?3:0))}
  for(let i=0;i<4;i++)festoon(b,o,V(-13.6+i*6.8,3.4,-3.7),V(-13.6+(i+1)*6.8,3.4,3.7),.55)
  for(let i=0,m=low?10:30;i<m;i++)crowdAt(b,o,(r()-.5)*31,0,(r()-.5)*4.6,r()<.5?PI/2+(r()-.5):-PI/2+(r()-.5))
  for(const x of [-16.6,16.6])for(const z of [-2.6,2.6])sow(o,'urn',V(x,0,z),r()*6,1.25,potted[floor(r()*potted.length)])
 }
 for(let k=0,n=fair.boxes??2;k<n;k++){const s=map.find(33,12,[E+30,W-30][k%2],S+44,120,{slope:2,hard:-.3});if(s)stables(b,s,30,8)}
 for(let k=0,left=fair.lorries??10;left>0&&k<4;k++){const s=map.find(38,17,[W-30,E+30,0,W-60][k],S+30,130,{hard:.8,slope:2.2,wood:3});if(!s)continue;const o=put(s);for(let i=0;i<5&&left>0;i++,left--){lorry(b,o,-15.2+i*7.4,0,(r()-.5)*1.2,-PI/2,[0xe9e8e3,0x22384f,0xd9d7cf,0x2b2f33,0x6d1f22,0xe9e8e3,0x234233][floor(r()*7)],[fair.trim,0xb59a5b,0x2f5f8a,0x9b2f2d][floor(r()*4)],r()<.6);if(r()<.7){const p=world(o,-15.2+i*7.4+3.4,0,-3-3*r());b.horses.push({x:p.x,y:p.y,z:p.z,yaw:r()*6.28,coat:r(),gait:'stand'});crowdAt(b,o,-15.2+i*7.4+2.3,0,-3.4,r()*6,cast.crew[i%2])}}}
 for(let k=0,left=fair.cars??60;left>0&&k<6;k++){const s=map.find(32,17,[W-50,E+50,E+50,W-50,0,0][k],[S+20,S+20,F-20,F-20,F-60,S+90][k],110,{hard:1,slope:2.4,wood:2,margin:1});if(!s)continue;const o=put(s);for(const z of [-5.6,5.6])for(let i=0;i<11&&left>0;i++,left--)if(r()<.88)car(b,o,-14.2+i*2.84+(r()-.5)*.2,0,z+(r()-.5)*.5,(z<0?PI/2:-PI/2)+(r()-.5)*.05,coats[floor(r()*coats.length)],r()<.45)}
 // The houses and tents behind the gate, with all this village can lend them.
 const site:number|undefined=sc.userData.gateSite,entry:number=sc.userData.gateAt??0,court=site===undefined?undefined:forecourt(g,site,entry,{r,low,
  person:(x,y,z,yaw,who)=>crowdAt(b,g,x,y,z,yaw,who),table:(x,z,y)=>table(b,g,x,z,y),parasol:(x,z,y,paint,R)=>parasol(b,g,x,z,y,paint,R),
  festoon:(a,c,sag,gap)=>festoon(b,g,a,c,sag,gap),lantern:(x,y,z,size,pool)=>lantern(b,g,x,y,z,size,pool),
  lorry:(x,z,yaw,paint,band,ramp)=>lorry(b,g,x,0,z,yaw,paint,band,ramp),loose:(x,z,w,deep)=>stables(b,{x,y:0,z,yaw:0,drop:0,w,deep},w,deep),
  cloth:(rows,paint,lit)=>b.cloth.sheet(rows,paint,lit),flag:(x,y,z,w,h,paint)=>{b.flags.push([x,y,z,w,h,paint])}})
 const green=court&&greenery(g,site??0,entry,low,b.trees)
 for(const [i,o] of (fair.open??[]).entries())if(o)hedges.push(...ringside(b,ground,i,entry,i===2?court:undefined));else if(i!==2)kerb(b,i)
 // Television has its towers and a crane at the corners of the ring.
 for(const [x,z,crane] of fair.cameras??[])lens(b,x,z,!!crane)
 // Single tents, lamps, planters and flags in what is left around the ring.
 for(let i=0,n=low?10:24;i<n;i++){const a=i/n*2*PI+.2,x=(E+14+16*r())*cos(a)*1.02,z=(S+8+16*r())*sin(a),s=map.find(5.5,5.5,x,z,22,{margin:1.6,slope:.9});if(!s)continue;const o=put(s);pagoda(b,o,0,0,i%3?5:4,{counter:i%2===0,back:i%2===0,tables:i%2===1});for(const e of [-1,1])sow(o,'pot',V(e*2.9,0,2.9),r()*6,1.2,potted[i%potted.length])}
 const lamps:number[][]=[];for(let a=0;a<2*PI;a+=low?.24:.13)for(const k of [5,30]){const c=cos(a),s=sin(a),q=min((E+k)/max(abs(c),.001),(S+k)/max(abs(s),.001)),x=c*q,z=s*q-(s<0?(S+F)*sin(-a)*.0:0);if(!map.free(x,z)||lamps.some(l=>hypot(l[0]-x,l[1]-z)<11))continue;lamps.push([x,z]);lampPost(b,x,ground.height(x,z)-.07,z,floor(a*3)%2)}
 for(const [x,z] of lamps.filter((_,i)=>i%2===0))for(const e of [-1,1])if(map.free(x+e*1.3,z))sow(g,'urn',V(x+e*1.3,ground.height(x+e*1.3,z)-.07,z),r()*6,1.1,potted[floor(r()*potted.length)])
 if(fair.hedges!==false)for(const [x,z] of lamps)for(const [ux,uz] of abs(x)/E>abs(z)/S?[[0,1],[0,-1]]:[[1,0],[-1,0]]){let l=2;while(l<9&&map.free(x+ux*l,z+uz*l))l+=1;if(l>4&&r()<.8){const X=x+ux*(l-1),Z=z+uz*(l-1);if(abs(ground.height(X,Z)-ground.height(x,z))<.5)hedges.push([x+ux*1.6,z+uz*1.6,X,Z,min(ground.height(x,z),ground.height(X,Z))-.1,1.05+.25*r(),.75])}}
 hedgerow(g,hedges,low)
 return {bench:b,map,clear,taken:map.taken,finish(){
  // Loose parts become a few large meshes. Canvas, glass and lamps stay apart.
  const windows=group(g);g.traverse(o=>{if(o instanceof T.Mesh&&o.userData.glazed)windows.userData.any=true})
  glazing(sc,g,light.night,false,'Marquee windows')
  const keep=g.children.filter(o=>o instanceof T.Mesh&&['Warm-up sand','Clipped hedges'].includes(o.name)||o===green||o.name==='Forecourt');for(const o of keep)o.removeFromParent();windows.removeFromParent()
  g.traverse(o=>{if(o instanceof T.Mesh&&o.userData.glazed)o.visible=false})
  // Thousands of cables, bottles and bolts are finer than a pixel from the ring.
  glance(g,low)
  bake(g,true,low?400:70)
  // Its shadows lie in the map of the whole arena. The map around the horse, drawn anew for every picture, can do without.
  for(const o of g.children)if(o instanceof T.Mesh){o.castShadow=false;o.receiveShadow=true}
  g.add(...keep);b.cloth.build(g,light)
  const wave=bunting(g,b.flags,low)
  lampsOut(g,b,light)
  const ride=ponies(g,b.horses)
  return (t:number)=>{wave(t);ride(t)}
 }}
}
// One of the traders: a small open tent, a kiosk on wheels or a barrow of flowers.
function stall(b:Bench,g:T.Group,i:number){
 const {fair,r}=b
 // The canvas works in world space, so tents are drawn on an unturned copy.
 if(i%4===3){
  const o=g,p=[0xd9e2dc,0xe8d9b4,0xc9d8dc,0xe7c3b4][floor(r()*4)];box(o,p,0,1.62,0,4.2,2.1,2.1);box(o,0xf3efe4,0,2.7,0,4.3,.12,2.2);box(o,0x2b2622,0,1.85,1.03,2.9,1.05,.08);box(o,0xf0d9a6,0,2.2,.98,2.7,.3,.03);box(o,0xb98d58,0,1.28,1.25,3,.06,.45);wheel(o,-.2,.9,.33,.2,12);wheel(o,-.2,-.9,.33,.2,12);rod(o,0x555b5e,V(2.1,.6,0),V(3.2,.5,0),.05,.04,6);box(o,0x6b6f70,1.7,.3,0,.1,.6,.1)
  const M=o.matrixWorld,q=(x:number,y:number,z:number)=>V(x,y,z).applyMatrix4(M);for(let k=0;k<8;k++)b.cloth.sheet([[q(-1.6+k*.4,2.66,1.06),q(-1.2+k*.4,2.66,1.06)],[q(-1.6+k*.4,2.26,2.2),q(-1.2+k*.4,2.26,2.2)],[q(-1.6+k*.4,2.1,2.22),q(-1.2+k*.4,2.1,2.22)]],k%2?0xf6f2e8:fair.trim,.5)
  lantern(b,o,-.8,2.5,1.25,.06);lantern(b,o,.8,2.5,1.25,.06,3.6);crowdAt(b,o,0,.62,.2,0);for(let k=0,n=2+floor(r()*4);k<n;k++)crowdAt(b,o,(k-1)*.75,0,2.1+.5*k*r(),PI+(r()-.5)*.8);return
 }
 pagoda(b,g,0,0,5,{counter:true,back:true,paint:i%5===1?(fair.second??0xf4f1e8):fair.cloth??0xf4f1e8,band:i%2?fair.trim:fair.second??fair.trim})
}
// Bulbs as small bright discs, with a soft pool of light under the big ones.
function lampsOut(g:T.Group,b:Bench,light:Light){
 const n=b.bulbs.length/4,on=light.night||light.evening
 if(n){
  // Bulbs are discs that turn to whoever looks, at least a pixel wide.
  const m=new T.MeshBasicMaterial({color:on?new T.Color(1,.70,.36).multiplyScalar(light.night?7:5):new T.Color(.95,.90,.80)}),o=new T.InstancedMesh(new T.CircleGeometry(1,light.low?5:9),m,n),q=new T.Matrix4()
  m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <project_vertex>',`vec4 mvPosition=viewMatrix*modelMatrix*vec4(instanceMatrix[3].xyz,1.);
   mvPosition.xy+=position.xy*max(instanceMatrix[0].x,-mvPosition.z*.0007);gl_Position=projectionMatrix*mvPosition;`)}
  m.customProgramCacheKey=()=>'village-bulb'
  for(let i=0;i<n;i++)o.setMatrixAt(i,q.makeScale(b.bulbs[4*i+3],b.bulbs[4*i+3],b.bulbs[4*i+3]).setPosition(b.bulbs[4*i],b.bulbs[4*i+1],b.bulbs[4*i+2]))
  o.name='Village lamps';o.frustumCulled=false;g.add(o)
 }
 if(on&&b.pools.length){
  const map=canvasTexture(128,128,x=>{const k=x.createRadialGradient(64,64,0,64,64,64);for(let i=0;i<=10;i++){const t=i/10;k.addColorStop(t,`rgba(255,255,255,${((1-t)*(1-t)*(1-t*.5)).toFixed(3)})`)}x.fillStyle=k;x.fillRect(0,0,128,128)})
  const o=new T.InstancedMesh(new T.PlaneGeometry(2,2).rotateX(-PI/2),new T.MeshBasicMaterial({map,color:new T.Color(.30,.17,.07).multiplyScalar(light.night?1.1:.85),transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),b.pools.length),q=new T.Matrix4()
  b.pools.forEach(([x,y,z,s],i)=>o.setMatrixAt(i,q.makeScale(s,1,s).setPosition(x,y+.03,z)));o.name='Lamplight';o.frustumCulled=false;o.renderOrder=2;g.add(o)
 }
}
