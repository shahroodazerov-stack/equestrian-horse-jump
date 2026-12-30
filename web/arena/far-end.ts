// What goes on behind the far rail while somebody rides: tents where the horses stand, a
// ring where the next ones are worked, a place to eat, people who found a wall to sit on.
// Each place lays its own pieces between the rail and its skyline. They go into the buffer
// of the place (no call of their own). Horses are one more mesh, lorries another.
import * as T from 'three'
import {loadPonies,ponies} from '../ponies'
import type {Pony} from '../village'
import type {Body,P3} from './body'
import {Face} from './joinery'
import {lot,washed} from './lived'
import type {Work} from './parts'
import {paint} from './surfaces'

const {sin,cos,PI,abs,max,min,round,floor,hypot}=Math
type M=T.Material
const grey=(t:number):P3=>[t,t,t]

// ---------------------------------------------------------------- horses
// The show village has its own herd, but it is drawn before a place is built.
// Riders at work: [x, z, half the length and half the width of their track, how it lies, metres a second, where they are on it]. Two who share
// a track have the same speed, and no two tracks cross, so nobody ever rides through anybody. `onTrack` keeps the people on foot off them.
export type Round=readonly [x:number,z:number,a:number,b:number,yaw:number,speed:number,phase:number]
export const riders=(list:readonly Round[],low=false):Pony[]=>list.slice(0,low?1:9).map(([x,z,a,b,yaw,speed,phase],i)=>({x,y:.03,z,yaw:0,coat:lot([i,61,3]),gait:abs(speed)>4?'canter':abs(speed)>2?'trot':'walk',track:{x,z,a,b,yaw,speed,phase}}))
export const onTrack=(list:readonly Round[],x:number,z:number,free=1.5)=>list.some(([X,Z,a,b,yaw])=>{const c=cos(yaw),s=sin(yaw),q=(v:number)=>Math.sign(v)*abs(v)**.72;for(let i=0;i<90;i++){const u=a*q(cos(i*PI/45)),w=b*q(sin(i*PI/45));if(hypot(X+c*u+s*w-x,Z-s*u+c*w-z)<free)return true}return false})
export function herd(root:T.Object3D,list:Pony[]){
 if(typeof window==='undefined'||!list.length)return
 loadPonies().then(()=>{if(!root.parent)return
  const had=new Set(root.children),go=ponies(root,list)
  for(const o of root.children)if(!had.has(o)){o.name='Horses behind the far rail';o.onBeforeRender=()=>go(performance.now()/1000)}
 }).catch(()=>{})
}

