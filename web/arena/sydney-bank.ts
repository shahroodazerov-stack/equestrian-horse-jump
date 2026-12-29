// The ground at Horsley Park: the ring lies five metres deep in a hollow of grass. A wall of split blocks runs round it, a bank
// climbs from there to a sand road, and on the gate side two terraces stand on the corners, with rooms below them.
import {pieces} from './real/pieces'
import * as T from 'three'
import {height,placeOf} from '../estate'
import {group} from '../mesh'
import {Body,type P3} from './body'
import type {Stage} from './real/stage'
import {galv} from './real/tiers'
import {paint,settle} from './surfaces'
import {paving} from './real/paving'
import {ripple,skins,strand,turfed} from './sward'
import type {Signs} from './sydney-signs'

const {PI,hypot,max,min,round,floor,sin,cos}=Math
export type P2=readonly [number,number]
const hash=(a:number,b=0)=>{const s=sin(a*12.9898+b*78.233)*43758.5453;return s-floor(s)}
// Foot of the wall and, across the bank from it, the inner edge of the road. From the left terrace round the far end to the stand.
const slope:readonly (readonly [number,number,number,number])[]=[
 [-47.2,57,-71,57],[-48.7,45,-71.6,45],[-49.5,30,-71.9,30],[-50.2,10,-71.6,10],[-50.2,0,-71.5,-2],[-49.6,-15,-71.2,-18],[-49,-30,-70.6,-36],[-48,-45,-69.6,-52],[-46.5,-58,-67.6,-68],[-45.5,-64.5,-64,-79],[-43,-67.5,-57,-86.5],
 [-38,-68.4,-47,-90.3],[-25,-70.2,-30,-92.2],[-10,-71,-11,-92.7],[0,-71.2,0,-92.7],[20,-70,22,-92],[35,-67.6,40,-90.2],[42,-66,51,-87.5],[45.3,-63.6,59,-81],[46.8,-60,64,-74.5],[47.1,-52,68,-62],[48,-46,69.6,-51],[52.8,-41.5,70.2,-41.5]]
