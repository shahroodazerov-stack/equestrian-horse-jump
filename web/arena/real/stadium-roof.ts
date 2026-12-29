// Roofs of large stands in steel. A row of girders, each cut from one plate with round holes in its
// web or solid and drawn out to a point, the ribbed sheet on purlins, slim columns that stand among
// the seats, a lattice beam that carries the girders between two columns. Local x runs along the
// stand, -z away from the ring, as in parts.ts.
import type {P3} from '../body'
import {lamp} from '../../bulbs'
import {P,type Work} from '../parts'
import {Body} from '../body'
import {group} from '../../mesh'
import {paint,settle} from '../surfaces'
const {sin,cos,PI,max,min,hypot,round,abs}=Math
export type Roof={x0:number,x1:number,
 // Upper side of the sheet from the front edge (0) to the back (1), as [height, depth].
 line:(t:number)=>[number,number],
 girders:number,depth:(t:number)=>number,
 // Round holes: how many metres from one to the next. Without it the web is solid.
 holes?:number,
 // How far the point of a girder looks out before the sheet.
 tip?:number,
 steel:number,top:number,under:number,trim?:number,
 columns:readonly {z:number,floor:number,every:number,r:number,colour?:number,head?:'fork'|'plain',at?:readonly number[]}[],
 // A lattice beam along the stand at this depth, so many metres high.
 lattice?:{z:number,h:number},purlins:number,
 // Tubes in a row between two girders, and whether they burn.
 lamps?:number,lit?:boolean,
 // Tubes along every second girder instead, at these places between front and back. They burn by day as well.
 strips?:readonly number[],
 // The colour of the purlins where it is not that of the girders.
 purlin?:number,
 // What lies on top, where it is not ribbed sheet.
 cover?:'tile'|'sheet'}
