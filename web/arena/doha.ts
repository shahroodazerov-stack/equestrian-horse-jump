// Doha, Al Shaqab at the blue hour. The two shells and their pierced lining are
// in monuments.ts. Here is the gilded star lattice that closes the far end like
// the side of a lantern, and over the lip of the shells the towers of the bay.
import * as T from 'three'
import {group} from '../mesh'
import type {Making} from '../tribunes'
import type {P3} from './body'
import {fort} from './doha-fort'
import {begin} from './parts'
import type {Setting} from './places'
import {paint} from './surfaces'

const {sin,cos,PI,abs,round,max,sqrt}=Math,rad=Math.PI/180
// The great window: half its width, its foot and its top at x, as in monuments.ts.
const wide=36.3,foot=8,top=(x:number)=>foot+27.4*(.8+.2*sqrt(max(0,1-abs(x)/wide))),front=-92.2
function lattice(m:Making){
 const {k,end}=begin(m,()=>1,83),{b}=k,low=m.low,G=paint('zinc',0xc79a55),D=paint('zinc',0x8d6b3c),S=paint('stone',0xdcc9a4)
 // Two squares turned against each other make a star. The points touch, and crosses are left between.
 const cell=4.538,n=round(2*wide/cell),bar=(p:P3,q:P3,t:number)=>b.bar(G,p,q,t,t*1.5,false)
 for(let i=0;i<n;i++)for(let j=0;j<7;j++){
  const x=-wide+(i+.5)*cell,y=foot+.3+(j+.5)*cell,R=cell/2;if(y+R*.4>top(x))continue
  const P=(a:number,r:number):P3=>[x+r*sin(a),Math.min(y+r*cos(a),top(x+r*sin(a))-.1),front];for(const t of [0,PI/4])for(let q=0;q<4;q++)bar(P(t+q*PI/2,R),P(t+(q+1)*PI/2,R),.2)
  if(!low){for(let q=0;q<8;q++){bar(P(q*PI/4+PI/8,R*.765),P(q*PI/4+PI/8,R*.42),.11);bar(P(q*PI/4+PI/8,R*.42),P(q*PI/4+PI*3/8,R*.42),.11)}}
  if(i&&!low)bar([x-R,y-R*.29,front],[x-R,y+R*.29,front],.12)
 }
 // The frame follows the shells, with a pointed arch over the middle.
 const e=low?16:36,at=(i:number,o=0):P3=>{const x=-wide+2*wide*i/e;return [x,top(x)+o,front+.1]};for(let i=0;i<e;i++){b.bar(S,at(i,.35),at(i+1,.35),1.5,1.1);b.bar(G,at(i,-.3),at(i+1,-.3),.5,.22)}
 for(const s of [-1,1]){b.slab(S,s*(wide+.3),(foot+top(wide))/2,front+.1,1.2,top(wide)-foot+.6,1.4,'b');b.slab(D,s*(wide-.45),(foot+top(wide))/2,front+.4,.24,top(wide)-foot,.3,'tb')}b.slab(S,0,foot,front+.3,2*wide+1.8,.9,1.9)
 for(const x of [-.5,-.25,.25,.5].map(t=>t*2*wide*.5))b.slab(D,x,(foot+top(x))/2,front-.35,.34,top(x)-foot,.5,'tb')
 const root=end();root.name='Star lattice';return root
}

