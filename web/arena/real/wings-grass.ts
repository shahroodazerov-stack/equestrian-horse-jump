// The wings of lots-grass.ts. A wing is drawn in metres outwards from the upright, .26 to 1.16, front to +z.
import * as T from 'three'
import {M,painted,type Craft,type Mat,type P2,type P3} from '../fences-craft'
import {arc,cos,feet,max,min,PI,prism,round,sin,type Job} from '../fences-parts'
import {nameOf,unwritten,type Lot} from './lots'
import type {Grass} from './lots-grass'
type Cell=readonly [number,number,number,number]
type Pic=(name:string,part?:Cell)=>Cell
type Wing=(j:Job,l:Lot,seed:number,pic:Pic)=>void
const {abs,hypot,sqrt}=Math
const coat=(c:number,wear=.12)=>painted(c,{wear}),wood=(c=0x7b6852)=>M('wood',c,{rough:.85,wear:.6}),dark=()=>coat(0x20262a,.4)
const marigold=[0xe88a12,0xf2b51c,0xd96a10].map(c=>new T.Color(c))
const turned=(k:Craft)=>k.m.determinant()<0
// The same on the front and on the back, about the axis at x.
const two=(k:Craft,x:number,z:number,fn:()=>void)=>{k.in(x,0,z,fn);if(!k.low)k.in(x,0,-z,fn,{ry:PI})}
// The name: on a square with its figure over it, or as one line. What the mirror has turned is turned back.
const mark=(k:Craft,pic:Pic,l:Lot,x:number,y:number,w:number,h=w,part?:Cell,rz=0)=>void (unwritten(l)||k.in(x,y,0,()=>k.face(M('paint',0xffffff,{art:pic('mark '+nameOf(l),part) as [number,number,number,number],rough:.4,wear:.05}),0,0,0,w,h),{flip:turned(k),rz:turned(k)?-rz:rz}))
const line=(k:Craft,pic:Pic,l:Lot,x:number,y:number,w:number,h=w/4,part:Cell=[0,.06,1,.94],rz=0)=>void (unwritten(l)||k.in(x,y,0,()=>k.face(M('paint',0xffffff,{art:pic('line '+nameOf(l),part) as [number,number,number,number],rough:.4,wear:.05}),0,0,0,w,h),{flip:turned(k),rz:turned(k)?-rz:rz}))
// The figure of a house, cut from sheet: a ring, a wedge, a rhombus, three bars, a bird of two strokes.
const figure=(k:Craft,m:Mat,n:number,y:number,r:number)=>{
 if(n===0){k.bar(m,arc(0,y,r*.72,r*.72,0,2*PI,k.low?10:22).slice(0,-1),.002,r*.26,.006,true);return}
 if(n===1){k.cut(m,[[-r*.8,y-r*.55],[0,y-r*.2],[r*.8,y-r*.55],[0,y+r*.8]],.002,.006,{b:0});return}
 if(n===2){k.cut(m,[[0,y-r*.85],[r*.62,y],[0,y+r*.85],[-r*.62,y]],.002,.006,{b:0,holes:[[[0,y-r*.38],[r*.28,y],[0,y+r*.38],[-r*.28,y]]]});return}
 if(n===3){for(let i=0;i<3;i++)k.cut(m,[[-r*.7+i*r*.12,y-r*.55+i*r*.46],[r*.5+i*r*.12,y-r*.55+i*r*.46],[r*.62+i*r*.12,y-r*.27+i*r*.46],[-r*.58+i*r*.12,y-r*.27+i*r*.46]],.002,.006,{b:0});return}
 for(const s of [-1,1])k.cut(m,s>0?[[0,y-r*.16],[r*.86,y+r*.26],[r*.62,y+r*.02],[0,y-r*.42]]:[[0,y-r*.42],[-r*.62,y+r*.02],[-r*.86,y+r*.26],[0,y-r*.16]],.002,.006,{b:0})
}
const disk=(k:Craft,m:Mat,y:number,r:number,d:number)=>k.in(0,y,0,()=>k.turn(m,[[0,-.002],[r,-.002],[r,d-.004],[r-.006,d],[0,d]],0,0,0,{n:k.low?14:34}),{rx:PI/2})
export const grassForms:Record<Grass,Wing>={
 disc({k,H},l,seed,pic){
  const h=H-.03,c=.70,u=l.turned,frame=coat(u?l.edge:l.body),plate=coat(u?l.body:l.edge),sign_=coat(l.body),ink=coat(u?l.edge:l.body),R=min(.335,(h-.66)/2+.03),y=h/2+.01,q=k.low?3:7
  const side=(s:number):P2[]=>Array.from({length:q+1},(_,i):P2=>{const t=i/q;return [c+s*(.40-.13*sin(PI*t)),.27+(h-.27-.24)*(s>0?t:1-t)]})
  k.cut(frame,[[c-.42,.10],[c+.42,.10],[c+.42,.27],...side(1).slice(1,-1),[c+.41,h-.24],[c+.41,h],[c-.41,h],[c-.41,h-.24],...side(-1).slice(1,-1),[c-.42,.27]],0,.15,{b:.005})
  two(k,c,.0755,()=>{disk(k,plate,y,R,.035);k.in(0,0,.036,()=>figure(k,ink,l.mark??4,y,R*.62));if(u)for(const [Y,H_] of [[h-.12,.18],[.185,.13]] as const)k.box(sign_,0,Y,.004,.76,H_,.012,{b:0});k.in(0,0,.0112,()=>{line(k,pic,l,0,h-.12,.66,.165);line(k,pic,l,0,.185,.50,.125)})})
  feet(k,dark(),[c-.30,c+.30],.60,.07,.07);void seed
 },
 coin({k,H},l,seed,pic){
  const R=min(.49,H*.36),n=k.low?18:40;void pic
  for(const [x,z,s] of k.low?[[.76,0,1]] as const:[[.76,.02,1],[.90,-.30,.93]] as const){const r=R*s,y=r+.10
   k.in(x,y,z,()=>{k.turn(coat(l.body),[[r-.045,-.13],[r,-.13],[r+.004,-.12],[r+.004,.12],[r,.13],[r-.045,.13]],0,0,0,{n});for(const e of [-1,1])k.in(0,0,0,()=>{k.turn(coat(l.edge),[[0,.098],[r-.044,.098]].reverse() as unknown as P2[],0,0,0,{n});k.in(0,.103,0,()=>figure(k,coat(l.body),l.mark??4,0,r*.60),{rx:-PI/2})},{rx:e<0?PI:0})},{rx:PI/2})
   for(const e of [-1,1])k.cut(dark(),[[x+e*.12,.0],[x+e*.44,.0],[x+e*.40,.17],[x+e*.30,.13],[x+e*.17,.075]].sort(()=>0) as P2[],z,.30,{b:.004})}void seed
 },
 blocks({k,H},l,seed,pic){
  const h=H-.03,b=coat(l.body),e=coat(l.edge),w=.275
  for(const [i,z,q] of [[0,0,h],[1,.05,h-.015],[2,-.04,h-.17-.10*(seed%2)]] as const){const x=.27+w*(i+.5)+i*.012,cap=l.body===l.edge?0:.27;k.box(b,x,(q-cap)/2+.01,z,w,q-cap-.02,.275,{b:.005});if(cap){k.box(e,x,q-cap/2,z,w,cap,.275,{b:.005});two(k,x,z+.1382,()=>{if(z>=0||k.low||true)line(k,pic,l,0,q-cap*.42,w*.92,w*.23)})}else k.in(x,0,z+.1385,()=>line(k,pic,l,0,h*.55,h*.62,h*.155,undefined,PI/2))
   k.box(dark(),x,.012,z,w-.05,.024,.22,{b:0})}
 },
 mono({k,H},l,seed,pic){
  const h=H-.02,b=coat(l.body),e=coat(l.edge),edged=l.edge!==l.body
  for(const [x,q,z,w] of [[.48,h,0,.40],[.955,h-.16-.05*(seed%2),-.12,.36]] as const){k.box(b,x,q/2+.012,z,w,q-.024,.17,{b:.005});if(edged){for(const s of [-1,1])k.box(e,x+s*(w/2-.016),q/2+.012,z,.034,q-.02,.178,{b:.003});k.box(e,x,q-.012,z,w,.026,.178,{b:.003});k.box(e,x,.03,z,w,.036,.178,{b:.003})}
   two(k,x,z+.0862,()=>{});k.in(x,0,z+.0862,()=>line(k,pic,l,0,q*(l.mark===undefined?.52:.44),q*(l.mark===undefined?.86:.74),q*.205,undefined,PI/2));if(!k.low)k.in(x,0,z-.0862,()=>line(k,pic,l,0,q*(l.mark===undefined?.52:.44),q*(l.mark===undefined?.86:.74),q*.205,undefined,PI/2),{ry:PI});if(l.mark!==undefined)two(k,x,z+.0862,()=>figure(k,coat(l.ink??l.edge),l.mark!,q-.20,.105))
   k.box(dark(),x,.02,z,w+.12,.04,.34,{b:.006})}
 },
 cutout({k,H},l,seed){
  const b=coat(l.body),e=coat(l.edge,.3),h=H-.03
  for(const [x0,w,q,z] of k.low?[[.27,.80,h,0]] as const:[[.27,.46,h,.03],[.76,.40,h-.10,-.10]] as const){
   const nx=k.low?3:2,ny=k.low?4:5,P=(i:number,j:number):P2=>{const s=(i*7.31+j*3.77+seed*1.9+x0*13)%1,u=(i*2.93+j*5.17+seed*.7+x0*7)%1,a=i===0||i===nx?0:(s-.5)*.62,v=j===0||j===ny?0:(u-.5)*.70;return [x0+.035+(w-.07)*(i+a)/nx,.13+(q-.20)*(j+v)/ny]}
   const holes:P2[][]=[];for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const A=P(i,j),B=P(i+1,j),C=P(i+1,j+1),D=P(i,j+1);for(const t of (i+j+seed)%2?[[A,B,C],[A,C,D]]:[[A,B,D],[B,C,D]]){
     // A strut of four centimetres stays between two openings.
     const o=[0,1,2].map(n=>{const p=t[n],a=t[(n+1)%3],c=t[(n+2)%3],u=[a[0]-p[0],a[1]-p[1]],v=[c[0]-p[0],c[1]-p[1]],lu=hypot(u[0],u[1]),lv=hypot(v[0],v[1]),s=abs(u[0]*v[1]-u[1]*v[0])/(lu*lv),d=.020/max(.25,s);return [p[0]+u[0]/lu*d+v[0]/lv*d,p[1]+u[1]/lu*d+v[1]/lv*d] as P2}),area=(o[1][0]-o[0][0])*(o[2][1]-o[0][1])-(o[2][0]-o[0][0])*(o[1][1]-o[0][1]);if(area>.0022)holes.push(o)}}
   k.cut(b,[[x0,.09],[x0+w,.09],[x0+w,q],[x0,q]],z,.045,{b:0,holes});for(const x of [x0,x0+w])k.box(e,x,q/2+.02,z,.026,q-.04,.075,{b:0});feet(k,e,[x0+.05,x0+w-.05],.56,.06,.06)}
 },
 hoops({k,H},l,seed){
  const m=coat(l.body,.25),n=k.low?6:12;for(let i=0;i<3;i++){const x0=.275+i*.305,w=.265,h=(H-.04)*[1,.86,.70][i]-.02*(seed%2),r=w/2,z=.03-.05*i;k.bar(m,[[x0,.06],[x0,h-r],...arc(x0+r,h-r,r,r,PI,0,n).slice(1,-1),[x0+w,h-r],[x0+w,.06]],z,.044,0);for(const y of [.30,h*.55])k.rod(m,[x0,y,z],[x0+w,y,z],.014,.014,6);if(i<2)k.rod(m,[x0+w,.34,z],[x0+w+.04,.34,z-.05],.016,.016,6);k.box(m,x0+w/2,.03,z,w+.07,.06,.09,{b:.008})}
  for(const x of [.33,1.10])k.box(m,x,.03,0,.07,.055,.66,{b:.01})
 },
 fanlight({k,H},l,seed){
  const m=coat(l.body,.28),x0=.275,x1=1.075,c=(x0+x1)/2,R=(x1-x0)/2,s=H-.05-R,n=k.low?8:20,f=(x:number)=>s+sqrt(max(0,R*R-(x-c)**2))
  for(const x of [x0,x1])k.box(m,x,(s+.08)/2,0,.055,s-.08,.055);k.bar(m,arc(c,s,R,R,0,PI,n),0,.055,.050);k.bar(m,arc(c,s,R*.42,R*.42,0,PI,k.low?5:10),0,.030,.030)
  for(let i=1;i<6;i++){const a=PI*i/6;k.beam(m,[c+R*.42*cos(a),s+R*.42*sin(a)],[c+R*.98*cos(a),s+R*.98*sin(a)],0,.026,.028)}
  for(const y of [.12,.12+(s-.12)*.5,s])k.box(m,c,y,0,x1-x0-.03,.05,.040);if(seed%2||l.body!==0xf5f4ef)for(let i=1;i<7;i++)k.box(m,x0+(x1-x0)*i/7,(.12+s)/2,0,.034,s-.14,.022,{b:0});else for(const x of [c-R*.34,c+R*.34])k.box(m,x,(.12+s)/2,0,.030,s-.14,.028,{b:0})
  feet(k,m,[x0,x1],.62,.075,.075);void f
 },
 rings({k,H},l,seed){
  const m=coat(l.body,.2),n=k.low?10:24,tops=[H-.04,(H-.04)*.70];for(let i=0;i<2;i++){const r=.222,x=.275+r+i*.475,q=round((tops[i]-.05)/(2*r-.02)),s=(tops[i]-.05)/q/2;for(let j=0;j<q;j++){k.bar(m,arc(x,.05+s*(2*j+1),r,s,0,2*PI,n).slice(0,-1),0,.042,.052,true);if((j+i+seed)%2===0)k.bar(m,arc(x,.05+s*(2*j+1),r*.5,s*.5,0,2*PI,k.low?8:16).slice(0,-1),0,.026,.030,true)}
   for(const e of [-1,1])k.box(m,x+e*(r+.004),tops[i]/2,-.02,.030,tops[i]-.08,.030,{b:0})}feet(k,m,[.34,1.12],.62,.07,.07)
 },
 rungs({k,H},l,seed){
  const m=coat(l.body,.45),x=[.30,.665,1.03],h=[H-.04,(H-.04)*.80,(H-.04)*(seed%2?.60:.80)],e=coat(l.edge,.3);x.forEach((u,i)=>{k.box(m,u,h[i]/2+.02,0,.075,h[i]-.04,.075,{b:.008});k.box(m,u,h[i]+.006,0,.095,.024,.095,{b:.006})})
  const N=5;for(let i=0;i<2;i++)for(let j=0;j<N;j++){const y=.22+j*(H-.30)/N;if(y>h[i+1]-.06){if(y<h[i]-.1)k.beam(m,[x[i]+.03,y+.10],[x[i+1]-.03,h[i+1]-.10],0,.07,.028);break}k.box((j+i)%3===2&&l.edge!==l.body?e:m,(x[i]+x[i+1])/2,y,0,x[i+1]-x[i]-.07,.085,.026)}
  k.box(m,(x[0]+x[2])/2,.055,0,x[2]-x[0]+.10,.09,.06,{b:.008});feet(k,m,x,.66,.08,.08)
 },
 picket({k,H},l,seed){
  const m=coat(l.body,.5),n=k.low?5:9,x0=.285,x1=1.15,w=(x1-x0)/n,h=H*.80;k.box(m,.30,(H-.05)/2,-.02,.09,H-.05,.09,{b:.008});k.box(m,.30,H-.035,-.02,.12,.035,.12,{b:.008})
  for(let i=0;i<n;i++){const c=x0+.075+w*i*.93,q=h+.10*sin(PI*(i+.5)/n)-.012*((i*7+seed)%3);k.cut(m,[[c-w*.33,.07],[c+w*.33,.07],[c+w*.33,q-.05],[c,q],[c-w*.33,q-.05]],.022,.022,{b:.003})}for(const y of [.27,h*.76])k.box(m,(x0+x1)/2,y,-.006,x1-x0,.075,.032);k.beam(m,[x1-.04,.03],[x1-.06,h*.7],-.06,.05,.05);feet(k,m,[.36,x1-.08],.60,.07,.07)
 },
 turret({k,H},l,seed){
  const n=l.sides??4,round_=n>4,b=coat(l.body,.35),j=coat(l.edge,.2),r=round_?.30:.355,c=.58,h=H-.30,R=r+.055,rows=k.low?4:7,a=round_?PI/n:PI/4,face=r*cos(PI/n)
  prism(k,b,[[r,.0],[r,h],[0,h]],n,c,0,0,a);prism(k,M('shingle',l.ink,{wear:.3,size:.7}),[[0,h-.012],[R,h-.012],[R*.98,h+.03],[.02,h+.285],[0,h+.29]],n,c,0,0,a)
  // White joints between the painted blocks, on every side that somebody sees.
  const sides=round_?n:4,W=2*r*sin(PI/n);for(let q=0;q<sides;q++){if(k.low&&sin(a+2*PI*(q+.5)/n)<-.3)continue;const t=a+2*PI*(q+.5)/n;k.in(c+face*cos(t),0,face*sin(t),()=>{for(let i=1;i<rows;i++)k.box(j,0,h*i/rows,0,W-.006,.012,.008,{b:0});for(let i=0;i<rows;i++)for(const u of round_?[(i%2?.18:-.18)*W]:i%2?[0]:[-W*.27,W*.27])k.box(j,u,h*(i+.5)/rows,0,.012,h/rows-.012,.008,{b:0})},{ry:PI/2-t})}
  // A low piece of the same wall beside it, and moss-grey shingles where the sun does not come.
  if(!round_){const w=.24,q=.62;k.box(b,1.03,q/2,-.03,w,q,.36,{b:.006});k.box(M('shingle',l.ink,{wear:.3,size:.7}),1.03,q+.025,-.03,w+.05,.05,.42,{b:.01});for(let i=1;i<3;i++)k.box(j,1.03,q*i/3,.152,w-.004,.012,.006,{b:0})}void seed
 },
 trellis({k,H},l,seed,pic){
  const m=coat(l.body,.3),h=H-.05,x0=.275,x1=.925,z=.17,s=k.low?.26:.15,N=Math.ceil((x1-x0+h)/s)
  for(const e of k.low?[1]:[1,-1]){for(const x of [x0,x1])k.box(m,x,h/2+.02,e*z,.06,h-.04,.05,{b:.006});for(const y of [.10,h-.03])k.box(m,(x0+x1)/2,y,e*z,x1-x0,.075,.045)
   for(let i=1;i<N;i++)for(const d of [1,-1]){const o=i*s,a:P2=[max(0,o-(h-.14)),min(o,h-.14)],b:P2=[min(o,x1-x0),max(0,o-(x1-x0))];if(hypot(a[0]-b[0],a[1]-b[1])<.05)continue;const q=([u,v]:P2):P2=>[d>0?x0+u:x1-u,.11+v];k.beam(m,q(a),q(b),e*z+d*.006,.030,.011,0)}}
  k.box(m,(x0+x1)/2,h,0,x1-x0+.09,.05,.42,{b:.008});if(!k.low)for(const x of [x0,x1])for(const y of [.10,h*.5])k.box(m,x,y,0,.035,.06,.30,{b:0});k.in((x0+x1)/2,0,z+.036,()=>{k.box(coat(l.paper??l.body),0,h-.40,0,.40,.56,.012,{b:0});k.in(0,0,.0072,()=>mark(k,pic,l,0,h-.40,.40,.54,[.02,0,.98,1]))});k.beam(m,[x1+.23,.03],[x1,.72],0,.06,.05);feet(k,m,[x0+.05,x1-.05],.62,.07,.07);void seed
 },
 cubes({k,H},l,seed,pic){
  const b=coat(l.body),e=coat(l.edge),h=H-.03,w=.44
  for(const [x,z,q] of [[.27+w/2,.02,h],[.285+w*1.5,-.10,h-.20]] as const){const a=q/2;for(const [y0,y1] of [[.03,a-.02],[a+.02,q-.05]] as const)k.box(b,x,(y0+y1)/2,z,w,y1-y0,w,{b:.004});for(const y of [a,q-.024])k.box(e,x,y,z,w+.012,.048,w+.012,{b:.004});two(k,x,z+w/2+.0012,()=>{line(k,pic,l,0,q-.17,w*.94,w*.235);figure(k,coat(l.ink??l.edge),l.mark??3,a*.52,.135)});if(!k.low)k.in(x-w/2-.0012,0,z,()=>figure(k,coat(l.ink??l.edge),l.mark??3,a*.52,.135),{ry:-PI/2});k.box(dark(),x,.015,z,w-.06,.03,w-.06,{b:0})}void seed
 },
 bricks({k,H},l,seed){
  const m=coat(l.body,.35),j=coat(l.edge,.3),h=[H-.04,(H-.04)*.74,(H-.04)*.46];let x=.265;for(let i=0;i<3;i++){const w=i?.27:.34,z=-.01*i,q=h[i],n=round(q/(k.low?.17:.098)),r=q/n;k.box(j,x+w/2,q/2,z,w-.008,q-.004,.292,{b:0})
   for(let a=0;a<n;a++){const parts=k.low?[[0,1]]:a%2?[[0,.5],[.5,1]]:[[0,.25],[.25,.75],[.75,1]];for(const [u,v] of parts){const t=.94+.12*k.r();void t;k.box(m,x+w*(u+v)/2,r*(a+.5),z,w*(v-u)-.011,r-.012,.302,{b:0})}}
   k.box(j,x+w/2,q+.014,z,w+.03,.034,.335,{b:.006});x+=w+.002}void seed
 },
 booth({k,H},l,seed,pic){
  const m=coat(l.body,.2),w=.60,x=.30+w/2,h=min(1.72,H-.05),b=h-.30,s=w/2-.035,pane=M('glaze',0x1b2622,{rough:.12,wear:0}),bar=coat(l.edge,.15)
  for(const a of [-1,1])for(const c of [-1,1])k.box(m,x+a*s,b/2+.03,c*s,.07,b,.07,{b:.006});k.box(m,x,.06,0,w,.12,w,{b:.008});k.box(m,x,b-.02,0,w+.02,.10,w+.02,{b:.006});k.box(m,x,b+.12,0,w-.03,.20,w-.03,{b:.006});k.box(m,x,b+.235,0,w+.03,.035,w+.03,{b:.008})
  // The low dome: four flat arcs.
  k.skin(m,k.low?4:8,k.low?4:8,(u,v)=>{const X=u*2-1,Z=v*2-1;return [x+X*w*.50,b+.25+.085*sqrt(max(0,(1-X*X*.92)*(1-Z*Z*.92))),-Z*w*.50]},{back:false})
  for(let q=0;q<4;q++){if(k.low&&q===2)continue;k.in(x,0,0,()=>k.in(0,0,w/2-.05,()=>{k.box(pane,0,b/2+.06,-.012,w-.12,b-.20,.006,{b:0});for(let i=1;i<3;i++)k.box(bar,-(w-.13)/2+(w-.13)*i/3,b/2+.06,0,.018,b-.20,.018,{b:0});for(let i=1;i<(k.low?4:7);i++)k.box(bar,0,.14+(b-.20)*i/(k.low?4:7),0,w-.13,.016,.018,{b:0});k.box(coat(l.paper??l.edge),0,b+.12,.032,w-.14,.125,.012,{b:0});k.in(0,0,.0395,()=>line(k,pic,l,0,b+.12,w-.15,.118))}),{ry:q*PI/2})}void seed
 },
 whorl({k,H},l,seed){
  const R=min(.45,(H-.12)/2),x=.285+R,y=R+.14,n=k.low?18:44,s=M('stone',l.body,{rough:.85,wear:.35}),g=M('brass',l.edge,{rough:.42,metal:.55,wear:.25}),t=k.low?9:22
  k.in(x,y,0,()=>k.turn(s,[[R-.085,-.085],[R-.02,-.09],[R,-.06],[R,.06],[R-.02,.09],[R-.085,.085],[R-.095,0],[R-.085,-.085]],0,0,0,{n}),{rx:PI/2});k.bar(coat(0x7f8283,.2),arc(x,y,R-.045,R-.045,0,2*PI,n).slice(0,-1),.088,.012,.012,true)
  for(let i=0;i<3;i++){const a=PI/2+i*2*PI/3,cx=x+(R-.095)*.50*cos(a),cy=y+(R-.095)*.50*sin(a),r=(R-.095)*.46;k.bar(g,Array.from({length:t+1},(_,j):P2=>{const u=j/t,q=r*(1-.86*u),b=a+PI*.95-u*4.2*PI;return [cx+q*cos(b),cy+q*sin(b)]}),0,.026,.060)}
  k.box(s,x,.055,0,R*1.35,.11,.40,{b:.012});for(const e of [-1,1])k.cut(s,[[x+e*.02,.10],[x+e*R*.68,.10],[x+e*R*.66,.30]].sort((p,q)=>e*(p[0]-q[0])) as P2[],0,.17,{b:0});void seed
 },
 splay({k,H},l,seed,pic){
  const b=coat(l.body),e=coat(l.edge),h=H-.03;for(const [c,q,z] of k.low?[[.60,h,0]] as const:[[.55,h,.03],[.94,h-.14,-.16]] as const){const n=5,s=(d:number):P2[]=>Array.from({length:n+1},(_,i):P2=>{const t=i/n;return [c+d*(.145+.135*(1-t)**2.2),.05+(q-.05)*t]});k.cut(b,[...s(-1).reverse(),...s(1)].reverse() as P2[],z,.11,{b:.004});two(k,c,z+.056,()=>{figure(k,e,l.mark??2,q-.36,.17);line(k,pic,l,0,q-.80,.31,.0775)});k.box(b,c,.03,z,.62,.055,.34,{b:.006})}void seed
 },
 loco({k,H},l,seed,pic){
  // The front of a diesel, as the carpenters of the show have built it: black plough with its bars, red nose, the
  // two windows of the cab with the lamps between them, white handrails that come down like a W.
  const m=coat(l.body,.12),d=coat(l.edge,.3),w=coat(0xf4f3ee,.1),glass=M('glaze',0x141a1f,{rough:.12,wear:0}),x0=.285,x1=1.15,c=(x0+x1)/2,h=min(1.62,H-.02),W=x1-x0,nose=h*.60
  k.cut(d,[[x0+.01,.03],[x1-.01,.03],[x1-.01,.46],[x0+.01,.46]],0,.50,{b:.01});k.cut(d,[[x0-.02,.02],[x1+.02,.02],[x1-.05,.24],[x0+.05,.24]],.27,.10,{b:.008});for(let i=0;i<(k.low?4:9);i++)k.box(M('iron',0x3a3d41,{rough:.5,wear:.5}),x0+.07+(W-.14)*i/(k.low?3:8),.34,.258,.024,.20,.022,{b:0})
  k.cut(m,[[x0,.44],[x1,.44],[x1,nose-.05],[x1-.05,nose],[x0+.05,nose],[x0,nose-.05]],.02,.52,{b:.02})
  k.cut(m,[[x0+.03,nose-.02],[x1-.03,nose-.02],[x1-.05,h-.14],[x1-.17,h-.02],[c+.13,h],[c-.13,h],[x0+.17,h-.02],[x0+.05,h-.14]],-.05,.42,{b:.02})
  for(const e of [-1,1]){k.cut(glass,([[.065,h-.36],[.335,h-.36],[.315,h-.15],[.065,h-.12]] as P2[]).map(([a,b]):P2=>[c+e*a,b]),.158,.012,{b:0});k.bar(d,([[.065,h-.36],[.335,h-.36],[.315,h-.15],[.065,h-.12]] as P2[]).map(([a,b]):P2=>[c+e*a,b]),.166,.016,.012,true)}
  k.box(d,c,h-.19,.162,.095,.17,.03,{b:.004});for(const e of [-1,1])k.in(c,h-.19+e*.040,.176,()=>k.turn(M('glaze',0xe9e6da,{rough:.15,wear:0}),[[0,.016],[.022,.012],[.030,0]].reverse() as P2[],0,0,0,{n:10}),{rx:PI/2})
  for(const e of [-1,1])k.bar(w,[[c+e*.03,nose-.05],[c+e*.20,nose-.05],[c+e*.30,nose-.17],[c+e*.36,.62],[c+e*.38,.40]],.300,.018,0)
  k.in(c,0,.2832,()=>line(k,pic,l,0,(.46+nose)/2-.03,.74,.185));for(const e of [-1,1])if(!k.low)k.in(e<0?x0-.0012:x1+.0012,0,.02,()=>k.box(w,0,.47,0,.004,.035,.50,{b:0}));k.box(w,c,.455,.2825,W-.03,.026,.004,{b:0});void seed
 },
 drum({k,H},l,seed,pic){
  const h=H-.02,c=.60,r=.30,n=k.low?14:34;k.turn(coat(l.body),[[0,.02],[r,.02],[r,h-.05]],c,0,0,{n});k.turn(coat(l.edge),[[r,h-.05],[r+.012,h-.045],[r+.012,h],[0,h]],c,0,0,{n});k.turn(coat(l.edge),[[r+.014,0],[r+.014,.05],[r,.06]],c,0,0,{n});const t=turned(k),y=h*.60,s=.42
  for(const q of k.low?[0]:[0,PI])k.in(c,0,0,()=>k.skin(M('paint',0xffffff,{art:pic('mark '+nameOf(l)) as [number,number,number,number],rough:.4,wear:.05}),k.low?4:10,1,(u,v)=>{const a=(t?.5-u:u-.5)*s/r;return [(r+.0025)*sin(a),y+(v-.5)*s,(r+.0025)*cos(a)]},{back:false,t:0}),{ry:q})
  k.turn(coat(l.edge),[[0,0],[.135,0],[.135,.60],[0,.62]],1.02,0,-.06,{n:k.low?10:20});void seed
 },
 hung({k,H},l,seed,pic){
  const m=coat(l.edge,.35),b=coat(l.body),h=H-.04;for(const [x,w,q,z] of [[.55,.52,h,.02],[1.00,.32,h-.08,-.10]] as const){const n=k.low?4:round(w/.075);for(const e of [-1,1])k.box(m,x+e*(w/2-.022),q/2+.03,z,.050,q-.06,.075,{b:.006});for(const y of [.12,q-.03])k.box(m,x,y,z,w,.06,.075,{b:.006});for(let i=0;i<n;i++)k.beam(m,[x-w/2+.05+(w-.10)*(i+.2)/n,.13],[x-w/2+.05+(w-.10)*(i+.8)/n,q-.05],z,(w-.10)/n*.92,.020,0);feet(k,m,[x-w/2+.05,x+w/2-.05],.60,.075,.075)}
  two(k,.55,.068,()=>{k.box(b,0,h-.42,0,.42,.60,.014,{b:.003});k.in(0,0,.0082,()=>{figure(k,coat(l.ink??l.edge),l.mark??2,h-.34,.17);line(k,pic,l,0,h-.63,.39,.0975)})});void seed
 },
 pier({k,l:q,H},l,seed){
  const m=M('brick',l.body,{wear:.35}),s=M('stone',l.edge,{rough:.85,wear:.35}),h=H-.12;k.box(m,.545,h/2,0,.50,h,.42,{b:.006});k.box(s,.545,h+.035,0,.58,.07,.50,{b:.014});k.box(s,.545,.05,0,.54,.10,.46,{b:.01});k.box(m,.975,.29,-.02,.36,.58,.30,{b:.006});k.box(s,.985,.60,-.02,.40,.05,.36,{b:.012});q.tuft('fern',1.0,.02,.24,.34,.34,k.low?3:7);void seed
 },
 fan({k,l:q,H},l,seed){
  const o=M('oak',l.body,{rough:.75,wear:.3}),e=M('oak',l.edge,{rough:.75,wear:.3}),R=min(.90,H-.42),cx=.27,cy=H-.10-R,n=k.low?7:16,A=(r:number):P2[]=>arc(cx,cy,r,r,.0,PI/2,n)
  for(const z of k.low?[0]:[.05,-.05]){k.bar(o,A(R),z,.075,.045);k.bar(o,A(R*.56),z,.055,.040);for(let i=0;i<=5;i++){const a=PI/2*i/5;k.beam(i%2?e:o,[cx+.02*cos(a),cy+.02*sin(a)],[cx+R*cos(a),cy+R*sin(a)],z,.055,.036)}}
  k.box(o,cx+.03,(cy+R)/2,0,.085,cy+R,.13,{b:.008});k.box(o,cx+R/2,cy-.03,0,R+.04,.08,.13,{b:.008});for(const x of [cx+.30,cx+R-.04])k.box(e,x,cy/2,0,.08,cy,.10,{b:.006});feet(k,e,[cx+.04,cx+R-.04],.64,.08,.08)
  // Marigolds are tied to the rim, thicker where it is steep.
  for(let i=0,m=k.low?6:15;i<m;i++){const a=.05+1.45*(i+.4*q.r())/m,x=cx+(R+.045)*cos(a),y=cy+(R+.045)*sin(a),r=.070+.022*sin(i*2.3+seed);q.dome('daisies',[x,y,.02],[r,r,r*1.2],k.low?6:13,.075,{from:-.9,bloom:true,tints:marigold,shade:.6});if(i%2===0)q.dome('ivy',[x,y,-.01],[r*1.2,r*1.1,r*1.2],k.low?3:6,.085,{from:-.9,shade:.45})}
 },
 rock({k,H},l,seed){
  const lump=(x:number,y:number,z:number,r:P3,s:number,c:number)=>{const nu=k.low?8:20,nv=k.low?6:13;k.skin(M('granite',c,{rough:.9,wear:.2,size:1.1}),nu,nv,(u,v)=>{const a=-2*PI*u,b=PI*(v-.5),d=[cos(b)*cos(a),sin(b),cos(b)*sin(a)],q=1+.11*sin(3*d[0]+s*2.1+2*d[1])+.09*sin(5.1*d[2]+4*d[1]*d[0]+s)+.07*sin(9*d[1]+6*d[0]*cos(s)+s*3)+.035*sin(17*d[0]+13*d[2]+s*5),e=(t:number)=>Math.sign(t)*abs(t)**.72;return [x+r[0]*q*e(d[0]),max(.0,y+r[1]*q*e(d[1])),z+r[2]*q*e(d[2])]},{back:false,shade:(u,v)=>.62+.38*min(1,v*1.7)})}
  const h=H-.08;lump(.56,h*.27,.02,[.29,h*.30,.25],seed+1,l.edge);lump(.54,h*.72,-.01,[.24,h*.27,.21],seed*1.7+4,l.body);lump(.97,h*.20,-.03,[.21,h*.23,.22],seed*2.3+9,l.body)
 },
 trestle({k,H},l,seed){
  const m=M('oak',l.body,{rough:.7,wear:.35}),e=M('oak',l.edge,{rough:.7,wear:.4}),h=H-.06;k.box(m,.325,h/2,0,.13,h,.15,{b:.01});k.box(e,.325,h+.012,0,.16,.03,.18,{b:.008});k.box(m,1.07,h*.35,0,.11,h*.70,.13,{b:.01});for(const [a,b,t] of [[h-.07,h*.66,.10],[h*.68,h*.38,.085],[h*.38,.13,.085]] as const)k.beam(m,[.32,a],[1.10,b],.0,t,.075,.008);k.beam(e,[.36,.10],[1.05,h*.60],-.05,.07,.04);if(!k.low)for(const [x,y] of [[.325,h-.09],[.325,h*.66],[.325,h*.37],[1.07,h*.64],[1.07,h*.38]] as const)k.in(x,y,.078,()=>k.turn(M('iron',0x2c2a27,{rough:.6}),[[.022,0],[.022,.008],[0,.012]],0,0,0,{n:6}),{rx:PI/2});feet(k,m,[.325,1.07],.74,.10,.11);void seed
 }
}
