// What a show hangs its light and its picture on: box truss, towers with their feet and ballast,
// heads of lamps, the frame of a screen, scaffold with rows of seats, and flags on poles.
import * as T from 'three'
import {Face} from '../joinery'
import {lot} from '../lived'
import type {P3} from '../body'
import type {Work} from '../parts'
import {flag} from '../../flags'
import {paint} from '../surfaces'
import {handrail,curtain,type Mat} from './marquee'
import type {Stage} from './stage'
import {aside} from './yard'
import {fly} from './flag-cloth'

const {sin,cos,PI,hypot,max,min,round,floor,abs,ceil}=Math
const alu=()=>paint('zinc',0xc6cacb),black=()=>paint('steel',0x15171a)
// Four chords and the zigzag between them, `s` metres square, from a to c.
export function truss(k:Work,a:P3,c:P3,s=.4,m=alu(),stout=1){
 const {b,low}=k,d=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],l=hypot(...d),t=d.map(v=>v/l) as unknown as P3
 const flat=abs(t[1])>.9?[1,0,0]:[0,1,0],cross=(p:readonly number[],q:readonly number[])=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]],e=cross(t,flat),n=hypot(...e),u=e.map(v=>v/n),v=cross(u,t)
 const at=(w:number,i:number,j:number):P3=>[0,1,2].map(q=>a[q]+t[q]*w+(u[q]*i+v[q]*j)*s/2) as unknown as P3
 const corners=[[-1,-1],[1,-1],[1,1],[-1,1]] as const
 for(const [i,j] of corners)b.pipe(m,[at(0,i,j),at(l,i,j)],.026*stout,low?3:5)
 const step=s*(low?2:1.15),count=max(1,round(l/step))
 for(let q=0;q<4;q++){const [i,j]=corners[q],[g,h]=corners[(q+1)%4];for(let w=0;w<count;w++){const p=at(l*w/count,w%2?i:g,w%2?j:h),r=at(l*(w+1)/count,w%2?g:i,w%2?h:j);b.bar(m,p,r,.018*stout,.018*stout,false)}}
}
// A tower of truss on outriggers with water ballast. Returns its head.
export function tower(k:Work,x:number,y:number,z:number,h:number,o:{s?:number,ballast?:boolean,yaw?:number,stout?:number}={}):P3{
 const {b,low}=k,{s=.42,yaw=.1}=o,m=alu(),f=new Face(b,x,y,z,yaw)
 truss(k,[x,y+.3,z],[x,y+h,z],s,m,o.stout)
 for(const a of [0,PI/2]){const g=new Face(b,x,y,z,yaw+a);g.box(m,-1.25,1.25,.18,.30,-.06,.06,'');for(const u of [-1.2,1.2]){g.box(paint('timber',0xa98a5f),u-.22,u+.22,0,.05,-.22,.22,'b');b.pipe(m,[g.at(u,.05,0),g.at(u,.34,0)],.03,low?3:5);if(!low)b.pipe(m,[g.at(u*.9,.3,0),[x,y+2.2,z]],.02,4)}}
 if(o.ballast!==false)for(const [u,v] of [[-.75,.75],[.75,-.75]])f.box(paint('sheet',0xe5e6e3),u-.5,u+.5,.02,.98,v-.5,v+.5,'b')
 f.box(m,-s/2-.06,s/2+.06,h,h+.12,-s/2-.06,s/2+.06,'')
 return [x,y+h,z]
}
// The lit glass of floodlights: what one sees of them. Gathered while a yard is built.
export type Lens={at:P3,to:P3,size:number,wide?:number}
// A bar with floodlights that all look at one place. Every lamp is turned a little for itself.
export function lampBar(k:Work,lens:Lens[],x:number,y:number,z:number,o:{yaw:number,w:number,n:number,rows?:number,aim:P3,size?:number,seed:number}){
 const {b,low}=k,{yaw,w,n,rows=1,aim,size=.42,seed}=o,f=new Face(b,x,y,z,yaw),m=alu(),B=paint('zinc',0x64696c)
 for(let j=0;j<rows;j++){const v=j*.62;f.box(m,-w/2,w/2,v-.03,v+.03,-.03,.03,'')
  for(let i=0;i<n;i++){
   const u=-w/2+w*(i+.5)/n,p=f.at(u,v+(j%2||rows===1?.30:-.30),.05),r=(q:number)=>lot([seed+i,j,q])-.5,t:P3=[aim[0]+r(1)*9,aim[1],aim[2]+r(2)*12],d=[t[0]-p[0],t[1]-p[1],t[2]-p[2]],l=hypot(...d),D=d.map(q=>q/l) as unknown as P3
   const F=new Face(b,...p,Math.atan2(D[0],D[2])),dip=-Math.asin(D[1]),c=cos(dip),s=sin(dip),q=(a:number,e:number,g:number):P3=>F.at(a,e*c-g*s,g*c+e*s),S=size/2
   // A flat board of a flood in cast aluminium, wider than high: the glass in its rim, ribs on the back that take the heat, the box
   // with the gear between them. It hangs in a fork that stands on the bar.
   const W=min(size*1.42,w/n*.88)/2,ring=(g:number,x:number,y:number):P3[]=>[q(-x,-y,g),q(x,-y,g),q(x,y,g),q(-x,y,g)],rings=[ring(.12,W,S),ring(.05,W,S),ring(-.03,W*.90,S*.86)]
   for(let r=0;r<2;r++)for(let e=0;e<4;e++){const g=(e+1)%4;b.quad(B,rings[r+1][e],rings[r+1][g],rings[r][g],rings[r][e])}const back=rings[2];b.quad(B,back[1],back[0],back[3],back[2])
   if(!low){
    for(let e=0;e<9;e++){const x=W*.84*(e/4-1),t=.007,y=S*(e>2&&e<6?.30:.80),o=S*(e>2&&e<6?.50:0);b.quad(B,q(x+t,-y+o,-.10),q(x-t,-y+o,-.10),q(x-t,y+o*.6,-.10),q(x+t,y+o*.6,-.10));b.quad(B,q(x-t,-y+o,-.10),q(x-t,-y+o,-.03),q(x-t,y+o*.6,-.03),q(x-t,y+o*.6,-.10));b.quad(B,q(x+t,-y+o,-.03),q(x+t,-y+o,-.10),q(x+t,y+o*.6,-.10),q(x+t,y+o*.6,-.03))}
    const c0=ring(-.03,W*.40,S*.42).map((_,e)=>q(W*.40*(e===0||e===3?-1:1),-S*.42+S*.42*(e<2?-1:1),-.03)),c1=c0.map((_,e)=>q(W*.36*(e===0||e===3?-1:1),-S*.42+S*.38*(e<2?-1:1),-.15));for(let e=0;e<4;e++){const g=(e+1)%4;b.quad(m,c1[e],c1[g],c0[g],c0[e])}b.quad(m,c1[1],c1[0],c1[3],c1[2])
    b.quad(B,q(-W,S,.12),q(W,S,.12),q(W,S*1.02,.22),q(-W,S*1.02,.22));b.quad(B,q(-W,S*1.02,.22),q(W,S*1.02,.22),q(W,S,.12),q(-W,S,.12))
    const foot=j%2||rows===1?-.28:.28;for(const e of [-1,1])b.bar(m,F.at(e*(W+.02),0,0),F.at(e*(W+.02),foot,0),.012,.045,false);b.bar(m,F.at(-W-.02,foot,0),F.at(W+.02,foot,0),.045,.012,false)
   }
   lens.push({at:q(0,0,.115),to:D,size:size*.86,wide:W/S})
  }}
}
// The glass itself, as one mesh. By day a grey pane, at night it burns out as it does before a camera.
export function lenses(s:Stage,list:readonly Lens[],o:{on?:number,name?:string,
 // How far a lamp spills over its rim in the lens: less where the boards hang level and the lens is stopped down for white sand.
 spill?:number}={}){
 if(!list.length)return
 const p:number[]=[],c:number[]=[],q:number[]=[]
 for(const {at,to,size,wide=1} of list){const h=hypot(to[0],to[2])||1,r=[to[2]/h,0,-to[0]/h],u=[-to[0]*to[1]/h,h,-to[2]*to[1]/h],S=size/2
  const v=(i:number,j:number)=>{p.push(at[0]+(r[0]*i*wide+u[0]*j)*S,at[1]+u[1]*j*S,at[2]+(r[2]*i*wide+u[2]*j)*S);q.push(i,j)}
  v(-1,-1);v(1,-1);v(1,1);v(-1,-1);v(1,1);v(-1,1);const t=.86+.28*lot([at[0],at[1],at[2]]);for(let i=0;i<6;i++)c.push(t,t,t*(.97+.05*t))}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('uv',new T.Float32BufferAttribute(q,2));g.computeBoundingSphere()
 const on=o.on??(s.night?14:s.evening?6:0),m=new T.MeshBasicMaterial({vertexColors:true,color:on?new T.Color(on,on*.98,on*.94):new T.Color(.42,.45,.47)})
 const e=new T.Mesh(g,m);e.name=o.name??'Floodlights';e.userData.noShadow=true;if(on)e.add(halo(list,on/14,o.spill));aside(s).add(e);return e
}
// A lamp that looks into the lens is no white square: the glass runs over its own rim into a round patch, with a short cold halo.
// Each lamp keeps its own, so a bar of six stays a bar of six. One that shines past the camera keeps the shape of its glass.
function halo(list:readonly Lens[],level:number,spill=1){
 const n=list.length,g=new T.InstancedBufferGeometry(),at=new Float32Array(n*4),way=new Float32Array(n*4)
 g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);g.instanceCount=n
 list.forEach((l,i)=>{at.set([...l.at,l.size*(.5+.5*(l.wide??1))],i*4);way.set([...l.to,lot(l.at)],i*4)})
 g.setAttribute('lamp',new T.InstancedBufferAttribute(at,4));g.setAttribute('way',new T.InstancedBufferAttribute(way,4))
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false,uniforms:{level:{value:level},spill:{value:spill}},
  vertexShader:`uniform float spill;attribute vec4 lamp,way;varying vec2 q_;varying vec4 k_;
  void main(){
   vec3 to=cameraPosition-lamp.xyz;float far=length(to);to/=far;float into=max(0.,dot(to,way.xyz));
   q_=position.xy;k_=vec4(into*into*(.35+.65*into),.9+.2*way.w,way.w*6.283,0.);
   // The halo is made in the lens: from far away it grows beside the glass.
   float r=(lamp.w*(2.2+2.2*into)+far*.008)*mix(.45,1.,spill);k_.w=(lamp.w*.56+far*.0006)*mix(.62,1.,spill)/r;
   vec4 c=viewMatrix*vec4(lamp.xyz+to*.45,1.);c.xy+=position.xy*r;gl_Position=projectionMatrix*c;
  }`,
  fragmentShader:`uniform float level,spill;varying vec2 q_;varying vec4 k_;
  void main(){
   float r=length(q_);if(r>1.)discard;float a=atan(q_.y,q_.x),e=1.-r;
   float b=length(q_*vec2(.84,1.10))/k_.w,heart=exp(-pow(b*.92,2.6))*(1.+.10*cos(a*3.+k_.z)),veil=e*e/(1.+pow(b*.72,2.2)),rays=e*e*e*(.5+.5*cos(a*6.+k_.z))*(.5+.5*cos(a*10.-k_.z*2.));
   gl_FragColor=vec4(level*k_.y*(k_.x*3.6*heart*vec3(1.,.985,.95)+(.05+.95*k_.x)*spill*spill*(1.05*veil*vec3(.86,.94,1.10)+.17*rays*vec3(.90,.96,1.06))),1.);}`})
 m.name='Halo of the lamps';m.userData.emitter=true;const o=new T.Mesh(g,m);o.name='Halo of the lamps';o.frustumCulled=false;o.renderOrder=41;o.castShadow=o.receiveShadow=false;o.userData.noShadow=true;return o
}
// ---------------------------------------------------------------- scaffold with seats
export type Rows={x:number,z:number,y?:number,yaw:number,w:number,rows:number,up?:number,back?:number,first?:number,
 // Colour of a seat by its row and number. Without it one sits on planks.
 seat?:(u:number,row:number)=>number,full:number,/* Sold out: a gap here and there is somebody who fetches a drink. */packed?:boolean,seed:number,skirt?:number,aisles?:readonly number[],plank?:number,shade?:number,
 // How far the floor goes on before the feet of the first row: where cloth hangs on its rail, their knees need room behind it.
 lane?:number}
