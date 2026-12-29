// Rows of seats that follow a curve: the bow of a horseshoe, a corner, a bank along a bent rail.
// Everything here is in metres of the world, so the stand it is drawn into (begin() in parts.ts)
// has its frame at the origin. Straight stands take bank() from parts.ts.
import type {Material} from 'three'
import type {Corner} from '../../../content/small'
import {lot} from '../lived'
import type {P3} from '../body'
import {P,taken,words,type Work} from '../parts'
import {paint} from '../surfaces'
const {floor,hypot,max,min,round,atan2}=Math
// A line on the ground. `s` runs along it from the left as one looks out of the ring, `d` metres outwards.
export type Line={length:number,at:(s:number,d?:number)=>P3,out:(s:number)=>Corner}
// The corners of an outline as one even curve. `bare` keeps them as they are, for a straight rail.
export function lineOf(p:readonly Corner[],bare=false):Line{
 const fine:number[][]=[]
 if(bare)fine.push(...p.map(q=>[...q]))
 else for(let i=0;i<p.length-1;i++){
  const [a,b,c,d]=[p[max(0,i-1)],p[i],p[i+1],p[min(p.length-1,i+2)]],n=max(1,round(hypot(c[0]-b[0],c[1]-b[1])))
  for(let j=0;j<n;j++){const t=j/n,q=(k:number)=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t**3);fine.push([q(0),q(1)])}
 }
 if(!bare)fine.push([...p[p.length-1]])
 const S=[0];for(let i=1;i<fine.length;i++)S.push(S[i-1]+hypot(fine[i][0]-fine[i-1][0],fine[i][1]-fine[i-1][1]))
 const length=S[S.length-1],side=fine.slice(1).map((q,i)=>{const l=S[i+1]-S[i]||1;return [(q[1]-fine[i][1])/l,-(q[0]-fine[i][0])/l] as const})
 const where=(s:number)=>{let i=0,j=S.length-2;while(i<j){const m=(i+j+1)>>1;S[m]<=s?i=m:j=m-1}return i}
 const out=(s:number):Corner=>{
  const i=where(s);if(bare)return side[i]
  // Between the middles of two pieces the direction turns evenly.
  const mid=(S[i]+S[i+1])/2,k=s<mid?max(0,i-1):i,a=side[k],b=side[min(side.length-1,k+1)],m0=(S[k]+S[k+1])/2,m1=k+2<S.length?(S[k+1]+S[k+2])/2:m0+1,t=min(1,max(0,(s-m0)/(m1-m0)))
  const x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,l=hypot(x,z);return [x/l,z/l]
 }
 return {length,out,at(s,d=0){const i=where(s),t=(s-S[i])/(S[i+1]-S[i]||1),n=out(s);return [fine[i][0]+(fine[i+1][0]-fine[i][0])*t+n[0]*d,0,fine[i][1]+(fine[i+1][1]-fine[i][1])*t+n[1]*d]}}
}
// Where on the line a point comes nearest.
// A stand asks this for thousands of points, so the places along the line are worked out once.
const places=new WeakMap<Line,Float64Array>()
export function nearest(l:Line,x:number,z:number){
 let p=places.get(l);if(!p){p=new Float64Array(2*(Math.floor(l.length*2)+1));for(let i=0;2*i<p.length;i++){const q=l.at(i/2);p[2*i]=q[0];p[2*i+1]=q[2]}places.set(l,p)}
 let best=1e18,at=0;for(let i=0;i<p.length;i+=2){const a=p[i]-x,b=p[i+1]-z,d=a*a+b*b;if(d<best){best=d;at=i/4}}
 return at
}
const up=(p:P3,y:number):P3=>[p[0],y,p[2]]
export const yawAt=(l:Line,s:number)=>{const [x,z]=l.out(s);return atan2(-x,-z)}
export type Bowl={line:Line,from:number,to:number,
 // Metres outwards from the line to the edge of the first row, its height, and rows as they climb.
 d:number,y:number,rows:number,up:number,back:number,
 // Metres of the line at which a stair comes down. The first and the last row end at `from` and `to`.
 stairs:readonly number[],aisle?:number,pitch?:number,
 seat:(s:number,row:number)=>number,full:number,
 step?:Material,wall?:Material,
 // Rows and stretches without seats: ways out, a stand for cameras.
 free?:(s:number,row:number)=>boolean,
 // Height of the curb in front, over the first row. 0 leaves it out.
 curb?:number}