// ---------------------------------------------------------------- a ring to work in
export type Edge='white'|'pole'|'pipe'|'rope'
// Sand, a track worn along the rail, two fences, a way in at the near side. Gives back who goes round in it.
export function schooling(k:Work,o:{x0:number,x1:number,z0:number,z1:number,y:number,sand:number,edge:Edge,paint?:number,poles:[number,number][],gate?:number,/* x of the lane to the ring: the rail is open there, and what goes round keeps away from where the next one starts (web/show/ride-in.ts) */lane?:number,seed:number}):Pony[]{
 const {b,low}=k,{x0,x1,z0,z1,y}=o,cx=(x0+x1)/2,cz=(z0+z1)/2,w=x1-x0,d=z1-z0,S=paint(/* dull, or sand seen flat takes the blue of the sky */'fibre',o.sand),gate=o.gate??x0+w*.3,r=(i:number,j=0)=>lot([o.seed,i,j])
 b.slab(S,cx,y-.2,cz,w,.5,d,'b')
 if(!low){const n=44,ring=(a:number,q:number):P3=>{const s=(v:number)=>Math.sign(v)*abs(v)**.62;return [cx+(w/2-q)*s(cos(a)),y+.056,cz+(d/2-q)*s(sin(a))]}
  for(const [q0,q1,t] of [[1.1,2.6,.80],[2.6,4.1,.90]])for(let i=0;i<n;i++){const a=i*2*PI/n,c=(i+1)*2*PI/n;washed(b,grey(t+.07*r(i,q0)),()=>b.quad(S,ring(a,q0),ring(a,q1),ring(c,q1),ring(c,q0),[1,0,0]))}}
 const m=o.edge==='pole'?paint('timber',o.paint??0x8f7350):o.edge==='pipe'?paint('zinc',0xaab0b1):paint('timber',o.paint??0xefece2),R=paint('fibre',0xe7e0cc),h=o.edge==='pipe'?1.45:1.2
 const side=(p:[number,number],q:[number,number],open?:number,half=1.6)=>{const l=hypot(q[0]-p[0],q[1]-p[1]),n=round(l/(low?4:2.5)),at=(t:number,v:number):P3=>[p[0]+(q[0]-p[0])*t,y+v,p[1]+(q[1]-p[1])*t]
  for(let i=0;i<=n;i++){const [x,,z]=at(i/n,0);if(open!==undefined&&abs(x-open)<half)continue;const lean=.05*(r(i,p[0]+p[1])-.5);o.edge==='pole'?b.pipe(m,[[x,y-.1,z],[x+lean,y+h+.1,z+lean]],.075,low?5:7,.065,true):b.slab(m,x+lean/2,y+h/2,z,o.edge==='pipe'?.06:.11,h+.12,o.edge==='pipe'?.06:.11,'b')}
  for(let i=0;i<n;i++){const u=at((i+.5)/n,0)[0];if(open!==undefined&&abs(u-open)<half+(half<2?.4:l/n/2))continue;for(const v of o.edge==='pipe'?[.45,.9,1.35]:[.55,1.08]){const a=at(i/n,v),c=at((i+1)/n,v);if(o.edge==='rope'){const e:P3=[(a[0]+c[0])/2,a[1]-.13,(a[2]+c[2])/2];b.pipe(R,[a,e,c],.022,4)}else washed(b,grey(.9+.14*r(i,v)),()=>o.edge==='white'?b.bar(m,a,c,.045,.12,false):b.pipe(m,[a,c],o.edge==='pole'?.055:.028,5))}}}
 side([x0,z1],[x1,z1],gate);side([x0,z0],[x1,z0],o.lane,2.3);side([x0,z0],[x0,z1]);side([x1,z0],[x1,z1])
 // One upright, one crossed pair: whatever was left over from the ring.
 const W=paint('timber',0xe9e6dc);o.poles.forEach(([c1,c2],i)=>{const x_=cx+w*(i?.17:-.2)+1.5*(r(i,7)-.5),x=o.lane!==undefined&&abs(x_-o.lane)<4.6?o.lane+(x_<o.lane?-5.2:5.2):x_,z=cz+d*(i?.06:-.08),a=.25*(r(i,8)-.5),L=3.4,q=(u:number,v:number):P3=>[x+u*cos(a),y+v,z-u*sin(a)],A=paint('timber',c1),B=paint('timber',c2)
  for(const s of [-1,1]){const p=q(s*(L/2+.12),0);b.slab(W,p[0],y+.72,p[2],.09,1.44,.09,'b');b.slab(W,p[0]+s*.45*cos(a),y+.55,p[2],.07,1.0,.07,'b');for(const v of [.3,.62,.94])b.bar(i?A:W,q(s*(L/2+.12),v),q(s*(L/2+.58),v),.03,.08,false);b.slab(W,p[0]+s*.22,y+.07,p[2],.7,.08,.6,'b')}
  const pole=(v0:number,v1:number)=>{for(let j=0;j<5;j++)b.pipe(j%2?B:A,[q(-L/2+L*j/5,v0+(v1-v0)*j/5),q(-L/2+L*(j+1)/5,v0+(v1-v0)*(j+1)/5)],.05,low?5:8)};if(i){pole(.25,.95);pole(.95,.25)}else{pole(1.06,1.06);pole(.62,.62);pole(.12,.06)}})
 const near=o.lane===undefined?z0+2.4:Math.max(z0+2.4,93.8),run=(k:number,gait:Pony['gait'],speed:number,i:number):Pony=>({x:cx,y,z:cz,yaw:0,coat:r(i,3),gait,track:{x:cx,z:(z1-2.4+near)/2,a:(w/2-2.6)*k,b:(z1-2.4-near)/2*k,yaw:0,speed,phase:i*1.13+r(i)}})
 k.person(cx+w*.02,y+.05,cz+d*.1,false,PI*.8);k.person(gate+1.9,y,z1+.8,false,PI);k.person(gate+2.8,y,z1+.7,false,PI-.5);k.person(gate-2.4,y,z1+1,false,PI+.3)
 return [run(1,'canter',5.4,1),run(.94,'trot',3.4,2.4),run(.72,'walk',-1.6,3.7),run(.9,'trot',3.1,4.9)]
}

