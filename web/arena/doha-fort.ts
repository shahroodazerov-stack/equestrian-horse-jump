// The fort behind the gate of Doha: coral stone under plaster that has been patched
// for two hundred years. It grew room by room, so no tower repeats another. Lamps in
// the ground send their cones up a wall that is nowhere flat; the masts of the ring do
// not reach it, so its faces carry their own light. The whole of it is one draw call.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {group} from '../mesh'
import {Body,type P3} from './body'
import {Face,membrane} from './joinery'
import {lot} from './lived'
import {arches} from './masonry'
import {ripple} from './sward'
import {finishOf,paint,settle} from './surfaces'

const {sin,cos,PI,abs,max,min,round,sqrt}=Math
type M=T.Material
const X0=2,Z0=150,lift=5
// Along the front (to the right as we see it), up, out of the wall; how strong; how warm.
const lamps:[number,number,number,number,number][]=[
 [-71,-3.5,7.4,1.5,.5],[-60.5,-3.5,2,1.25,.3],[-51,-3.2,1.8,.55,.85],[-43,-3.5,2,1.3,.35],[-31.5,-3.2,2.7,1.0,.6],[-21.6,-3.5,5.2,1.6,.4],[-5.4,-3.5,5.4,1.35,.5],[4.6,-3.5,2,1.15,.2],[15.4,-3.2,1.9,1.0,.75],[23,-3.5,3.2,1.2,.3],[36.6,-3.5,3.4,.75,.6],[44,-3.2,2,.5,.9],[55.4,-3.5,7,1.45,.45],[66,-3.5,2.2,.95,.3],[74,-3.2,6,.9,.7],
 // On the roofs, for what rises behind.
 [-45,12,-7,.7,.5],[-28.5,14,-9.5,.6,.2],[21,12.2,-8.6,.75,.4],[39,9.6,-9,.55,.7],[61.5,4,-25,1.7,.8],[74,3,-25.5,1.3,.6]
]
// Lanterns on brackets beside doors and on corners: along the front, up, out, how strong.
const lanterns:[number,number,number,number][]=[[-17.9,5.3,4.75,1.15],[-9.3,5.3,4.75,1.05],[-63.4,3.9,1.1,.8],[-52.9,5.6,.75,.95],[-36.9,5.1,1.7,.7],[-27.6,4.9,1.8,1.0],[7.3,6.3,.6,1.05],[18.2,4.6,.6,.55],[28.2,7.2,1.9,.85],[42.7,5.7,.1,.9],[59.9,6.2,1.0,1.1],[48.2,4.9,1.1,.6],[69.6,4.2,1.1,.9]]
export function fort(root:T.Object3D,night:boolean,low:boolean){
 const b=new Body(),W=paint('render',0xd6bb93),R=paint('render',0xc6a47a),D=paint('render',0xe0cba6),B=paint('timber',0x5b3d26),K=paint('timber',0x3c281a),L=paint('glass',night?0xffffff:0x39352f),S=paint('canvas',0xf1ede2),f=new Face(b,X0,0,Z0,PI)
 const wave=(x:number,y:number)=>ripple(x*.23+9,y*.31)-.5+.6*(ripple(x*.71,y*.8+4)-.5)
 // A thick wall leans in as it rises and was plastered by hand.
 const wall=(g:Face,u0:number,u1:number,v1:number,o:number,m:M=W,lean=.035,v0=-7)=>{const n=max(1,round((u1-u0)/(low?9:2.6))),k=low?2:6;membrane(b,m,(u,v)=>{const U=u0+(u1-u0)*u,V=v0+(v1-v0)*v;return g.at(U,V+.22*wave(U+o,3)*v,o-lean*(V-v0)+.42*wave(U+7*o,V))},n,k,false,'v')}
 const block=(u0:number,u1:number,v1:number,o:number,deep:number,m:M=W,g=f)=>{wall(g,u0,u1,v1,o,m);const q=o-.035*(v1+7);for(const s of [-1,1]){const e=s>0?u1:u0,A=[g.at(e,-7,s>0?o:-deep),g.at(e,-7,s>0?-deep:o),g.at(e,v1,s>0?-deep:q),g.at(e,v1,s>0?q:-deep)] as [P3,P3,P3,P3];b.quad(m,...A,[0,1,0])}b.quad(m,g.at(u0,v1-.1,q),g.at(u1,v1-.1,q),g.at(u1,v1-.1,-deep),g.at(u0,v1-.1,-deep));return q}
 // Stepped merlons. One in thirty has come down, the others were mended by eye.
 const merlon=(g:Face,u:number,v:number,o:number,w:number,h:number,m:M=W)=>{const r=lot([u,v,o+g.yaw]);if(r<.035)return;const k=h*(.86+.24*lot([o,u,v])),y=v-.15,p=([[-1,0],[-.96,.42],[-.58,.5],[-.52,.78],[0,1],[.52,.78],[.58,.5],[.96,.42],[1,0]] as number[][]).filter((_,i)=>!low||i%2===0).map(([a,c])=>[u+a*w+.1*(r-.5)*c,y+c*k]);for(let i=1;i<p.length-1;i++)b.tri(m,g.at(p[0][0],p[0][1],o),g.at(p[i+1][0],p[i+1][1],o),g.at(p[i][0],p[i][1],o));if(!low)for(let i=1;i<p.length;i++)b.quad(m,g.at(p[i][0],p[i][1],o),g.at(p[i-1][0],p[i-1][1],o),g.at(p[i-1][0],p[i-1][1],o-.5),g.at(p[i][0],p[i][1],o-.5))}
 const crest=(g:Face,u0:number,u1:number,v:number,o:number,w=.62,h=1.5,every=1.75)=>{let u=u0+w;while(u<u1-w*.8){merlon(g,u,v+.22*wave(u+o,3),o,w*(.9+.2*lot([u,o,v])),h);u+=every*(.92+.18*lot([v,u,o]))}}
 // Mangrove poles carry the roof and were never sawn off. The lamps below throw their shadow up the wall.
 const poles=(g:Face,u0:number,u1:number,v:number,o:number,every=.95,room=1.9)=>{for(let u=u0;u<u1;u+=every*(low?2:1)*(.8+.45*lot([u,v,1]))){const r=lot([u,v,2]),l=.5+.5*r,y=v+.1*(lot([u,v,3])-.5),t=.7+.5*lot([v,u,4]);if(r<.05)continue;b.hue=[t,t,t];b.bar(B,g.at(u,y,o-.1),g.at(u,y-.05*r,o+l),.17,.17);if(!low){b.hue=[.42,.40,.42];const s=room*(.7+.35*r),q=o+.05-.035*s;b.tri(W,g.at(u-.12,y+.08,o+.05),g.at(u+.12,y+.08,o+.05),g.at(u+.04,y+s,q))}b.hue=undefined}}
 // What the lamp in a room looks like through the plaster screen: [strength, colour]. Zero is a dark room.
 const rooms:P3[]=[[1.5,.80,.33],[1.1,.52,.18],[.55,.25,.085],[1.75,1.12,.62],[.02,.022,.034],[.30,.13,.05],[1.25,.66,.25],[.03,.026,.03]]
 // A window under a pointed arch. The room is brightest where its lamp hangs.
 const arched=(g:Face,u:number,v:number,w:number,h:number,o_:number,room:P3,frame=true)=>{const o=o_+(frame?.34:0)
  const n=low?3:6,r=w/2,side=(lot([u,v,8])-.5)*w*.5,head=(t:number):[number,number]=>[u+r-w*t,v+h-r*1.15+r*1.15*sqrt(max(0,1-abs(2*t-1)**1.55))],p:[number,number][]=[[u-r,v],[u+r,v],...Array.from({length:n+1},(_,i)=>head(i/n)),[u-r,v]],c:P3=[room[0]*1.25,room[1]*1.3,room[2]*1.35],e:P3=[room[0]*.42,room[1]*.34,room[2]*.30],mid=g.at(u+side,v+h*(.42+.3*lot([v,u,2])),o)
  // The wall is an arm thick: the head and one side of the opening stay in shade.
  if(frame&&!low){b.hue=[1.14,1.13,1.1];for(let i=0;i<n;i++){const [a,y]=head(i/n),[c2,z]=head((i+1)/n),q=(x:number,t:number,k=.04):P3=>g.at(u+(x-u)*(1+.34/r),t+.3,o+k);b.quad(D,g.at(a,y,o+.1),g.at(c2,z,o+.1),q(c2,z),q(a,y));b.quad(D,q(a,y),q(c2,z),q(c2,z,-.7),q(a,y,-.7))}b.hue=undefined;g.box(D,u-r-.3,u+r+.3,v-.3,v,o-.8,o+.3,'k');for(const s of [-1,1])g.box(D,u+s*r-(s>0?0:.28),u+s*r+(s>0?.28:0),v,v+h-r*1.15,o-.8,o+.1,'ktb')}
  for(let i=1;i<p.length;i++)b.tri(L,mid,g.at(p[i-1][0],p[i-1][1],o),g.at(p[i][0],p[i][1],o),[0,1,0],undefined,undefined,undefined,[c,e,e])
 }
 const somebody=(g:Face,u:number,v:number,o:number,h:number)=>{b.hue=[.09,.05,.03];const q=(a:number,y:number)=>g.at(u+a*h,v+y*h,o);b.quad(L,q(-.17,0),q(.17,0),q(.15,.42),q(-.15,.42));b.quad(L,q(-.15,.42),q(.15,.42),q(.06,.60),q(-.06,.60));for(let i=1;i<5;i++)b.tri(L,q(0,.58),q(.085*cos(i*1.257-1.2),.68+.11*sin(i*1.257-1.2)),q(.085*cos(i*1.257+.05),.68+.11*sin(i*1.257+.05)));b.hue=undefined}
 const vents=(g:Face,u:number,v:number,o:number,n:number)=>{b.hue=[.03,.026,.028];for(let i=0;i<n;i++){const x=u+(i-(n-1)/2)*.68;b.tri(L,g.at(x-.2,v,o+.4),g.at(x+.2,v,o+.4),g.at(x,v+.5+.1*(i%2),o+.4))}b.hue=undefined}
 // A figure in a long white robe, or in black.
 const robe=(p:P3,h=1.75,m:M=S)=>{b.turn(m,p[0],p[2],[[.26*h/1.75,p[1]],[.2,p[1]+h*.55],[.23,p[1]+h*.78],[.09,p[1]+h*.87],[.13,p[1]+h*.93],[0,p[1]+h]],low?4:7)}
 // Round towers, swollen at the foot.
 const round_=(u:number,o:number,r:number,h:number,m:M=W,teeth=true)=>{const c=f.at(u,0,o),n=low?12:30,at=(a:number,k:number,y:number):P3=>[c[0]+k*sin(a),y,c[2]+k*cos(a)]
  membrane(b,m,(p,v)=>{const a=2*PI*p,y=-7+(h+7)*v,k=r*(1.17-.19*v**.7)+.32*wave(a*r,y+u)*min(1,p*12)*min(1,(1-p)*12);return at(a,k,y+.18*sin(3*a+u)*v)},n,low?2:7,false,'v');const k=r*.98;for(let i=0;i<n;i++)b.tri(m,[c[0],h-.6,c[2]],at(2*PI*i/n,k,h-.05),at(2*PI*(i+1)/n,k,h-.05))
  if(teeth){const t=round(2*PI*r/1.75);for(let i=0;i<t;i++){const a=2*PI*(i+.3*lot([i,u,o]))/t,g=new Face(b,c[0]+k*sin(a),0,c[2]+k*cos(a),a);merlon(g,0,h,.05,.62,1.45,m)}}
  return (a:number)=>new Face(b,c[0],0,c[2],a)}
 // Wind towers catch every breeze from the gulf: four tall shafts to a side, poles across them for the mason who comes back.
 const wind=(u:number,o:number,w:number,h:number,n:number,room:P3)=>{const c=f.at(u,0,o),bend=(g:Face)=>{wall(g,-w,w,h,w,W,.008,5);g.box(D,-w-.18,w+.18,h-.5,h-.1,w-.2,w+.16,'k');for(const s of [-1,1]){merlon(g,s*(w-.35),h,w-.1,.5,1.7);}merlon(g,0,h,w-.1,.42,1.1)
   for(let i=0;i<n;i++){const q=w*2/n,x=-w+(i+.5)*q;arched(g,x,h*.60,q*.60,h*.345,w+.40,[room[0]*(.05+.1*lot([u,i,3])),room[1]*(.05+.1*lot([u,i,3])),room[2]*(.06+.1*lot([u,i,3]))],false);g.box(W,x-.09,x+.09,h*.6,h*.93,w,w+.5,'k')}for(const v of [.575,.955])g.box(D,-w,w,h*v-.12,h*v+.1,w,w+.55,'k');if(!low)for(const v of [.52,.50]){const s=v>.51?-1:1;b.bar(B,g.at(s*w*.5,h*v,w),g.at(s*w*.5,h*v+.05,w+1.1),.14,.14)}}
  for(let a=0;a<4;a++)bend(new Face(b,c[0],0,c[2],PI+a*PI/2))
 }

 // ---- the long wall, built in four goes
 const A=block(-68,-36.5,11.2,0,24),C=block(-36.5,-27,13.6,.9,24,R),E=block(2,19.4,12.1,-.2,22),G=block(19.4,47,9.3,-1.1,24,W),H=block(47,71,10.6,.4,22,R)
 crest(f,-60,-36.7,11.2,A);crest(f,-36.2,-27.3,13.6,C,.5,1.1,1.42);crest(f,2.2,19,12.1,E);crest(f,47.8,69,10.6,H,.7,1.6,1.95)
 poles(f,-59.5,-37,9.0,A+.1);poles(f,2.8,18.8,10.1,E+.1,.82);poles(f,48,68,8.3,H+.1,1.05)
 for(const [u,v,w,h,r] of [[-57.8,3.6,1.5,3.5,1],[-54.9,3.6,1.5,3.5,1],[-48.6,3.2,1.7,3.9,4],[-41.3,3.7,1.35,3.2,6]] as number[][])arched(f,u,v,w,h,-.035*(v+8)+.02,rooms[r]);arched(f,-45.2,5.2,1.1,2.2,-.42,rooms[5]);vents(f,-51.7,8.0,-.42,3);vents(f,-39.2,7.7,-.42,2)
 // Two storeys of a merchant's house, let into the wall.
 for(const [u,v,w,h,r] of [[-34.2,8.4,1.5,3.1,3],[-31.6,8.4,1.5,3.1,0],[-29.0,8.5,1.35,2.9,7]] as number[][])arched(f,u,v,w,h,.42,rooms[r]);somebody(f,-31.9,8.45,.46,1.75);for(const [u,r] of [[-33.4,2],[-29.8,4]])arched(f,u,3.1,1.25,2.6,.6,rooms[r]);f.box(D,-36.2,-27.2,7.1,7.45,.2,.62,'k')
 for(const [u,v,w,h,r] of [[5.2,4.2,1.45,3.4,2],[9.4,4.0,1.45,3.6,6],[12.3,4.0,1.45,3.6,6],[16.9,4.4,1.2,2.8,7]] as number[][])arched(f,u,v,w,h,-.035*(v+8)-.18,rooms[r]);vents(f,7.3,8.3,-.7,3);vents(f,14.6,8.5,-.7,2)
 // ---- the gate house, off the middle
 const J=block(-27,2,16.6,3.2,20);crest(f,-26.4,1.5,16.6,J,.72,1.75,1.95);poles(f,-26,1.2,14.3,J+.12,.9);f.box(D,-26.9,1.9,11.6,11.95,J+.1,J+.55,'k')
 {const u=-13.6,g=new Face(b,...f.at(u,0,3.9),PI);arches(g,D,{u0:-5.1,u1:5.1,n:1,v0:-7,v1:10.8,w:6.2,spring:4.7,rise:1.28,deep:.9,low});for(const s of [-1,1])g.box(D,s*5.1-.45,s*5.1+.45,-7,11.4,-.4,.35,'k');g.box(D,-5.9,5.9,10.8,11.5,-.4,.6,'k')
  // Two leaves of old teak, bossed with iron; the small door in the left one stands open.
  g.box(B,-3.1,3.1,-7,8.8,-.62,-.45,'k');for(const x of [-3,-1.55,0,1.55,3])g.box(K,x-.12,x+.12,-1,8.3,-.45,-.33,'k');for(let i=0;i<(low?3:9);i++)g.box(K,-3.1,3.1,-.6+i*(low?3:1.02),-.42+i*(low?3:1.02),-.45,-.35,'klr');if(!low){b.hue=[1.9,1.7,1.4];for(let i=0;i<8;i++)for(let j=0;j<8;j++)if((i+j)%2)g.box(K,-2.7+j*.77-.07,-2.7+j*.77+.07,-.12+i*1.02,.02+i*1.02,-.37,-.25,'k');b.hue=undefined}
  arched(g,-1.6,-.4,1.35,3.2,-.24,rooms[3],false);somebody(g,-1.45,-.4,-.2,2.3)
  for(const s of [-1,1]){const p=g.at(s*4.3,5.3,.75);b.bar(K,g.at(s*4.3,6.1,0),g.at(s*4.3,6.05,.8),.08,.08);b.hue=[2.1,1.35,.6];b.turn(L,p[0],p[2],[[.08,p[1]-.45],[.24,p[1]-.3],[.27,p[1]+.25],[.05,p[1]+.6]],6);b.hue=undefined}
  // A box of carved wood over the door, from which the guard looked down.
  g.box(B,-2.3,2.3,12.2,15,-1.6,.5,'k');for(const [x,r] of [[-1.5,0],[0,6],[1.5,2]])arched(g,x,12.7,.95,1.8,.54,rooms[r],false);g.box(K,-2.6,2.6,15,15.3,-1.6,.9,'k');b.quad(B,g.at(-2.7,15.2,1),g.at(2.7,15.2,1),g.at(2.2,16.2,-1.4),g.at(-2.2,16.2,-1.4));for(const x of [-2,-.7,.7,2])b.bar(K,g.at(x,12.2,.4),g.at(x,11.2,-1),.16,.2)
  for(const [x,v,w,h,r] of [[-10.6,4.4,1.5,3.7,2],[9.9,4.6,1.5,3.4,0],[-10.2,12.5,1.15,2.1,4],[7.3,12.5,1.15,2.1,1],[9.6,12.5,1.15,2.1,1],[12.6,12.7,1,1.8,7]] as number[][])arched(g,x,v,w,h,v>9?-1.25:-.95,rooms[r])}
 // ---- the house of the governor: a loggia over the court wall, a stair up the outside
 {const g=new Face(b,...f.at(33.6,9.2,-2.4),PI);arches(g,W,{u0:-11.4,u1:10.6,n:7,v0:0,v1:6.4,w:2.25,spring:3.0,rise:1.25,deep:.8,low});b.quad(W,g.at(-11.4,6.35,.1),g.at(10.6,6.35,.1),g.at(10.6,6.35,-9),g.at(-11.4,6.35,-9));for(const s of [-1,1]){const e=s>0?10.6:-11.4;b.quad(W,...(s>0?[g.at(e,0,0),g.at(e,0,-9),g.at(e,6.4,-9),g.at(e,6.4,0)]:[g.at(e,0,-9),g.at(e,0,0),g.at(e,6.4,0),g.at(e,6.4,-9)]) as [P3,P3,P3,P3])}crest(g,-11.2,10.4,6.4,.05,.45,.95,1.3);poles(g,-11,10.4,5.5,.05,.78,.85)
  // The gallery behind the arches: a warm wall, doors, two lamps, somebody who waits.
  const n=low?7:22,q=(i:number)=>{const x=-11.4+22*i/n,d=min(abs(x+7.4),abs(x-1.6),abs(x-8.2)),t=.16+.95/(1+d*d*.55);return {x,c:[t*1.2,t*.68,t*.29] as P3,k:[t*.5,t*.24,t*.09] as P3}};for(let i=0;i<n;i++){const a=q(i),c=q(i+1),y=(p:number,v:number)=>g.at(p,v,-3);b.tri(L,y(a.x,0),y(c.x,0),y(c.x,5.4),[0,0,1],undefined,undefined,undefined,[a.k,c.k,c.c]);b.tri(L,y(a.x,0),y(c.x,5.4),y(a.x,5.4),[0,0,1],undefined,undefined,undefined,[a.k,c.c,a.c])}
  b.hue=[.10,.05,.02];for(const x of [-9.2,-3.1,4.6])g.box(L,x-.62,x+.62,0,2.7,-3,-2.95,'k');b.hue=[2.3,1.6,.8];for(const x of [-7.4,1.6,8.2]){const p=g.at(x,3.3,-1.7);b.turn(L,p[0],p[2],[[0,p[1]-.3],[.2,p[1]],[0,p[1]+.35]],5)}b.hue=undefined
  robe(g.at(-5.0,0,-1.3));robe(g.at(-4.1,0,-1.6),1.6,paint('canvas',0x17161a));robe(g.at(6.0,0,-.9),1.8)}
 {const N=low?8:26,u0=21.5,v1=8.9,l=13;for(let i=0;i<N;i++){const a=u0+l*i/N,c=u0+l*(i+1)/N,v=v1*(i+1)/N-.2;f.box(i%5===2?D:W,a,c,-7,v,-1.6,.95,'kblr');b.quad(W,f.at(a,v-v1/N,-1.6),f.at(a,v-v1/N,.95),f.at(a,v,.95),f.at(a,v,-1.6))}f.box(W,u0+l,u0+l+4.2,-7,v1-.2,-1.6,.95,'kl')
  // The low wall beside its steps, worn where hands have gone up.
  b.quad(D,f.at(u0,-.4,1.0),f.at(u0+l,v1-.2,1.0),f.at(u0+l,v1+.75,1.0),f.at(u0,.55,1.0));b.quad(D,f.at(u0,.55,1.0),f.at(u0+l,v1+.75,1.0),f.at(u0+l,v1+.75,.65),f.at(u0,.55,.65));f.box(D,u0+l,u0+l+4.2,v1-.3,v1+.72,.65,1.0,'k');robe(f.at(u0+7.4,v1*.57+.1,-.3));robe(f.at(u0+l+2.2,v1-.2,.1),1.72,paint('canvas',0x8f2b33))}
 for(const [u,v,w,h,r] of [[41.2,3.4,1.5,3.3,0],[44.2,3.4,1.5,3.3,2],[51.5,3.8,1.4,3.0,4],[57.5,3.4,1.6,3.6,1],[62.6,3.5,1.6,3.5,5]] as number[][])arched(f,u,v,w,h,(u>47?.4:-1.1)-.035*(v+7)+.05,rooms[r]);vents(f,54.6,7.0,0,3);vents(f,60.2,6.8,0,2)
 // ---- the towers
 {const g=round_(-71,-3.2,8.3,17.4);for(const [a,v,w,h,r] of [[-.36,11.6,1.1,2.3,1],[.16,11.8,1.1,2.3,0],[.62,11.5,1.1,2.3,7],[-.1,5.2,.8,1.5,5]])arched(g(PI+a),0,v,w,h,8.3*(1.17-.19*((v+8)/24.4)**.7)+.12,rooms[r]);for(let i=0;i<15;i++){const a=PI-1.4+i*.2+.04*sin(i*3);const q=g(a);b.bar(B,q.at(0,15.1,7.9),q.at(0,15.05,9.0+.3*(i%3)),.17,.17)}}
 {const g=round_(-28.5,-13.5,4.5,21.8,R);arched(g(PI-.2),0,17.2,.9,2.0,4.6,rooms[6]);arched(g(PI+.7),0,16.9,.9,2.0,4.6,rooms[4])}
 // The far corner fell in once and was built up again without its teeth.
 {const g=round_(73.5,-2.4,6.4,13.1,R,false);const c=f.at(73.5,0,-2.4);for(let i=0;i<9;i++){const a=PI+.9-.42*i,q=new Face(b,c[0]+6.3*sin(a),0,c[2]+6.3*cos(a),a);if(i!==3&&i!==6)merlon(q,0,13.1,0,.75,1.2+.5*lot([i,3,1]),R)}arched(g(PI+.2),0,8.2,1,2,6.6,rooms[2])}
 {const c=f.at(55.5,0,-3),w=4.7,h=16.8;for(let a=0;a<4;a++){const g=new Face(b,c[0],0,c[2],PI+a*PI/2);wall(g,-w,w,h,w+.5,W,.022);crest(g,-w,w,h,w-.02,.55,1.4,1.55);if(a!==2){poles(g,-w+.5,w-.3,14.7,w+.02,.9);arched(g,-1.5,10.4,1.25,2.7,w+.16,rooms[a?4:3]);arched(g,1.5,10.4,1.25,2.7,w+.16,rooms[a?5:3])}}b.quad(W,...([[-w,-w],[w,-w],[w,w],[-w,w]].map(([x,z])=>[c[0]+x,h-.4,c[2]+z] as P3).reverse() as [P3,P3,P3,P3]))}
 wind(-46,-13,3.3,25.6,2,rooms[2]);wind(21.5,-14.5,3.9,29.8,3,rooms[1]);wind(39.5,-17,2.8,22.4,2,rooms[5])
 // Behind it a minaret that winds up in one long ramp.
 {const c=f.at(68.5,0,-36),turns=6.6,step=low?10:26,n=round(turns*step),rise=5.2,r=(t:number)=>7.6-.78*t,P=(k:number,y:number,a:number):P3=>[c[0]+k*sin(a),y,c[2]+k*cos(a)];for(let i=0;i<n;i++){const t=i/step,e=(i+1)/step,a=2*PI*t,z=2*PI*e,y=(q:number)=>q*rise-1,in_=(q:number)=>r(min(turns,q+1));b.quad(W,P(r(t),y(t)-rise*(t<1?3:1.02),a),P(r(e),y(e)-rise*(e<1?3:1.02),z),P(r(e),y(e),z),P(r(t),y(t),a));b.quad(D,P(r(t),y(t),a),P(r(e),y(e),z),P(r(e),y(e)+.75,z),P(r(t),y(t)+.75,a));b.quad(W,P(r(t),y(t)-.1,a),P(r(e),y(e)-.1,z),P(in_(e),y(e)-.1,z),P(in_(t),y(t)-.1,a))
   if(!low&&i%3===1){b.hue=[1.5,.9,.38];b.quad(L,P(r(t)+.03,y(t)+.12,a),P(r(e)+.03,y(e)+.12,z),P(r(e)+.03,y(e)+.34,z),P(r(t)+.03,y(t)+.34,a));b.hue=undefined}}
  const top=turns*rise-1;b.turn(D,c[0],c[2],[[r(turns)+.3,top-1],[r(turns)+.3,top+.6],[1.7,top+.6],[1.6,top+4.2],[2,top+4.4],[1.8,top+5],[.9,top+6.8],[.1,top+7.6]],low?8:14);for(let i=0;i<5;i++)arched(new Face(b,c[0],0,c[2],PI+(i-2)*.62),0,top+1.2,.8,2.4,1.72,rooms[3],false);b.bar(paint('zinc',0xd6a743),[c[0],top+7.4,c[2]],[c[0],top+9.6,c[2]],.12,.12)}
 for(const [u,v,o] of lanterns.slice(2)){b.bar(K,f.at(u,v+.85,o-1.3),f.at(u,v+.8,o+.05),.09,.09);const p=f.at(u,v,o);b.hue=[2.7,1.75,.8];b.turn(L,p[0],p[2],[[.08,p[1]-.42],[.25,p[1]-.3],[.29,p[1]+.22],[.05,p[1]+.55]],6);b.hue=undefined;b.turn(K,p[0],p[2],[[.34,p[1]+.22],[.12,p[1]+.55],[0,p[1]+.85]],6)}
 // Pots and a carpet over the parapet, a flag on the tower.
 robe(f.at(-8,16.5,J-2));robe(f.at(13.2,12,E-1.4),1.76);{const p=f.at(-71,17.3,-3.2);b.bar(K,p,[p[0],p[1]+8.6,p[2]],.14,.14);const m=low?2:6,Q=(u:number,v:number):P3=>[p[0]-5.2*u,p[1]+8.4-2.9*v-.35*u*u+.14*sin(u*9),p[2]+.4*sin(u*7+v)];for(let i=0;i<m;i++){const x=.28,a=i/m,c=(i+1)/m;b.leaf(paint('canvas',c<=x+.1?0xf2efe8:0x7c1638),Q(a,1),Q(c,1),Q(c,0),Q(a,0))}}
 const g=group(root);b.into(g);g.position.y=lift;g.name='Fort';if(!night){settle(g,{cast:false});return}
 // One buffer: 0 plaster, 1 lamplight, 2 wood and cloth.
 const all=g.children.map(o=>{const m=o as T.Mesh,q=m.geometry as T.BufferGeometry,c=(m.material as T.MeshStandardMaterial).color,n=q.attributes.position.count,kind=finishOf(m.material as M),t=new Float32Array(4*n),own=q.attributes.color;for(let i=0;i<n;i++)t.set([own?own.getX(i):c.r,own?own.getY(i):c.g,own?own.getZ(i):c.b,kind==='render'?0:kind==='glass'?1:2],4*i);const e=new T.BufferGeometry();e.setAttribute('position',q.attributes.position);e.setAttribute('normal',q.attributes.normal);e.setAttribute('tone_',new T.BufferAttribute(t,4));return e})
 g.clear();const v=(x:number[])=>`vec4(${x.map(q=>q.toFixed(2)).join(',')})`,set=lamps.map(([u,y,o,p])=>{const q=f.at(u,y+lift,o);return v([...q,p])}),warm=lamps.map(l=>l[4].toFixed(2)),near=lanterns.map(([u,y,o,p])=>v([...f.at(u,y+lift,o),p]))
 const m=new T.MeshBasicMaterial({fog:false,side:T.DoubleSide});m.onBeforeCompile=s=>{
  s.vertexShader='attribute vec4 tone_;varying vec4 tone3;varying vec3 at3,n3;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nat3=(modelMatrix*vec4(transformed,1.)).xyz;n3=normal;tone3=tone_;')
  s.fragmentShader=`varying vec4 tone3;varying vec3 at3,n3;
   const vec4 lamp_[${set.length}]=vec4[${set.length}](${set.join(',')});const float warm_[${set.length}]=float[${set.length}](${warm.join(',')});const vec4 near_[${near.length}]=vec4[${near.length}](${near.join(',')});
   float hf(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   vec3 vf(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f),d=6.*f*(1.-f);float a=hf(i),b=hf(i+vec2(1.,0.)),c=hf(i+vec2(0.,1.)),e=hf(i+1.),k=a-b-c+e;return vec3(a+(b-a)*u.x+(c-a)*u.y+k*u.x*u.y,d*(vec2(b-a,c-a)+k*u.yx));}\n`+s.fragmentShader.replace('#include <color_fragment>',`{
   vec3 n=normalize(n3),V=normalize(cameraPosition-at3);if(dot(n,V)<0.)n=-n;vec3 side=normalize(vec3(n.z,1e-3,-n.x));float along=abs(n.z)>abs(n.x)?at3.x:at3.z,px=length(fwidth(at3));vec2 w=vec2(along,at3.y);
   if(tone3.a>.5&&tone3.a<1.5){
    // A screen of pierced plaster in front of the room: eight-pointed stars. From afar it is only a glow with a grain.
    vec2 c=w/.52,q=abs(fract(c)-.5);float d=min(max(q.x,q.y),(q.x+q.y)*.72),aa=px/.52,hole=mix(1.-smoothstep(.27-aa,.33+aa,d),.52,smoothstep(.35,1.1,aa));
    diffuseColor.rgb=tone3.rgb*1.9*mix(.12,1.16,hole)*(.86+.28*hf(floor(c)))+vec3(.012,.012,.018)*(1.-hole);
   }else{
    float wood=step(1.5,tone3.a),fine=1.-smoothstep(.05,.22,px);
    vec3 a=vf(w*vec2(.19,.23)),b=vf(w*vec2(.62,.74)+a.x*2.),c=vf(w*vec2(1.9,2.3)+b.x),e=vf(w*5.3);
    vec2 lean=(1.-wood)*(.10*a.yz+.13*b.yz+.115*c.yz+.13*fine*e.yz);vec3 N=normalize(n-side*lean.x-vec3(0.,1.,0.)*lean.y*(1.-abs(n.y)));
    vec3 tone=tone3.rgb;
    if(wood<.5){
     // Patches in three ages of plaster, and coral stone where the last coat fell off.
     float p=a.x*.5+b.x*.34+c.x*.16,old=smoothstep(.60,.615,p),low_=smoothstep(.37,.36,p),gone=smoothstep(.735,.765,p*.8+b.x*.24+.05*smoothstep(9.,5.5,at3.y));
     tone*=(1.+.30*(a.x-.5)+.16*(b.x-.5)+.10*(c.x-.5))*mix(vec3(1.),vec3(.86,.83,.80),old)*mix(vec3(1.),vec3(1.10,1.09,1.05),low_);
     vec2 s=w*vec2(1.15,1.9)+c.yz*.22+b.x*1.4,i=floor(s),f=fract(s);float stone=hf(i),gap=min(min(f.x,1.-f.x),min(f.y,1.-f.y));tone=mix(tone,vec3(.47,.385,.275)*(.62+.6*stone)*(.62+.38*smoothstep(.02,.26,gap)),gone*.85);
     // Rain comes over the parapet once a year and leaves its tracks.
     float run=vf(vec2(along*1.1,at3.y*.09)).x*.6+vf(vec2(along*3.7,at3.y*.16)).x*.4;tone*=1.-.42*smoothstep(.54,.80,run)*smoothstep(7.,14.,at3.y);tone*=mix(vec3(.62,.58,.54),vec3(1.),smoothstep(4.2,7.4+2.*a.x,at3.y));
    }
    vec3 lit=vec3(0.);for(int k=0;k<${set.length};k++){vec3 L=lamp_[k].xyz-at3;float d2=dot(L,L);if(d2>900.)continue;vec3 l=L*inversesqrt(d2);float up=-l.y,cone=smoothstep(.66,.985,up)+.045*smoothstep(-.3,.6,up);
     float wash=max(dot(N,l)+.05,0.)*2.7+.05;lit+=mix(vec3(1.,.74,.44),vec3(1.,.43,.13),warm_[k])*lamp_[k].w*cone*wash*7.6/(1.+.12*d2+.0011*d2*d2);}
    // The lanterns throw theirs round about, a few metres far.
    for(int k=0;k<${near.length};k++){vec3 L=near_[k].xyz-at3;float d2=dot(L,L);if(d2<240.)lit+=vec3(1.,.55,.20)*near_[k].w*(max(dot(N,L)*inversesqrt(d2),0.)+.16)*3.4/(1.+.42*d2);}
    vec3 sky=vec3(.060,.076,.135)*(.62+.38*N.y)+vec3(.060,.034,.030)*max(0.,-N.x*.7+.2)+vec3(.030,.020,.012);
    diffuseColor.rgb=tone*(lit/(1.+lit*.27)+sky*1.25);
   }}`)}
 m.customProgramCacheKey=()=>'fort of coral stone';const e=new T.Mesh(mergeGeometries(all),m);e.name='Fort';e.castShadow=e.receiveShadow=false;e.userData.noShadow=true;g.add(e)
}
