// The bridge to the other shore.
import {part,Site,type Kit} from './kit'

const {sin,cos,max,hypot,atan2,PI}=Math
const A=[464.1,-524],C=[725.9,-225.1]
export const span={A,C,l:hypot(C[0]-A[0],C[1]-A[1]),deck:41,top:84,half:13}
const {l,deck,top,half}=span
const site=(k:Kit)=>new Site(k,A[0],A[1],atan2(-(C[1]-A[1])/l,(C[0]-A[0])/l),'bridge')
// Height of the cable u metres from the first tower.
export const sag=(u:number)=>max(deck+3,u<0?deck+4+(top-deck-4)*((u+290)/290)**2:u>l?deck+4+(top-deck-4)*(max(0,l+250-u)/250)**2:deck+5+(top-deck-5)*(2*u/l-1)**2)
export const onBridge=(k:Kit,u:number,y:number,o:number)=>site(k).at(u,y,o)
// Two towers of granite with pointed arches, a truss between them, four cables and their stays.
export function bridge(k:Kit,low:boolean){
 const s=site(k),S=k.skin({form:4,wall:0x9c8a72,trim:0x8a7a64,storey:2.6,bay:3,wide:2,tall:2,aged:1,flood:[deck+1,40,.62,3.0]}),D=k.skin({form:4,wall:0x7f7263,storey:4,bay:4,wide:2,tall:2,aged:.8,flood:[deck-3,12,.18,3.4]}),steel=0x857868,wire=0xb1ada2
 for(const u of [0,l]){
  s.box(u-7.6,u+7.6,-half-6,half+6,-3,8,S);s.box(u-6.4,u+6.4,-half-4.4,half+4.4,8,deck-4,S);s.box(u-5.4,u+5.4,-half-3.4,half+3.4,deck-4,top-5,S)
  // Buttresses run up the corners, and each ledge throws a line of shade.
  for(const e of [-1,1]){s.box(u+e*4.4-1.5,u+e*4.4+1.5,half+3.2,half+4.4,8,top-9,S);s.box(u-1.5,u+1.5,half+3.2,half+4,8,top-9,S)}
  for(const [y,o,h] of [[8,.9,1.2],[deck-5.4,.7,1.4],[deck+7,.4,.9],[top-9,.8,1.5],[top-5,1.6,2.4],[top-2.6,.9,2.6]])s.box(u-5.4-o,u+5.4+o,-half-3.4-o,half+3.4+o,y,y+h,S,part.plain,0xa8967c)
  // The arches are black gaps in the faces along the road.
  for(const e of [-1,1])for(const o of [-half/2,half/2]){const n=low?4:7,q=(t:number):[number,number]=>[o-3.4*cos(t),deck+19+11*sin(t)**.8],p=[[o-3.4,deck+1],...Array.from({length:n+1},(_,i)=>q(PI*i/n)),[o+3.4,deck+1]].map(([w,y])=>s.at(u+e*5.46,y,w));for(let i=1;i<p.length-1;i++){k.wall([p[0],p[i],p[i+1]],S,part.plain,0x15110e);k.wall([p[0],p[i+1],p[i]],S,part.plain,0x15110e)}}
 }
 // The road in its truss.
 for(const [a,b] of [[-352,l+290]])for(const o of [half,-half]){s.box(a,b,o-.4,o+.4,deck-2.3,deck-.6,D,part.plain,steel);s.box(a,b,o-.3,o+.3,deck+4.4,deck+5,D,part.plain,steel);if(o>0||!low)for(let u=a,i=0;u<b;u+=low?12:6,i++){s.strut([u,deck-.6,o],[u,deck+4.4,o],.2,D,steel);s.strut([u,i%2?deck-.6:deck+4.4,o],[u+(low?12:6),i%2?deck+4.4:deck-.6,o],.16,D,steel)}}
 s.box(-352,l+290,-half,half,deck-1.4,deck-.5,D,part.plain,0x4c453d)
 for(const o of [half,-half]){
  const n=low?26:64;for(let i=0;i<n;i++){const a=-290+(l+540)*i/n,b=-290+(l+540)*(i+1)/n;s.strut([a,sag(a),o],[b,sag(b),o],.55,D,wire)}
  if(o>0||!low)for(let u=-280;u<l+240;u+=low?18:6)if(Math.abs(u)>7&&Math.abs(u-l)>7)s.strut([u,deck+4,o],[u,sag(u),o],.13,D,wire)
  for(const t of [0,l])for(let i=1;i<(low?6:14);i++)for(const e of [-1,1])s.strut([t,top-7,o],[t+e*i*10,deck+4,o],.13,D,wire)
 }
 // Anchorages with an arch for the street, and the ramp down into the town.
 for(const u of [-301,l+272]){s.box(u-19,u+19,-half-4,half+4,-2,deck-1,S);s.box(u-20,u+20,-half-5,half+5,deck-5,deck-3.4,S,part.plain,0xa8967c);for(const e of [-9,0,9])s.lump(u+e-2.6,u+e+2.6,half+4,half+4.15,1,deck*.55,S,0x1d1916)}
 s.box(-352,-338,-half+2,half-2,-2,deck-2.2,S)
}