// ---------------------------------------------------------------- where the horses stand
// A long tent of loose boxes, its near side open: half doors, a name board, hay, buckets, a cooler over the door.
export function boxes(k:Work,o:{x:number,y:number,z:number,yaw:number,n:number,cloth:number,door:number,trim:number,seed:number,rise?:number,back?:number}):Pony[]{
 const {b,low}=k,a=3.1,w=o.n*a,d=o.back??4.2,h=2.65,f=new Face(b,o.x,o.y,o.z,o.yaw),C=paint('canvas',o.cloth),D=paint('timber',o.door),K=paint('steel',0x34393b),r=(i:number,j=0)=>lot([o.seed,i,j]),rise=o.rise??1.35,out:Pony[]=[],dark=paint('render',0x2a241d)
 f.box(dark,-w/2,w/2,0,h,-d,-d+.05,'kbt');for(const s of [-1,1])f.turned(s*w/2,0,-d/2,s*PI/2).sheet(C,-d/2,0,d/2,h,0,'v')
 // The roof hangs a little between its frames and sticks out over the doors.
 for(let i=0;i<o.n;i++){const u0=-w/2+i*a,u1=u0+a,t=.9+.1*r(i),sag=.07+.08*r(i,1);washed(b,[t,t,t*.98],()=>{const um=(u0+u1)/2;for(const [p,q] of [[u0,um],[um,u1]]){const y=(u:number)=>u===um?-sag:0;b.leaf(C,f.at(p,h+y(p),1.15),f.at(q,h+y(q),1.15),f.at(q,h+rise+y(q)*.5,-d*.4),f.at(p,h+rise+y(p)*.5,-d*.4),f.way(0,1));b.leaf(C,f.at(q,h,-d-.1),f.at(p,h,-d-.1),f.at(p,h+rise+y(p)*.5,-d*.4),f.at(q,h+rise+y(q)*.5,-d*.4),f.way(0,1));b.leaf(C,f.at(p,h-.28-.03*r(i,2),1.17),f.at(q,h-.27,1.17),f.at(q,h+y(q),1.15),f.at(p,h+y(p),1.15))}})}
 for(const s of [-1,1]){const t=(p:P3,q:P3,e:P3)=>{b.tri(C,p,q,e);b.tri(C,p,e,q)};t(f.at(s*w/2,h,0),f.at(s*w/2,h,-d),f.at(s*w/2,h+rise,-d*.4))}
 for(let i=0;i<=o.n;i++){const u=-w/2+i*a;f.box(K,u-.035,u+.035,0,h,-.04,.04,'b');b.pipe(K,[f.at(u,.02,1.1),f.at(u,h-.02,1.12)],.028,5);if(i&&i<o.n)f.box(D,u-.03,u+.03,0,1.9,-d,-.04,'bk')}
 for(let i=0;i<o.n;i++){const u=-w/2+(i+.5)*a,open=r(i,4)<.24;if(open){f.box(D,u-1.45,u-1.39,.1,1.3,0,1.25,'')}else{f.box(D,u-1.42,u+1.42,.08,1.28,-.02,.03,'b');f.box(K,u-1.42,u+1.42,1.28,1.33,-.03,.05,'');if(!low){f.box(K,u-1.42,u+1.42,.62,.66,.03,.05,'k');if(r(i,5)<.42){const c=[0x23395d,0x7a1f2b,0x2f5a3c,0xcfc3a2][floor(r(i,6)*4)],g=paint('canvas',c);b.leaf(g,f.at(u-.55,.55+.12*r(i,7),.08),f.at(u+.5,.6,.08),f.at(u+.5,1.37,.05),f.at(u-.55,1.37,.05));b.leaf(paint('canvas',0xe8e0cb),f.at(u-.55,.55+.12*r(i,7),.085),f.at(u+.5,.6,.085),f.at(u+.5,.68,.085),f.at(u-.55,.64+.12*r(i,7),.085))}}}
  if(!low&&r(i,8)<.6){const p=f.at(u+1.1,0,.55);b.turn(paint('fibre',[0x2f5f8a,0x23262a,0x8c2f2a][floor(r(i,9)*3)]),p[0],p[2],[[.13,p[1]],[.17,p[1]+.3],[.15,p[1]+.3],[.12,p[1]+.08],[0,p[1]+.08]],8)}
  if(!low&&r(i,10)<.5)f.box(paint('render',0xb79f57),u-1.2,u-.35,0,.42+.4*(r(i,11)<.4?1:0),.45,.95,'b')
  if(!open&&r(i,12)<.66){const p=f.at(u+.3*(r(i,13)-.5),0,-1.15);out.push({x:p[0],y:p[1]+.02,z:p[2],yaw:o.yaw+(r(i,14)-.5)*.5,coat:r(i,15),gait:'stand'})}
  else if(open){const p=f.at(u+.4,0,2.3),e=o.yaw+PI/2*(r(i,16)<.5?1:-1);out.push({x:p[0],y:p[1],z:p[2],yaw:e,coat:r(i,15),gait:'stand'});k.person(...f.at(u+.4+1.5*sin(e-o.yaw),0,2.5),false,e+PI)}
  if(r(i,17)<.3)k.person(...f.at(u-.6,0,1.5+r(i,18)),false,o.yaw+PI*2*r(i,19))}
 f.box(paint('timber',o.trim),-w/2,w/2,h-.32,h-.12,-.05,.02,'k')
 return out
}

