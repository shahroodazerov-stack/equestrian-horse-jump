// What the week of the show brings into the stadium: sand on a platform, green cloth over the whole running track, the white tent of
// the guests across the lawn, boards on the wall, the cloth with the picture of the gate, benches of scaffold for the photographers,
// two small stands in the bow, cars, cables, and the warm-up ring with its row of tents behind. From photographs 0056, 0084, 0508,
// 0799 and 0954. Stockholm, arenas/real/stockholm/venue.md.
import type {Corner,Floor} from '../../content/small'
import {Face} from './joinery'
import {lot} from './lived'
import {Seating} from './london-tents'
import type {Work} from './parts'
import {along as rim} from './real/boards'
import {bleacher,deck,steps} from './real/bleacher'
import {yawAt} from './real/bowl'
import {vehicles} from './real/vehicles'
import {aside} from './real/yard'
import {laid} from './real/edge'
import {garden} from './real/hedge'
import {pavilion,railing} from './real/pavilion'
import {cable,crewCorner,mike,press,remote,speaker,steward,tap,tv,type Put} from './real/ringside'
import type {Stage,Wall} from './real/stage'
import type {Works} from './real/works'
import {slabs} from './real/yard'
import {G,at,half,inner,middle,rounds,sideAt} from './stockholm-plan'
import {gate} from './stockholm-stands'
import {block,portal,press as pressed,wallBoard,walls} from './stockholm-signs'
import {paint} from './surfaces'

