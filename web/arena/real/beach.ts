// What lies about on a public beach in Florida: umbrellas and loungers in the colours of the hotel that rents them out, the
// hut of the lifeguards, the electric carts of the crew, the kiosks. Measures from photographs of Miami Beach.
import {Color} from 'three'
import type {P3} from '../body'
import {Face} from '../joinery'
import {paint} from '../surfaces'
import {lot} from './garden'
import {railing} from './pavilion'
import type {Stage} from './stage'
import {stamp,type At,type Works} from './works'
type Body_=Works['b']

const {PI,cos,sin}=Math
const shade=(...hues:number[])=>(b:Body_)=>{const n=8
 b.pipe(paint('timber',0xe9e4d6),[[0,0,0],[.03,1.9,.02]],.022,5);const r=1.12,R=(i:number,q:number,y:number):P3=>[.03+q*r*sin(2*PI*i/n),y,.02+q*r*cos(2*PI*i/n)]
 for(let i=0;i<n;i++){const m=paint('canvas',hues[i%hues.length]);b.quad(m,R(i,.55,1.98),R(i,1,1.72),R(i+1,1,1.72),R(i+1,.55,1.98));b.tri(m,[.03,2.12,.02],R(i,.55,1.98),R(i+1,.55,1.98));b.quad(m,R(i+1,.55,1.96),R(i+1,1,1.70),R(i,1,1.70),R(i,.55,1.96));b.tri(m,[.03,2.10,.02],R(i+1,.55,1.96),R(i,.55,1.96));b.leaf(m,R(i,1,1.60),R(i+1,1,1.60),R(i+1,1,1.72),R(i,1,1.72),[sin(2*PI*(i+.5)/n),0,cos(2*PI*(i+.5)/n)])}
}
// The same from near by, as a tailor makes it: the cloth is drawn tight over eight ribs and falls in between them, its hem hangs
// down in one bow to each panel, a second little roof lets the wind out at the top. The sun comes through, so it is lighter below.
const sewn=(...hues:number[])=>(b:Body_)=>{const n=8,R=1.14,S=4,V=4,tint=new Color(),pale=(c:number)=>tint.setHex(c).lerp(new Color(1,1,1),.16).getHex(),pole=paint('steel',0xdcdcd6)
 b.pipe(pole,[[0,0,0],[.02,1.25,.012]],.021,7);b.pipe(pole,[[.02,1.22,.012],[.03,2.12,.02]],.016,7);b.pipe(paint('fibre',0x2a2c2e),[[.0195,1.18,.0115],[.021,1.29,.0125]],.030,7);b.pipe(paint('fibre',0xe9e6da),[[.03,2.10,.02],[.03,2.25,.02]],.017,6,.006)
 const at=(i:number,s:number,t:number,r=R,top=2.14,drop=.46):P3=>{const w=2*PI*(i+s)/n,mid=sin(PI*s),q=r*t*(cos(PI/n)/cos(PI/n*(2*s-1)))*(1-.022*mid*t);return [.03+q*sin(w),top-drop*(.52*t+.48*t*t)-.052*mid*sin(PI*Math.min(1,.12+.74*t)),.02+q*cos(w)]}
 const lean=(i:number,s:number,t:number):P3=>{const e=.02,o=Math.max(t,.1),a=at(i,s-e,o),c=at(i,s+e,o),u=at(i,s,Math.max(.02,t-e)),v=at(i,s,Math.max(.02,t-e)+2*e),p=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],q=[v[0]-u[0],v[1]-u[1],v[2]-u[2]],m=[q[1]*p[2]-q[2]*p[1],q[2]*p[0]-q[0]*p[2],q[0]*p[1]-q[1]*p[0]],l=Math.hypot(...m)*Math.sign(m[1]||1);return [m[0]/l,m[1]/l,m[2]/l]}
 const down=(v:P3):P3=>[-v[0],-v[1],-v[2]],hung=([x,y,z]:P3,d:number):P3=>[x,y-d,z]
 for(let i=0;i<n;i++){const c=hues[i%hues.length],m=paint('canvas',c),w=paint('canvas',pale(c)),g=2*PI*(i+.5)/n
  for(let j=0;j<S;j++)for(let k=0;k<V;k++){const s0=j/S,s1=(j+1)/S,t0=k/V,t1=(k+1)/V,A=at(i,s0,t1),B=at(i,s1,t1),C=at(i,s1,t0),D=at(i,s0,t0),a=lean(i,s0,t1),b_=lean(i,s1,t1),c_=lean(i,s1,t0),d=lean(i,s0,t0);b.tri(m,A,B,C,undefined,a,b_,c_);b.tri(w,C,B,A,undefined,down(c_),down(b_),down(a));if(k){b.tri(m,A,C,D,undefined,a,c_,d);b.tri(w,D,C,A,undefined,down(d),down(c_),down(a))}}
  for(let j=0;j<S;j++){const p=at(i,j/S,1),q=at(i,(j+1)/S,1),e=(s:number)=>.085+.045*sin(PI*s)+.012*sin(5*i+7*s);b.leaf(m,[p[0],p[1]-e(j/S),p[2]],[q[0],q[1]-e((j+1)/S),q[2]],q,p,[sin(g),0,cos(g)])}
  const u=(s:number,t:number)=>at(i,s,t,.21,2.19,.10);b.tri(m,u(0,1),u(1,1),u(.5,0));b.tri(w,u(.5,0),u(1,1),u(0,1))
  b.pipe(paint('steel',0xc9cbc8),[hung(at(i,0,.14),.02),hung(at(i,0,.98),.012)],.005,3);b.pipe(paint('steel',0xc9cbc8),[[.03,1.80,.02],hung(at(i,0,.50),.02)],.005,3)}
}
// A lounger looks to +z, its back is up.
const lounger=(c:number,frame:number)=>(b:Body_)=>{const m=paint('canvas',c),f=paint('timber',frame);b.slab(m,0,.30,.35,.60,.07,1.15,'');b.leaf(m,[-.30,.34,-.22],[.30,.34,-.22],[.30,.80,-.78],[-.30,.80,-.78],[0,.8,.6]);for(const x of [-.31,.31]){b.bar(f,[x,.24,.95],[x,.24,-.75],.05,.07);b.bar(f,[x,.26,-.2],[x,.80,-.8],.04,.05);for(const z of [.8,-.6])b.bar(f,[x,0,z],[x,.24,z],.05,.05,false)}}
export type Hire={at:readonly [x0:number,z0:number,x1:number,z1:number],umbrella:readonly [number,number],seat:number,frame?:number,step?:readonly [number,number],full?:number,turn?:number,lie?:Lie}
// How high the sand lies there. A beach falls away to its water, and whatever stands on it goes down with it.
export type Lie=(x:number,z:number)=>number
// A field of them: two loungers to each umbrella, in rows that somebody pulled straight this morning. They look at the water, +x.
export function hire(s:Stage,k:Works,name:string,o:Hire){
 const [x0,z0,x1,z1]=o.at,[dx,dz]=o.step??[3.7,3.1],lie=o.lie??(()=>0),shades:At[]=[],seats:At[]=[],turn=o.turn??PI/2;let i=0
 for(let x=x0;x<=x1;x+=s.low?dx*1.5:dx)for(let z=z0;z<=z1;z+=s.low?dz*1.5:dz,i++){
  if(lot(i,3)>(o.full??.86))continue;const X=x+.7*(lot(i,1)-.5),Z=z+.6*(lot(i,2)-.5);shades.push([X-.4,lie(X-.4,Z),Z,6*lot(i,4),.95+.12*lot(i,5)])
  for(const e of [-.62,.62])if(lot(i,6+e)<.9)seats.push([X+.2*lot(i,e),lie(X,Z+e),Z+e,turn+.16*(lot(i,8+e)-.5)])
  if(lot(i,9)<.34)k.person(X+.2,.36+lie(X,Z+.62),Z+.62,true,turn);else if(lot(i,9)<.42)k.person(X+1.6,lie(X+1.6,Z),Z,false,6*lot(i,10))
 }
 stamp(s,name+', umbrellas',shade(o.umbrella[1],o.umbrella[0]),shades,{cell:150});stamp(s,name+', loungers',lounger(o.seat,o.frame??0xe6e1d4),seats,{cell:150})
}
// What people bring themselves: large umbrellas pushed into the sand behind the last row, none like its neighbour.
// They have been out in this sun for some summers, so no blue is as blue as in the shop.
const brought:readonly (readonly number[])[]=[[0x4d78ad,0x5280b4,0x4a73a6,0x5681b2],[0xb9604f,0xc49a5c,0xcbbd7a,0x6f9a72,0x6483a8,0x7f6c90,0xae7389,0xd9d4c6],[0x52699a,0xcdb873],[0xe2dfd4,0x6b97b9],[0x92a86a,0x8b9d63],[0x6fb7bb,0x78bcbd,0x69afb5]]
export const brollies=(s:Stage,at:readonly (readonly [x:number,z:number,kind:number])[],lie:Lie=()=>0)=>brought.forEach((hues,i)=>stamp(s,'Umbrellas from home '+i,(s.low?shade:sewn)(...hues),at.filter(a=>a[2]%brought.length===i).map(([x,z],n)=>[x,lie(x,z)-.03,z,6*lot(n,i),1.0+.22*lot(n,i+9)] as const),{cell:900}))
// The tower at 21st Street, rebuilt after the hurricane: a cabin of turquoise boards whose walls lean out as they rise, a band of
// lime green under a second row of lights, a roof like two wings, and a deck with a lime edge on slanted white posts.
export function winged(k:Works,x:number,z:number,yaw:number){
 const {b,low}=k,f=new Face(b,x,0,z,yaw),T_=paint('timber',0x3fb0b2),P=paint('timber',0x8fd6d8),D=paint('timber',0x2c8f96),G=paint('timber',0xb6dc3c),L=paint('timber',0xe4eaee),h=1.95
 for(const u of [-1.9,0,1.9])for(const o of [-1.7,1.6])b.bar(L,f.at(u*1.16,0,o*1.14),f.at(u,h-.1,o),.17,.17,false);for(const o of [-1.8,1.7]){b.bar(L,f.at(-2.1,.3,o*1.08),f.at(1.9,h-.2,o),.05,.15);b.bar(L,f.at(2.1,.3,o*1.08),f.at(-1.9,h-.2,o),.05,.15)}
 f.box(L,-2.75,2.75,h-.12,h,-2.4,2.9,'');for(const [a,c,o0,o1] of [[-2.8,2.8,2.86,2.96],[-2.8,2.8,-2.46,-2.36],[-2.86,-2.76,-2.4,2.9],[2.76,2.86,-2.4,2.9]] as const)f.box(G,a,c,h-.22,h+.03,o0,o1,'')
 // A storey between two rectangles, course by course of boards that do not quite have one colour.
 const storey=(y0:number,y1:number,a0:number,a1:number,d0:number,d1:number,n:number,own:readonly (typeof T_)[])=>{for(let i=0;i<n;i++){const t=i/n,q=(i+1)/n-.02,A=(v:number)=>a0+(a1-a0)*v,B=(v:number)=>d0+(d1-d0)*v,y=(v:number)=>y0+(y1-y0)*v,m=own[Math.floor(own.length*lot(i,y0*7))]
  for(const [p,r] of [[[-1,1],[1,1]],[[1,1],[1,-1]],[[1,-1],[-1,-1]],[[-1,-1],[-1,1]]] as const)b.quad(m,f.at(p[0]*A(t),y(t),p[1]*B(t)-.15),f.at(r[0]*A(t),y(t),r[1]*B(t)-.15),f.at(r[0]*A(q),y(q),r[1]*B(q)-.15),f.at(p[0]*A(q),y(q),p[1]*B(q)-.15))}}
 storey(h,h+2.15,1.34,1.72,1.18,1.42,low?4:12,[T_,T_,T_,D]);f.box(G,-1.98,1.98,h+2.15,h+2.31,-1.86,1.58,'');storey(h+2.31,h+2.98,1.30,1.66,1.02,1.30,low?2:4,[P,P,T_])
 // Windows on the side of the water, a door at the back, a board with the rules.
 const lean=(y:number)=>1.18+.24*(y-h)/2.15-.15;for(const [u0,u1] of [[-1.05,-.08],[.08,1.05]] as const){const y0=h+.95,y1=h+1.8;b.quad(paint('glass',0x35525a),f.at(u0,y0,lean(y0)+.02),f.at(u1,y0,lean(y0)+.02),f.at(u1,y1,lean(y1)+.02),f.at(u0,y1,lean(y1)+.02));for(const y of [y0,y1])b.bar(L,f.at(u0-.05,y,lean(y)+.03),f.at(u1+.05,y,lean(y)+.03),.07,.05);for(const u of [u0,u1])b.bar(L,f.at(u,y0,lean(y0)+.03),f.at(u,y1,lean(y1)+.03),.07,.05)}
 for(const e of [-1,1]){const p=(u:number,o:number,d:number):P3=>f.at(e*u,h+2.98+.05+.30*u/2.3+d,o);b.quad(P,...(e>0?[p(0,-1.95,.1),p(0,1.75,.1),p(2.3,1.75,.1),p(2.3,-1.95,.1)]:[p(2.3,-1.95,.1),p(2.3,1.75,.1),p(0,1.75,.1),p(0,-1.95,.1)]) as [P3,P3,P3,P3]);b.quad(L,...(e>0?[p(2.3,-1.95,0),p(2.3,1.75,0),p(0,1.75,0),p(0,-1.95,0)]:[p(0,-1.95,0),p(0,1.75,0),p(2.3,1.75,0),p(2.3,-1.95,0)]) as [P3,P3,P3,P3]);for(const o of [-1.95,1.75])b.bar(D,p(0,o,.05),p(2.3,o,.05),.05,.14);b.bar(D,p(2.3,-1.95,.05),p(2.3,1.75,.05),.05,.14)}
 for(const [g,u0,u1] of [[f.turned(0,0,2.88,0),-2.7,.1],[f.turned(2.72,0,.25,PI/2),-2.6,2.6],[f.turned(-2.72,0,.25,-PI/2),-2.6,2.6]] as const){for(const v of [.36,.68,1.0])b.bar(L,g.at(u0,h+v,0),g.at(u1,h+v,0),.045,v>.9?.10:.07);for(let i=0;i<=4;i++){const u=u0+(u1-u0)*i/4;b.bar(L,g.at(u,h-.1,0),g.at(u,h+1.02,0),.07,.07,false)}}
 // The ramp to the sand.
 b.quad(L,f.at(.4,h,2.9),f.at(.4,.02,7.0),f.at(1.9,.02,7.0),f.at(1.9,h,2.9));b.quad(L,f.at(1.9,h-.12,2.9),f.at(1.9,0,7.0),f.at(.4,0,7.0),f.at(.4,h-.12,2.9));for(const u of [.4,1.9])for(const v of [.5,.95])b.bar(L,f.at(u,h+v,2.9),f.at(u,v,7.0),.05,.07);for(const u of [.4,1.9])for(let i=0;i<4;i++)b.bar(L,f.at(u,h*(1-i/3)+.02,2.9+4.1*i/3),f.at(u,h*(1-i/3)+.95,2.9+4.1*i/3),.06,.06,false)
 b.slab(paint('sheet',0xf2efe4),...f.at(-1.9,h+.75,2.99),.62,.86,.03,'');b.pipe(paint('steel',0xe8e8e4),[f.at(-2.6,h,-2.2),f.at(-2.6,h+4.9,-2.2)],.03,5);b.leaf(paint('canvas',0xc9302f),f.at(-2.6,h+4.1,-2.2),f.at(-1.8,h+4.0,-2.05),f.at(-1.8,h+4.6,-2.05),f.at(-2.6,h+4.75,-2.2),f.way(0,1));k.person(...f.at(-1.2,h,2.2),false,yaw)
}
// The shed beside it, where they rent out what one needs in the water: white boards, and all of its trim and its roof red.
export function shed(k:Works,x:number,z:number,yaw:number){
 const {b,low}=k,f=new Face(b,x,0,z,yaw),W=paint('timber',0xf4ebe4),R=paint('timber',0xcf2f35),D=paint('fibre',0x3a2f2c),w=1.75,d=1.25;for(const [u0,u1,o0,o1,H] of [[-w,w,-d,d,2.25]] as const)f.box(W,u0,u1,.12,H,o0,o1,'kb');f.box(R,-w-.03,w+.03,.05,.32,-d-.03,d+.03,'kb');f.box(R,-w-.02,w+.02,1.02,1.10,-d-.02,d+.02,'kb')
 if(!low)for(let i=1;i<18;i++){const u=-w+2*w*i/18;f.box(paint('timber',0xd9cfc8),u-.008,u+.008,.32,2.25,d,d+.006,'k')}f.box(D,-.2,.75,.12,2.02,d,d+.012,'k');for(const u of [-.24,.79])f.box(R,u-.05,u+.05,.1,2.08,d,d+.03,'k')
 // One slope, high at the front, with a thick red edge.
 const p=(u:number,o:number,v:number):P3=>f.at(u,2.30+.55*(o+d+.45)/(2*d+.9)+v,o),a=w+.4,o0=-d-.45,o1=d+.45;b.quad(R,p(-a,o0,.16),p(-a,o1,.16),p(a,o1,.16),p(a,o0,.16));b.quad(R,p(a,o0,0),p(a,o1,0),p(-a,o1,0),p(-a,o0,0));for(const [q,r] of [[[-a,o1],[a,o1]],[[a,o1],[a,o0]],[[a,o0],[-a,o0]],[[-a,o0],[-a,o1]]] as const)b.quad(R,p(q[0],q[1],0),p(r[0],r[1],0),p(r[0],r[1],.16),p(q[0],q[1],.16))
 for(const e of [-1,1])b.quad(W,f.at(e*w,2.25,e*d),f.at(e*w,2.25,-e*d),p(e*w,-e*d,0),p(e*w,e*d,0));b.quad(W,f.at(-w,2.25,d),f.at(w,2.25,d),p(w,d,0),p(-w,d,0))
}
// The hut of the lifeguards: a cabin of boards on splayed legs, a ramp, a deck all round, a flat roof that reaches out.
export function guards(k:Works,x:number,z:number,yaw:number,c:{wall:number,trim:number,roof:number,rail:number}){
 const {b,low}=k,f=new Face(b,x,0,z,yaw),W=paint('timber',c.wall),V=paint('timber',c.trim),R=paint('timber',c.roof),L=paint('timber',0xe9e6da),h=1.75
 for(const u of [-1.7,0,1.7])for(const o of [-1.6,1.4])b.bar(L,f.at(u*1.22,0,o*1.18),f.at(u,h,o),.16,.16,false);for(const o of [-1.7,1.5]){b.bar(L,f.at(-2,.25,o*1.12),f.at(1.7,h-.1,o),.05,.14);b.bar(L,f.at(2,.25,o*1.12),f.at(-1.7,h-.1,o),.05,.14)}
 f.box(L,-2.5,2.5,h-.16,h,-2.2,2.7,'');f.box(W,-1.55,1.55,h,h+2.15,-1.75,.9,'b');if(!low)for(let i=1;i<12;i++)f.box(V,-1.55,1.55,h+.18*i-.008,h+.18*i,.9,.915,'kb')
 f.box(paint('glass',0x4c6d74),-1.2,1.2,h+.95,h+1.75,.905,.93,'k');f.box(V,-1.32,1.32,h+.83,h+.95,.9,1.0,'k');f.box(V,-1.32,1.32,h+1.75,h+1.85,.9,1.0,'k');for(const u of [-1.3,0,1.3])f.box(V,u-.05,u+.05,h+.9,h+1.8,.9,.97,'k')
 // The roof is two slabs, the upper one set back, as on every hut between 5th and 85th Street that was built after the storm.
 f.box(R,-2.35,2.35,h+2.2,h+2.36,-2.2,2.3,'');f.box(V,-1.6,1.6,h+2.36,h+2.62,-1.7,1.2,'b');b.pipe(paint('steel',0xe8e8e4),[f.at(-1.9,h+2.3,-1.9),f.at(-1.9,h+5,-1.9)],.03,5);b.leaf(paint('canvas',0xe8c22a),f.at(-1.9,h+4.3,-1.9),f.at(-1.1,h+4.2,-1.75),f.at(-1.1,h+4.8,-1.75),f.at(-1.9,h+4.95,-1.9),f.way(0,1))
 for(const [g,u0,u1] of [[f.turned(0,0,2.66,0),-2.45,-.1],[f.turned(2.46,0,.2,PI/2),-2.4,2.4],[f.turned(-2.46,0,.2,-PI/2),-2.4,2.4]] as const)railing(k,g,u0,u1,h,0,c.rail,.95,.3)
 b.quad(L,f.at(.2,h,2.7),f.at(.2,.02,6.4),f.at(1.7,.02,6.4),f.at(1.7,h,2.7));b.quad(L,f.at(1.7,h-.12,2.7),f.at(1.7,0,6.4),f.at(.2,0,6.4),f.at(.2,h-.12,2.7));for(const u of [.2,1.7]){b.bar(paint('steel',c.rail),f.at(u,h+.9,2.7),f.at(u,.9,6.4),.05,.05);for(let i=0;i<4;i++)b.bar(paint('steel',c.rail),f.at(u,h*(1-i/3)+.02,2.7+3.7*i/3),f.at(u,h*(1-i/3)+.9,2.7+3.7*i/3),.05,.05,false)}
 k.person(...f.at(-1.1,h,1.7),false,yaw)
}
// An electric cart with a roof, as the crew leaves it with the wheels in the soft sand.
export function cart(k:Works,x:number,z:number,yaw:number,c=0xf0f0ec){
 const {b,low}=k,f=new Face(b,x,0,z,yaw),W=paint('steel',c),D=paint('fibre',0x26282a),S=paint('fibre',0xcfc4ac);f.box(W,-.58,.58,.32,.62,.35,1.2,'b');f.box(D,-.58,.58,.26,.34,-1.15,.95,'');f.box(W,-.6,.6,.34,.62,-1.15,-.35,'b');f.box(S,-.55,.55,.62,.76,-.75,-.22,'b');f.box(S,-.55,.55,.78,1.18,-.86,-.75,'b')
 for(const u of [-.55,.55]){for(const o of [-.8,.75])b.pipe(D,[f.at(u-.09,.22,o),f.at(u+.09,.22,o)],.22,low?8:14);b.pipe(D,[f.at(u,.62,.62),f.at(u,1.86,.42)],.02,4);b.pipe(D,[f.at(u,.62,-.98),f.at(u,1.86,-.9)],.02,4)}f.box(W,-.64,.64,1.86,1.92,-1.05,.62,'')
}
// A white box with a hatch that sells water, hats and suncream.
export function kiosk(k:Works,x:number,z:number,yaw:number,roof=0xf1f0ea){
 const {b}=k,f=new Face(b,x,0,z,yaw),W=paint('timber',0xf0efe9),D=paint('fibre',0x33383c);f.box(W,-1.5,1.5,0,2.4,-1.3,1.1,'b');f.box(D,-1.15,1.15,1.05,2.05,1.1,1.12,'k');f.box(W,-1.3,1.3,.95,1.05,1.1,1.5,'k');b.quad(W,f.at(-1.2,2.1,1.12),f.at(-1.2,2.5,2.2),f.at(1.2,2.5,2.2),f.at(1.2,2.1,1.12));b.quad(W,f.at(1.2,2.08,1.12),f.at(1.2,2.48,2.2),f.at(-1.2,2.48,2.2),f.at(-1.2,2.08,1.12))
 const A=(u:number,o:number,y:number)=>f.at(u,y,o),C=paint('canvas',roof),q=A(0,-.1,3.5);for(const [a,c] of [[A(-1.8,1.4,2.45),A(1.8,1.4,2.45)],[A(1.8,1.4,2.45),A(1.8,-1.6,2.45)],[A(1.8,-1.6,2.45),A(-1.8,-1.6,2.45)],[A(-1.8,-1.6,2.45),A(-1.8,1.4,2.45)]] as [P3,P3][])b.tri(C,a,c,q)
}