// ---------------------------------------------------------------- something to eat
// A counter under a lean-to of striped cloth, crates and a slate, somebody behind it and somebody in front.
export function stall(k:Work,x:number,y:number,z:number,yaw:number,w:number,c1:number,c2:number,wood:number,seed:number){
 const {b,low}=k,f=new Face(b,x,y,z,yaw),D=paint('timber',wood),r=(i:number)=>lot([seed,i,x]),n=low?4:max(4,round(w/.55)),drop=.75+.2*r(1),out=1.5+.4*r(2),sagging=.06+.1*r(3)
 f.box(D,-w/2,w/2,0,1.02,.25,.85,'b');f.box(paint('timber',0xc9b28a),-w/2-.08,w/2+.08,1.02,1.08,.18,.98,'');for(const s of [-1,1]){f.box(D,s*w/2-.05,s*w/2+.05,0,2.7,-1.5,-1.4,'b');f.box(D,s*w/2-.05,s*w/2+.05,1.08,2.5,.75,.85,'b')}
 f.box(paint('canvas',c2),-w/2,w/2,0,2.6,-1.55,-1.5,'b');f.box(paint('render',0x35291f),-w/2+.1,w/2-.1,1.5,1.56,-1.5,-1.15,'')
 for(let i=0;i<n;i++){const u0=-w/2-.15+(w+.3)*i/n,u1=-w/2-.15+(w+.3)*(i+1)/n,m=paint('canvas',i%2?c1:c2),q=(u:number,t:number):P3=>f.at(u,2.78-drop*t-sagging*sin(PI*t)*(1+.4*sin(u*2)),-1.6+(2.5+out)*t);b.leaf(m,q(u0,.5),q(u1,.5),q(u1,0),q(u0,0),f.way(0,0,1));b.leaf(m,q(u0,1),q(u1,1),q(u1,.5),q(u0,.5),f.way(0,0,1));const a=q(u0,1),c=q(u1,1),e:P3=[(a[0]+c[0])/2,a[1]-.3,(a[2]+c[2])/2];b.tri(m,[a[0],a[1]-.16,a[2]],e,a);b.tri(m,a,e,[a[0],a[1]-.16,a[2]]);b.leaf(m,[a[0],a[1]-.17,a[2]],[c[0],c[1]-.17,c[2]],c,a)}
 for(const s of [-1,1])b.pipe(paint('zinc',0xb9bebf),[f.at(s*w/2,0,out+.8),f.at(s*w/2,2.78-drop,out+.86)],.022,5)
 if(!low){for(let i=0;i<round(w*1.6);i++){const u=-w/2+.3+(w-.6)*r(20+i),c=[0x8f5a2c,0xc8a44a,0xb33a28,0x54703a,0xe6dcc4][floor(r(40+i)*5)];f.box(paint('render',c),u-.12,u+.12,1.08,1.16+.16*r(60+i),.35,.35+.2+.2*r(80+i),'b')}
  const s=r(4)<.5?-1:1;f.box(paint('timber',0x7a5f40),s*(w/2+.75)-.36,s*(w/2+.75)+.36,.1,1.16,.75,.8,'');f.box(paint('render',0x23282a),s*(w/2+.75)-.31,s*(w/2+.75)+.31,.24,1.1,.8,.82,'k');for(let i=0;i<4;i++)f.box(paint('render',0xd8d6cc),s*(w/2+.75)-.24,s*(w/2+.75)-.24+.2+.24*r(i+9),.92-i*.16,.95-i*.16,.82,.825,'k')
  for(let i=0;i<2;i++)f.box(paint('timber',0xa98a5c),-s*(w/2+.5)-.28,-s*(w/2+.5)+.28,i*.33,i*.33+.3,-.4+.1*i,.1,'b')}
 k.person(...f.at((r(5)-.5)*w*.6,.1,-.35),false,yaw);for(let i=0,q=low?1:2+floor(3*r(6));i<q;i++)k.person(...f.at((r(12+i)-.5)*w,0,1.5+i*.75),false,yaw+PI+(r(15+i)-.5))
}
// Tables and what keeps the sun off them: a square of cloth on a pole that nobody set quite straight.
export function tables(k:Work,spots:[number,number][],y:number,cloth:readonly number[],seed:number,round_=false){
 const {b,low}=k;spots.forEach(([x,z],i)=>{const r=(j:number)=>lot([seed,i,j]),R=1.5+.35*r(1),n=low?4:round_?10:4,h=2.35+.25*r(2),lx=.18*(r(3)-.5),lz=.18*(r(4)-.5),c=cloth[floor(r(5)*cloth.length)],a0=r(6)*2,shut=r(7)<.14
  b.pipe(paint('timber',0xe4d9c0),[[x,y,z],[x+lx,y+h+.35,z+lz]],.026,5)
  for(let j=0;j<n;j++){const a=a0+j*2*PI/n,e=a0+(j+1)*2*PI/n,q=(t:number):P3=>shut?[x+lx+.16*cos(t),y+h-1.1,z+lz+.16*sin(t)]:[x+lx+R*1.2*cos(t),y+h-.42,z+lz+R*1.2*sin(t)],p:P3=[x+lx,y+h+.2,z+lz],t=.93+.1*r(j+9);washed(b,grey(t),()=>{b.tri(paint('canvas',c),p,q(e),q(a));b.tri(paint('canvas',c),p,q(a),q(e));if(!low&&!shut){const l=(v:P3):P3=>[v[0],v[1]-.17,v[2]];b.leaf(paint('canvas',c),l(q(e)),l(q(a)),q(a),q(e))}})}
  b.turn(paint('timber',0xb79468),x,z,[[0,y+.70],[.5,y+.70],[.5,y+.74],[0,y+.745]],low?6:12);for(let j=0,m=low?1:1+floor(3.4*r(8));j<m;j++){const a=a0+1+j*1.7;k.person(x+.95*cos(a),y,z+.95*sin(a),false,Math.atan2(-cos(a),-sin(a)))}})
}
// Steps that people sit on, or a wall: rows of them, thick in the middle, with gaps where nobody knows anybody.
export function onlookers(k:Work,o:{x0:number,x1:number,z:number,y:number,yaw?:number,rows?:number,up?:number,back?:number,full:number,sit?:boolean}){
 const n=o.rows??1;for(let j=0;j<n;j++)for(let x=o.x0+.3*(j%2);x<o.x1;x+=k.low?1.5:.62){const g=.5+.5*sin(x*.33+j*1.9)*sin(x*.13+j);if(k.r()<o.full*(.35+1.1*g))k.person(x+.3*(k.r()-.5),o.y+j*(o.up??0),o.z-j*(o.back??0),!!o.sit,o.yaw??0)}
}
// Bulbs or bunting along a string of poles.
export function strung(b:Body,pts:P3[],sag:number,each:number,draw:(p:P3,i:number)=>void,cord:M=paint('steel',0x2a2c2d)){let i=0;for(let j=1;j<pts.length;j++){const a=pts[j-1],c=pts[j],l=hypot(c[0]-a[0],c[2]-a[2]),n=round(l/each),q=(t:number):P3=>[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t-sag*4*t*(1-t),a[2]+(c[2]-a[2])*t];b.pipe(cord,Array.from({length:8},(_,e)=>q(e/7)),.012,3);for(let e=0;e<n;e++)draw(q((e+.5)/n),i++)}}


