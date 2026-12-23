// Joinery and masonry that several fences share. A wing is drawn in metres
// outwards from the inner edge of the jump: the upright with the cups takes the
// first .23, the wing stands from .26 to 1.16, the front looks to +z.
import {arc,iron,M,painted,rect,type Craft,type Mat,type P2,type P3} from './fences-craft'
import type {Leaves} from './planters-leaves'
export type Job={k:Craft,l:Leaves,H:number,F:number,w:number,site:number,p:readonly [number,number,number],r:()=>number}
const {PI,sin,cos,hypot,max,min,round,sqrt,abs}=Math
export const X0=.26,X1=1.16,CX=.71
export const black=iron(0x1d2124),steel=M('zinc',0x9aa3a8,{rough:.4,metal:.75,wear:.3})
export const post=(k:Craft,m:Mat,x:number,y0:number,y1:number,s=.08,z=0,d=s)=>k.box(m,x,(y0+y1)/2,z,s,y1-y0,d)
export const rail=(k:Craft,m:Mat,x0:number,x1:number,y:number,t=.08,z=0,d=.05)=>k.box(m,(x0+x1)/2,y,z,x1-x0,t,d)
// A runner under each side with a strap and two bolts: what keeps a wing up.
export const feet=(k:Craft,m:Mat,xs:number[],len=.92,h=.09,s=.10)=>{for(const x of xs){k.box(m,x,h/2,0,s,h,len,{b:.014});for(const e of [-1,1]){k.box(steel,x,h+.004,e*.13,.045,.008,.13);k.turn(steel,[[.012,0],[.012,.008],[0,.012]],x,h+.008,e*.165,{n:6})}}}
// Boards side by side, each with its own tone and a hair of play.
export const boards=(k:Craft,m:Mat,x0:number,x1:number,y0:number,y1:number|((x:number)=>number),z:number,{n=0,d=.022,gap=.004}:{n?:number,d?:number,gap?:number}={})=>{
 const c=n||max(1,round((x1-x0)/.11)),w=(x1-x0)/c
 for(let i=0;i<c;i++){const a=x0+i*w+gap/2,b=a+w-gap,q=z+(k.r()-.5)*.004;if(typeof y1==='number')k.box(m,(a+b)/2,(y0+y1)/2,q,b-a,y1-y0,d);else{const u=y1(a),v=y1(b),t=y1((a+b)/2);k.cut(m,[[a,y0],[b,y0],[b,v],[(a+b)/2,t],[a,u]],q,d)}}
}
// Frame and panel: stiles run through, a fielded panel sits in the groove.
export const panel=(k:Craft,frame:Mat,field:Mat,x0:number,x1:number,y0:number,y1:number,z=0,t=.07,d=.045,n=1,m=1)=>{
 for(const x of [x0+t/2,x1-t/2])k.box(frame,x,(y0+y1)/2,z,t,y1-y0,d);for(const y of [y0+t/2,y1-t/2])k.box(frame,(x0+x1)/2,y,z,x1-x0-2*t,t,d)
 const W=(x1-x0-t)/n,H=(y1-y0-t)/m;for(let i=1;i<n;i++)k.box(frame,x0+t/2+W*i,(y0+y1)/2,z,t*.8,y1-y0-2*t,d-.004);for(let j=1;j<m;j++)k.box(frame,(x0+x1)/2,y0+t/2+H*j,z,x1-x0-2*t,t*.8,d-.004)
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){const cx=x0+t/2+W*(i+.5),cy=y0+t/2+H*(j+.5),pw=W-t*.9,ph=H-t*.9;k.box(field,cx,cy,z,pw,ph,d*.45,{b:0});k.box(field,cx,cy,z,pw-.05,ph-.05,d*.92,{b:min(.02,d*.4)})}
}
// Walls with a rounded edge, stones with a joint between them.
export const course=(k:Craft,m:Mat,x0:number,x1:number,y0:number,y1:number,z:number,d:number,n:number,shift=0,j=.007)=>{const w=(x1-x0)/n;for(let i=-1;i<=n;i++){const a=max(x0,x0+(i+shift)*w),b=min(x1,x0+(i+1+shift)*w);if(b-a<.02)continue;k.box(m,(a+b)/2,(y0+y1)/2,z+(k.r()-.5)*.012,b-a-j,y1-y0-j,d+(k.r()-.5)*.016,{b:.011})}}
// The arch stones, from angle to angle, with a joint.
export const voussoirs=(k:Craft,m:Mat,x:number,y:number,r0:number,r1:number,a0:number,a1:number,n:number,z:number,d:number,key=0)=>{for(let i=0;i<n;i++){const g=(a1-a0)/n,a=a0+g*i+.008/r1,b=a0+g*(i+1)-.008/r1,q=key&&i===(n>>1)?key:0;k.cut(m,[[x+r0*cos(a),y+r0*sin(a)],[x+(r1+q)*cos(a),y+(r1+q)*sin(a)],[x+(r1+q)*cos(b),y+(r1+q)*sin(b)],[x+r0*cos(b),y+r0*sin(b)]],z,d+q*.5,{b:.006})}}
// A wall with an opening that has a round head.
export const archway=(k:Craft,m:Mat,x0:number,x1:number,y0:number,y1:number,cx:number,r:number,spring:number,z:number,d:number)=>k.cut(m,[[x0,y0],[cx-r,y0],[cx-r,spring],...arc(cx,spring,r,r,PI,0,14).slice(1,-1),[cx+r,spring],[cx+r,y0],[x1,y0],[x1,y1],[x0,y1]],z,d,{b:.006})
// Flat facets round an axis: towers with six or eight sides.
export const prism=(k:Craft,m:Mat,profile:readonly P2[],n:number,x:number,y:number,z:number,turn=PI/n,sx=1,sz=1)=>{
 const pos:number[]=[],nor:number[]=[],idx:number[]=[],uv:number[]=[]
 for(let i=0;i<n;i++){const a=turn+2*PI*i/n,b=turn+2*PI*(i+1)/n,c=(a+b)/2;let len=0
  for(let j=0;j<profile.length-1;j++){
   const [r,h]=profile[j],[q,g]=profile[j+1],s=hypot(q-r,g-h);if(s<1e-6)continue;const base=pos.length/3,nx=(g-h)/s,ny=(r-q)/s*cos(PI/n)
   for(const [R,Y,A] of [[r,h,a],[r,h,b],[q,g,b],[q,g,a]]){pos.push(R*cos(A)*sx,Y,R*sin(A)*sz);nor.push(nx*cos(c)/sx,ny,nx*sin(c)/sz)}
   const e=2*r*sin(PI/n),f=2*q*sin(PI/n);uv.push(-e/2,len,e/2,len,f/2,len+s,-f/2,len+s);len+=s;idx.push(base,base+2,base+1,base,base+3,base+2)
  }
 }
 const size=({brick:1.4,reed:1.5,shingle:.9} as Record<string,number>)[m.s]??1
 k.in(x,y,z,()=>k.raw(m,pos,nor,idx,uv.map(t=>-t/size)))
}
// A hammered or carved figure: the outline swells to its full depth.
export const emboss=(k:Craft,m:Mat,o:readonly P2[],z:number,depth:number,r:number,step=.02,side=1)=>{
 if(k.low)step*=1.7
 let x0=9,x1=-9,y0=9,y1=-9;for(const [x,y] of o){x0=min(x0,x);x1=max(x1,x);y0=min(y0,y);y1=max(y1,y)}
 const deep=(x:number,y:number)=>{let d=9,ins=false;for(let i=0,j=o.length-1;i<o.length;j=i++){const [a,b]=o[i],[c,e]=o[j];if(b>y!==e>y&&x<(c-a)*(y-b)/(e-b)+a)ins=!ins;const u=c-a,v=e-b,t=max(0,min(1,((x-a)*u+(y-b)*v)/(u*u+v*v||1)));d=min(d,hypot(x-a-t*u,y-b-t*v))}return ins?d:-d}
 const nx=Math.ceil((x1-x0)/step)+1,ny=Math.ceil((y1-y0)/step)+1,h:number[]=[],id:number[]=[],pos:number[]=[],nor:number[]=[],idx:number[]=[]
 const up=(d:number)=>d<=0?0:depth*sqrt(1-(1-min(1,d/r))**2)
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const d=deep(x0+i*step,y0+j*step);h.push(d>-.4*step?up(d):-1)}
 const H=(i:number,j:number)=>i<0||j<0||i>=nx||j>=ny?0:max(0,h[j*nx+i])
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){if(h[j*nx+i]<0){id.push(-1);continue}id.push(pos.length/3);pos.push(x0+i*step,y0+j*step,z+side*h[j*nx+i]);const a=(H(i-1,j)-H(i+1,j))/(2*step),b=(H(i,j-1)-H(i,j+1))/(2*step),l=hypot(a,b,1);nor.push(a/l,b/l,side/l)}
 for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const a=id[j*nx+i],b=id[j*nx+i+1],c=id[(j+1)*nx+i],d=id[(j+1)*nx+i+1],t=(p:number,q:number,r:number)=>{if(p>=0&&q>=0&&r>=0)side>0?idx.push(p,q,r):idx.push(p,r,q)};if(a>=0&&d>=0){t(a,b,d);t(a,d,c)}else{t(a,b,c);t(b,d,c)}}
 k.raw(m,pos,nor,idx)
}
// A tube along any line in space, thicker or thinner as it goes.
export const tube=(k:Craft,m:Mat,at:(t:number)=>P3,rad:(t:number)=>number,n=24,ring=10,squash=1)=>k.skin(m,ring,n,(u,v)=>{
 const p=at(v),e=.004,a=at(max(0,v-e)),b=at(min(1,v+e)),d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=hypot(...d)||1,t=d.map(x=>x/l),s=[t[1],-t[0],0],sl=hypot(...s)||1,q=s.map(x=>x/sl),w=[t[1]*q[2]-t[2]*q[1],t[2]*q[0]-t[0]*q[2],t[0]*q[1]-t[1]*q[0]],g=u*2*PI,r=rad(v)
 return [p[0]+r*(cos(g)*q[0]+sin(g)*w[0]*squash),p[1]+r*(cos(g)*q[1]+sin(g)*w[1]*squash),p[2]+r*(cos(g)*q[2]+sin(g)*w[2]*squash)]
},{back:false,t:0,scale:[1,1]})
// Ivy on a wall: thick where it roots, thin where it climbs.
export const ivy=(l:Leaves,x:number,y:number,z:number,w:number,h:number,n:number,size=.13)=>l.skin('ivy',round(n*1.25),size*.84,(a,b)=>{
 // Three runners of different length wander up the wall and thin out.
 const i=min(2,Math.floor(a*3)),u=a*3-i,t=b*b*(1.6-.6*b),q=[.66,1,.42][i]
 return {p:[x+w*([-.26,.05,.30][i]+.20*t*sin(t*4.5+i*2.4+x*7)+(u-.5)*(.34-.20*t)),y+h*q*t*(.92+.08*cos(u*9)),z+.012+.02*((a*7+b*5)%1)],n:[(u-.5)*.9,.25,1]}
},{ao:.95})
// A lathe-turned baluster of height h.
export const baluster=(k:Craft,m:Mat,x:number,y:number,z:number,h:number,r:number,n=10)=>k.turn(m,[[r*.8,0],[r*.8,h*.06],[r*.45,h*.10],[r*.62,h*.16],[r,h*.34],[r*.72,h*.52],[r*.36,h*.74],[r*.36,h*.80],[r*.66,h*.84],[r*.66,h*.88],[r*.46,h*.90],[r*.8,h*.94],[r*.8,h]],x,y,z,{n})
export const sheet=(k:Craft,m:Mat,x0:number,x1:number,y0:number,y1:number,z:number,wave=.018,pitch=.076,back=true)=>k.skin(m,round((x1-x0)/pitch*6),1,(u,v)=>[x0+(x1-x0)*u,y0+(y1-y0)*v,z+wave*sin(2*PI*u*(x1-x0)/pitch)],{t:.004,scale:[x1-x0,y1-y0],back})
export {abs,arc,cos,hypot,max,min,PI,rect,round,sin,sqrt,painted}