const near:typeof slope=[[52.8,43.4,70,43.4],[49.4,44.4,69.8,46],[46.7,47.2,69.5,49.5],[45.3,52,68.8,54.5],[44.5,60,67.6,60]]
export const wallHead=1.22
// How high the road lies: a metre lower behind the stand than on the other sides.
export const roadAt=(x:number)=>5.22-.95*max(0,min(1,(x-20)/50))
const at=(line:typeof slope,u:number)=>{const n=line.length-1,i=min(n-1,floor(u*n)),t=u*n-i;return line[i].map((v,k)=>v+(line[i+1][k]-v)*t)}
function bank(line:typeof slope,low:boolean){
 // Not a ramp: it is steepest just over the wall, soft at the top, and the mower has left it uneven.
 const P=(u:number,v:number)=>{const [a,b,c,d]=at(line,u),t=v,x=a+(c-a)*t,z=b+(d-b)*t,H=roadAt(c),h=wallHead-.03+(H-wallHead+.03)*(1-(1-t)**1.12);return [x,h+(ripple(x*.16,z*.16)-.5)*.34*sin(PI*t)+(ripple(x*.7,z*.7)-.5)*.05*sin(PI*t),z]}
 return {P,nu:(line.length-1)*(low?2:6),nv:low?4:12}
}
// The road and everything level beside it, as strips between two lines at one height.
function level(b:Body,m:T.Material,a:readonly P2[],c:readonly P2[],y:(x:number)=>number,lift=0){for(let i=1;i<a.length;i++){const [p,q,r,s]=[a[i-1],a[i],c[i],c[i-1]],v=(o:P2):P3=>[o[0],y(o[0])+lift,o[1]];const up=(r[0]-p[0])*(s[1]-q[1])-(r[1]-p[1])*(s[0]-q[0])<0;up?b.quad(m,v(p),v(q),v(r),v(s)):b.quad(m,v(s),v(r),v(q),v(p))}}
// Split blocks in courses, no two of one colour, some a finger further out than others; a dark coping that has lost its line.
const block=[[1,1,1],[.93,.92,.9],[1.07,1.05,1],[.86,.85,.84],[1.02,.97,.88],[.97,.95,.96]] as const
function wall(b:Body,line:readonly P2[],low:boolean,head=wallHead){
 const face=paint('ashlar',0xcdb48c),joint=paint('render',0x6f6350),cap=paint('concrete',0x6a665f)
 let run=0;for(let i=1;i<line.length;i++){
  const p=line[i-1],q=line[i],l=hypot(q[0]-p[0],q[1]-p[1]),d:P2=[(q[0]-p[0])/l,(q[1]-p[1])/l],n:P2=[-d[1],d[0]],v=(s:number,y:number,o=0):P3=>[p[0]+d[0]*s+n[0]*o,y,p[1]+d[1]*s+n[1]*o]
  if(low){b.quad(face,v(0,0),v(l,0),v(l,head-.08),v(0,head-.08))}
  else{
   b.quad(joint,v(0,0,-.015),v(l,0,-.015),v(l,head-.08,-.015),v(0,head-.08,-.015));const rows=5,h=(head-.08)/rows
   for(let j=0;j<rows;j++)for(let s=-(((run+j*.21)%.44));s<l;s+=.44){const a=max(0,s+.006),e=min(l,s+.434);if(e-a<.03)continue;const k=floor((run+s)/.44+.5),o=.018*hash(k,j),t=.86+.26*hash(j,k),c=block[floor(hash(k*3,j)*6)];b.hue=[c[0]*t,c[1]*t,c[2]*t*(1-.06*hash(k,7))];b.quad(face,v(a,j*h+.006,o),v(e,j*h+.006,o),v(e,(j+1)*h-.006,o),v(a,(j+1)*h-.006,o),[d[0],0,d[1]])}
   b.hue=undefined
  }
  // Slabs of the coping, a metre and a half each. Some have sunk.
  const m=low?1:max(1,round(l/1.5));for(let k=0;k<m;k++){const a=l*k/m+.006,e=l*(k+1)/m-.006,y=head+(low?0:(hash(k,run)-.5)*.018),w=.9+.2*hash(run,k);if(!low)b.hue=[w,w,w];b.quad(cap,v(a,y-.085,.05),v(e,y-.085,.05),v(e,y,.05),v(a,y,.05),[d[0],0,d[1]]);b.quad(cap,v(a,y,.05),v(e,y,.05),v(e,y,-.42),v(a,y,-.42),[d[0],0,d[1]])}
  b.hue=undefined;run+=l
 }
}
const feet=(l:typeof slope):P2[]=>l.map(r=>[r[0],r[1]])
// ---------------------------------------------------------------- the terraces on the corners
type Terrace={poly:readonly P2[],hut:readonly [number,number,number],door:number}
const terraces:readonly Terrace[]=[
 {poly:[[-47.2,57],[-39.5,65.2],[-47,73.2],[-51.5,70.2],[-71,70.2],[-71,57]],hut:[-57.2,63,1.92],door:0},
 {poly:[[44,75.4],[36.8,68.8],[44.5,60],[67.4,60],[67.4,72.6],[52,72.6]],hut:[50.2,65.8,-.2],door:1}]