// ---------------------------------------------------------------- up on something
// A floor on legs with people on it: the hospitality of the show, seen over the heads at the rail.
export function loft(k:Work,o:{x:number,y:number,z:number,yaw?:number,w:number,d:number,h:number,floor:M,post:M,front:readonly number[],shade?:{c1:number,c2:number,rise:number,wave?:number},rail?:M,seed:number,full?:number}){
 const {b,low}=k,f=new Face(b,o.x,o.y,o.z,o.yaw??0),{w,d,h}=o,r=(i:number,j=0)=>lot([o.seed,i,j]),n=max(2,round(w/3.4)),R=o.rail??paint('zinc',0xc3c8c9),dark=paint('render',0x2c2823)
 f.box(o.floor,-w/2,w/2,h-.22,h,-d,0,'');for(let i=0;i<=n;i++)for(const z of [-.15,-d+.15]){const u=-w/2+.1+i*(w-.2)/n;f.box(o.post,u-.07,u+.07,0,h-.22,z-.07,z+.07,'bt');if(o.shade)f.box(o.post,u-.05,u+.05,h,h+2.5,z-.05,z+.05,'b')}
 // Below: a bar that lies in the shade, with its back wall and what stands on it.
 f.box(dark,-w/2+.2,w/2-.2,0,h-.25,-d+.2,-d+.25,'kb');f.box(paint('timber',0x8c6a45),-w*.36,w*.2,0,1.08,-d*.62,-d*.5,'b');for(let i=0;i<(low?2:9);i++)k.person(...f.at((r(i,1)-.5)*w*.9,0,-.4-1.4*r(i,2)),false,(o.yaw??0)+PI*(r(i,3)<.6?1:0)+(r(i,4)-.5))
 // The front: panels of cloth, one of them not laced down, and a rail over it.
 for(let i=0;i<n;i++){const u0=-w/2+i*w/n,u1=u0+w/n,c=paint('canvas',o.front[floor(r(i,5)*o.front.length)]),t=.9+.12*r(i,6),v0=h+.08+(r(i,7)<.16?.22:0);washed(b,grey(t),()=>b.leaf(c,f.at(u0+.05,v0,.03),f.at(u1-.05,h+.08,.05),f.at(u1-.05,h+.98,.02),f.at(u0+.05,h+.98,.02),f.way(0,1)));f.box(R,u0-.025,u0+.025,h,h+1.12,-.03,.03,'b')}
 for(const v of [.98,1.12])f.box(R,-w/2,w/2,h+v-.02,h+v+.02,-.03,.03,'lr');for(const s of [-1,1])for(const v of [.55,1.12])f.box(R,s*w/2-.02,s*w/2+.02,h+v-.02,h+v+.02,-d,0,'')
 {const s=r(1,9)<.5?-1:1,m=low?5:12;for(let i=0;i<m;i++)f.box(o.floor,s>0?w/2:-w/2-1.1,s>0?w/2+1.1:-w/2,h*(i+.7)/m,h*(i+.7)/m+.05,-d+.3+(m-i)*.27-.3+d*.1,-d+.3+(m-i)*.27+d*.1,'');}
 if(o.shade){const {c1,c2,rise,wave=0}=o.shade,m=low?n:n*4;for(let i=0;i<m;i++){const u0=-w/2-.4+(w+.8)*i/m,u1=-w/2-.4+(w+.8)*(i+1)/m,q=(u:number,t:number):P3=>f.at(u,h+2.5+rise*t-.16*sin(PI*t)-wave*(.5+.5*cos(2*PI*n*(u+w/2)/w)),1.0-(d+1.2)*t),c=paint('canvas',i%2?c1:c2);for(let j=0;j<3;j++)b.leaf(c,q(u0,j/3),q(u1,j/3),q(u1,(j+1)/3),q(u0,(j+1)/3),f.way(0,0,1));const a=q(u0,0),e=q(u1,0);b.leaf(c,[a[0],a[1]-.34,a[2]],[e[0],e[1]-.30,e[2]],e,a)}}
 const yaw=o.yaw??0;for(let u=-w/2+.4;u<w/2-.3;u+=low?1.6:.58)if(r(floor(u*7),11)<(o.full??.72))k.person(...f.at(u,h,-.35-.35*r(floor(u*9),12)),false,yaw+(r(floor(u*5),13)-.5)*.8);for(let i=0;i<(low?3:round(w*.9));i++)k.person(...f.at((r(i,14)-.5)*(w-1),h,-1.5-(d-2.2)*r(i,15)),false,yaw+r(i,16)*6)
}
// Planks on scaffold tube, six or seven rows, taken for the week. Nobody sits at the ends.
export function bleacher(k:Work,o:{x:number,y:number,z:number,yaw?:number,w:number,rows:number,plank:M,tube:M,full:number,seed:number}){
 const {b,low}=k,f=new Face(b,o.x,o.y,o.z,o.yaw??0),yaw=o.yaw??0,up=.42,back=.78,n=max(2,round(o.w/2.6)),r=(i:number,j=0)=>lot([o.seed,i,j])
 for(let j=0;j<o.rows;j++){const v=.7+j*up,z=-j*back;washed(b,grey(.88+.16*r(j)),()=>{f.box(o.plank,-o.w/2,o.w/2,v+.38,v+.43,z-.32,z,'');f.box(o.plank,-o.w/2,o.w/2,v-.04,v,z-.02,z+.42,'')});for(let u=-o.w/2+.4;u<o.w/2-.3;u+=low?1.5:.60){const e=1-pow_(abs(u)/(o.w/2),4);if(r(round(u*31),j+1)<o.full*e*(.7+.5*sin(u*.7+j)))k.person(...f.at(u,v,z-.1),true,yaw)}}
 for(let i=0;i<=n;i++){const u=-o.w/2+i*o.w/n,H=.7+(o.rows-1)*up,D=-(o.rows-1)*back-.35;b.bar(o.tube,f.at(u,0,.35),f.at(u,H+.35,D),.05,.05,false);b.pipe(o.tube,[f.at(u,0,D),f.at(u,H+1.5,D)],.028,5);b.pipe(o.tube,[f.at(u,0,.35),f.at(u,.7,.35)],.028,5);if(!low&&i<n){b.pipe(o.tube,[f.at(u,.1,D),f.at(u+o.w/n,H,D)],.02,4)}}
 {const H=.7+(o.rows-1)*up,D=-(o.rows-1)*back-.35;for(const v of [.55,1.05,1.5])b.pipe(o.tube,[f.at(-o.w/2,H+v,D),f.at(o.w/2,H+v,D)],.024,5)}
}
const pow_=(a:number,e:number)=>Math.pow(min(1,a),e)
// Masts with long flags that hang in whatever air there is.
export function masts(b:Body,feet:readonly P3[],h:number,cloth:(i:number)=>readonly number[],low:boolean,seed=1){
 feet.forEach(([x,y,z],i)=>{const r=(j:number)=>lot([seed,i,j]),H=h*(.96+.07*r(1)),W=1.35,L=H*.42,t=.5+.5*r(2),yaw=.35+.5*r(3),cols=cloth(i),n=low?3:7,q=(u:number,v:number):P3=>{const s=W*u*(.55+.45*t)*(1-.35*v*(1-t)),w=.16*sin(u*4+v*5+i)*(.3+v);return [x+s*cos(yaw)+w*sin(yaw),y+H-.3-L*v-.35*u*(1-t)*(1+v),z-s*sin(yaw)+w*cos(yaw)]}
  b.pipe(paint('steel',0xf1f1ec),[[x,y,z],[x,y+H,z]],.085,low?5:8,.045);b.turn(paint('zinc',0xd9c48a),x,z,[[0,y+H],[.09,y+H+.07],[0,y+H+.16]],6);b.slab(paint('concrete',0xa9a499),x,y+.15,z,.7,.4,.7,'b')
  for(let c=0;c<cols.length;c++)for(let j=0;j<n;j++)for(let e=0;e<(low?1:3);e++){const E=low?1:3,v0=(c+j/n)/cols.length,v1=(c+(j+1)/n)/cols.length,s=.88+.2*sin(e*2.1+j+i);washed(b,grey(s),()=>b.leaf(paint('canvas',cols[c]),q(e/E,v1),q((e+1)/E,v1),q((e+1)/E,v0),q(e/E,v0),[0,1,0]))}})
}
// A pagoda tent: four walls, two of them tied back, and a roof that climbs to a point in a curve.
export function marquee_(b:Body,x:number,y:number,z:number,s:number,h:number,rise:number,c:number,low:boolean){
 const A=paint('canvas',c),K=paint('steel',0xe9e9e4),n=low?2:4,m=low?3:6,a=lot([x,z,s])*.5-.25,q=(u:number,t:number,k:number):P3=>{const e=k*PI/2+a,R=s/2*(1-t)**1.0,v=h+rise*t**1.9*(1-.0)+(t>0&&t<1?0:0),X=R*u*1,Z=R;return [x+X*cos(e)+Z*sin(e),y+v,z-X*sin(e)+Z*cos(e)]}
 for(let k=0;k<4;k++){for(let j=0;j<m;j++)for(let i=0;i<n;i++){const u0=-1+2*i/n,u1=-1+2*(i+1)/n,t0=j/m,t1=(j+1)/m;washed(b,grey(.95+.06*lot([k,j,i])),()=>b.leaf(A,q(u0,t0,k),q(u1,t0,k),q(u1,t1,k),q(u0,t1,k),[0,1,0]))}
  const p=q(-1,0,k),e=q(1,0,k),lo=(v:P3,d:number):P3=>[v[0],v[1]-d,v[2]];b.leaf(A,lo(p,.5),lo(e,.5),e,p);b.pipe(K,[[p[0],y,p[2]],p],.05,5);if((k+floor(x))%3)washed(b,grey(.88),()=>b.leaf(A,[p[0],y+.05,p[2]],[e[0],y+.05,e[2]],lo(e,.45),lo(p,.45),[0,1,0]))}
 b.pipe(K,[[x,y+h+rise-.1,z],[x,y+h+rise+1.1,z]],.03,4)
}