export function bowl(k:Work,o:Bowl){
 const {b,low}=k,{line:l,rows,back}=o,step=o.step??P.precast(),wall=o.wall??P.concrete(),aisle=o.aisle??1.2,pitch=o.pitch??.5,Y=(j:number)=>o.y+j*o.up,D=(j:number)=>o.d+j*back
 const n=max(1,round((o.to-o.from)/(low?5.6:2.8))),S=Array.from({length:n+1},(_,i)=>o.from+(o.to-o.from)*i/n)
 const way=(s:number):P3=>{const [x,z]=l.out(s);return [-z,0,x]}
 for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
  const g=low?0:.005,a=S[i]+g,c=S[i+1]-g,y=Y(j),foot=j?y-o.up:y-.5,A=l.at(a,D(j)),C=l.at(c,D(j)),A1=l.at(a,D(j)+.018),C1=l.at(c,D(j)+.018),E=l.at(c,D(j)+back+.02),F=l.at(a,D(j)+back+.02),w=way((a+c)/2)
  // The pieces came from the works on different days.
  if(!low){const t=1+.10*(lot([a,j,c],1)-.62);b.hue=[t,t,t*.995]}
  b.quad(step,up(A,foot),up(C,foot),up(C,y-.018),up(A,y-.018),w);b.quad(step,up(A,y-.018),up(C,y-.018),up(C1,y),up(A1,y),w);b.quad(step,up(A1,y),up(C1,y),up(E,y),up(F,y),w)
 }
 b.hue=undefined
 // The underside, for whoever walks behind it, and the two ends.
 for(let i=0;i<n;i++)b.quad(P.concrete(),up(l.at(S[i+1],o.d),o.y-.62),up(l.at(S[i],o.d),o.y-.62),up(l.at(S[i],D(rows)),Y(rows-1)-.62),up(l.at(S[i+1],D(rows)),Y(rows-1)-.62),way(S[i]))
 const cuts=[o.from,...o.stairs,o.to]
 for(let q=0;q+1<cuts.length;q++){
  const open0=q>0,open1=q+2<cuts.length
  for(let j=0;j<rows;j++){
   // A row further out is longer than the line below it.
   const mid=(cuts[q]+cuts[q+1])/2,d=D(j)+back*.52,a=l.at(mid-.5,d),c=l.at(mid+.5,d),stretch=hypot(c[0]-a[0],c[2]-a[2]),s0=cuts[q]+(open0?aisle/2:.15)/stretch,s1=cuts[q+1]-(open1?aisle/2:.15)/stretch,N=floor((s1-s0)*stretch/pitch)
   let here=k.r()<o.full,left=floor(k.r()*3)
   for(let i=0;i<N;i++){
    const s=(s0+s1)/2+(i-(N-1)/2)*pitch/stretch;if(o.free?.(s,j))continue
    const p=l.at(s,d),turn=yawAt(l,s),lit=k.open(p[0],Y(j)+.5,p[2],0,1,0)
    k.seats.push([p[0],Y(j),p[2],turn,o.seat(s,j),lit])
    if(--left<0){left=floor(k.r()*3.2);here=k.r()<o.full}
    if(here&&taken(low,i,j))k.person(p[0],Y(j),p[2],true,turn)
   }
  }
 }
 // Stairs: half steps with a pale edge, the number of the row, a tube to hold.
 for(const s of o.stairs)for(let j=0;j<rows;j++){
  const y=Y(j),w=way(s),half=(d:number)=>{const a=l.at(s-.5,d),c=l.at(s+.5,d);return aisle/2/hypot(c[0]-a[0],c[2]-a[2])},q=(t:number,d:number,h:number):P3=>up(l.at(s+t*half(d),d),h)
  if(j<rows-1){const d0=D(j)+back/2,d1=D(j+1)+.02,h=y+o.up/2;b.quad(step,q(-1,d0,y),q(1,d0,y),q(1,d0,h),q(-1,d0,h),w);b.quad(step,q(-1,d0,h),q(1,d0,h),q(1,d1,h),q(-1,d1,h),w);if(!low)b.quad(paint('precast',0xe8dca8),q(-.96,d0+.02,h+.006),q(.96,d0+.02,h+.006),q(.96,d0+.075,h+.006),q(-.96,d0+.075,h+.006),w)}
  if(!low){
   b.quad(paint('precast',0xe8dca8),q(-.96,D(j)+.03,y+.006),q(.96,D(j)+.03,y+.006),q(.96,D(j)+.085,y+.006),q(-.96,D(j)+.085,y+.006),w)
   const f=k.print.face('row'+j,44,32,words(String(j+1),'#d8d4c8','#22303a','700',.8));k.print.quad(q(-.9,D(j)-.006,y-o.up*.78),q(-.56,D(j)-.006,y-o.up*.78),q(-.56,D(j)-.006,y-o.up*.2),q(-.9,D(j)-.006,y-o.up*.2),f)
   if(j%4===0&&j+2<rows){const e=min(rows-1,j+3),A=up(l.at(s,D(j)+.2),y),B=up(l.at(s,D(e)+.2),Y(e));b.pipe(P.zinc(),[A,up(A,y+.93),up(B,Y(e)+.93),B],.022,6)}
  }
 }
 // The curb that keeps the lawn from the front row, and the tubes on it.
 if(o.curb){
  const top=o.y+o.curb,d=o.d-.12,t=.11
  for(let i=0;i<n;i++){
   const a=S[i]+.006,c=S[i+1]-.006,w=way((a+c)/2),q=(s:number,e:number,y:number)=>up(l.at(s,e),y)
   if(!low){const v=1+.16*(lot([a,1,c],3)-.6);b.hue=[v,v,v*.99]}
   b.quad(wall,q(a,d-t,-.1),q(c,d-t,-.1),q(c,d-t,top),q(a,d-t,top),w);b.quad(wall,q(c,d+t,o.y),q(a,d+t,o.y),q(a,d+t,top),q(c,d+t,top),w);b.hue=undefined
   b.quad(P.precast(),q(a,d-t-.03,top+.05),q(c,d-t-.03,top+.05),q(c,d+t+.03,top+.05),q(a,d+t+.03,top+.05),w);b.quad(P.precast(),q(a,d-t-.03,top),q(c,d-t-.03,top),q(c,d-t-.03,top+.05),q(a,d-t-.03,top+.05),w)
  }
  tubes(k,l,o.from,o.to,d,top+.05,.78,2)
 }
}
// Tubes on posts along the line: `rows` of them under the one to hold.
export function tubes(k:Work,l:Line,from:number,to:number,d:number,y:number,h:number,rows:number,every=1.6){
 const {b,low}=k,n=max(1,round((to-from)/every)),z=P.zinc(),at=(i:number,v:number)=>up(l.at(from+(to-from)*i/n,d),y+v)
 for(let i=0;i<=n;i++){b.pipe(z,[at(i,0),at(i,h)],.022,low?4:6);if(!low){const p=at(i,.008);b.slab(z,p[0],p[1],p[2],.12,.016,.12,'b')}}
 const m=low?2:1,line=(v:number,r:number,sides:number)=>b.pipe(z,Array.from({length:Math.ceil(n/m)+1},(_,i)=>at(min(n,i*m),v)),r,sides)
 line(h,.026,low?4:6);for(let j=1;j<=rows;j++)line(h*j/(rows+1),.012,low?3:4)
}
