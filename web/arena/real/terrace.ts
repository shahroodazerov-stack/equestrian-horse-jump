// Stone steps, garden walls, balustrades and rails that follow a line on the ground: a rail, a hedge,
// the bend of a walk. Everything is written into the Body of the place (web/arena/body.ts).
//
//   const w=walk([[x,z],...],closed)            a line, rounded at its corners; w.at(s,out) and w.way(s)
//   sweep(b,stone,w,s0,s1,[[out,y],...])        the same section all along it: a wall, a kerb, a coping
//   steps(b,w,{from,to,out,rows,rise,go,...})   seats of stone, block by block, each a little out of line
//   crossRail, ironRail, balustrade, ballPost
//
// `out` is metres to the left of someone who walks along the line, for the outline of a ring that
// is away from the ring. y is metres of the world, or above `ground` where one is given.
import type * as T from 'three'
import {rand} from '../../mesh'
import {Body,type P3} from '../body'
import {paint} from '../surfaces'

const {hypot,max,min,round,floor,PI,sin,cos,atan2}=Math
export type Spot=readonly [number,number]
export type Walk={length:number,closed:boolean,at:(s:number,out?:number)=>[number,number],
 // Along the line and out of it, both of length 1, and the turn that looks out.
 way:(s:number)=>{along:Spot,out:Spot,yaw:number},near:(x:number,z:number)=>{s:number,out:number}}
export function walk(line:readonly Spot[],closed=false):Walk{
 const n=line.length,m=closed?n:n-1,long=Array.from({length:m},(_,i)=>hypot(line[(i+1)%n][0]-line[i][0],line[(i+1)%n][1]-line[i][1])),from:number[]=[0];for(const l of long)from.push(from[from.length-1]+l)
 const length=from[m],dir=long.map((l,i)=>[(line[(i+1)%n][0]-line[i][0])/l,(line[(i+1)%n][1]-line[i][1])/l] as Spot)
 // At a corner the way is the mean of both sides, and in between it turns evenly.
 const corner=Array.from({length:n},(_,i)=>{const a=dir[closed?(i+m-1)%m:max(0,i-1)],b=dir[min(i,m-1)],x=a[0]+b[0],z=a[1]+b[1],l=hypot(x,z)||1;return [x/l,z/l] as Spot})
 const place=(s:number)=>{if(closed)s=((s%length)+length)%length;let i=0;while(i<m-1&&s>from[i+1])i++;return {i,t:max(0,min(1,(s-from[i])/long[i])),over:closed?0:s<0?s:s>length?s-length:0}}
 const way=(s:number)=>{const {i,t}=place(s),a=corner[i],b=corner[(i+1)%n],x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,l=hypot(x,z)||1,along:Spot=[x/l,z/l],out:Spot=[z/l,-x/l];return {along,out,yaw:atan2(out[0],out[1])}}
 const at=(s:number,o=0):[number,number]=>{const {i,t,over}=place(s),a=line[i],b=line[(i+1)%n],w=way(s);return [a[0]+(b[0]-a[0])*t+dir[i][0]*over+w.out[0]*o,a[1]+(b[1]-a[1])*t+dir[i][1]*over+w.out[1]*o]}
 const near=(x:number,z:number)=>{let best=1e9,S=0,O=0;for(let i=0;i<m;i++){const a=line[i],d=dir[i],u=x-a[0],v=z-a[1],t=max(0,min(long[i],u*d[0]+v*d[1])),e=u-d[0]*t,f=v-d[1]*t,q=e*e+f*f;if(q<best){best=q;S=from[i]+t;O=Math.sqrt(q)*(e*d[1]-f*d[0]<0?-1:1)}}return {s:S,out:O}}
 return {length,closed,at,way,near}
}
// Stations no further apart than `step`, closer where the line bends.
const stops=(w:Walk,s0:number,s1:number,step:number)=>{
 const list=[s0];let s=s0;while(s<s1-.01){const a=w.way(s).along;let d=min(step,s1-s);for(let k=0;k<5;k++){const b=w.way(s+d).along;if(a[0]*b[0]+a[1]*b[1]>.996)break;d=max(.5,d*.6)}s+=min(d,s1-s);list.push(s)}
 return list
}
type Height=number|((x:number,z:number)=>number)
const level=(g:Height|undefined,x:number,z:number)=>g===undefined?0:typeof g==='number'?g:g(x,z)
// The section runs from the foot on the side of the ring up, over the top and down behind.
export function sweep(b:Body,m:T.Material,w:Walk,s0:number,s1:number,section:readonly Spot[],o:{step?:number,ground?:Height,ends?:boolean}={}){
 const rows=stops(w,s0,s1,o.step??4).map(s=>section.map(([d,y]):P3=>{const [x,z]=w.at(s,d);return [x,y+level(o.ground,x,z),z]}))
 for(let i=1;i<rows.length;i++)for(let k=1;k<section.length;k++)b.quad(m,rows[i-1][k-1],rows[i][k-1],rows[i][k],rows[i-1][k])
 if(o.ends!==false&&section.length>2)for(const [r,flip] of [[rows[0],0],[rows[rows.length-1],1]] as const)for(let k=2;k<r.length;k++)flip?b.tri(m,r[0],r[k],r[k-1]):b.tri(m,r[0],r[k-1],r[k])
}
export type Steps={from:number,to:number,out:number,rows:number,rise:number,go:number,y?:number,m?:T.Material,
 // How long the blocks are, how far they have settled in metres, and where a flight of small steps goes up through them.
 block?:number,worn?:number,low?:boolean,seed?:number,flights?:readonly number[],
 // Where the ground lies behind the last seat, when one can go round it: the back is walled up down to there.
 back?:Height,
 // What the risers are plastered with, where only the edge and the seat are of stone.
 face?:T.Material}