// A hired stand: treads on scaffold tube, single shells in rows, stairs between the blocks.
export function scaffoldStand(k:Work,p:Rows){
 const {b,low}=k,{y=0,yaw,w,rows,up=.36,back=.84,first=1.05,seed,full,aisles=[],lane=0}=p,f=new Face(b,p.x,y,p.z,yaw),tread=paint('timber',p.plank??0x8d8579),tube=alu(),r=(i:number,j=0)=>lot([seed,i,j]),free=(u:number)=>aisles.every(a=>abs(u-a)>.62)
 for(let j=0;j<rows;j++){const v=first+j*up,o=-j*back
  const e=j?o:lane;f.box(tread,-w/2,w/2,v-.05,v,o-back+.02,e,'k');f.box(paint('sheet',0x9da2a3),-w/2,w/2,v-up+.01,v-.05,e-.02,e,'ktb')
  const pitch=low?1.02:.51;for(let u=-w/2+.34;u<w/2-.2;u+=pitch){if(!free(u))continue
   if(p.seat)k.seats.push([...f.at(u,v,o-.44),yaw,p.seat(u,j),p.shade??1]);const e=1-min(1,abs(u)/(w/2))**6*.5
   if(p.packed?r(round(u*20),j+3)<.975:r(round(u*20),j+3)<full*e*(.72+.5*sin(u*.55+j*1.3)**2))k.person(...f.at(u,v,o-.40),true,yaw)}
  if(!p.seat)f.box(paint('timber',0xb59b73),-w/2+.1,w/2-.1,v+.40,v+.45,o-.6,o-.3,'')}
 for(const a of aisles)for(let j=0;j<rows;j++)f.box(paint('sheet',0xb9bdbd),a-.5,a+.5,first+(j-1)*up+up/2-.04,first+(j-1)*up+up/2,-j*back-.02,-j*back+.26,'b')
 const H=first+(rows-1)*up,D=-rows*back,n=max(2,round(w/2.57))
 for(let i=0;i<=n;i++){const u=-w/2+w*i/n;for(let j=0;j<=(low?1:rows);j++){const t=low?j*rows:j,v=t<rows?first+t*up-.06:H+1.1;b.pipe(tube,[f.at(u,0,-t*back-.05),f.at(u,v,-t*back-.05)],.024,low?3:5)}
  b.pipe(tube,[f.at(u,.25,-.05),f.at(u,H-.1,D-.05)],.022,low?3:4);if(i<n&&!low){b.pipe(tube,[f.at(u,.2,D-.05),f.at(u+w/n,H,D-.05)],.022,4);if(i%2===0)b.pipe(tube,[f.at(u+w/n,.2,D-.05),f.at(u,H,D-.05)],.022,4)}}
 handrail(k,[f.at(-w/2,H,D-.05),f.at(w/2,H,D-.05)],1.1,tube,w/n,[1,.66,.33]);for(const s of [-1,1])handrail(k,[...lane?[f.at(s*w/2,first,lane)]:[],f.at(s*w/2,first,0),f.at(s*w/2,H,D)],1.05,tube,1.7)
 handrail(k,[f.at(-w/2,first,.04+lane),f.at(w/2,first,.04+lane)],.98,tube,w/n)
 if(p.skirt!==undefined)curtain(k,f,-w/2,w/2,.02,first-.04,.10+lane,paint('canvas',p.skirt),2.57)
}
// ---------------------------------------------------------------- the big picture
// A screen on scaffold: two legs of truss, the wall of panels, ballast, and cloth round its foot. `v` is the foot of the picture.
export function screenFrame(k:Work,o:{x:number,z:number,y?:number,yaw:number,w:number,h:number,v:number,cloth:number,head?:boolean}){
 const {b,low}=k,f=new Face(b,o.x,o.y??0,o.z,o.yaw),B=black(),{w,h,v}=o,m=alu()
 f.box(B,-w/2-.06,w/2+.06,v-.06,v+h+.06,-.32,-.03,'');for(let i=0;i<=4;i++)f.box(paint('zinc',0x5c6366),-w/2+w*i/4-.05,-w/2+w*i/4+.05,v,v+h,-.42,-.32,'f')
 for(const s of [-1,1])for(const z of [-.7,-2.3])truss(k,f.at(s*(w/2-.5),0,z),f.at(s*(w/2-.5),v+h+.4,z),.34,m)
 for(let i=0;i<(low?2:5);i++){const y=.5+(v+h-.4)*i/(low?1:4);b.pipe(m,[f.at(-w/2+.5,y,-2.3),f.at(w/2-.5,y,-2.3)],.024,4);if(!low&&i)b.pipe(m,[f.at(-w/2+.5,y-(v+h-.4)/4,-2.3),f.at(w/2-.5,y,-2.3)],.022,4)}
 for(const s of [-1,1])f.box(paint('sheet',0xdfe1df),s*(w/2-.5)-.5,s*(w/2-.5)+.5,.02,.98,-2.2,-1.2,'b')
 const C=paint('canvas',o.cloth);curtain(k,f,-w/2-.1,w/2+.1,.02,v-.05,.04,C,1.9);for(const s of [-1,1])curtain(k,f.turned(s*(w/2+.1),0,-1.2,s*PI/2),-1.2,1.2,.02,v-.05,.02,C,1.2)
}
// ---------------------------------------------------------------- flags
export type Pole={x:number,z:number,y?:number,h:number,team:string,w?:number}
// Flags on white poles in one wind, see flag-cloth.ts.
export function flags(s:Stage,k:Work,list:readonly Pole[],o:{wind?:number,force?:number,pole?:number,r?:number,own?:Record<string,(c:CanvasRenderingContext2D)=>void>}={}){
 const {low}=k,m=paint('steel',o.pole??0xe9e9e4)
 for(const p of list){k.b.pipe(m,[[p.x,p.y??0,p.z],[p.x,(p.y??0)+p.h,p.z]],o.r??.045,low?4:7,.026);k.b.turn(paint('zinc',0xd8d8d2),p.x,p.z,[[0,(p.y??0)+p.h],[.06,(p.y??0)+p.h+.05],[0,(p.y??0)+p.h+.1]],5)}
 return fly(aside(s),list.map(p=>({at:[p.x,(p.y??0)+p.h-.12,p.z] as P3,w:p.w??1.5,team:p.team,dir:PI/2-(o.wind??.6),force:o.force??.8})),{low,own:o.own})
}
