// The bridge to the other shore, and the boats that pass under it.
import {luck,part,Site,type Kit} from './kit'

const {sin,cos,max,round,floor,hypot,atan2,PI}=Math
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
// Double-ended ferries: a green hull, decks of cream with every window lit, a bridge at both ends.
export function ferry(k:Kit,x:number,z:number,yaw:number,q:number,low:boolean){
 const s=new Site(k,x,z,yaw,'ferry'),L=29*q,W=7*q,sea=-1.1,cream=0xe9e2cc,hull=k.skin({form:4,wall:0x24483f,storey:2,bay:8,wide:2,tall:1.5,aged:.8})
 const f=k.skin({form:2,wall:cream,trim:0xd8d0b8,glass:0x24303a,shine:.1,storey:2.9,bay:2.3,wide:1.7,tall:1.25,sill:.95,reveal:.1,use:1,lit:.93,warm:3.1,power:1.25,blinds:.05,aged:.35})
 const rim=(e:number,n=low?8:14)=>Array.from({length:2*n},(_,i):[number,number]=>{const t=i<n?-1+2*i/n:1-2*(i-n)/n,w=W*(1-Math.abs(t)**5*.74)*e;return [t*L*e,i<n?w:-w]}),a=rim(.95),b=rim(1),c=rim(1.012)
 s.tube(a,b,sea-.5,sea+3.7,hull);s.tube(c,c,sea+3.7,sea+4.05,hull,part.plain,cream);s.tube(rim(1.004),rim(1.004),sea+.9,sea+1.15,hull,part.plain,0xb9a45e)
 // Storeys of the shader are counted from the water, so the decks lie on multiples of their height.
 ;[[.86,.94],[.80,.90],[.62,.78]].forEach(([u,w],j)=>{const y=2.9*(j+1);s.box(-L*u,L*u,-W*w,W*w,y,y+2.9,f);s.lump(-L*u-1,L*u+1,-W*w-.7,W*w+.7,y+2.9,y+3.05,hull,0x9a4a34);if(!low)for(let i=0,n=round(2*L*u/2.4);i<=n;i++)s.lump(-L*u+i*(2*L*u-.2)/n,-L*u+i*(2*L*u-.2)/n+.2,W*w+.45,W*w+.62,y+3.05,y+3.9,hull,0xe2dcc8);if(!low)s.strut([-L*u-.8,y+3.9,W*w+.6],[L*u+.8,y+3.9,W*w+.6],.05,hull,0xe2dcc8)})
 for(const e of [-1,1]){s.lump(e*L*.5-1.8,e*L*.5+1.8,-2.2,2.2,11.6,14.2,hull,cream);s.lump(e*L*.5-1.85,e*L*.5+1.85,-2.25,2.25,12.7,13.5,hull,0x1d262c);s.lump(e*L*.5-2.1,e*L*.5+2.1,-2.5,2.5,14.2,14.4,hull,0x9a4a34);s.lamp(e*L*.5,15.4,0,0xfff0d0,1.3);s.lamp(e*L*.97,4,0,e>0?0x46ff8a:0xff3a22,1.2,0,.8)}
 s.round(0,0,[[1.35*q,11.4],[1.25*q,16.8]],low?7:12,hull,0xd39b38);s.round(0,0,[[1.3*q,16],[1.28*q,17.4]],low?7:12,hull,0x1c1c1c);s.strut([-6,11.4,0],[-6,20.6,0],.09,hull,cream);s.lamp(-6,20.9,0,0xfff4dc,1.6)
 if(!low)for(let i=0;i<8;i++)s.lamp(-L*.8+i*L*.23,5.6+2.9*floor(3*luck(i,x)),W*.96,0xffd9a0,.6,0,.7)
}
