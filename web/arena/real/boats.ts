// Boats in a harbour or off a beach: open day boats under their covers, cabin cruisers, fly bridges,
// yachts of three decks and a few masts. Each kind is drawn once and moored many times.
import * as T from 'three'
import {Body,type P3} from '../body'
import {lot} from '../lived'
import {air,breeze} from '../planters-leaves'
import {paint,settle,structure} from '../surfaces'
import {group} from '../../mesh'
import type {Stage} from './stage'
import {aside} from './yard'

const {sin,cos,PI,hypot,max,min,abs,round}=Math
// x, z, where the bow points (0 is +z), kind, size, colour of the hull.
// `whole`: built to the last pane although it lies far out, because it lies there alone and everybody looks at it.
export type Berth={x:number,z:number,yaw:number,kind:number,size?:number,hull?:number,whole?:boolean}
export const gel=0xf3f3ef,navy=0x1c2a3f
// Stations from the stern to the stem: place along the boat, half beam at the deck, height of the deck,
// half beam and height of the chine, depth of the keel. z runs to the bow.
type Station=readonly [number,number,number,number,number,number]
export function hull(b:Body,s:readonly Station[],side:number,band:number|undefined,deck:number,low:boolean){
 const H=paint('steel',side),D=paint('fibre',deck),K=paint('steel',0x23303c),B=band===undefined?undefined:paint('steel',band)
 for(let i=1;i<s.length;i++){const p=s[i-1],q=s[i]
  for(const e of [-1,1]){
   const v=(o:Station,w:number,y:number):P3=>[e*w,y,o[0]],face=(m:ReturnType<typeof paint>,a:P3,c:P3,d:P3,g:P3)=>e>0?b.quad(m,a,c,d,g):b.quad(m,g,d,c,a)
   const mid=(o:Station,t:number):[number,number]=>[o[3]+(o[1]-o[3])*t**.7,o[4]+(o[2]-o[4])*t],k=B?.72:.55
   face(K,v(p,0,p[5]),v(p,p[3],p[4]),v(q,q[3],q[4]),v(q,0,q[5]))
   const [pw,py]=mid(p,k),[qw,qy]=mid(q,k)
   face(H,v(q,q[3],q[4]),v(p,p[3],p[4]),v(p,pw,py),v(q,qw,qy));face(B??H,v(q,qw,qy),v(p,pw,py),v(p,p[1],p[2]),v(q,q[1],q[2]))
   if(!low){const w=.05;face(D,v(q,q[1]+w,q[2]+.05),v(p,p[1]+w,p[2]+.05),v(p,max(0,p[1]-.12),p[2]+.05),v(q,max(0,q[1]-.12),q[2]+.05));face(D,v(q,q[1],q[2]-.05),v(p,p[1],p[2]-.05),v(p,p[1]+w,p[2]+.05),v(q,q[1]+w,q[2]+.05))}
  }
  b.quad(D,[-q[1],q[2],q[0]],[q[1],q[2],q[0]],[p[1],p[2],p[0]],[-p[1],p[2],p[0]])
 }
 const o=s[0];b.quad(H,[o[1],o[2],o[0]],[o[3],o[4],o[0]],[-o[3],o[4],o[0]],[-o[1],o[2],o[0]])
}
// A house on the deck: foot and head as [z of its back, z of its front, half width], and a band of dark glass round it.
export function house(b:Body,y0:number,y1:number,foot:readonly [number,number,number],head:readonly [number,number,number],glass:readonly [number,number]|undefined,c=gel,pane=0x141b22){
 const M=paint('steel',c),G=paint('glass',pane),at=(t:number)=>[0,1,2].map(i=>foot[i]+(head[i]-foot[i])*t),cuts=glass?[0,glass[0],glass[1],1]:[0,1]
 const nose=(q:readonly number[]):P3[]=>[[-q[2],0,q[0]],[-q[2],0,q[1]-q[2]*.55],[-q[2]*.55,0,q[1]],[q[2]*.55,0,q[1]],[q[2],0,q[1]-q[2]*.55],[q[2],0,q[0]]]
 for(let j=1;j<cuts.length;j++){const A=nose(at(cuts[j-1])),C=nose(at(cuts[j])),a=y0+(y1-y0)*cuts[j-1],c=y0+(y1-y0)*cuts[j];for(let i=0;i<6;i++){const n=(i+1)%6;b.quad(j===2&&glass?G:M,[A[i][0],a,A[i][2]],[A[n][0],a,A[n][2]],[C[n][0],c,C[n][2]],[C[i][0],c,C[i][2]])}}
 const R=nose(head);for(let i=1;i<5;i++)b.tri(M,[R[0][0],y1,R[0][2]],[R[i][0],y1,R[i][2]],[R[i+1][0],y1,R[i+1][2]])
}
export const rail=(b:Body,s:readonly Station[],from:number,h:number,low:boolean)=>{const m=paint('zinc',0xd5dadb),q=s.filter(o=>o[0]>=from);if(low||q.length<2)return;for(const e of [-1,1]){b.pipe(m,q.map(o=>[e*max(.02,o[1]-.07),o[2]+h,o[0]] as P3),.017,4);for(const o of q)b.pipe(m,[[e*max(.02,o[1]-.07),o[2],o[0]],[e*max(.02,o[1]-.07),o[2]+h,o[0]]],.014,3)}}
// A cover laced over a cockpit, high in the middle.
function cover(b:Body,z0:number,z1:number,w:number,y:number,rise:number,c:number){const m=paint('canvas',c),n=4,h=(t:number)=>rise*(.35+.65*sin(PI*min(1,t*1.15)));for(let i=0;i<n;i++){const a=i/n,e=(i+1)/n,A=z0+(z1-z0)*a,C=z0+(z1-z0)*e,u=(t:number)=>w*(1-.35*t*t);for(const s of [-1,1]){const p:P3[]=[[s*u(a),y,A],[0,y+h(a),A],[0,y+h(e),C],[s*u(e),y,C]];s>0?b.quad(m,p[0],p[1],p[2],p[3]):b.quad(m,p[3],p[2],p[1],p[0])}}
 b.tri(m,[-w,y,z0],[0,y+h(0),z0],[w,y,z0])}
