// Under the red house the rows are gone: three terraces of the same orange render climb up to it, with glass round them, white
// chairs, tables with a cloth to the ground and somebody who carries plates. A sheet of names on the walk below them, two flights
// down to the lawn. After the photograph of the first day of the show in June 2021 (web 0993), solved as a camera.
import {bent,degrees,facing,front,hash,rail} from './athens-plan'
import type {Signs} from './athens-signs'
import {Body,type P3} from './body'
import {clear} from './parts'
import {stamp} from './real/works'
import type {Stage} from './real/stage'
import type * as T from 'three'
import {paint} from './surfaces'

const {PI,sin,cos,max,round,floor}=Math
// Front edge, back edge, floor, floor below, and from where to where in degrees.
type Terrace={r0:number,r1:number,y:number,foot:number,blocks:readonly (readonly [number,number])[]}
export const terraces:readonly Terrace[]=[
 {r0:286.74,r1:290.59,y:8.12,foot:6.37,blocks:[[.40,2.62]]},
 {r0:290.59,r1:293.67,y:9.92,foot:8.24,blocks:[[-3.33,-1.76],[-1.46,-.12],[.20,2.80],[3.10,4.44],[4.78,6.32]]},
 {r0:293.67,r1:296.9,y:11.85,foot:9.92,blocks:[[-3.40,-1.80],[-1.50,-.14],[.18,2.84],[3.12,4.46],[4.82,6.40]]}]