export function stadiumRoof(k:Work,o:Roof){
 const {b,low}=k,{x0,x1}=o,steel=paint('steel',o.steel),trim=paint('steel',o.trim??o.steel),rib=paint('steel',o.purlin??o.steel),N=low?6:16,w=x1-x0
 const L=(t:number,d=0):[number,number]=>{const [y,z]=o.line(t),[y1,z1]=o.line(min(1,t+.01)),[y0,z0]=o.line(max(0,t-.01)),l=hypot(y1-y0,z1-z0);return [y-d*abs(z1-z0)/l,z+d*(y1-y0)/l*Math.sign(z1-z0)]}
 const tOf=(z:number)=>{let a=0,c=1;for(let i=0;i<30;i++){const m=(a+c)/2;o.line(m)[1]>z?a=m:c=m}return (a+c)/2}
 const top=paint(o.cover??'sheet',o.top),below=paint('sheet',o.under)
 // The sheet, both its sides, and the edge at the gables.
 for(let i=0;i<N;i++){
  const [y0,z0]=L(i/N,-.05),[y1,z1]=L((i+1)/N,-.05),[u0,v0]=L(i/N,.04),[u1,v1]=L((i+1)/N,.04),l=hypot(y1-y0,z1-z0),way:P3=[0,(y1-y0)/l,(z1-z0)/l]
  const nrm=(t:number,s:number):P3=>{const [a,c]=L(t,0),[d,e]=L(t,-1);return [0,(d-a)*s,(e-c)*s]},n0=nrm(i/N,1),n1=nrm((i+1)/N,1),m0=nrm(i/N,-1),m1=nrm((i+1)/N,-1)
  b.tri(top,[x0,y0,z0],[x1,y0,z0],[x1,y1,z1],way,n0,n0,n1);b.tri(top,[x0,y0,z0],[x1,y1,z1],[x0,y1,z1],way,n0,n1,n1)
  b.tri(below,[x1,u0,v0],[x0,u0,v0],[x0,u1,v1],way,m0,m0,m1);b.tri(below,[x1,u0,v0],[x0,u1,v1],[x1,u1,v1],way,m0,m1,m1)
  for(const x of [x0,x1])b.leaf(trim,[x,u0-.18,v0],[x,u1-.18,v1],[x,y1+.06,z1],[x,y0+.06,z0],way)
 }
 {const [y,z]=L(0,0);b.slab(trim,(x0+x1)/2,y-.02,z+.04,w,.26,.06,'',[1,0,0]);const [gy,gz]=L(1,0);b.slab(trim,(x0+x1)/2,gy-.05,gz-.06,w,.34,.12,'',[1,0,0])}
 for(let i=0;i<=o.purlins;i++){if(low&&i%2)continue;const [y,z]=L(.015+.97*i/o.purlins,.12);b.slab(rib,(x0+x1)/2,y,z,w-.1,.16,.07,'',[1,0,0])}
 // Girders. The web is a strip of plates; each hole takes its plate apart into a ring of small faces.
 const edge=.7,at=(i:number)=>x0+edge+(w-2*edge)*i/o.girders,length=(()=>{let s=0;for(let i=0;i<40;i++){const a=o.line(i/40),c=o.line((i+1)/40);s+=hypot(a[0]-c[0],a[1]-c[1])}return s})()
 const cells=max(4,round(length/(o.holes&&!low?o.holes:low?6:2.4)))
 for(let i=0;i<=o.girders;i++){
  const x=at(i),q=(t:number,s:number):P3=>{const [y,z]=L(t,.2+s*o.depth(t));return [x,y,z]}
  for(let j=0;j<cells;j++){
   const a=j/cells,c=(j+1)/cells,A=q(a,1),B=q(c,1),C=q(c,0),D=q(a,0),grain:P3=[0,B[1]-A[1],B[2]-A[2]]
   if(o.holes&&!low){
    // The hole keeps off the flanges. Eight corners are round enough for something ten metres up.
    const M=8,mid=(u:number,v:number):P3=>[x,A[1]*(1-u)*(1-v)+B[1]*u*(1-v)+C[1]*u*v+D[1]*(1-u)*v,A[2]*(1-u)*(1-v)+B[2]*u*(1-v)+C[2]*u*v+D[2]*(1-u)*v],h=o.depth((a+c)/2),l=length/cells,R=min(.33*h,.36*l),ring=(e:number):P3=>mid(.5+R/l*cos(e),.5+R/h*sin(e)),rim=(e:number):P3=>{const g=max(abs(cos(e)),abs(sin(e)));return mid(.5+.5*cos(e)/g,.5+.5*sin(e)/g)}
    for(let m=0;m<M;m++){const e=(m+.5)*2*PI/M,f=(m+1.5)*2*PI/M;b.leaf(steel,rim(e),rim(f),ring(f),ring(e),grain)
     // A corner of the plate lies between two of the eight directions.
     const g=(m+1)*2*PI/M;if(m%2===0)b.leaf(steel,rim(e),rim(g),rim(g),rim(f),grain)}
   }else b.leaf(steel,A,B,C,D,grain)
   for(const s of [0,1]){const y=s?.02:-.02,P0=s?A:D,P1=s?B:C;b.bar(steel,[x,P0[1]+y,P0[2]],[x,P1[1]+y,P1[2]],.24,.035,false)}
  }
  if(o.tip){const [y0,z0]=[q(0,0),q(.03,0)].map(p=>[p[1],p[2]])[0],s=q(.04,0),d=hypot(y0-s[1],z0-s[2]),p:P3=[x,y0+(y0-s[1])/d*o.tip-.05,z0+(z0-s[2])/d*o.tip],e=q(0,1);b.leaf(steel,e,[x,y0,z0],p,p);b.bar(steel,[x,y0,z0],p,.16,.03,false)}
 }
 // Columns in the seats. The light of the ring reaches them from the front, all the way up.
 const own=new Body()
 for(const c of o.columns){
  const m=paint('steel',c.colour??o.steel),t=tOf(c.z),head=L(t,.2+o.depth(t))[0]-(o.lattice&&abs(o.lattice.z-c.z)<1?o.lattice.h:0),n=c.at?c.at.length-1:round((w-2*edge)/c.every)
  for(let i=0;i<=n;i++){
   const x=c.at?.[i]??x0+edge+(w-2*edge)*i/n;own.pipe(m,[[x,c.floor,c.z],[x,head,c.z]],c.r,low?6:12);if(!low){own.slab(m,x,c.floor+.02,c.z,c.r*3.4,.04,c.r*3.4,'b');own.slab(m,x,head-.04,c.z,c.r*3,.05,c.r*3)}
   if(c.head==='fork')for(const s of [-1,1])if(i+s>=0&&i+s<=n)own.pipe(m,[[x,head-1.9,c.z],[x+s*1.7,head,c.z]],c.r*.55,low?4:8)
  }
 }
 {const at=group(k.glass.parent!);own.into(at);settle(at,{open:()=>.92})}
 if(o.lattice){
  const {z,h}=o.lattice,t=tOf(z),y=L(t,.2+o.depth(t))[0],n=round(w/(low?4.8:2.4)),q=(i:number,s:number):P3=>[x0+edge+(w-2*edge)*i/n,y-s*h,z]
  for(const s of [0,1])for(const e of low?[0]:[-.3,.3])b.bar(steel,[x0+edge,y-s*h,z+e],[x1-edge,y-s*h,z+e],.14,.14)
  for(let i=0;i<n;i++){b.pipe(steel,[q(i,i%2),q(i+1,(i+1)%2)],.05,low?3:6);if(!low&&i)b.pipe(steel,[q(i,0),q(i,1)],.04,5)}
 }
 // Tubes of light between the girders, one after the other in a long row.
 if(o.lamps)for(let i=0;i<o.girders;i+=low?2:1){const x=(at(i)+at(i+1))/2;for(let j=0;j<o.lamps;j++){const [y,z]=L((j+.6)/o.lamps,.24);o.lit?lamp(k.glass,x,y,z,1.5,.07,.16):b.slab(paint('fibre',0xe2e4e1),x,y,z,1.5,.07,.16,'t')}}
 if(o.strips)for(let i=1;i<o.girders;i+=2)for(const [j,t] of o.strips.entries()){const [y,z]=L(t+.012*((i*3+j)%3-1),.34+o.depth(t));lamp(k.glass,at(i)+.2,y,z,.10,.06,1.35)}
 return {L,tOf}
}
// One vault of ribbed sheet, open to the ring: A and B are the feet of its front arch, C and D those of
// the back one (C behind B). The sheet stands `rise` over the line of its feet, less at the back.
export function vault(k:Work,A:P3,B:P3,C:P3,D:P3,rise:number,far:number,o:{top:number,under:number,rim:number}){
 const {b,low}=k,U=low?6:14,V=low?1:3,top=paint('sheet',o.top),under=paint('sheet',o.under),rim=paint('steel',o.rim)
 const F=(u:number,v:number,e=0):P3=>{const s=(u+1)/2,h=(rise+(far-rise)*v)*cos(u*PI/2*.97)**.60+e,q=(i:0|1|2)=>(A[i]*(1-s)+B[i]*s)*(1-v)+(D[i]*(1-s)+C[i]*s)*v;return [q(0),q(1)+h,q(2)]},U_=(i:number)=>-sin(PI/2*(1-2*i/U))
 const nrm=(u:number,v:number,s:number):P3=>{const a=F(max(-1,u-.02),v),c=F(min(1,u+.02),v),d=F(u,max(0,v-.02)),e=F(u,min(1,v+.02)),p=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],q=[e[0]-d[0],e[1]-d[1],e[2]-d[2]],n=[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]],l=hypot(...n)*(n[1]<0?-1:1)*s||1;return [n[0]/l,n[1]/l,n[2]/l]}
 for(let i=0;i<U;i++)for(let j=0;j<V;j++){
  const [u,w,v,x]=[U_(i),U_(i+1),j/V,(j+1)/V],p=[F(u,v,.05),F(w,v,.05),F(w,x,.05),F(u,x,.05)],q=[F(u,v),F(w,v),F(w,x),F(u,x)],n=[nrm(u,v,1),nrm(w,v,1),nrm(w,x,1),nrm(u,x,1)],m=n.map(a=>a.map(c=>-c) as unknown as P3),way:P3=[p[1][0]-p[0][0],p[1][1]-p[0][1],p[1][2]-p[0][2]]
  b.tri(top,p[0],p[1],p[2],way,n[0],n[1],n[2]);b.tri(top,p[0],p[2],p[3],way,n[0],n[2],n[3]);b.tri(under,q[2],q[1],q[0],way,m[2],m[1],m[0]);b.tri(under,q[3],q[2],q[0],way,m[3],m[2],m[0])
 }
 for(const v of low?[0]:[0,1]){const p=Array.from({length:U+1},(_,i)=>F(U_(i),v,-.02));for(let i=0;i<U;i++)b.bar(rim,p[i],p[i+1],.07,.2,false)}
 return F
}
void P