export const form=(L:number,B:number,F:number):Station[]=>[[-.5,.86,.82,.74,.06,-.22],[-.28,.98,.84,.84,.05,-.30],[-.02,1,.88,.84,.06,-.34],[.20,.92,.95,.70,.10,-.32],[.36,.68,1.04,.42,.20,-.24],[.46,.32,1.12,.13,.36,-.06],[.505,.03,1.17,.01,.62,.45]].map(([z,w,y,cw,cy,k])=>[z*L,w*B/2,y*F,cw*B/2,cy*F,k*F] as const)
// The plan of a deck: straight sides, and a front that closes in a curve. Points from the port quarter round the bow to the starboard one.
type Plan=readonly [number,number,number,number] // z of its back, z of its front, half width, length of the curve
const plan=([z0,z1,w,n]:Plan,sides:number,turn:number):[number,number][]=>{
 const out:[number,number][]=[];for(let i=0;i<sides;i++)out.push([-w,z0+(z1-n-z0)*i/sides]);for(let i=0;i<=turn;i++){const a=PI*i/turn;out.push([-w*cos(a),z1-n+n*sin(a)**.8])}for(let i=sides-1;i>=0;i--)out.push([w,z0+(z1-n-z0)*i/sides]);return out}
// One storey: a wall that leans in to its head, and in every bay of it a pane of its own between white posts.
function storey(b:Body,y0:number,y1:number,foot:Plan,head:Plan,bays:number,pane:readonly [number,number],low:boolean,slit=.09,glass=0x10161c){
 const M=paint('steel',gel),G=paint('glass',glass),A=plan(foot,bays,low?4:8),C=plan(head,bays,low?4:8),p=(i:number,u:number,t:number,o=0):P3=>{const q=(k:0|1)=>{const a=A[i][k]+(A[i+1][k]-A[i][k])*u,c=C[i][k]+(C[i+1][k]-C[i][k])*u;return a+(c-a)*t},x=q(0),z=q(1),n=hypot(A[i+1][1]-A[i][1],A[i+1][0]-A[i][0])||1;return [x-o*(A[i+1][1]-A[i][1])/n,y0+(y1-y0)*t,z+o*(A[i+1][0]-A[i][0])/n]}
 for(let i=0;i<A.length-1;i++){const [v0,v1]=pane,a=slit,c=1-slit,q=(m:ReturnType<typeof paint>,u0:number,u1:number,t0:number,t1:number,o=0)=>b.quad(m,p(i,u0,t0,o),p(i,u1,t0,o),p(i,u1,t1,o),p(i,u0,t1,o))
  q(M,0,1,0,v0);q(M,0,1,v1,1);if(low){q(G,0,1,v0,v1);continue}q(M,0,a,v0,v1);q(M,c,1,v0,v1);q(G,a,c,v0,v1,-.05)
  b.quad(M,p(i,a,v0),p(i,c,v0),p(i,c,v0,-.05),p(i,a,v0,-.05))}
 const n=A.length-1;b.quad(M,[A[n][0],y0,A[n][1]],[A[0][0],y0,A[0][1]],[C[0][0],y1,C[0][1]],[C[n][0],y1,C[n][1]])
 if(!low)b.quad(G,[A[n][0]*.62,y0+.05,A[n][1]-.02],[A[0][0]*.62,y0+.05,A[0][1]-.02],[C[0][0]*.62,y0+(y1-y0)*.86,C[0][1]-.02],[C[n][0]*.62,y0+(y1-y0)*.86,C[n][1]-.02])
}
// A deck that stands out over the one below, laid with teak, white at its edge.
function shelf(b:Body,y:number,h:number,q:Plan,low:boolean,top:ReturnType<typeof paint>=paint('timber',0xb79a6e)){
 const M=paint('steel',gel),U=paint('steel',0xd9d8d2),A=plan(q,2,low?5:12),n=A.length,m=(q[0]+q[1])/2
 for(let i=0;i<n;i++){const a=A[i],c=A[(i+1)%n];b.quad(M,[a[0],y,a[1]],[c[0],y,c[1]],[c[0],y+h,c[1]],[a[0],y+h,a[1]]);b.tri(top,[0,y+h,m],[a[0],y+h,a[1]],[c[0],y+h,c[1]]);b.tri(U,[0,y,m],[c[0],y,c[1]],[a[0],y,a[1]])}
}
// A rail of thin steel round the after end of a deck, a sheet of glass in it where one looks at it from the quay.
function guard(b:Body,y:number,z0:number,z1:number,w:number,low:boolean){
 if(low)return;const Z=paint('zinc',0xd5dadb);for(const e of [-1,1]){b.pipe(Z,[[e*w,y+.98,z1],[e*w,y+.98,z0],[0,y+.98,z0]],.026,4);b.pipe(Z,[[e*w,y+.5,z1],[e*w,y+.5,z0],[0,y+.5,z0]],.011,3);for(let z=z0;z<=z1;z+=1.45)b.pipe(Z,[[e*w,y,z],[e*w,y+.98,z]],.017,3);for(let x=.9;x<w;x+=1.1)b.pipe(Z,[[e*x,y,z0],[e*x,y+.98,z0]],.017,3)}
}
// The yachts of three and four storeys that lie at anchor off every one of these towns: a long bow with nothing on it, cabins of panes one
// above the other, each deck shorter than the one below and open to the stern, and on the roof an arch with its white domes.
function great(b:Body,low:boolean,c:number,L:number,B:number,F:number,floors:number){
 const s=form(L,B,F),m=paint('steel',/* one that is painted grey or blue is so to the mast */c===gel||(c>>16)<0x90?gel:c),dark=paint('glass',0x121920),w=B/2,U=paint('canvas',0xe9e3d4),k=L/36;hull(b,s,c,undefined,0xc2a77c,low)
 // Portholes in the topsides, in twos and threes, and the boot stripe over the water.
 if(!low)for(const e of [-1,1])for(const z of [-.36,-.31,-.17,-.13,-.02,.03,.08,.20,.25])b.slab(dark,e*(w*(z<.1?.965:.90)+.0),F*.44,z*L,.10,.42*k,(z>-.2&&z<.1?1.5:.8)*k,'')
 let y=F*.90;const h=2.42*k**.5
 for(let i=0;i<floors;i++){
  const back=(-.31+.075*i)*L,front=(.27-.105*i)*L,half=w*(.86-.10*i),bow=half*(1.25+.2*i)
  // The upper parts of the sides run aft past the cabin as wings and hold the deck above.
  storey(b,y,y+h,[back,front,half,bow],[back,front-.55-.35*i,half-.12,bow],low?5:round(((front-bow-back)/1.9)/k),i?[.30,.88]:[.36,.84],low)
  const over=back-(.105-.012*i)*L;shelf(b,y+h,.26,[over,front-.1-.2*i,half+.34,bow+.1],low)
  for(const e of [-1,1]){b.bar(m,[e*(half+.10),y,back-.2],[e*(half+.18),y+h,back-1.9*k],.16,1.5*k);if(!low)b.pipe(m,[[e*(half-.1),y,over+.5],[e*(half-.1),y+h,over+.4]],.055,5)}
  guard(b,y+h+.26,over+.12,back+.075*L,half+.22,low)
  // What stands on an open deck in the shade of the next one: a table, chairs, a long seat across the stern.
  b.slab(U,0,y+h+.26,over+.9,half*1.35,.46,.8,'b');if(!low){b.slab(paint('timber',0x8d6a43),0,y+h+.26+.62,over+3.1*k,1.5,.07,.95,'');b.slab(m,0,y+h+.26,over+3.1*k,.3,.62,.3,'b');for(let j=0;j<6;j++)b.slab(U,-1.05+(j%3)*1.05,y+h+.26,over+3.1*k+(j<3?-.95:.95),.46,.78,.46,'b')}
  y+=h+.26
 }
 // The roof: a low screen, a bench to steer from, the arch, a hard top on it, two domes, a radar bar that never stops, and the mast.
 const z0=(-.31+.075*floors)*L,a=z0+1.5*k,W=w*.52;storey(b,y,y+.85*k,[a+2.8*k,a+6.4*k,W,W*1.1],[a+2.8*k,a+5.6*k,W-.1,W*1.1],2,[.30,1],low,.05,0x26343c)
 for(const e of [-1,1]){b.bar(m,[e*W*1.15,y,a-1.1*k],[e*W*.95,y+2.25*k,a+.5*k],.22,1.25*k);if(!low)b.bar(m,[e*W*.95,y+.8*k,a+4.6*k],[e*W*.92,y+2.25*k,a+3.6*k],.09,.12)}
 shelf(b,y+2.22*k,.20,[a-.9*k,a+4.6*k,W*1.12,W*.9],low,m);const t=y+2.42*k
 b.bar(m,[0,t,a+.6*k],[0,t+1.9*k,a-.1*k],.32,.75);b.pipe(m,[[0,t+1.8*k,a],[0,t+4.4*k,a-.35*k]],.05,4,.02);b.slab(m,0,t+1.15*k,a+.35*k,2.3*k,.09,.34,'');b.slab(m,0,t+1.62*k,a+.75*k,1.7*k,.13,.16,'')
 for(const e of [-1,1]){const r=.52*k,q=t+1.24*k;b.turn(m,e*1.02*k,a+.35*k,[[r*.55,q],[r*.96,q+r*.45],[r,q+r*.9],[r*.86,q+r*1.45],[r*.5,q+r*1.85],[0,q+r*1.98]],low?7:12);if(!low){b.pipe(m,[[e*.7*k,t+1.2*k,a],[e*.8*k,t+4.8*k,a-.5*k]],.014,3);b.pipe(m,[[e*W,t,a+3.8*k],[e*W*1.04,t+3.1*k,a+3.5*k]],.012,3)}}
 // Steps of teak down to the water, the anchor, the flag at the stern, and the tender on its chocks before the wheelhouse.
 b.slab(paint('timber',0xb48d5c),0,F*.22,-.5*L-.9*k,B*.78,.12,2.0*k,'');for(const e of [-1,1])for(let i=0;i<(low?1:4);i++)b.slab(paint('timber',0xb48d5c),e*B*.30,F*(.36+.14*i),-.5*L-.30*k+.22*i,1.1,.06,.34,'')
 if(!low){b.pipe(m,[[0,F*.9,-.5*L+.4],[0,F*.9+2.0*k,-.5*L-.35]],.022,4);b.leaf(paint('canvas',0x9d2a2c),[0,F*.9+1.95*k,-.5*L-.34],[.03,F*.9+1.86*k,-.5*L-1.15],[.12,F*.9+1.22*k,-.5*L-1.0],[0,F*.9+1.28*k,-.5*L-.18]);b.slab(paint('fibre',0x59626a),0,F*1.02,.345*L,1.35*k,.55*k,3.4*k,'b');b.slab(U,0,F*1.0+.02,.27*L,w*.9,.36,1.7*k,'b')}
 rail(b,s,.12*L,.92,low)
}
export const kinds:readonly ((b:Body,low:boolean,hull_:number)=>void)[]=[
 // An open boat of six and a half metres under its cover, with an outboard.
 (b,low,c)=>{const s=form(6.6,2.45,.92);hull(b,s,c,undefined,0xe9e7de,low);cover(b,-3.0,1.5,1.05,.80,.62,0x2c3d5a);b.slab(paint('steel',0x1f2326),0,.95,-3.55,.42,.7,.5,'');b.slab(paint('steel',0x2b2f33),0,.3,-3.5,.2,.8,.25,'');rail(b,s,1.2,.34,low)},
 // A day boat with a screen, a console and a sun bed: half of them lie open.
 (b,low,c)=>{const s=form(7.6,2.6,1.0);hull(b,s,c,undefined,0xd9cfb8,low);house(b,.86,1.62,[-.4,1.1,.78],[-.1,.45,.62],[.35,.92],gel);b.slab(paint('canvas',0xe8e2d2),0,1.0,-2.2,1.9,.34,1.1,'b');b.slab(paint('canvas',0xe8e2d2),0,1.12,2.0,1.2,.16,1.2,'b');if(!low){const z=paint('zinc',0xd5dadb);for(const e of [-1,1])b.pipe(z,[[e*1.05,.86,-1.2],[e*1.0,2.35,-.9],[0,2.42,-.9]],.03,4)}b.leaf(paint('canvas',0x31435f),[-1.0,2.36,.2],[1.0,2.36,.2],[1.0,2.36,-1.9],[-1.0,2.36,-1.9]);rail(b,s,1.4,.42,low);b.slab(paint('steel',0xe9e9e6),0,.95,-4.0,.45,.8,.5,'')},
 // Nine metres and a half with a cabin forward.
 (b,low,c)=>{const s=form(9.6,3.2,1.25);hull(b,s,c,undefined,0xe4e1d7,low);house(b,1.12,1.72,[-.6,3.4,1.25],[-.6,2.2,1.02],[.30,.74],gel);house(b,1.70,2.62,[-1.2,1.0,1.18],[-1.0,.1,1.0],[.10,.86],gel);cover(b,-4.4,-1.1,1.32,1.10,1.25,0xe7e2d3);rail(b,s,1.8,.55,low);if(!low)b.pipe(paint('steel',0xf0f0ec),[[0,2.6,-.8],[0,3.7,-1.1]],.03,4)},
 // Thirteen metres, two decks to steer from.
 (b,low,c)=>{const s=form(13.4,4.2,1.65);hull(b,s,c,undefined,0xdcd6c6,low);house(b,1.48,2.45,[-3.0,4.6,1.72],[-3.0,2.8,1.45],[.28,.80],gel);house(b,2.42,3.10,[-4.4,1.9,1.62],[-4.4,.9,1.45],undefined,gel);house(b,3.08,3.62,[.1,1.2,1.2],[.1,.6,1.05],[.2,1],gel,0x2a3640);const m=paint('steel',gel);for(const e of [-1,1])b.bar(m,[e*1.35,3.1,-2.9],[e*1.1,4.75,-2.3],.14,.4);b.slab(m,0,4.8,-2.2,2.5,.12,.7,'');if(!low){b.pipe(m,[[0,4.8,-2.2],[0,6.1,-2.4]],.035,4);b.turn(m,-.6,-2.2,[[.24,4.86],[.26,5.05],[.14,5.25],[0,5.3]],7)}b.slab(paint('canvas',0xe9e3d4),0,3.28,-1.6,2.3,.34,1.3,'b');b.slab(paint('timber',0xb48d5c),0,.55,-7.0,3.7,.08,.9,'');rail(b,s,-.5,.7,low)},
 // A low sports boat of eleven metres with a hard top.
 (b,low,c)=>{const s=form(11.4,3.4,1.35);hull(b,s,c,undefined,0xb48d5c,low);house(b,1.20,1.62,[-1.0,4.0,1.35],[-1.0,3.0,1.15],undefined,gel);house(b,1.60,2.55,[-1.6,1.6,1.25],[-1.9,.2,1.0],[.06,.90],gel,0x10161c);b.slab(paint('canvas',0xd9d2c2),0,1.35,-3.8,2.5,.36,1.7,'b');b.slab(paint('steel',gel),0,1.35,-5.1,2.8,.4,.6,'b');rail(b,s,1.6,.42,low)},
 // A yacht of thirty-six metres.
 (b,low,c)=>great(b,low,c,36,7.6,3.7,2),
 // A sailing boat with its sail under a cover on the boom.
 (b,low,c)=>{const s=form(11.8,3.5,1.25);hull(b,s,c,undefined,0xc9b28c,low);house(b,1.10,1.62,[-1.8,3.2,1.15],[-1.8,2.7,.92],[.30,.72],gel);const m=paint('zinc',0xc9cfd1);b.pipe(m,[[0,1.4,1.0],[0,16.6,.8]],.085,low?4:6,.06);b.pipe(m,[[0,2.5,.9],[0,2.45,-3.9]],.07,4);b.pipe(paint('canvas',navy),[[0,2.85,.75],[0,2.72,-1.6],[0,2.62,-3.7]],.19,5,.10);for(const y of [6.4,11.4])b.bar(m,[-.75,y,.9],[.75,y,.9],.05,.03);const w=paint('steel',0x8b9294);b.pipe(w,[[0,16.4,.8],[0,1.5,5.8]],.012,3);b.pipe(w,[[0,16.4,.8],[0,1.3,-5.7]],.012,3);for(const e of [-1,1]){b.pipe(w,[[0,16.3,.8],[e*.75,11.4,.9],[e*.78,6.4,.9],[e*1.6,1.3,.8]],.012,3)}cover(b,-4.6,-1.7,1.1,1.25,1.0,navy);rail(b,s,1.4,.6,low)},
 // A motor yacht of twenty-five metres, older, with one open deck on top.
 (b,low,c)=>{const s=form(25,6.0,2.75);hull(b,s,c,undefined,0xc4ac80,low);const m=paint('steel',gel);house(b,2.45,4.55,[-7.8,7.4,2.6],[-7.8,5.6,2.35],[.30,.82],gel);house(b,4.52,4.80,[-10.4,5.8,2.75],[-10.4,5.5,2.75],undefined,gel);house(b,4.78,5.75,[-1.4,3.2,1.9],[-1.4,2.2,1.7],[.35,1],gel,0x2a3640)
  for(const e of [-1,1])b.bar(m,[e*2.1,4.8,-5.2],[e*1.7,6.9,-4.3],.22,.8);b.slab(m,0,6.95,-4.0,3.9,.16,2.6,'');b.pipe(m,[[0,7.0,-4.2],[0,9.6,-4.7]],.06,5);b.turn(m,.9,-4.2,[[.38,7.0],[.42,7.3],[.2,7.6],[0,7.7]],low?6:9);b.slab(paint('timber',0xa88758),0,.7,-13.1,4.6,.1,1.5,'')
  b.slab(paint('canvas',0xe9e2d0),0,5.1,-8.4,3.2,.45,1.5,'b');cover(b,-8.0,-5.4,1.0,4.8,1.0,0x3a4c69);rail(b,s,2.4,.7,low);if(!low)for(const e of [-1,1])b.pipe(paint('zinc',0xd5dadb),[[e*2.65,5.7,-10.2],[e*2.65,5.7,-1.6]],.022,4)},
 // A large sailing yacht, the masts of which stand over all the rest.
 (b,low,c)=>{const s=form(27,6.2,2.05);hull(b,s,c,undefined,0xb9966a,low);house(b,1.85,2.75,[-6.5,4.8,2.0],[-6.5,3.8,1.7],[.35,.80],gel);const m=paint('zinc',0xd9dcdc),K=paint('canvas',0xe6e0d0);b.pipe(m,[[0,2.0,3.4],[0,33.5,2.8]],.17,low?4:7,.09);b.pipe(m,[[0,3.6,3.1],[0,3.4,-6.4]],.13,5);b.pipe(K,[[0,4.15,2.8],[0,3.95,-2.4],[0,3.8,-6.2]],.34,6,.16);b.pipe(K,[[0,2.4,12.4],[0,31.0,3.3]],.11,4)
  for(const y of [10.5,18,25.5])b.bar(m,[-1.5,y,3.1],[1.5,y,3.1],.07,.04);if(!low)for(const e of [-1,1]){b.pipe(m,[[e*2.9,2.0,2.4],[e*1.5,18,3.1],[0,33,2.8]],.018,3);b.pipe(m,[[e*2.6,2.0,-11],[0,33.3,2.8]],.016,3)}rail(b,s,-9,.75,low)},
 // Fifty metres, a storey more.
 (b,low,c)=>great(b,low,c,50,9.4,4.7,3)
]
// Moored, and still never at rest: a small boat rolls a hand's breadth at its rail in the wash of the others, each in its own time, and its mast draws
// that large against the houses behind. The great ones hardly breathe.
const hulls=new Map<string,T.MeshStandardMaterial>()
// After sunset a white hull is not the blue of the sky alone: lamps stand along every pier, and here and there somebody sits below with the
// light on behind the dark panes (0059, 0062, 0119).
export const quay={value:0}
export const dockside=(s:{vertexShader:string,fragmentShader:string,uniforms:Record<string,T.IUniform>},own:string)=>{
 s.uniforms.quay=quay
 s.vertexShader='varying vec4 berth_;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  {float o_=${own};berth_=vec4(position,fract(sin(o_)*43758.5453));}`)
 s.uniforms.air=air;s.fragmentShader='uniform float quay;uniform vec4 air;varying vec4 berth_;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`if(quay>0.){
   // The picture of the sky at that hour is all blue, and a fifth of it left in still made a blue boat.
   outgoingLight=mix(outgoingLight,dot(outgoingLight,vec3(.30,.40,.17))*vec3(1.02,.98,1.13),.97*quay);
   vec3 n_=normalize(cross(dFdx(berth_.xyz),dFdy(berth_.xyz)));float side_=1.-abs(n_.y),low_=smoothstep(9.,1.,berth_.y);
   outgoingLight+=diffuseColor.rgb*vec3(.058,.050,.047)*quay*mix(.45,1.,side_)*mix(.5,1.,low_);
   float pane_=1.-smoothstep(.024,.040,max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)));
   if(pane_>0.&&berth_.y>.9){
    float cabin_=floor(berth_.z/3.1+berth_.w*7.)+floor(berth_.y/2.2)*17.,r_=fract(sin(cabin_*12.9898+berth_.w*78.233)*43758.5453);
    float edge_=smoothstep(.02,.10,abs(fract(berth_.z/1.55+berth_.w)-.5));
    outgoingLight+=step(r_,.10+.42*step(.62,berth_.w))*mix(vec3(.62,.36,.15),vec3(.50,.42,.32),fract(r_*37.))*quay*pane_*edge_*(.55+.45*fract(r_*91.));}
  }
  #if NUM_DIR_LIGHTS>0
  // Sun off the water: the small waves throw a net of light up the topsides, brightest at the waterline and never still.
  if(quay<1.){vec3 n_=normalize(cross(dFdx(berth_.xyz),dFdy(berth_.xyz)));float side_=1.-abs(n_.y),low_=exp(-max(0.,berth_.y)*.62),t_=air.x*1.1+berth_.w*40.;vec2 q_=vec2((berth_.z+berth_.x*.6)*2.1,berth_.y*3.6);float under_=max(0.,-n_.y);
   float px_=fwidth(q_.x)+fwidth(q_.y);q_+=.55*vec2(sin(q_.y*1.3+t_*.7),sin(q_.x*1.1-t_*.6));float a_=abs(sin(q_.x*1.7+sin(q_.y*1.9+t_)+t_*.4)),c_=abs(sin(q_.x*1.1-q_.y*2.3+1.4*sin(q_.x*.8-t_*.8)));
   float net_=mix(pow(1.-min(a_,c_),4.)*(.55+.45*sin(q_.x*.37+t_*.3)),.20,smoothstep(.25,1.1,px_));
   outgoingLight+=diffuseColor.rgb*directionalLights[0].color*RECIPROCAL_PI*(vec3(.94,1.,1.)*(.07+.17*net_)*low_*side_+vec3(.17,.22,.25)*under_)*(1.-quay);}
  #endif
  #include <opaque_fragment>`)
  // A yacht at a show is washed every morning: no mud up its foot and no rain down its side.
  .replace('float dirt=clamp(','float dirt=.12*clamp(')
}
function afloat(low:boolean,great:boolean){
 const key=+low+(great?'g':'s');let m=hulls.get(key);if(m)return m
 const dry=structure(low),own=dry.onBeforeCompile;m=dry.clone();m.userData.kept=true;hulls.set(key,m)
 m.onBeforeCompile=(s,r)=>{own.call(dry,s,r);s.uniforms.air=air;s.vertexShader='uniform vec4 air;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  #ifdef USE_INSTANCING
  {float own=dot(instanceMatrix[3].xz,vec2(1.37,2.11)),t=air.x*${great?'.42':'1.15'};
   float roll=${great?'.0035':'.017'}*(sin(t+own)+.45*sin(t*1.63+own*2.3)),dip=${great?'.0012':'.006'}*sin(t*.81+own*1.7);
   transformed+=vec3(-roll*transformed.y,roll*transformed.x+dip*transformed.z+${great?'.02':'.045'}*sin(t*.67+own*3.1),-dip*transformed.y);}
  #endif`);dockside(s,'dot(instanceMatrix[3].xz,vec2(1.37,2.11))')}
 m.customProgramCacheKey=()=>dry.customProgramCacheKey()+'afloat'+(great?'g':'s');return m
}
// The same for a boat on its way, which is no instance.
export function gliding(low:boolean){
 const key=+low+'way';let m=hulls.get(key);if(m)return m
 const dry=structure(low),own=dry.onBeforeCompile;m=dry.clone();m.userData.kept=true;hulls.set(key,m);m.onBeforeCompile=(s,r)=>{own.call(dry,s,r);dockside(s,'2.7')};m.customProgramCacheKey=()=>dry.customProgramCacheKey()+'way';return m
}
// What the water shows of boats: every hull once more, upside down, in one piece. `level` is the height of the water; the hulls stand with
// their waterline at `foot`.
export function mirror(s:Stage,level:number,foot=level){
 const glass={at:[] as number[],colour:[] as number[],face:[] as number[],index:[] as number[]}
 function add(draw:(b:Body)=>void,mine:readonly Berth[]){
  const b=new Body(),g=new T.Group();draw(b);b.into(g);settle(g)
  const v=new T.Vector3(),n=new T.Vector3(),turn=new T.Matrix4()
  for(const o of mine){turn.makeRotationY(o.yaw);const k=o.size??1
   for(const m of g.children)if(m instanceof T.Mesh){const {position:P,normal:N,color:C}=m.geometry.attributes,first=glass.at.length/3,ix=m.geometry.index
    for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).multiplyScalar(k).applyMatrix4(turn);n.fromBufferAttribute(N,i).applyMatrix4(turn);glass.at.push(v.x+o.x,v.y+foot,v.z+o.z);glass.face.push(n.x,n.y,n.z);if(C)glass.colour.push(C.getX(i),C.getY(i),C.getZ(i));else glass.colour.push(.8,.8,.78)}
    for(let i=0;i<(ix?ix.count:P.count);i+=3){const t=[0,1,2].map(j=>ix?ix.getX(i+j):i+j);if(t.some(j=>P.getY(j)>.02))glass.index.push(...t.map(j=>j+first))}}}
  g.traverse(m=>{if(m instanceof T.Mesh)m.geometry.dispose()})
 }
 function mesh(){
  const g=new T.BufferGeometry(),clock={value:0},hills=(s.sc.getObjectByName('Surveyed horizon') as T.Mesh<T.BufferGeometry,T.ShaderMaterial>|undefined)?.material.uniforms
  for(const [n,a] of [['position',glass.at],['normal',glass.face],['color',glass.colour]] as const)g.setAttribute(n,new T.Float32BufferAttribute(a,3));g.setIndex(glass.index)
  const m=new T.ShaderMaterial({name:'Hulls in the water',transparent:true,side:T.DoubleSide,vertexColors:true,uniforms:{clock,sun:{value:s.sun.clone().normalize()},key:hills?.key??{value:new T.Vector3(3,3,3)},fill:hills?.fill??{value:1}},
   // A point of the hull is seen where the line from the eye to its image goes through the surface, and there it lies: so piers and other
   // boats stand before it as they do before the water.
   vertexShader:`varying vec3 paint;varying vec2 wet;varying float up_,low_;uniform vec3 sun,key;uniform float fill;
    void main(){vec3 at_=(modelMatrix*vec4(position,1.)).xyz,face_=mat3(modelMatrix)*normal;float y=max(0.,at_.y-(${level.toFixed(2)})),e=max(.05,cameraPosition.y-(${level.toFixed(2)}));vec3 image=vec3(at_.x,${level.toFixed(2)}-y,at_.z),w=mix(cameraPosition,image,e/(e+y));w.y+=.03;
     // What hangs nearer in the mirror covers what is behind it: a little of that distance stays in the depth, along the line of sight.
     w=mix(cameraPosition,w,.9965+.003*min(1.,distance(w,image)/16.));
     wet=w.xz;up_=y;vec3 d=normalize(cameraPosition-w);low_=.12+.88*pow(1.-clamp(d.y,0.,1.),3.6);
     paint=color*vec3(.80,.87,.88)*.3183*(key*(.08+.92*max(0.,dot(face_,sun)))+fill*(.6+.2*face_.y));gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
   fragmentShader:`varying vec3 paint;varying vec2 wet;varying float up_,low_;uniform float clock;
    float h_(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float n_(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h_(i),h_(i+vec2(1,0)),f.x),mix(h_(i+vec2(0,1)),h_(i+1.),f.x),f.y);}
    void main(){
     // Lines across the line of sight: close to the hull the image holds together, higher up only every other ripple still shows a piece of it.
     vec2 eye=normalize(wet-cameraPosition.xz),q=vec2(dot(wet,vec2(-eye.y,eye.x)),dot(wet,eye));float far=length(wet-cameraPosition.xz),px=max(fwidth(q.y),.001);
     float l=max(.17,px*3.),wave=.62*n_(vec2(q.x*.55,q.y/l+clock*.9))+.38*n_(vec2(q.x*1.7+9.,q.y/l*2.1-clock*1.3));
     float torn=smoothstep(.0,.9,.10+up_*.30);/* On the open sea a mile out nothing is left of it but a darker or lighter breath on the water. */float a=mix(1.,.07,smoothstep(180.,700.,far))*low_*smoothstep(.20+torn*.54-.12,.20+torn*.54+.12,wave)*(1.-.45*torn);
     gl_FragColor=vec4(paint,clamp(a,0.,.85));
     #include <colorspace_fragment>
    }`})
  m.userData.emitter=true
  const e=new T.Mesh(g,m);e.name='Hulls in the water';e.renderOrder=-4;e.castShadow=e.receiveShadow=false;g.computeBoundingSphere();aside(s).add(e);s.moves?.push(t=>{clock.value=t});return e
 }
 return {add,mesh,get empty(){return !glass.at.length}}
}
export function boats(s:Stage,list:readonly Berth[],level:number,o:{far?:number}={}){
 const out:T.InstancedMesh[]=[],far=o.far??95,at=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0),p=new T.Vector3(),z=new T.Vector3(),glass=mirror(s,level)
 const heaps=new Map<string,Berth[]>();for(const b of list){const key=b.kind+'|'+(b.hull??gel)+'|'+(hypot(b.x,b.z)>far&&!b.whole?1:0);heaps.set(key,[...heaps.get(key)??[],b])}
 for(const [key,mine] of heaps){
  const [kind,c,away]=key.split('|').map(Number),b=new Body(),g=group(s.root);kinds[kind](b,s.low||!!away,c);b.into(g);settle(g)
  for(const m of [...g.children])if(m instanceof T.Mesh){
   const e=new T.InstancedMesh(m.geometry,afloat(s.low,kind===5||kind>6),mine.length)
   mine.forEach((v,i)=>{const r=(j:number)=>lot([v.x,v.z,j])-.5,k=v.size??1;q.setFromAxisAngle(up,v.yaw+.05*r(1)).multiply(new T.Quaternion().setFromEuler(new T.Euler(.02*r(2),0,.05*r(3))));e.setMatrixAt(i,at.compose(p.set(v.x,level+.04*r(4),v.z),q,z.set(k*(1+.05*r(5)),k,k*(1+.07*r(6)))));const t=.90+.12*(r(7)+.5);e.setColorAt(i,new T.Color(t,t,t*(.97+.05*(r(8)+.5))))})
   e.onBeforeRender=()=>{breeze();quay.value=s.night?1:0};e.name='Boats in the harbour';e.castShadow=!s.low&&!away;e.receiveShadow=true;e.computeBoundingSphere();aside(s).add(e);out.push(e)
  }
  s.root.remove(g)
  if(!s.low)glass.add(b=>kinds[kind](b,true,c),mine)
 }
 if(!glass.empty)glass.mesh()
 return out
}
// Boats side by side along a line from a to c, their sterns to it: `side` 1 is to the left of the way.
export function moor(a:readonly [number,number],c:readonly [number,number],side:1|-1,o:{kinds:readonly number[],gap?:number,size?:readonly [number,number],full?:number,seed:number,away?:number}):Berth[]{
 const L=hypot(c[0]-a[0],c[1]-a[1]),dx=(c[0]-a[0])/L,dz=(c[1]-a[1])/L,nx=side*dz,nz=-side*dx,wide=[2.6,2.8,3.4,4.5,3.6,8.2,3.7,6.6,6.8],long=[6.6,7.6,9.6,13.4,11.4,36,11.8,25,27],large=(k:number)=>k===5||k>6,list:Berth[]=[];let t=.8,i=0
 while(t<L-1){const r=(j:number)=>lot([o.seed,i,j]),kind=o.kinds[Math.floor(r(1)*o.kinds.length)],k=(o.size?.[0]??.9)+((o.size?.[1]??1.12)-(o.size?.[0]??.9))*r(2),w=wide[kind]*k;i++
  if(t+w>L)break
  if(r(3)<(o.full??.92)){const d=(o.away??.7)+long[kind]*k/2+.5*r(4),m=t+w/2,bow=r(5)<.18?PI:0;list.push({x:a[0]+dx*m+nx*d,z:a[1]+dz*m+nz*d,yaw:Math.atan2(nx,nz)+bow*(large(kind)?0:1),kind,size:k,...(r(6)<(large(kind)?.34:.09)&&kind!==0?{hull:large(kind)?[navy,0x6b757c,0xd9d3c2][Math.floor(r(8)*3)]:navy}:{})})}
  t+=w+(o.gap??.45)+.5*r(7)}
 return list
}