const {PI,round,sin,cos,min}=Math
export const green=0x04713f,tent={x:-1.9,z:61.75,long:67.6,wide:26.6}
const N=()=>paint('canvas',0x1b2f6d),black=()=>paint('fibre',0x17181b),white=()=>paint('render',0xecebe6)
// ---- What lies on the ground
export function floors(s:Stage,k:Work){
 const {b,low}=k,f=s.floor,wall=rounds(sideAt(64,-1),sideAt(64,1),low?9:3.6).map((q):Corner=>{const p=at(q,-.01,0);return [p[0],p[2]]})
 // Cloth in lengths of four metres, laid along the lawn: one sees every seam, and that not all of it is new.
 slabs(b,paint('canvas',green),[...wall].reverse(),G+.012,{w:4,d:26,yaw:.05,tone:(i,j)=>{const t=.90+.16*lot([i,j,3])-(lot([i,j,4])<.12?.08:0);return [t*(1+.10*lot([i,j,5])),t,t*.97]}})
 // The platform: a strip of black cloth with the sand that horses throw over the boards, and its edge.
 const M=paint('precast',0x6f675b),K=paint('canvas',0x26272a),L=rimLong(f);
 let i=0;const A:[Corner,Corner][]=[],B:[Corner,Corner][]=[],C:[Corner,Corner][]=[];rim(f,{from:.01,to:L-.01},.06,(a,c)=>A.push([[...a],[...c]]));rim(f,{from:.01,to:L-.01},.86,(a,c)=>B.push([[...a],[...c]]));rim(f,{from:.01,to:L-.01},1.12,(a,c)=>C.push([[...a],[...c]]))
 for(i=0;i<A.length;i++){const [a,c]=A[i],[d,e]=B[i],[g,h]=C[i],t=.72+.42*lot([i,1,2]);b.hue=[t,t*.985,t*.96];b.leaf(M,[a[0],-.014,a[1]],[c[0],-.014,c[1]],[e[0],-.022,e[1]],[d[0],-.022,d[1]]);b.hue=undefined;b.leaf(K,[d[0],-.022,d[1]],[e[0],-.022,e[1]],[h[0],G,h[1]],[g[0],G,g[1]])}
 // Under the tent and behind it: the lawn is covered, the red track shows at both sides.
 const box=(x0:number,x1:number,z0:number,z1:number):Corner[]=>[[x0,z1],[x0,z0],[x1,z0],[x1,z1]]
 slabs(b,paint('fibre',0x8c9290),box(-36,36,64,158),G+.012,{w:2.4,d:12,tone:(i,j)=>{const t=.9+.16*lot([i,j,7]);return [t,t,t]}});for(const e of [-1,1])b.quad(paint('concrete',0x9a4a3b),[e<0?-half:36,G+.01,158],[e<0?-36:half,G+.01,158],[e<0?-36:half,G+.01,64],[e<0?-half:36,G+.01,64])
 laid(s,{kind:'gravel',tone:0xc2b196,strewn:0x9b8a70,cover:.10},[box(-34,34,93,124)],G+.05)
 // Sand that hooves carried out: down the ramp at the corner, over the cloth.
 laid(s,{kind:'gravel',tone:0xb7a88e,strewn:0x8d8068,cover:.35},[[[33.7,61.0],[39.3,61.0],[39.2,72],[39.5,101],[34.2,101],[34.3,72]]],G+.03)
 b.quad(paint('precast',0xa79a84),[33.4,G+.03,64.4],[39.4,G+.03,64.4],[39.4,-.01,60.0],[33.4,-.01,60.0],[1,0,0])
}
const rimLong=(f:Floor)=>{let L=0;for(let i=1;i<(f.outline?.length??0);i++)L+=Math.hypot(f.outline![i][0]-f.outline![i-1][0],f.outline![i][1]-f.outline![i-1][1]);const o=f.outline!,n=o.length;return L+Math.hypot(o[0][0]-o[n-1][0],o[0][1]-o[n-1][1])}
// ---- The boards on the wall of the stands
export function wallBoards(k:Works){
 const {b,low}=k,H=.98,from=sideAt(62,-1),to=sideAt(62,1);let i=0
 for(let s=from+.3;s<to-4.2;s+=4.36){if(s+4.3>middle-gate-.2&&s<middle+gate+.2)continue;i++;if(lot([i,2,9])<.04)continue
  const f=wallBoard(k,[0,1,2,3,0,4,0,5,1,3][i%10]%walls),n=low?1:3,e=-.10-.03*lot([i,4,9]),q=(t:number,y:number)=>at(s+4.3*t,e,y);
  for(let j=0;j<n;j++){k.print.quad(q(j/n,G+.05),q((j+1)/n,G+.05),q((j+1)/n,G+.05+H),q(j/n,G+.05+H),f,[j/n,(j+1)/n]);b.quad(paint('zinc',0xb4babb),q(j/n,G+.05+H),q((j+1)/n,G+.05+H),at(s+4.3*(j+1)/n,0,G+.05+H),at(s+4.3*j/n,0,G+.05+H))}
  b.quad(paint('zinc',0xa7adae),at(s,0,G),q(0,G),q(0,G+.05+H),at(s,0,G+.05+H));b.quad(paint('zinc',0xa7adae),q(1,G),at(s+4.3,0,G),at(s+4.3,0,G+.05+H),q(1,G+.05+H))}
}
// ---- The tent of the guests
export function guests(k:Works,s:Stage,seats:Seating){
 const {b,low}=k,{x,z,long,wide}=tent,L=long/2;pavilion(k,{x,z:z+wide/2,yaw:PI,long,wide,ground:G,eave:4.35,rise:4.35,bay:5.2,sides:['open','window','glass','window'],gable:['white','white'],roof:0xd3d4d2,post:0xcfc6b2,folds:1.1,tones:[0xd6d7d4,0xcccecc,0xd2d2cc,0xc8cac8,0xd5d3cb]})
 const f=new Face(b,x,G,z,PI);for(const [o0,o1,h] of [[-8.4,-.55,.95],[-16.6,-8.4,1.5]] as const)deck(k,f,{u0:-L+.1,u1:L-.1,o0,o1,h,wall:0xe9e8e3,floor:0x77726a,wallAs:'render'});railing(k,f,-L+.4,L-.4,1.5,-8.5,0x9aa0a2)
 for(const u of [-22,-7,8,23])steps(k,f,u,1.6,.55,-8.4,0x77726a,0xa9afb1)
 // A white ledge the whole way, a glass on it here and there, roses and geraniums hanging over its edge.
 for(let i=0;i<13;i++){const a=-L+.15+i*(2*L-.3)/13,c=-L+.15+(i+1)*(2*L-.3)/13;f.box(white(),a+.01,c-.01,.0,1.52,-.58,-.44,'b');f.box(white(),a,c,1.52,1.57,-.84,-.38,'')}
 {const g=garden(s.site,low,31),q=(u:number,d:number):Corner=>{const p=f.at(u,0,d);return [p[0],p[2]]};for(let i=0;i<13;i++){const a=-L+.5+i*(2*L-.6)/13,c=a+3.4+1.2*lot([i,8,2]);g.bed([q(a,-.30),q(c,-.30),q(c,-.62),q(a,-.62)],{leaf:'broad',flower:'roses',tints:i%3===1?[0xf0ece6,0xf2dfe2,0xe8a7b8]:[0xd76a92,0xe08aa9,0xc84f7d,0xeec3d0],h:.24,s:.13,y:1.32,gap:.2});}g.end(s.root)}
 seats.fill(f,-L+.8,L-.8,-7.9,-1.2,.95,141,.84,2.0);seats.fill(f,-L+.8,L-.8,-16,-9.2,1.5,143,.72,2.1)
 // Behind the tables the bar: black boards between posts, a cold room, a board of the show with a screen before it, and gaps. Over it the panes of the back wall let the day in.
 f.box(white(),-22,22,1.5,2.6,-17.6,-17.1,'b')
 {const w=2*L/13,rows='ddpdobddpododd',ink=()=>paint('fibre',0x1c1b1c),post=()=>paint('zinc',0xa9a69c),pale=()=>paint('render',0xc9c6bb)
  for(let i=0;i<13;i++){const a=-L+i*w+.12,c=a+w-.24,m=(a+c)/2,q=rows[i],t=lot([i,4,57])
   if(q==='d'){const h=3.45+.25*t;f.box(ink(),a,c,1.5,h,-18.4,-18.25,'kb');if(!low){for(let j=0;j<4;j++){const u=a+.06+j*(c-a-.12)/3;f.box(post(),u-.035,u+.035,1.5,h+.05,-18.25,-18.17,'kb')}
     // Shelves with glasses and bottles, no two of a length.
     const u0=a+.3+t*.8,u1=u0+1.6+1.4*lot([i,5,57]);for(const v of [2.75,3.15]){f.box(post(),u0,u1,v,v+.03,-18.17,-17.95,'k');for(let u=u0+.08;u<u1-.08;u+=.13+.16*lot([u,v,58]))f.box(paint(lot([u,v,59])>.6?'glass':'fibre',[0x3c4a33,0x6e4a2a,0xc8ccc8,0x8a2f2c][Math.floor(4*lot([u,v,60]))]),u,u+.07,v+.03,v+.16+.14*lot([u,v,61]),-18.1,-18.03,'kb')}}}
   else if(q==='p'){f.box(pale(),a,c,1.5,3.45,-18.4,-18.25,'kb');f.box(paint('steel',0xdadcd8),m-.9+t,m-.1+t,1.5,3.3,-18.25,-17.65,'b');if(!low)f.box(paint('zinc',0x8d9194),m-.18+t,m-.14+t,2.3,2.8,-17.65,-17.60,'kb')}
   else if(q==='b'){f.box(paint('canvas',0x4f86bd),a,c,1.5,3.5,-18.4,-18.3,'kb');f.box(paint('canvas',0xe3b94a),a+1.5,a+2.15,1.5,3.5,-18.3,-18.28,'kb');f.box(paint('canvas',0xdfe3e2),a,c,1.5,2.35,-18.28,-18.26,'kb');f.box(black(),m+.1,m+1.5,2.75,3.55,-17.9,-17.82,'b');f.box(post(),m+.76,m+.84,1.5,2.75,-17.88,-17.82,'b')}}}
 for(let i=0;i<8;i++)k.person(...f.at(-20+i*5.6+1.7*lot([i,1,41]),1.5,-17.95),false,PI)
 if(!low)for(let i=0;i<=13;i++){f.box(black(),-L+i*5.2-.16,-L+i*5.2+.16,3.60,4.05,-.75,-.42,'k');if(i<13)f.box(paint('fibre',0x202327),-L+i*5.2+1.3,-L+i*5.2+3.9,4.80,4.87,-4.6,-4.5,'')}
 // Guests who stand at the ledge and whoever brings them something.
 for(let i=0;i<(low?10:34);i++)k.person(...f.at(-L+1+(2*L-2)*lot([i,1,43]),.95,-1.05-.5*lot([i,2,43])),false,PI+.8*(lot([i,3,43])-.5))
 // Two small white tents and a van at its ends.
 for(const [X,Z,w] of [[-40.6,79,4.6],[42.1,84,4.6]] as const)pavilion(k,{x:X,z:Z,yaw:X<0?PI/2:-PI/2,long:9.6,wide:w,ground:G,eave:2.6,rise:1.3,bay:3.2,sides:['open','white','white','white'],gable:['white','white'],roof:0xd6d6d0})
}
// ---- The corner where they ride in, and the scoreboard at the other end of the tent
export function corners(k:Works):Wall[]{
 const {b,low}=k,out:Wall[]=[],S=paint('steel',0x8f9597)
 // Blue cloth on frames stands beside the way in: one half of the picture looks at the ring, the other along the lane at whoever rides up it.
 {const sheet=k.print.face('portal',low?400:800,low?235:470,portal),h=4.7;for(const [x,z,yaw,w,uv] of [[42.15,71.4,PI+.05,2.25,[0,.545]],[40.05,74.1,-PI/2-.02,1.85,[.555,1]]] as [number,number,number,number,[number,number]][]){const f=new Face(b,x,G,z,yaw);f.box(paint('canvas',0x18306f),-w,w,0,h,-.42,-.06,'b')
   k.print.quad(f.at(-w,.05,-.03),f.at(w,.05,-.03),f.at(w,h-.04,-.03),f.at(-w,h-.04,-.03),sheet,uv);for(const u of [-w+.5,w-.5]){b.pipe(S,[f.at(u,h-.6,-.44),f.at(u,0,-1.9)],.03,4);b.pipe(S,[f.at(u,1.4,-.44),f.at(u,0,-1.9)],.024,3);f.box(paint('concrete',0x8f8c84),u-.3,u+.3,0,.22,-2.15,-1.65,'b')}}
  // A low wall of red and white boxes at its foot, as on the picture.
  const f=new Face(b,42.15,G,71.4,PI+.05);for(let i=0;i<2;i++)f.box(paint('fibre',i%2?0xe7e5df:0xb6262e),-1.95+i*1.98,-.02+i*1.98,0,.92,.35,.75,'b')}
 // The gate itself: two white leaves, open, and barriers of pipe on the way to it.
 for(const [x,z,yaw] of [[33.4,61.3,-.9],[39.6,61.3,PI+1.2]] as const){const f=new Face(b,x,-.02,z,yaw);for(const v of [.12,.52,.98,1.12])f.box(paint('steel',0xf0f0ec),0,2.6,v,v+.06,-.02,.02,'');for(let i=0;i<=9;i++)f.box(paint('steel',0xf0f0ec),i*.284-.012,i*.284+.012,.12,1.14,-.012,.012,'')}
 railing(k,new Face(b,39.45,G,76,-PI/2),-15,12,0,0,0xc3c8ca,1.08);railing(k,new Face(b,34.4,G,82,PI/2),-9,9,0,0,0xc3c8ca,1.08)
 // Seven metres of diodes on scaffold, blue cloth under it, ballast on its feet.
 {const f=new Face(b,-40.6,G,63.6,PI-.12),w=3.7,v0=3.0,v1=7.2;f.box(paint('steel',0x16181d),-w-.06,w+.06,v0-.06,v1+.06,-.5,.02,'');f.box(N(),-w-.06,w+.06,.0,v0-.08,-.4,.06,'b');k.print.quad(f.at(-w,.7,.075),f.at(w,.7,.075),f.at(w,2.2,.075),f.at(-w,2.2,.075),k.print.face('block',low?380:760,low?77:154,block))
  for(const u of [-3.4,0,3.4])for(const o of [-.7,-2.8])b.pipe(S,[f.at(u,0,o),f.at(u,o<-1?5:7.6,o)],.03,4);if(!low)for(const u of [-3.4,0,3.4])for(let i=0;i<3;i++){b.pipe(S,[f.at(u,.4+i*1.5,-.7),f.at(u,1.9+i*1.5,-2.8)],.024,3);b.pipe(S,[f.at(u,1.9+i*1.5,-.7),f.at(u,1.9+i*1.5,-2.8)],.024,3)}
  const p=f.at(0,(v0+v1)/2,.05);out.push({x:p[0],y:p[1],z:p[2],yaw:f.yaw,w:w*2,h:v1-v0})}
 return out
}
// ---- In the bow
// Metres from the wall to the platform of the ring: five on the straight sides, twelve before the marathon gate.
const gap=(s:number)=>{for(let d=1;d<14;d+=.25){const [x,,z]=at(s,-d,0),u=x/39.5,v=min(0,z-16.5)/21.3;if(u*u+v*v<1)return d-1.2}return 12}
const place=(s:number,d:number,y=0):[number,number,number]=>{const p=at(s,-min(d,gap(s)-.75),y);return [p[0],y,p[2]]}
// The four plywood steps along the boards. `stepped` says whether a foot on the ground there would stand in the wood.
const benches=[[middle+13,8.6],[middle-17,8.9],[middle-58,7.0],[middle+61,6.6]] as const
const stepped=(x:number,z:number)=>benches.some(([s,d])=>{const p=place(s,d),a=yawAt(inner,s),u=(x-p[0])*cos(a)-(z-p[2])*sin(a),v=(x-p[0])*sin(a)+(z-p[2])*cos(a);return Math.abs(u)<2.75&&v>-1.55&&v<.75})
export function bow(k:Works){
 const {b,low}=k
 // For the owners a little stand of three rows, dark blue in front; across from it another that nobody uses today, under black cloth.
 {const s=middle+27.5,p=place(s,3.4);bleacher(k,{x:p[0],z:p[2],yaw:yawAt(inner,s),long:11.4,rows:4,first:.30,up:.30,back:.82,blocks:2,full:.9,seat:(_,j)=>j%2?0x2a2d33:0x23262b,rail:0xa8aeb0,front:0x1b2f6d,frontRail:true})}
 {const s=middle-26,p=place(s,2.4),f=new Face(b,p[0],G,p[2],yawAt(inner,s)),K=paint('canvas',0x1b1c1f),w=5.6;b.quad(K,f.at(-w,.45,2.6),f.at(w,.45,2.6),f.at(w,2.1,-1.6),f.at(-w,2.1,-1.6));f.sheet(K,-w,0,w,.45,2.6);for(const e of [-1,1])b.leaf(K,f.at(e*w,0,2.6),f.at(e*w,0,-1.6),f.at(e*w,2.1,-1.6),f.at(e*w,.45,2.6));railing(k,f,-w,w,.0,3.2,0xb4babc,1.05);if(!low)for(let i=0;i<5;i++){const u=-w+1+i*2.2;b.bar(paint('fibre',0x0f1012),f.at(u,.49,2.55),f.at(u+.2,2.13,-1.55),.03,.02,false)}}
 // Steps of plywood for the photographers along the boards, a panel of diodes that lies face down, a white table top.
 for(const [s,d] of benches){const p=place(s,d),f=new Face(b,p[0],G,p[2],yawAt(inner,s)),W=paint('timber',0x3a3632);f.box(W,-2.4,2.4,0,.40,-.4,.4,'b');f.box(W,-2.4,2.4,0,.78,-1.2,-.4,'b')}
 {const p=place(middle-14.5,7.2),f=new Face(b,p[0],G,p[2],yawAt(inner,middle-14.5)+.3);f.box(black(),-2.6,2.6,.02,.16,-1.6,1.3,'b');f.box(paint('steel',0x5b6164),-2.4,2.4,.16,.20,-1.4,1.1,'b')}
 {const p=place(middle+20,2.8),f=new Face(b,p[0],G,p[2],yawAt(inner,middle+20)-.35);f.box(paint('timber',0xdedcd4),-1.2,1.2,.50,.56,-.7,.7,'');for(const u of [-1,1])f.box(paint('steel',0x8f9597),u-.03,u+.03,0,.5,-.6,.6,'b')}
 // The four white leaves in the boards before the marathon gate, and the yellow edge of the ramp behind them.
 const W=paint('steel',0xf1f1ed);for(let i=0;i<4;i++){const f=new Face(b,-3.4+i*2.62,-.01,-5.72,0);for(const v of [.10,.40,.70,1.0,1.14])f.box(W,0,2.5,v,v+.055,-.022,.022,'');for(let j=0;j<=(low?4:10);j++){const u=j*2.45/(low?4:10);f.box(W,u,u+.03,.10,1.16,-.015,.015,'')}f.box(paint('fibre',0x2b2d30),1.1,1.4,-.25,.02,-.5,.1,'')}
 b.quad(paint('precast',0x8f8472),[-4.2,G+.02,-9.0],[7.6,G+.02,-9.0],[7.6,-.02,-6.2],[-4.2,-.02,-6.2],[1,0,0]);b.quad(paint('render',0xd9b430),[-4.2,G+.032,-9.0],[7.6,G+.032,-9.0],[7.6,G+.05,-8.82],[-4.2,G+.05,-8.82],[1,0,0])
}
// ---- Behind the tent: five long tents of the traders, white with a navy edge, and a white fence round the warm-up ring
export function behind(k:Works){
 const {b,low}=k,C=paint('canvas',0xf2f2ee),E=N()
 for(let i=0;i<5;i++){const z=131+i*6.4,x0=-26+1.5*i,x1=16+1.5*i,w=2.5,y=G+2.5,t=y+1.35;b.quad(C,[x0,y,z-w],[x1,y,z-w].slice() as [number,number,number],[x1,t,z],[x0,t,z]);b.quad(C,[x1,y,z-w],[x0,y,z-w],[x0,t,z],[x1,t,z]);b.quad(C,[x0,y,z+w],[x1,y,z+w],[x1,t,z],[x0,t,z]);for(const e of [-1,1]){b.leaf(E,[x0,y-.55,z+e*w],[x1,y-.55,z+e*w],[x1,y,z+e*w],[x0,y,z+e*w]);b.leaf(C,[e<0?x0:x1,G,z-w],[e<0?x0:x1,G,z+w],[e<0?x0:x1,y,z+w],[e<0?x0:x1,y,z-w]);b.tri(C,[e<0?x0:x1,y,z-w],[e<0?x0:x1,y,z+w],[e<0?x0:x1,t,z]);b.tri(C,[e<0?x0:x1,y,z+w],[e<0?x0:x1,y,z-w],[e<0?x0:x1,t,z])}b.quad(paint('fibre',0x3a3f45),[x1,G,z+w-.3],[x0,G,z+w-.3],[x0,y-.5,z+w-.3],[x1,y-.5,z+w-.3])}
 for(const [x0,z0,x1,z1] of [[-34,93,34,93],[34,93,34,124],[34,124,-34,124],[-34,124,-34,93]] as const){const n=round(Math.hypot(x1-x0,z1-z0)/(low?8:3));for(let i=0;i<n;i++)b.bar(white(),[x0+(x1-x0)*i/n,G+.62,z0+(z1-z0)*i/n],[x0+(x1-x0)*(i+1)/n,G+.62,z0+(z1-z0)*(i+1)/n],.05,.95,false)}
 for(let i=0;i<(low?20:70);i++)k.person(-40+76*lot([i,1,91]),G,126.5+34*lot([i,2,91]),false,6.28*lot([i,3,91]))
}
// ---- Who works here. In the photographs the crew wears dark red shirts, and most of them sit on whatever is there.
export function atWork(k:Work,s:Stage,G_:Put[]):[number,number,number][]{
 const feet:[number,number,number][]=[],X=s.floor.half,o={y:G},wait=(x:number,z:number,yaw:number,n:number)=>{for(let i=0;i<n;i++){const u=i*.66+.1*sin(i*4+z),a=x+u*cos(yaw),c=z-u*sin(yaw)+.1*sin(i*5+x);k.person(a,0,c,false,yaw+.5*sin(i*5.3+x),'crew');feet.push([a,c,.34])}}
 // From the roof one counts six of them on the sand, along the boards, and nobody in the middle.
 wait(-X+.2,33,PI/2,2);wait(X-.2,29.5,-PI/2,1);wait(23.5,2.0,-.6,1);wait(-15.5,59.2,PI,2)
 press(k,G_,-29.9,6.2,PI/2-.7,2,4);feet.push([-29.9,6.2,.9]);press(k,G_,X-.4,50.2,-PI/2-.2,1,7);feet.push([X-.4,50.2,.6])
 for(const [s_,d,n,seed] of [[middle+13,8.4,3,3],[middle-17,8.7,2,5],[middle-58,6.8,3,9],[middle+61,6.4,2,12]] as const){const p=place(s_,d);press(k,G_,p[0],p[2],yawAt(inner,s_),n,seed,{y:G+.40,back:.38})}
 // Cameras: one at the gate, one on each side of the ring, small ones on the boards.
 for(const [s_,d,seed,kind] of [[middle+3.4,6.2,4,'camera'],[middle-72,6.4,7,'camera'],[middle+86,6.6,9,'tripod'],[middle-36,7.4,13,'tripod']] as const){const p=place(s_,d);tv(k,G_,p[0],p[2],yawAt(inner,s_),seed,{kind,shade:seed===7,alone:seed>8,y:G})}
 for(const [x,z,yaw] of [[-X-.72,21,PI/2],[X+.72,40,-PI/2],[-17.3,-3.4,.4]] as const)remote(k,x,z,yaw,1.0,x+z)
 crewCorner(k,G_,...((p:[number,number,number])=>[p[0],p[2]] as const)(place(middle-9.5,4.4)),yawAt(inner,middle-9.5),6,{poles:[0xf2efe8,0x26345c],people:3,barrow:true,y:G});crewCorner(k,G_,-42.6,52,PI/2,11,{poles:[0xf2efe8,0xc22a2c],people:2,barrow:false,y:G});crewCorner(k,G_,42.7,45,-PI/2,14,{poles:[0xf2efe8,0x3f8f5a],people:2,barrow:false,y:G})
 steward(k,G_,32.0,62.6,PI-.5,3,o);k.person(40.8,G,63,false,PI+.4,'staff');k.person(32.6,0,58.9,false,PI+.3,'staff');feet.push([32.6,58.9,.4]);k.person(-5.8,G,-7.9,false,.2,'staff');k.person(7.3,G,-7.9,false,-.2,'staff')
 for(const e of [-1,1]){const p=place(middle+e*42,3.2);speaker(k,G_,p[0],p[2],yawAt(inner,middle+e*42)+PI,1.8,G);const q=place(middle+e*96,2.6);speaker(k,G_,q[0],q[2],yawAt(inner,middle+e*96)+PI,1.8,G)}
 mike(k,-X-.9,37,PI/2);mike(k,14,-5.6,0);tap(G_,-41.8,37.5,.6,G)
 const line=(from:number,to:number,d:number,seed:number)=>cable(k,rounds(from,to,6).map((q,i)=>{const p=place(q,d+.35*sin(i*2.3+seed));return [p[0],p[2]] as const}),{y:G+.03,seed});line(middle-84,middle-6,8.0,4);line(middle+5,middle+88,7.8,8);line(middle+2,middle+40,1.0,12);if(!s.low)line(middle-70,middle-20,8.35,15)
 // Whoever walks round with a pass, in ones and twos, on the green cloth.
 for(let i=0;i<(s.low?14:46);i++){const q=sideAt(58,-1)+(sideAt(58,1)-sideAt(58,-1))*lot([i,1,61]),d=1.0+1.6*lot([i,2,61]),p=place(q,d);if(Math.abs(q-middle)<14&&d<2)continue;if(stepped(p[0],p[2]))continue;const yaw=yawAt(inner,q)+(lot([i,3,61])<.55?0:PI*2*lot([i,4,61]));k.person(p[0],G,p[2],false,yaw);if(lot([i,5,61])<.45)k.person(p[0]+.62*cos(yaw),G,p[2]-.62*sin(yaw),false,yaw+.5*(lot([i,6,61])-.5))}
 // The car of whoever pays for the class, and the tractor's place.
 vehicles(aside(s),[{kind:'SUV',x:-42.2,z:27.5,yaw:PI+.06,paint:0xe2e3e0,y:G,dust:.10},...[-21.5,23.5].map((o,i)=>{const p=place(middle+o,3.4);return {kind:i?'Saloon' as const:'SUV' as const,x:p[0],z:p[2],yaw:yawAt(inner,middle+o)+(i?-.5:.45)+PI/2,paint:i?0x23303f:0xc9ccca,y:G+.14,dust:.04}}),{kind:'minivan',x:42.6,z:95.4,yaw:.06,paint:0xdfe0dd,y:G,dust:.2},{kind:'Pickup',x:-40.5,z:98,yaw:PI*1.5-.1,paint:0x3b4148,y:G,dust:.25}],{low:s.low})
 return feet
}
// The wall where a rider is asked how it was, by the corner.
export function interview(k:Works){const {b,low}=k,f=new Face(b,42.7,G,56.4,-PI/2);f.box(black(),-1.9,1.9,.0,2.35,-.3,-.04,'b');k.print.quad(f.at(-1.85,.06,-.02),f.at(1.85,.06,-.02),f.at(1.85,2.3,-.02),f.at(-1.85,2.3,-.02),k.print.face('press',low?240:480,low?145:290,pressed(4,4)))}