// ---------------------------------------------------------------- the bay
// Towers of an invented waterfront, tall enough to stand over the roof.
const gate:[number,number]=[-30,66],bearing=(deg:number,d:number):[number,number]=>[gate[0]+d*sin(deg*rad),gate[1]-d*cos(deg*rad)]
const ringOf=(x:number,z:number,rx:number,rz:number,n:number,turn:number)=>Array.from({length:n},(_,i)=>{const a=turn+2*PI*(i+.5)/n,k=n===4?1.414:1;return [x+k*rx*sin(a),z+k*rz*cos(a)]}).flat()
// One storey block of a tower: its plan, its foot and its head, its glass, and how much of it is lit.
type Tier={p:number[],b:number,h:number,c:number,glow:number,lines:number}
type Tower=[deg:number,d:number,h:number,r:number,c:number]
const at=([deg,d]:Tower)=>bearing(deg,d)
const drum=(t:Tower):Tier[]=>{const [x,z]=at(t),[,,h,r,c]=t;return [[1,0,.74],[.92,.74,.86],[.74,.86,.94],[.42,.94,1]].map(([k,b,e],i)=>({p:ringOf(x,z,r*k,r*k,16,0),b:h*b,h:h*e,c,glow:i?.75:.34,lines:1})).concat([{p:ringOf(x,z,1.1,1.1,5,0),b:h,h:h*1.17,c:0xd8d2c4,glow:1,lines:0}])}
const twist=(t:Tower):Tier[]=>{const [x,z]=at(t),[,,h,r,c]=t,n=22;return Array.from({length:n},(_,i)=>({p:ringOf(x,z,r*(1-.34*i/n),r*(1-.34*i/n),4,i*.07),b:h*i/n,h:h*(i+1)/n,c,glow:i>n-3?.9:.3,lines:2}))}
const blade=(t:Tower):Tier[]=>{const [x,z]=at(t),[,,h,r,c]=t,n=18;return Array.from({length:n},(_,i)=>{const q=i/n,w=r*sqrt(1-q*q*.94);return {p:ringOf(x+r-w,z,w,r*.45,4,0),b:h*q,h:h*(i+1)/n,c,glow:.32,lines:3}})}
const block=(t:Tower):Tier[]=>{const [x,z]=at(t),[,,h,r,c]=t;return [{p:ringOf(x,z,r,r*.8,4,.2),b:0,h:h*.9,c,glow:.38,lines:0},{p:ringOf(x,z,r*.72,r*.58,4,.2),b:h*.9,h,c,glow:.95,lines:0}]}
const skyline=()=>[
 drum([12.6,860,262,19,0x35505f]),twist([8.2,900,250,21,0x2f4a5a]),blade([16.6,900,292,26,0x3b5563]),block([14.9,820,182,17,0x5a5244]),block([10.4,820,172,18,0x34464f]),twist([21.6,980,270,20,0x3a4d56]),drum([5,960,238,17,0x3e515a]),block([19.4,860,208,16,0x5c5344]),
 blade([2.2,980,244,22,0x33505e]),block([24.4,900,220,18,0x3b4a50]),block([6.7,860,190,15,0x595040]),drum([27.6,1000,252,18,0x3c525b]),block([-1,1000,210,19,0x34474f]),block([30.4,960,204,17,0x585042]),twist([-4.4,1040,246,19,0x394f59]),block([34,1020,196,17,0x33454e]),drum([-8,1080,224,18,0x3b4f58])
].flat()
function bay(root:T.Group,night:boolean){
 const p:number[]=[],uv:number[]=[],col:number[]=[],how:number[]=[],c=new T.Color();let seed=0
 for(const t of skyline()){
  const n=t.p.length/2;c.set(t.c);if(!t.b)seed+=37.7;let run=seed*11
  const put=(x:number,y:number,z:number,u:number,lit:number)=>{p.push(x,y,z);uv.push(u,y);col.push(c.r,c.g,c.b);how.push(lit,t.lines)}
  for(let i=0;i<n;i++){const j=(i+1)%n,[x,z,u,v]=[t.p[2*i],t.p[2*i+1],t.p[2*j],t.p[2*j+1]],l=Math.hypot(u-x,v-z);for(const [X,Y,Z,U] of [[x,t.b,z,run],[u,t.b,v,run+l],[u,t.h,v,run+l],[x,t.b,z,run],[u,t.h,v,run+l],[x,t.h,z,run]])put(X,Y,Z,U,t.glow);if(i>1)for(const q of [0,i-1,i])put(t.p[2*q],t.h,t.p[2*q+1],0,0);run+=l}}
 const g=new T.BufferGeometry();for(const [k,a,s] of [['position',p,3],['uv',uv,2],['color',col,3],['how',how,2]] as [string,number[],number][])g.setAttribute(k,new T.Float32BufferAttribute(a,s));g.computeVertexNormals()
 // The floodlights of the ring do not reach the bay: these faces carry their own dusk.
 const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false});m.onBeforeCompile=s=>{
  s.vertexShader='attribute vec2 how;varying vec2 wall_,how_;varying vec3 face_;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nwall_=uv;how_=how;face_=normal;')
  s.fragmentShader='varying vec2 wall_,how_;varying vec3 face_;\nfloat t2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   {vec2 k=wall_/vec2(4.4,5.2),i=floor(k),f=fract(k);float side=.5+.5*normalize(face_).x,on=step(1.-how_.x*.8,t2(i))*step(.14,f.x)*step(f.x,.86)*step(.24,f.y)*step(f.y,.8),up=clamp(wall_.y/260.,0.,1.);
    vec3 dusk=diffuseColor.rgb*mix(vec3(.34,.36,.46),vec3(1.15,.72,.6),pow(side,1.6))*(.75+.5*up);
    vec3 lamp=mix(vec3(1.,.72,.40),vec3(.72,.86,1.),step(.74,t2(i+9.)))*(.55+.7*t2(i+3.));
    // Lines of light: rings on a drum, edges on a twist, a stripe on a blade.
    float line=how_.y<.5?0.:how_.y<1.5?step(.9,fract(wall_.y/26.)):how_.y<2.5?step(.93,fract(wall_.y/11.5)):step(.94,fract(wall_.y/20.+wall_.x/60.));
    diffuseColor.rgb=${night?'dusk*1.5+vec3(.05,.036,.05)+lamp*on*1.35+vec3(1.,.78,.48)*line*1.2':'diffuseColor.rgb*(1.2+.5*side)'};}`)
 };m.customProgramCacheKey=()=>'towers of the bay'+night
 const e=new T.Mesh(g,m);e.name='Towers of the bay';e.frustumCulled=false;e.userData.noShadow=true;root.add(e)
}
export const doha:Setting={build:m=>{bay(group(m.sc),m.night);fort(group(m.sc),m.night,m.low);return lattice(m)}}
