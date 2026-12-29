// The row of houses at the corner of Baron-Voght-Straße, seven under one ridge (footprints: OpenStreetMap, ways 77a to 77g). They show over the
// wall of the Derby from the big stand (photographs 0047, 0090, 2176): brick below, a steep roof of orange tiles that comes down to the lintel,
// and out of every roof a white loggia of boards with a low roof of grey metal.
import type {P3} from '../body'
import {courses,Face} from '../joinery'
import {downpipe,lot} from '../lived'
import {P} from '../parts'
import {paint} from '../surfaces'
import {rooms} from './bits'
import type {Works} from './works'
const {round,sin}=Math
export function loggias(k:Works,at:P3,yaw:number,n=7,wide=7.74){
 const {b,low}=k,f=new Face(b,at[0],at[1],at[2],yaw),deep=12.4,brick=paint('brick',0x9a5542),W=paint('timber',0xe9e8e4),ribs=paint('sheet',0xe4e4e1),metal=paint('steel',0x8d959b),tiles=[0xb2563d,0xad5139,0xb75c42].map(c=>paint('tile',c)),step=low?.9:.36,wall=paint('render',0xe2e0da)
 for(let i=0;i<n;i++){
  // No two of them stand quite level: the street climbs a little, and the builder set every second one back.
  const u0=i*wide,u1=u0+wide,o=-.55*(i%2)-.2*sin(i*2.3),y=.16*i+(i%3===1?.3:0),eave=2.75+y,F=.5+o,mid=-deep/2+o,top=eave+6.7,k_=(top-eave)/(F-mid),R=(z:number)=>eave+(F-z)*k_,r=(j:number)=>lot([i*13,j,7],3)
  f.box(brick,u0,u1,0,eave,-deep+o,o,'b')
  // The loggia: a floor on posts, a rail of white slats, doors of glass behind it, one of them mostly behind its curtain. The roof stops
  // where it stands and goes on above it.
  const a=u0+1.35+.25*r(1),c=u1-.42,fl=2.95+y,h=2.55,front=1.15+o,back=-1.45+o,H=fl+h,z=F-(H+.55-eave)/k_
  for(const [p,q,z0] of [[u0,a,F],[c,u1,F],[a,c,z]] as const)courses(b,tiles,f.at(p,R(z0),z0),f.at(q,R(z0),z0),f.at(q,top,mid),f.at(p,top,mid),step)
  courses(b,tiles,f.at(u1,eave,-deep+o-.5),f.at(u0,eave,-deep+o-.5),f.at(u0,top,mid),f.at(u1,top,mid),low?1.2:.6)
  b.bar(tiles[0]!,f.at(u0,top+.06,mid),f.at(u1,top+.06,mid),.26,.16);f.box(metal,u0,u1,eave-.12,eave+.02,F-.02,F+.12,'')
  // The walls between the houses go up through the roof and are covered with metal.
  for(const u of i?[u1]:[u0,u1]){b.bar(metal,f.at(u,eave+.08,F+.06),f.at(u,top+.16,mid),.36,.22,false);b.bar(metal,f.at(u,eave+.08,-deep+o-.5),f.at(u,top+.16,mid),.36,.22,false)}
  for(const [u,s] of [[u0,-1],[u1,1]] as const){const A=f.at(u,eave,F-.02),B=f.at(u,eave,-deep+o-.48),C=f.at(u,top,mid);s<0?b.tri(brick,B,A,C):b.tri(brick,A,B,C)}
  f.box(W,a,c,fl-.22,fl,back,front,'');f.box(wall,a+.1,c-.1,fl,H,back-.2,back,'k')
  const bays=round((c-a)/1.16);for(let j=0;j<bays;j++){const p=a+.12+(c-a-.24)*j/bays,q=a+.12+(c-a-.24)*(j+1)/bays;r(j+4)<.18?f.boards(W,p,q,fl,H-.1,back+.02,.14):rooms(k,f,p,q,fl+.02,h-.32,back+.03,2,0xe8e7e2,.10,r(j+9)<.45?0x93867b:0x39444a)}
  const posts=low?3:5;for(let j=0;j<=posts;j++){const u=a+.1+(c-a-.2)*j/posts;f.box(W,u-.085,u+.085,j%2?fl:0,H-.05,front-.17,front,'tb')}
  f.box(W,a,c,H-.30,H,front-.16,front+.02,'');f.box(W,a,c,fl+.92,fl+1.0,front-.10,front-.02,'');f.box(W,a,c,fl+.10,fl+.16,front-.09,front-.03,'')
  if(low)f.sheet(ribs,a,fl+.16,c,fl+.92,front-.06);else for(let u=a+.16;u<c-.05;u+=.115)f.box(W,u-.022,u+.022,fl+.16,fl+.92,front-.085,front-.045,'tb')
  // Its roof runs back until it meets the tiles, and its cheeks are boarded.
  b.quad(metal,f.at(a-.25,H,front+.28),f.at(c+.2,H,front+.28),f.at(c+.2,H+.55,z),f.at(a-.25,H+.55,z));f.box(metal,a-.25,c+.2,H-.10,H+.02,front+.24,front+.30,'')
  if(!low)for(let u=a+.3;u<c;u+=.62)b.bar(metal,f.at(u,H+.02,front+.28),f.at(u,H+.57,z),.035,.05,false)
  for(const [u,s] of [[a,-1],[c,1]] as const){for(let j=0;j<(low?1:5);j++){const m=low?1:5,A=front-1.1+(z-front+1.1)*j/m,B=front-1.1+(z-front+1.1)*(j+1)/m,T=(q:number)=>H+.12+.38*(front-1.1-q)/(front-1.1-z),L=(q:number)=>Math.max(fl,R(q)-.1);b.leaf(W,f.at(u+s*.03,L(A),A),f.at(u+s*.03,L(B),B),f.at(u+s*.03,T(B),B),f.at(u+s*.03,T(A),A))}}
  // Below, in the shade of it, the window of the living room and the door.
  rooms(k,f,a+.4,c-1.5,.45,1.95,o+.04,1.3,0xe8e7e2,.10);f.box(paint('timber',i%2?0x3b5a4a:0x5b4636),c-1.2,c-.25,.05,2.2,o,o+.07,'');rooms(k,f,u0+.35,a-.15,.9,1.2,o+.04,2,0xe8e7e2,.09)
  // Skylights where somebody has a room under the tiles, and a chimney of brick with a collar of lead.
  for(let j=0;j<2;j++)if(r(j+20)<.75){const u=u0+1.6+3.4*j+.8*r(j+22),z0=F-(R(0)+3.5-eave)/k_,z1=z0-.9;b.quad(paint('glass',0x2b3338),f.at(u,R(z0)+.12,z0),f.at(u+.8,R(z0)+.12,z0),f.at(u+.8,R(z1)+.12,z1),f.at(u,R(z1)+.12,z1));for(const e of [u,u+.8])b.bar(metal,f.at(e,R(z0)+.1,z0),f.at(e,R(z1)+.1,z1),.08,.12,false)}
  if(i%2===0||r(30)<.4){const u=u0+4.4+1.2*r(31),q=f.at(u,0,mid+.9);b.slab(brick,q[0],top-.1,q[2],1.35,2.3,.62,'b');b.slab(P.precast(),q[0],top+1.1,q[2],1.5,.12,.76,'');for(const e of [-.35,.3])b.pipe(paint('tile',0x9c4a34),[f.at(u+e,top+1.1,mid+.9),f.at(u+e,top+1.5,mid+.9)],.12,low?5:8);f.box(metal,u-.8,u+.8,top-1.05,top-.75,mid+.4,mid+1.35,'')}
   if(!low)downpipe(f,u0+.28,0,eave-.1,o+.02,metal)
 }
}
