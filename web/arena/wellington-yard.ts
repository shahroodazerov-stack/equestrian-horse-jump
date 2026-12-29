// What a rider has round him before he is called in at Wellington: the schooling ring behind the board with its black rails, two
// fences of plain poles and a cross, and beyond it the old pavilion under two roofs of dark shingle, where the grooms and the owners sit.
import {lamp} from '../bulbs'
import {Face} from './joinery'
import type {P3} from './body'
import {paddock} from './real/boards'
import {lot} from './real/garden'
import {railing} from './real/pavilion'
import {practice,spare} from './real/practice'
import type {Works} from './real/works'
import {paint} from './surfaces'

const {sin,cos,PI,min,max,abs,round,hypot}=Math
const mid={x:3.4,z:108},deck=.42
// The ring in which one warms up lies right behind the lane, x and z of its corners.
export const school={x0:-12.4,x1:16.6,z0:83.6,z1:101.6}
export function pavilion(k:Works,night=false){
 const {b,low}=k,{x,z}=mid,P=paint('timber',0x46352a),B=paint('timber',0x30241c),S=paint('precast',0x3d3a37),under=paint('timber',0x6d5540)
 // A roof with four slopes. Its shingles lie in courses as wide as a hand is long, no two of the same grey, and every course throws a
 // line of shade on the next. From below one sees boards on rafters.
 const roof=(w:number,d:number,y0:number,y1:number,t:number)=>{
  const at=(s:number,e:number,q:number,y:number):P3=>[x+s*w*q,y,z+e*d*q],n=low?5:max(6,round(hypot((1-t)*d,y1-y0)/.21)),rise=(i:number)=>y0+(y1-y0)*(i/n)**1.12,q=(i:number)=>1-(1-t)*i/n
  const mix=(a:P3,c:P3,u:number):P3=>[a[0]+(c[0]-a[0])*u,a[1]+(c[1]-a[1])*u,a[2]+(c[2]-a[2])*u]
  for(const [j,[s,e,s2,e2]] of ([[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]] as const).entries()){
   for(let i=0;i<n;i++){
    const a=at(s,e,q(i),rise(i)+.026),c=at(s2,e2,q(i),rise(i)+.026),a1=at(s,e,q(i+1),rise(i+1)),c1=at(s2,e2,q(i+1),rise(i+1)),long=hypot(c[0]-a[0],c[2]-a[2]),m=low?1:max(1,round(long/1.05)),off=.5*lot(i,j,3)
    for(let u=0;u<m;u++){const u0=max(0,(u-(u?off:0))/m),u1=u===m-1?1:(u+1-off)/m,g=.74+.44*lot(u,i,j)+(lot(u,i,j+9)<.05?.35:0);b.hue=[g,g*.985,g*.96];b.quad(S,mix(c,a,1-u1),mix(c,a,1-u0),mix(c1,a1,1-u0),mix(c1,a1,1-u1))}
    if(!low){b.hue=[.3,.3,.3];const l=(p:P3):P3=>[p[0],p[1]-.05,p[2]];b.quad(S,l(c),l(a),a,c)}
   }
   b.hue=undefined
   const lo=(p:P3):P3=>[p[0],p[1]-.12,p[2]];b.quad(under,lo(at(s,e,1,y0)),lo(at(s2,e2,1,y0)),lo(at(s2,e2,t,y1)),lo(at(s,e,t,y1)))
   // The board along the eaves, and a cap along every hip.
   b.bar(B,at(s,e,1,y0-.07),at(s2,e2,1,y0-.07),.05,.17,false);b.bar(B,at(s,e,1,y0+.05),at(s,e,t,y1+.05),.20,.05,false)
   if(!low){const long=2*(j%2?d:w),m=round(long/1.1);for(let i=1;i<m;i++){const v=(i/m)*2-1,r=max(t,abs(v)),A=(f:number,y:number):P3=>j%2?[x+s*w*f,y,z+v*d*(j===1?1:-1)]:[x+v*w*(j?-1:1),y,z+e*d*f];if(r<.98)b.bar(P,A(1,y0-.17),A(r,y0+(y1-y0)*((1-r)/(1-t))**1.12-.19),.05,.13,false)}}
  }
 }
 roof(9.2,5.5,3.08,4.86,.5);roof(5.3,3.3,5.68,7.2,.07)
 // Between the two roofs a band of slats lets the heat out.
 for(const [f,h] of [[new Face(b,x,0,z-2.55,PI),4.35],[new Face(b,x,0,z+2.55,0),4.35],[new Face(b,x-4.35,0,z,-PI/2),2.55],[new Face(b,x+4.35,0,z,PI/2),2.55]] as const){
  f.box(paint('timber',0x17110d),-h,h,4.7,5.75,-.10,-.05,'k');f.box(P,-h,h,4.70,4.86,-.05,.03,'');f.box(P,-h,h,5.58,5.74,-.05,.03,'');const m=round(h*2/1.45);for(let i=0;i<=m;i++)f.box(P,-h+2*h*i/m-.06,-h+2*h*i/m+.06,4.7,5.74,-.05,.035,'tb')
  if(!low)for(let v=4.94;v<5.56;v+=.105)b.quad(P,f.at(-h,v,.01),f.at(h,v,.01),f.at(h,v+.085,-.045),f.at(-h,v+.085,-.045))
 }
 // Posts with curved braces to the beam on both sides, as in the photograph behind the flags (84b8ce6281).
 const Y=3.34,brace=(p:P3,dx:number,dz:number)=>{const c=(t:number):P3=>[p[0]+dx*.86*(1-cos(t)),Y-.86+.86*sin(t),p[2]+dz*.86*(1-cos(t))];for(let i=0;i<4;i++)b.bar(P,c(PI/2*i/4),c(PI/2*(i+1)/4),.085,.15,false)}
 const posts:P3[]=[];for(let i=0;i<=6;i++)for(const e of [-1,1])posts.push([x-8+16*i/6,0,z+e*4.5]);for(const s of [-8,8])for(const e of [-1.5,1.5])posts.push([x+s,0,z+e])
 for(const [i,p] of posts.entries()){b.slab(P,p[0],(Y+deck)/2,p[2],.19,Y-deck,.19,'tb');b.slab(B,p[0],deck+.12,p[2],.26,.24,.26,'b');if(low)continue;const along=i<14;if(along){const c=i>>1;if(c<6)brace(p,1,0);if(c>0)brace(p,-1,0)}else{brace(p,0,1);brace(p,0,-1)}}
 for(const e of [-4.5,4.5])b.slab(B,x,Y+.11,z+e,16.3,.24,.16,'');for(const s of [-8,8])b.slab(B,x+s,Y+.11,z,.16,.24,9.1,'');if(!low)for(const s of [-5.33,-2.67,0,2.67,5.33])b.slab(P,x+s,Y+.1,z,.12,.2,9,'')
 // The floor: boards on a skirt of upright ones, and three steps on the side of the ring.
 b.slab(paint('timber',0x7c6852),x,deck-.05,z,16.7,.10,9.7,'b');for(const [f,h] of [[new Face(b,x,0,z-4.78,PI),8.3],[new Face(b,x,0,z+4.78,0),8.3],[new Face(b,x-8.28,0,z,-PI/2),4.78],[new Face(b,x+8.28,0,z,PI/2),4.78]] as const){f.box(paint('timber',0x15100c),-h,h,0,deck-.1,-.06,-.03,'k');for(let u=-h,i=0;u<h-.05;u+=low?.6:.155,i++)f.box(P,u+.008,min(h,u+(low?.58:.147)),.02+.02*lot(i,h),deck-.1,-.03,0,'ktlr')}
 for(let i=0;i<3;i++)b.slab(paint('timber',0x7c6852),x,deck-.14*(i+1)+.02,z-4.9-.3*i,2.5,.05,.34,'');for(const s of [-1.28,1.28])b.bar(P,[x+s,deck-.1,z-4.8],[x+s,.02,z-5.75],.06,.24)
 for(const [u0,u1] of [[-8,-1.35],[1.35,8]] as const)railing(k,new Face(b,x,0,z-4.6,PI),u0,u1,deck,0,0x1f1d1c,1.02);railing(k,new Face(b,x,0,z+4.6,0),-8,8,deck,0,0x1f1d1c,1.02);for(const s of [-1,1])railing(k,new Face(b,x+s*8.1,0,z,s*PI/2),-4.4,4.4,deck,0,0x1f1d1c,1.02)
 // Under the ridge hang two fans and four lamps in tin shades, and at the end stands the counter with the coffee.
 for(const s of [-4,0,4]){const c=paint('steel',0x2a2624);b.pipe(c,[[x+s,Y+.1,z],[x+s,Y-.42,z]],.018,5);if(low)continue;if(s)for(let i=0;i<4;i++){const a=i*PI/2+s;b.bar(under,[x+s+.1*cos(a),Y-.42,z+.1*sin(a)],[x+s+.72*cos(a),Y-.44,z+.72*sin(a)],.13,.012)}}
 for(const [u,v] of [[-5.6,-2],[-1.6,2],[1.9,-2],[5.6,2]] as const){b.turn(paint('steel',0x23302b),x+u,z+v,[[.05,Y-.40],[.19,Y-.62],[.20,Y-.64]],low?6:12);b.pipe(paint('steel',0x23302b),[[x+u,Y,z+v],[x+u,Y-.4,z+v]],.01,4);if(night)lamp(k.stage.root,x+u,Y-.66,z+v,.17,.05,.17)}
 const bar=new Face(b,x+6.9,deck,z+.6,-PI/2);bar.box(P,-2.1,2.1,0,1.02,-.5,0,'b');bar.box(paint('stone',0xb8ada0),-2.2,2.2,1.02,1.07,-.56,.08,'');if(!low){for(let u=-2;u<2;u+=.5)bar.box(B,u+.02,u+.48,.08,.94,0,.02,'k');bar.box(paint('steel',0xb9bcbc),-1.7,-1.2,1.07,1.5,-.45,-.1,'b');bar.box(paint('steel',0x2a2c2d),-.9,-.55,1.07,1.42,-.42,-.14,'b');for(let i=0;i<9;i++)b.turn(paint('fibre',i%3?0xf2f0ea:0x2f6b4f),...((p:P3)=>[p[0],p[2]] as const)(bar.at(.1+i*.12,0,-.25-.1*lot(i,2))),[[.03,deck+1.07],[.04,deck+1.17]],6)}
 k.shades.push((X,H,Z,ny)=>abs(X-x)<8.8&&abs(Z-z)<5.2&&H<3.6&&H>.05?ny>.5?.36:.5:undefined)
}
// Poles with four flood lamps each: a hinge, a tin box that is deeper at the top, and its glass looks down.
export function floods(k:Works,night=false){
 const {b,low}=k,Z=paint('zinc',0x8c9193),D=paint('steel',0x3b4043)
 for(const [X,Q,h] of [[18.0,92.4,9.4],[-13.8,93,9.4],[38,103,9.8],[-29,104,9.6]] as const){
  b.pipe(Z,[[X,0,Q],[X,h*.5,Q]],.105,low?5:9);b.pipe(Z,[[X,h*.5,Q],[X,h,Q]],.078,low?5:9);b.slab(paint('concrete',0xa29d92),X,.12,Q,.5,.28,.5,'b');b.slab(Z,X,h-.1,Q,2.7,.08,.08,'');if(!low)b.slab(D,X+.14,1.5,Q,.16,.42,.22,'')
  for(const [i,u] of [-1.2,-.42,.42,1.2].entries()){
   const s=Q>100?-1:-1,t=.50+.16*(lot(i,X)-.5),c=cos(t),n=sin(t),A=(a:number,v:number,o:number):P3=>[X+u+a,h+.20+v*c-o*n*.9,Q+s*(v*n+o*c)],w=.25,box:[P3,P3,P3,P3][]=[[A(w,-.19,.16),A(-w,-.19,.16),A(-w,.19,.16),A(w,.19,.16)],[A(-w,-.12,-.12),A(w,-.12,-.12),A(w,.19,-.12),A(-w,.19,-.12)],[A(-w,.19,.16),A(-w,.19,-.12),A(w,.19,-.12),A(w,.19,.16)],[A(-w,-.19,.16),A(w,-.19,.16),A(w,-.12,-.12),A(-w,-.12,-.12)],[A(w,-.19,.16),A(w,.19,.16),A(w,.19,-.12),A(w,-.12,-.12)],[A(-w,.19,.16),A(-w,-.19,.16),A(-w,-.12,-.12),A(-w,.19,-.12)]]
   for(const q of box){b.quad(D,...q);b.quad(D,q[3],q[2],q[1],q[0])}
   if(low)continue
   b.bar(Z,[X+u,h-.07,Q],[X+u,h+.12,Q],.05,.03,false);for(let j=-2;j<=2;j++)b.bar(D,A(j*.1,-.08,-.17),A(j*.1,.17,-.17),.012,.08,false)
   b.quad(paint('glass',0xdfe4e6),A(w-.03,-.16,.165),A(-w+.03,-.16,.165),A(-w+.03,.16,.165),A(w-.03,.16,.165));if(night){const p=A(0,0,.19);lamp(k.stage.root,p[0],p[1],p[2],.36,.28,.05)}
  }
 }
}
// The rails of the schooling ring, open towards the lane and at one corner towards the stables, and what stands in it.
export function schooling(k:Works){
 const {x0,x1,z0,z1}=school,green=0x1f6a48,blue=0x243f7a,red=0xb5312f
 for(const [a,c] of [[[2.95,83],[x0,z0]],[[x0,z0],[x0,z1]],[[x0,z1],[x1-4.6,z1]],[[x1,z1-1],[x1,z0]],[[x1,z0],[8.05,83]]] as const)paddock(k,a,c,{h:1.28})
 practice(k,-6.6,92.8,.22,{h:[1.28,.94,.60],ink:[green,undefined,green]});practice(k,13.1,94.6,1.42,{h:[1.3,.95,1.38],back:[0,0,1.15],ink:[blue,red,blue]});practice(k,-7.4,99,-.1,{cross:.84,ink:[0xc9762b]})
 // Poles that nobody needs lie against the rail.
 spare(k,x0+.55,95.2,PI/2,7,[green,red,undefined,blue])
}