// Seats cut in stone. Nothing about them is straight any more: every block has sunk a little, and its nose is rubbed round.
export function steps(b:Body,w:Walk,o:Steps){
 const m=o.m??paint('stone',0xcdbd9f),r=rand(o.seed??71),worn=o.worn??.014,y0=o.y??0,long=o.block??2.1
 for(let i=0;i<o.rows;i++){
  const d=o.out+i*o.go,foot=y0+i*o.rise
  for(let s=o.from;s<o.to-.2;){
   const l=min(o.to-s,(o.low?2.2:1)*long*(.72+.56*r())),t=s+l,dy=(r()-.5)*2*worn,dd=(r()-.5)*2.4*worn,h=foot+o.rise+dy,k=.86+.2*r(),q=(e:number,f:number,y:number):P3=>{const [x,z]=w.at(e,f);return [x,y,z]}
   b.hue=[k,k*(.985+.02*r()),k*(.95+.05*r())]
   const j=o.low?0:.006,a=s+j,e=t-j,nose=.035
   // The riser, a rounded nose, the seat, and the end that shows where the next block has sunk.
   if(o.face){const E=h-.085,f=d+dd+.03,c=.88+.18*r();b.hue=[c,c*(.98+.02*r()),c*(.94+.06*r())];b.quad(o.face,q(s,f,foot-.05),q(t,f,foot-.05),q(t,f,E),q(s,f,E));b.hue=[k,k*(.985+.02*r()),k*(.95+.05*r())];b.quad(m,q(a,f,E),q(e,f,E),q(e,d+dd,E),q(a,d+dd,E));b.quad(m,q(a,d+dd,E),q(e,d+dd,E),q(e,d+dd,h-nose),q(a,d+dd,h-nose))}
   else b.quad(m,q(a,d+dd,foot-.05),q(e,d+dd,foot-.05),q(e,d+dd,h-nose),q(a,d+dd,h-nose))
   if(!o.low)b.quad(m,q(a,d+dd,h-nose),q(e,d+dd,h-nose),q(e,d+dd+nose,h),q(a,d+dd+nose,h))
   b.quad(m,q(a,d+dd+(o.low?0:nose),h),q(e,d+dd+(o.low?0:nose),h),q(e,d+o.go+.06,h-.012),q(a,d+o.go+.06,h-.012))
   if(!o.low){b.quad(m,q(e,d+dd,foot),q(e,d+o.go,foot),q(e,d+o.go,h-.01),q(e,d+dd,h-.02));b.quad(m,q(a,d+o.go,foot),q(a,d+dd,foot),q(a,d+dd,h-.02),q(a,d+o.go,h-.01))}
   if(o.back&&i===o.rows-1){const f=d+o.go+.05,ground=(e:number)=>{const [x,z]=w.at(e,f);return level(o.back,x,z)-.08};b.quad(m,q(e,f,ground(e)),q(a,f,ground(a)),q(a,f,h-.012),q(e,f,h-.012))}
   s=t
  }
 }
 b.hue=undefined
 // Two small steps to each high one, a metre and a half wide.
 for(const s of o.flights??[])for(let i=0;i<o.rows;i++){const d=o.out+i*o.go-.02,foot=y0+i*o.rise,h=foot+o.rise/2,q=(e:number,f:number,y:number):P3=>{const [x,z]=w.at(e,f);return [x,y,z]},a=s-.75,e=s+.75,k=.94+.1*r();b.hue=[k,k,k*.97]
  b.quad(m,q(a,d-.36,foot),q(e,d-.36,foot),q(e,d-.36,h),q(a,d-.36,h));b.quad(m,q(a,d-.36,h),q(e,d-.36,h),q(e,d+.02,h),q(a,d+.02,h));b.quad(m,q(e,d-.36,foot),q(e,d+.02,foot),q(e,d+.02,h),q(e,d-.36,h));b.quad(m,q(a,d+.02,foot),q(a,d-.36,foot),q(a,d-.36,h),q(a,d+.02,h));b.hue=undefined}
}
// Rough poles set crosswise between low posts, the fence of every Roman park.
export function crossRail(b:Body,w:Walk,s0:number,s1:number,o:{out:number,h?:number,every?:number,ground?:Height,m?:T.Material,low?:boolean,seed?:number}){
 const m=o.m??paint('timber',0x6b5236),r=rand(o.seed??5),h=o.h??.95,n=max(1,round((s1-s0)/(o.every??2.1))),p=(i:number,y:number):P3=>{const [x,z]=w.at(s0+(s1-s0)*i/n,o.out);return [x,y+level(o.ground,x,z),z]}
 const sides=o.low?4:6
 for(let i=0;i<=n;i++){const a=p(i,-.1),t=p(i,h+.06),q=(r()-.5)*.05;b.pipe(m,[a,[t[0]+q,t[1],t[2]-q]],.055,sides,.048,true)}
 for(let i=0;i<n;i++){const j=()=>(r()-.5)*.05;b.pipe(m,[p(i,h+j()),p(i+1,h+j())],.042,sides);b.pipe(m,[p(i,.14+j()),p(i+1,h-.1+j())],.034,sides);b.pipe(m,[p(i,h-.1+j()),p(i+1,.14+j())],.034,sides)}
}
// Flat iron: posts, a rail for the hand and thin bars or a cross below it.
export function ironRail(b:Body,w:Walk,s0:number,s1:number,o:{out:number,h?:number,every?:number,ground?:Height,m?:T.Material,low?:boolean,bars?:'cross'|'upright'|'lines'}){
 const m=o.m??paint('steel',0x24282a),h=o.h??1.05,n=max(1,round((s1-s0)/(o.every??1.9))),p=(i:number,y:number):P3=>{const [x,z]=w.at(s0+(s1-s0)*i/n,o.out);return [x,y+level(o.ground,x,z),z]}
 for(let i=0;i<=n;i++)b.bar(m,p(i,0),p(i,h),.045,.045,false)
 for(let i=0;i<n;i++){
  b.bar(m,p(i,h),p(i+1,h),.05,.035,false)
  if(o.low)continue
  if(o.bars==='upright'){const k=floor((s1-s0)/n/.12);b.bar(m,p(i,.1),p(i+1,.1),.03,.03,false);for(let j=1;j<k;j++)b.bar(m,p(i+j/k,.1),p(i+j/k,h),.014,.014,false)}
  else if(o.bars==='lines')for(let j=1;j<5;j++)b.bar(m,p(i,h*j/5),p(i+1,h*j/5),.012,.012,false)
  else{b.bar(m,p(i,.12),p(i+1,h-.05),.02,.02,false);b.bar(m,p(i,h-.05),p(i+1,.12),.02,.02,false)}
 }
}
const turned=[[.09,0],[.09,.06],[.05,.10],[.045,.16],[.095,.30],[.085,.40],[.045,.58],[.04,.64],[.075,.68],[.075,.74]]
// Balusters under a heavy rail, with a pier every few metres.
export function balustrade(b:Body,w:Walk,s0:number,s1:number,o:{out:number,ground?:Height,m?:T.Material,low?:boolean,pier?:number,gap?:number}){
 const m=o.m??paint('stone',0xd3c6ab),g=o.ground
 sweep(b,m,w,s0,s1,[[o.out-.16,0],[o.out-.16,.12],[o.out+.16,.12],[o.out+.16,0]],{ground:g});sweep(b,m,w,s0,s1,[[o.out-.13,.86],[o.out-.18,.90],[o.out-.18,1.0],[o.out+.18,1.0],[o.out+.18,.90],[o.out+.13,.86],[o.out-.13,.86]],{ground:g})
 const n=max(1,round((s1-s0)/(o.pier??3.6)))
 for(let i=0;i<=n;i++){const s=s0+(s1-s0)*i/n,[x,z]=w.at(s,o.out),y=level(g,x,z);pier(b,m,x,z,y,w.way(s).yaw,.42,1.06);if(i===n)break;const k=max(1,floor((s1-s0)/n/(o.gap??.27)));for(let j=1;j<k;j++){const [u,v]=w.at(s+(s1-s0)/n*j/k,o.out),Y=level(g,u,v);b.turn(m,u,v,turned.map(([r,h])=>[r,Y+.12+h]),o.low?5:8)}}
}
export function pier(b:Body,m:T.Material,x:number,z:number,y:number,yaw:number,w:number,h:number){
 const c=cos(yaw)*w/2,s=sin(yaw)*w/2,q=(i:number,j:number,k:number,Y:number):P3=>[x+(i*c+j*s)*k,Y,z+(j*c-i*s)*k]
 for(const [k,y0,y1] of [[1.12,y-.1,y+.1],[1,y+.1,y+h-.12],[1.2,y+h-.12,y+h]] as const){for(const [a,d] of [[[-1,1],[1,1]],[[1,1],[1,-1]],[[1,-1],[-1,-1]],[[-1,-1],[-1,1]]] as const)b.quad(m,q(a[0],a[1],k,y0),q(d[0],d[1],k,y0),q(d[0],d[1],k,y1),q(a[0],a[1],k,y1));b.quad(m,q(-1,1,k,y1),q(1,1,k,y1),q(1,-1,k,y1),q(-1,-1,k,y1))}
}
// A ball of travertine on a turned foot, at the end of a hedge or a flight of steps.
export function ballPost(b:Body,x:number,z:number,y:number,r:number,low:boolean,m=paint('stone',0xc9bda3)){
 b.turn(m,x,z,[[r*1.15,y-.1],[r*1.15,y+r*.55],[r*.95,y+r*.7],[r*.62,y+r*.95],[r*.7,y+r*1.35],[r*.92,y+r*1.5],[r*.92,y+r*1.62],[r*.5,y+r*1.78],[r*.42,y+r*1.9]],low?8:16)
 const n=low?5:9,c=y+r*2.86;b.turn(m,x,z,Array.from({length:n+1},(_,i)=>[r*sin(PI*i/n),c-r*cos(PI*i/n)]),low?8:18)
}