export const onTerrace=(a:number,r:number)=>terraces.some(t=>r>t.r0-.1&&r<t.r1+.1&&t.blocks.some(([p,q])=>a>p-.12&&a<q+.12))||r>290.5&&a>-3.35&&a<6.35&&terraces[1].blocks.some(([p,q])=>a>p-.12&&a<q+.12)
export function terracesOf(s:Stage,b:Body,panes:T.Group,q:Signs){
 const {low}=s,red=paint('render',0xd25c08),deck=paint('concrete',0xa09a90),post=paint('steel',0xeceee9),tops:[number,number,number,number,number?][]=[],yellow:[number,number,number,number,number?][]=[],seats:[number,number,number,number,number?][]=[]
 for(const [k,t] of terraces.entries())for(const [i,[p,c]] of t.blocks.entries()){
  const L=(c-p)*PI/180*t.r0,n=max(1,round(L/(low?6:2.6))),P=(u:number,y:number,r:number)=>bent(p+(c-p)*u,y,r)
  for(let j=0;j<n;j++){const u=j/n,v=(j+1)/n,g=.93+.12*hash(j+7*i,k);b.hue=[g,g,g];b.quad(red,P(u,t.foot-.05,t.r0),P(v,t.foot-.05,t.r0),P(v,t.y,t.r0),P(u,t.y,t.r0),[1,0,0]);b.hue=undefined;b.quad(deck,P(u,t.y,t.r0),P(v,t.y,t.r0),P(v,t.y,t.r1),P(u,t.y,t.r1))}
  // The sides follow the steps down.
  b.quad(red,P(0,t.foot-.05,t.r1),P(0,t.foot-.05,t.r0),P(0,t.y,t.r0),P(0,t.y,t.r1),[1,0,0]);b.quad(red,P(1,t.foot-.05,t.r0),P(1,t.foot-.05,t.r1),P(1,t.y,t.r1),P(1,t.y,t.r0),[1,0,0])
  // Sheets of glass in clips between square posts, and round the corners a yard back.
  const m=max(2,round(L/1.28)),r=t.r0+.07,w=L/m;for(let j=0;j<=m;j++){const o=P(j/m,t.y,r);b.slab(post,o[0],o[1]+.55,o[2],.065,1.14,.065,'')}
  for(let j=0;j<m;j++){const o=P((j+.5)/m,t.y+.60,r);clear(panes,o[0],o[1],o[2],w-.10,.92,facing(p+(c-p)*(j+.5)/m))}
  for(const u of [0,1])for(const e of [1.1,2.2]){const o=P(u,t.y,r+e);b.slab(post,o[0],o[1]+.55,o[2],.05,1.12,.05,'');const h=P(u,t.y+.60,r+e-.55);clear(panes,h[0],h[1],h[2],1,.92,facing(p)+PI/2)}
  // ---- tables: one row of them, more where the bar is not
  const bar=k>0&&i===2,count=max(2,round(L/2.35)),deep=(t.r1-t.r0)
  for(let j=0;j<count;j++){const h=(e:number)=>hash(j*3+i*17+e,k*5+2),u=(j+.5+.16*(h(1)-.5))/count,R=t.r0+deep*(.42+.14*(h(2)-.5)),[x,,z]=P(u,t.y,R),turn=facing(p+(c-p)*u);if(bar&&j===(k===1?1:3))continue
   (h(3)<.42?yellow:tops).push([x,t.y,z,h(4)*2,1.1]);const at=(g:number,d:number)=>[x+d*sin(turn+g),z+d*cos(turn+g)] as const
   for(const [e,g] of [-2.5,-1.45,1.5,2.45,3.14].entries()){if(h(5+e)<.16)continue;const d=.92+.12*h(11+e),[X,Z]=at(g,d);seats.push([X,t.y,Z,turn+g+PI+.3*(h(17+e)-.5)])
    if(h(23+e)<.86)s.guests.push({x:X,y:t.y,z:Z,yaw:turn+g+PI+(h(3)<.6?-.5*Math.sign(g)*h(29+e):0),size:.92+.14*h(31+e),width:.88+.16*h(37+e),kind:floor(8*h(41+e)),shirt:floor(3*h(43+e)),phase:6.28*h(47+e),lean:0,shade:shadeOf(s,.86)-.15*h(53+e),row:0,seated:true})}
   // Somebody is always up: at the glass with a drink, or on the way with a tray.
   if(h(59)<.62){const [X,,Z]=P(u+.36/count,t.y,t.r0+(h(61)<.5?.45:deep-.6));s.guests.push({x:X,y:t.y,z:Z,yaw:turn+(h(61)<.5?.5*(h(67)-.5):2.4*(h(67)-.5)),size:.93+.13*h(71),width:.92,kind:floor(8*h(73)),shirt:floor(3*h(79)),phase:6.28*h(83),lean:0,shade:shadeOf(s,.86),row:0,seated:false})}}
  // The counter: a table as long as three, white cloth to the ground, buckets and boxes on it.
  if(bar){const u=k===1?.32:.70,[x,,z]=P(u,t.y,t.r1-.9),yaw=facing(p+(c-p)*u),cl=paint('render',0xc9c7c0),e=(o:number):P3=>[x+o*cos(yaw),t.y+.5,z-o*sin(yaw)];b.bar(cl,e(-1.9),e(1.9),.72,1,false);for(let j=0;j<7;j++){const [X,,Z]=e(-1.6+.52*j),v=hash(j,k+3);v<.4?b.turn(paint('zinc',0xb9bdbd),X,Z,[[.10,t.y+1],[.14,t.y+1.26],[.12,t.y+1.27],[.09,t.y+1.05]],low?5:9):b.slab(paint('timber',v<.7?0x7a5a3a:0x4c4a46),X,t.y+1.12,Z,.34,.24,.26,'b')}}
 }
 const dim=()=>s.night?.75:s.evening?.5:.36,laid=(at:typeof tops,c:number)=>stamp(s,'Tables on the terraces',k=>k.turn(paint('render',c),0,0,[[.64,.02],[.60,.40],[.61,.73],[.59,.75],[0,.752]],low?8:16),at,{cast:false,open:dim})
 laid(tops,0xd9d6cd);laid(yellow,0xb8984a)
 stamp(s,'Chairs on the terraces',k=>{const m=paint('fibre',0xe6e5df);k.slab(m,0,.45,0,.40,.035,.40,'');for(const u of [-.17,.17]){k.slab(m,u,.46,-.185,.03,.92,.03,'b');k.slab(m,u,.22,.18,.03,.45,.03,'tb');if(!low)k.slab(m,u*.4,.68,-.19,.02,.40,.02,'tb')}for(const y of [.88,.62])k.slab(m,0,y,-.19,.36,.05,.022,'')},seats,{cast:false,open:dim})
 // ---- narrow navy cloths at both ends of the lowest terrace, the wall of names on the walk
 {const t=terraces[0],[p,c]=t.blocks[0],w=degrees(.44,t.r0);for(const a of [p+.02,c-.02-w]){const v=(o:number,y:number)=>bent(a+o,y,t.r0-.03);q.print.quad(v(w,6.45),v(w,8.05),v(0,8.05),v(0,6.45),q.face('navy'))}}
 {const a0=.96,a1=1.96,R=284.6,v=(a:number,y:number)=>bent(a,y,R),dark=paint('canvas',0x1a2444);b.quad(dark,v(a0,4.5),v(a1,4.5),v(a1,6.5),v(a0,6.5),[1,0,0]);b.quad(dark,v(a1,4.5),v(a0,4.5),v(a0,6.5),v(a1,6.5),[1,0,0]);for(const [j,y] of [4.72,5.32,5.92].entries())for(let i=0;i<2;i++){const e=a0+.03+(a1-a0-.06)*(i+(j%2?.06:0))/2.06;q.one(bent(e,y,R-.02),bent(e+.44,y,R-.02),.46,(i+j)%2?'navy':'purple')}}
 // ---- two flights down to the lawn that meet in the middle
 {const step=paint('concrete',0xb7b1a4),white=paint('render',0xe4e6e4),line=paint('zinc',0xc2c6c6),mid=1.5,far=degrees(2.6,273.8),land=degrees(.7,273.8),n=low?5:9
  for(const o of [-1,1]){for(let j=0;j<n;j++){const y=1.5*(j+1)/(n+1),u=mid+o*(land+(far-land)*j/n),v=mid+o*(land+(far-land)*(j+1)/n),[p,c]=o>0?[u,v]:[v,u];b.quad(step,bent(p,y,273.2),bent(c,y,273.2),bent(c,y,274.4),bent(p,y,274.4));b.quad(white,bent(p,0,273.2),bent(c,0,273.2),bent(c,y,273.2),bent(p,y,273.2),[1,0,0]);const f=[bent(u,y-1.5/(n+1),273.2),bent(u,y-1.5/(n+1),274.4),bent(u,y,274.4),bent(u,y,273.2)] as const;o>0?b.quad(step,f[1],f[0],f[3],f[2]):b.quad(step,f[0],f[1],f[2],f[3])}
   for(const h of [.95,.5])b.pipe(line,[bent(mid+o*land,h,273.25),bent(mid+o*far,1.5+h,273.25)],.024,low?3:5);for(let j=0;j<4;j++){const u=mid+o*(land+(far-land)*j/3),y=1.5*j/3;b.pipe(line,[bent(u,y,273.25),bent(u,y+.95,273.25)],.022,low?3:5)}}}
}
// What the roof leaves of the light for whoever sits under it: a third by day, all of it once the lamps are on.
export const shadeOf=(s:Stage,k=1)=>s.night?.84*k*k:s.evening?.80*k:.36*k
// Boards on the lawn side of the rail before the middle of the stand, tied on with wire, no two at the same height.
export function boards(b:Body,q:Signs){
 const back=paint('fibre',0xc9cbc8),R=rail-.10;let z=-17.2;const list:readonly (readonly [string,number])[]=[['teal',3.7],['white',3.7],['navy',3.5],['navy',3.5],['',2.9],['navy',3.5],['navy',3.5],['purple',5.6],['taverna',3.7],['wine',3.5],['green',3.7],['oil',3.7]]
 for(const [i,[k,w]] of list.entries()){if(k){const g=(u:number,y:number,o=0)=>{const a=Math.asin((z+u+9.2)/R)*180/PI;return bent(a,y+.03*hash(i,3)-.015,R+o)},y0=.36,h=w*(k==='purple'?.142:.21);q.one(g(.03,y0),g(w-.03,y0),h,k);b.quad(back,g(w-.03,y0,.02),g(.03,y0,.02),g(.03,y0+h,.02),g(w-.03,y0+h,.02),[1,0,0])}z+=w}
}