function terrace(s:Stage,b:Body,g:ReturnType<typeof group>,q:Signs,o:Terrace,seed:number){
 const {low}=s,y=4.95,n=o.poly.length,brick=paint('stone',0xb9aa8d),dark=paint('render',0x23221f),trim=paint('concrete',0xc9c4b6),rail=galv(),mid=o.poly.reduce((a,p)=>[a[0]+p[0]/n,a[1]+p[1]/n],[0,0])
 const c=T.ShapeUtils.triangulateShape(o.poly.map(p=>new T.Vector2(p[0],p[1])),[]);for(const f of c){const v=f.map(i=>[o.poly[i][0],y,o.poly[i][1]] as P3),up=(v[1][0]-v[0][0])*(v[2][2]-v[0][2])-(v[1][2]-v[0][2])*(v[2][0]-v[0][0])<0;b.tri(paint('concrete',0xa79f91),v[0],v[up?1:2],v[up?2:1],[1,0,0])}
 for(let i=0;i<n;i++){
  let p=o.poly[i],e=o.poly[(i+1)%n];const l=hypot(e[0]-p[0],e[1]-p[1]);let d:P2=[(e[0]-p[0])/l,(e[1]-p[1])/l];if((p[0]-mid[0])*-d[1]+(p[1]-mid[1])*d[0]<0){[p,e]=[e,p];d=[-d[0],-d[1]]}
  const v=(u:number,h:number,out=0):P3=>[p[0]+d[0]*u-d[1]*out,h,p[1]+d[1]*u+d[0]*out],flat=(m:T.Material,u0:number,u1:number,h0:number,h1:number,out=0)=>b.quad(m,v(u0,h0,out),v(u1,h0,out),v(u1,h1,out),v(u0,h1,out),[d[0],0,d[1]])
  // Rows of large blocks, a band of concrete at the floor above, a low upstand with a rail on it.
  const rows=low?1:12;for(let j=0;j<rows;j++){const k=low?1:.9+.17*hash(j,seed+i);b.hue=[k,k*.99,k*.97];flat(brick,0,l,(y-.35)*j/rows+(low?0:.008),(y-.35)*(j+1)/rows)}b.hue=undefined;if(!low)flat(paint('render',0x8c8069),0,l,0,y-.3,-.012)
  b.bar(trim,v(0,y-.17,.05),v(l,y-.17,.05),.2,.36);const m=max(1,round(l/2.1));for(let k=0;k<=m;k++)b.pipe(rail,[v(l*k/m,y,-.12),v(l*k/m,y+1.08,-.12)],.026,low?3:5);for(const h of [.38,.74,1.08])b.pipe(rail,[v(0,y+h,-.12),v(l,y+h,-.12)],h>1?.027:.017,low?3:5)
  // The two short sides that look into the ring and down the lane have doors, a roller shutter and a strip of louvres.
  const main=i===o.door,lane=i===(o.door?0:1);if(!main&&!lane)continue
  const room=(u0:number,u1:number,h0:number,h1:number,inside:()=>void)=>{for(const [a,c] of [[u0-.1,u0],[u1,u1+.1]] as const)b.bar(trim,v((a+c)/2,h0,.02),v((a+c)/2,h1+.1,.02),.1,.14);b.bar(trim,v(u0-.1,h1+.05,.02),v(u1+.1,h1+.05,.02),.14,.1);inside()}
  const door=(u:number)=>room(u,u+.95,.02,2.1,()=>{flat(paint('steel',0x2b3a35),u,u+.95,.02,2.1,.015);b.slab(paint('zinc',0xb9bcbc),...v(u+.82,1.05,.05),.04,.16,.06)}),shutter=(u:number,w:number)=>room(u,u+w,.02,2.75,()=>{// Curved laths of powder-coated steel, each with a dark slit below it, two of them knocked in by a tractor.
   const k=low?1:28,lath=paint('steel',0x9da19b);for(let j=0;j<k;j++){const t=.90+.12*hash(j,u),h0=.02+2.73*j/k,h1=.02+2.73*(j+1)/k,m=(h0+h1)/2,in_=j===6||j===7?.012:0;b.hue=[t,t,t];if(low){flat(lath,u,u+w,h0,h1,.02);continue}
    b.quad(lath,v(u,h0+.012,.012-in_),v(u+w,h0+.012,.012),v(u+w,m,.034),v(u,m,.034-in_),[d[0],0,d[1]]);b.quad(lath,v(u,m,.034-in_),v(u+w,m,.034),v(u+w,h1-.004,.012),v(u,h1-.004,.012-in_),[d[0],0,d[1]])}b.hue=undefined;if(!low)flat(dark,u,u+w,.02,2.75,.004)})
  const louvre=(u:number,w:number)=>room(u,u+w,3.15,4.4,()=>{flat(dark,u,u+w,3.15,4.4,.01);const k=low?4:13;for(let j=0;j<k;j++){const h=3.2+1.15*j/k;b.quad(paint('render',0x6d7371),v(u+.04,h,.09),v(u+w-.04,h,.09),v(u+w-.04,h+.085,.02),v(u+.04,h+.085,.02),[d[0],0,d[1]])}for(let j=1;j<w/1.1;j++)b.bar(trim,v(u+j*1.1,3.15,.06),v(u+j*1.1,4.4,.06),.05,.06)})
  if(main){door(1.1);shutter(2.9,2.5);door(6.3);louvre(l-5.9,4.9);for(const u of [2.45,5.75,7.75])b.bar(brick,v(u,0,.1),v(u,y-.4,.1),.34,.24);b.slab(paint('steel',0x4a4d4e),...v(1.55,2.5,.16),.24,.14,.24)
   q.one(v(8,1.35,.03),v(9.1,1.35,.03),.8,'safety')}
  else{door(l-2.2);louvre(1.2,4.4)}
 }
 // The box for the judges on top: white boards, a window along the front, a flat roof that stands over.
 const [hx,hz,yaw]=o.hut,k=group(g,hx,y,hz);k.rotation.y=yaw;const h=new Body(),white=paint('timber',0xe6e2d6),lid=paint('sheet',0xe9ebea)
 // On the right one the box has made way for a white marquee with its gable to the ring (photograph 0053). Hall frames of alloy, cloth between them that
 // has gone slack, open at the front, tables inside.
 if(o.door){
  const w=5,d=4,ev=2.5,ridge=4.25,skin=paint('canvas',0xf0f0ea),leg=paint('zinc',0xd3d6d6),bay=low?2:4;k.position.set(44.26,y,67.56);k.rotation.y=-2.289
  for(let i=0;i<bay;i++)for(const e of [-1,1]){const z0=-d+2*d*i/bay,z1=-d+2*d*(i+1)/bay,m=(z0+z1)/2,sag=.05+.03*hash(i,e),in_:P3=[e*w*.5,(ev+ridge)/2-sag,m],q=[[e*w,ev,z0],[e*w,ev,z1],[0,ridge,z1],[0,ridge,z0]] as P3[];for(let j=0;j<4;j++){const a=q[j],c=q[(j+1)%4];h.tri(skin,...(e>0?[a,c,in_]:[c,a,in_]) as [P3,P3,P3]);h.tri(skin,...(e>0?[c,a,in_]:[a,c,in_]) as [P3,P3,P3])}h.leaf(skin,[e*w,ev-.26,z0],[e*w,ev-.24,z1],[e*w,ev,z1],[e*w,ev,z0]);h.leaf(skin,[e*w,.03,z0+.05],[e*w,.03,z1-.05],[e*w,ev-.02,z1-.05],[e*w,ev-.02,z0+.05])}
  for(let i=0;i<=bay;i++){const z=-d+2*d*i/bay;for(const e of [-1,1]){h.bar(leg,[e*(w-.06),0,z],[e*(w-.06),ev,z],.11,.07,false);h.bar(leg,[e*(w-.06),ev-.05,z],[0,ridge-.07,z],.07,.11,false)}}
  for(const z of [-d,d])h.leaf(skin,[-w,ev-.26,z],[w,ev-.26,z],[0,ridge,z],[0,ridge,z]);for(const z of [-d,d])for(const e of [-1,1])h.tri(skin,...(z*e>0?[[0,ev-.26,z],[e*w,ev-.26,z],[e*w,ev,z]]:[[e*w,ev-.26,z],[0,ev-.26,z],[e*w,ev,z]]) as [P3,P3,P3])
  h.leaf(skin,[-w+.05,.03,-d+.02],[w-.05,.03,-d+.02],[w-.05,ev-.2,-d+.02],[-w+.05,ev-.2,-d+.02]);for(const x of [-3.4,-1.6,1.6,3.7])h.bar(leg,[x,0,d-.03],[x,ev-.2,d-.03],.07,.07,false);h.bar(leg,[-w,ev-.24,d-.03],[w,ev-.24,d-.03],.05,.07,false)
  if(!low)for(const [x,z] of [[-3,1.2],[-.4,2],[2.6,.9],[.9,-1.4],[-2.4,-1.8]] as const){h.turn(paint('fibre',0xe6e4de),x,z,[[.02,.72],[.42,.72],[.42,.75],[0,.755]],12);h.bar(leg,[x,0,z],[x,.72,z],.05,.05,false);for(let i=0;i<4;i++){const a=i*1.57+hash(i,x);h.slab(paint('render',0x33373a),x+.72*cos(a),.24,z+.72*sin(a),.4,.48,.4,'b')}}
  h.into(k);settle(k);return
 }
// Weatherboards on a frame, bleached and not all one white, sliding windows on three sides, a sheet roof with its gutter to the ring.
 const X=1.85,Z=1.45,alu=paint('zinc',0xb4b9ba),pane_=paint('glass',0x2c383c),floor_=paint('timber',0x6d6455);h.quad(floor_,[-X,.1,Z],[X,.1,Z],[X,.1,-Z],[-X,.1,-Z],[1,0,0]);for(const [x,z] of [[-1.6,1.2],[1.6,1.2],[-1.6,-1.2],[1.6,-1.2]])h.slab(paint('concrete',0x9d978a),x,.05,z,.4,.12,.4,'b')
 const face=(u:number,v:number,o:number,s:number):P3=>s===0?[u,v,Z+o]:s===1?[X+o,v,-u]:s===2?[-u,v,-Z-o]:[-X-o,v,u],wide=[X,Z,X,Z]
 for(let s=0;s<4;s++){const w=wide[s],n=low?1:8,at=(u:number,v:number,o=0)=>face(u,v,o,s),boards=(u0:number,u1:number,y0:number,y1:number,m:number)=>{for(let j=0;j<m;j++){const v0=y0+(y1-y0)*j/m,v1=y0+(y1-y0)*(j+1)/m,k=(.80+.13*hash(j,s*3+u0))*(j===0&&y0<.2?.86:1);h.hue=[k,k*.985,k*.95];h.quad(white,at(u0,v0,low?0:.028),at(u1,v0,low?0:.028),at(u1,v1,0),at(u0,v1,0),[1,0,0]);if(!low)h.quad(white,at(u1,v0,.028),at(u0,v0,.028),at(u0,v0,0),at(u1,v0,0),[1,0,0])}h.hue=undefined}
  if(s===2){boards(-w,-.35,.1,2.42,low?1:15);boards(.55,w,.1,2.42,low?1:15);boards(-.35,.55,2.14,2.42,low?1:2);h.quad(paint('steel',0x4f6660),at(-.35,.1,-.04),at(.55,.1,-.04),at(.55,2.14,-.04),at(-.35,2.14,-.04));h.slab(alu,...at(.42,1.1,.0),.05,.14,.06)}
  else{boards(-w,w,.1,1.14,n);boards(-w,w,2.26,2.42,low?1:2);h.quad(pane_,at(-w,1.14,-.06),at(w,1.14,-.06),at(w,2.26,-.06),at(-w,2.26,-.06));const m=s?2:4;for(let i=0;i<=m;i++){const u=-w+.05+(2*w-.1)*i/m;h.bar(alu,at(u,1.14,-.02),at(u,2.26,-.02),.05,.06,false)}for(const v of [1.16,2.24])h.bar(alu,at(-w,v,-.02),at(w,v,-.02),.05,.06);h.bar(white,at(-w-.03,1.11,.05),at(w+.03,1.11,.05),.12,.05)
   // One pane is slid open, a blind of another day behind the next.
   if(!low&&s===0){h.quad(paint('render',0x101213),at(-w+.1,1.2,-.045),at(-w+.88,1.2,-.045),at(-w+.88,2.2,-.045),at(-w+.1,2.2,-.045));h.quad(paint('canvas',0xc3baa2),at(.04,1.62,-.05),at(.86,1.70,-.05),at(.86,2.2,-.05),at(.04,2.2,-.05))}}
  h.bar(white,at(-w,.1,.02),at(-w,2.42,.02),.10,.10,false)}
 {const y0=2.50,y1=2.72,x=2.25,z0=-1.85,z1=2.15,n=low?1:26;h.quad(paint('render',0xc6c3ba),[-x,y0-.02,z0],[x,y0-.02,z0],[x,y1-.06,z1],[-x,y1-.06,z1],[1,0,0]);for(let i=0;i<n;i++){const a=-x+2*x*i/n,c=-x+2*x*(i+1)/n,o=low?0:i%2?.012:-.012,p=low?0:-o,k=.86+.1*hash(floor(i/5),3);h.hue=[k,k,k];h.quad(lid,[a,y1+o,z1],[c,y1+p,z1],[c,y0+.04+p,z0],[a,y0+.04+o,z0],[0,0,1])}h.hue=undefined;for(const s of [-1,1])h.bar(white,[s*x,y0,z0],[s*x,y1-.02,z1],.05,.15,false);h.bar(white,[-x,y1-.05,z1],[x,y1-.05,z1],.05,.17,false);h.bar(alu,[-x,y0-.02,z0-.06],[x,y0-.02,z0-.06],.11,.11);if(!low)h.pipe(alu,[[x-.2,y0-.04,z0-.06],[x-.2,.1,z0+.34]],.035,5)}
 if(!low){h.slab(paint('steel',0xc9cbc6),1.45,.42,-Z-.32,.82,.62,.34,'b');h.pipe(paint('steel',0x3b3e40),[[1.35,.42,-Z-.49],[1.35,.42,-Z-.505]],.23,10,.23,true);h.pipe(paint('fibre',0x26292b),[[-1.2,2.3,-Z-.02],[-1.2,.3,-Z-.05],[-2.3,.06,-Z-.4]],.018,4);h.slab(paint('render',0xe9e6da),...face(-1.3,1.55,.03,2),.42,.6,.02)}
 h.slab(paint('steel',0x2a2d30),1.2,2.86,.4,.5,.44,.42,'b');h.pipe(rail,[[-1.5,2.62,-.9],[-1.5,4.9,-.9]],.022,low?3:5);h.into(k);settle(k)
}
// ---------------------------------------------------------------- the gate end
// Posts and two rails, stained once and bleached since.
export function paling(b:Body,line:readonly P2[],low:boolean,h=1.3,colour=0x5c3b2c){
 const m=paint('timber',colour);for(let i=1;i<line.length;i++){const p=line[i-1],q=line[i],l=hypot(q[0]-p[0],q[1]-p[1]),n=max(1,round(l/2.4)),v=(t:number,y:number,o=0):P3=>[p[0]+(q[0]-p[0])*t-(q[1]-p[1])/l*o,y,p[1]+(q[1]-p[1])*t+(q[0]-p[0])/l*o]
  for(let k=0;k<=n;k++){const t=.78+.4*hash(k,p[0]+i),e=.03*(hash(k*3,i)-.5);b.hue=[t,t,t];b.bar(m,v(k/n,0),v(k/n,h+.06+e,e),.15,.15);if(k<n)for(const y of [h*.5,h*.92]){const r=.8+.36*hash(k+y,i);b.hue=[r,r*.98,r*.96];b.bar(m,v(k/n,y+.02*(hash(k,y)-.5),.09),v((k+1)/n,y+.02*(hash(k+1,y)-.5),.09),.045,.15,!low)}}
  b.hue=undefined}
}
// The deck of the steward at the way in: planks on posts, a rail of the same wood, a cloth tied to it.
function deck(b:Body,q:Signs,x:number,z:number,low:boolean){
 const m=paint('timber',0x4c3427),w=4.6,d=2.6,y=.86;for(let i=0,n=low?1:17;i<n;i++){const t=.85+.3*hash(i,3);b.hue=low?undefined:[t,t,t];b.slab(m,x-w/2+w*(i+.5)/n,y,z,w/n-.012,.06,d,'')}b.hue=undefined
 for(const [i,k] of [[-1,-1],[0,-1],[1,-1],[-1,1],[1,1]])b.slab(m,x+i*w/2,1,z+k*d/2,.14,2,.14,'b');for(const v of [y+.55,y+1.05]){b.slab(m,x,v,z-d/2,w,.14,.05);for(const e of [-1,1])b.slab(m,x+e*w/2,v,z,.05,.14,d)}
 for(let i=0;i<4;i++)b.slab(m,x+w/2+.2+.27*(3-i),.12+.22*i,z+.4,.27,.05,1.1);q.cloth([x+1.95,y+1.12,z-d/2-.05],[x+.25,y+1.02,z-d/2-.05],1.18,'cloth')
}
export function grounds(s:Stage,q:Signs){
 const {low}=s,b=new Body(),root=group(s.root),green=group(s.sc);root.name='Hollow'
 skins(green,turfed('cumberland',{bare:0x8a7a50,wild:.34,shade:.58,as:'sydney'}),[bank(slope,low),bank(near,low)],'Grass bank')
 wall(b,feet(slope),low);wall(b,feet(near),low)
 // ---- the sand road on top, all the way round, and the level ground on both sides of it
 const inner=slope.map(r=>[r[2],r[3]] as P2),turn=(p:P2,i:number,l:readonly P2[],w:number):P2=>{const a=l[max(0,i-1)],c=l[min(l.length-1,i+1)],k=hypot(c[0]-a[0],c[1]-a[1]);return [p[0]+(c[1]-a[1])/k*w,p[1]-(c[0]-a[0])/k*w]}
 const road:P2[]=[[-71.2,96],[-71,74],...inner,[70.5,0],[70,43.4],[69.5,49.5],[68.8,56],[67.6,74],[66.6,96]],out=road.map((p,i)=>turn(p,i,road,6.1)),far=road.map((p,i)=>turn(p,i,road,9.6)),way=new Body()
 // Pale sand that tyres have pressed, grass coming in from its edges.
 const sand=strand({sand:0xcdb089,sand2:0xb3966e,grass:0x7d7a45,grass2:0x5d6b34,cover:.10,rib:0}),worn=strand({sand:0xa8906a,sand2:0x8f7a55,grass:0x77753f,grass2:0x586732,cover:.52,rib:0})
 level(way,sand,road,out,roadAt,.02);level(way,worn,out,far,roadAt,-.02)
 // Behind the stand the same sand runs up to its back wall.
 level(way,sand,[[67.6,-41.5],[67.6,0],[67.6,43.4]],[[70.2,-41.5],[70.5,0],[70,43.4]],()=>roadAt(70),.01)
 // ---- the board round the sand: flat white concrete, chipped where tractors turn
 const white=paint('concrete',0xe9e6dd);for(const [p,e] of [[[-40.1,60],[-40.1,-60.1]],[[-40.1,-60.1],[40.1,-60.1]],[[40.1,-60.1],[40.1,60]]] as const){const l=hypot(e[0]-p[0],e[1]-p[1]),n=low?6:round(l/2.4);for(let i=0;i<n;i++){const a=i/n,c=(i+1)/n-.012/l,k=.86+.2*hash(i,l+p[0]);b.hue=[k,k,k*.98];const v=(t:number):P3=>[p[0]+(e[0]-p[0])*t,.02,p[1]+(e[1]-p[1])*t];b.bar(white,v(a),v(c),.24,.12,false)}}b.hue=undefined
 // ---- the level lawn between the sand and the wall, all the way round: the same grass, mown lower
 {const lawn=turfed('cumberland',{bare:0x8a7a50,wild:.10,shade:.58,as:'sydney'}),line=[...slope,...near].map(r=>[r[0],r[1]] as P2),edge=line.map(([x,z])=>[max(-40.2,min(40.2,x)),max(-60.25,min(60.2,z))] as P2);level(way,lawn,edge,line,()=>.012)
  // It goes on past the way in and out, round the foot of the judges' building.
  for(const [x0,x1] of [[-74,-27],[-27,24.6],[24.6,72]] as const)level(way,lawn,[[x0,76.2],[x0,68],[x0,60.4]],[[x1,76.2],[x1,68],[x1,60.4]],()=>.008)
  // Behind the terraces the same grass follows the land as far as the sand of the practice ring. The land is drawn straight between points fifteen metres apart.
  const p=placeOf('sydney'),nu=low?20:134,land=(x:number,z:number)=>p?height(p,x,z)+.035+.06*max(0,min(1,(Math.abs(x)-38)/10)):0;skins(green,lawn,[{P:(u,v)=>{const x=64-134*u,z=76.2+(27.9+1.5*ripple(x*.21,3))*v;return [x,max(.008,land(x,z)),z]},nu,nv:low?4:14}],'Grass behind the gate')
  level(way,lawn,[[-60,60.4],[-60,56.9]],[[-40.25,60.4],[-40.25,56.9]],()=>.008)}
 // The bed before the stand is gravel now. A path leads from the sand through its gap to the steps. The grass eats into its edge.
 const grit=paving({kind:'gravel',tone:0x786a5c,ragged:.28,low,within:'log(exp(2.6*(1.75-length(vec2(p.x-43.9,max(abs(p.y+.5)-21.,0.)))))+exp(2.6*min(1.65-abs(p.y-1.4),53.2-p.x))+exp(2.6*min(p.x-50.7,5.3-abs(p.y-1.))))/2.6'})
 way.quad(grit,[40.25,.03,24],[52.75,.03,24],[52.75,.03,-25],[40.25,.03,-25])
 for(const [i,o] of terraces.entries())terrace(s,b,group(s.root),q,o,i*5)
 // ---- the way in on the left, the way out on the right, a fence of brown timber between them
 paling(b,[[-39.6,64.9],[-39.6,60.6],[-32.4,60.6],[-32.9,66.9]],low);paling(b,[[-27.2,66.2],[-27.4,60.6],[24.9,60.6],[25.3,65.8]],low);paling(b,[[30.3,66.6],[30.2,60.6],[39.6,60.6],[39.8,65]],low)
 deck(b,q,-23.6,62.3,low)
 for(const [x0,x1,k] of [[-32.4,-27.4,-1],[25,30.2,1]] as const)way.quad(sand,[x0+k*22,.05,96],[x1+k*22,.05,96],[x1,.03,60.2],[x0,.03,60.2],[0,0,1])
 way.into(green);b.into(root);pieces(settle(root,{cell:64}))
}
