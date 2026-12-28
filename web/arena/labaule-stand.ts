// The two stands of La Baule. The big one on the south side is of white concrete with fifteen rows, and over it lies a
// roof that looks up at the sky: seventeen beams of glued timber, laths across them and a skin the daylight comes
// through. The far one stands on the ground floor of a flat house, with planks along its back and white tents on its roof.
import type {Body,P3} from './body'
import type {Cloths} from './labaule-cloth'
import {east,stand} from './labaule-plan'
import {Face} from './joinery'
import type {Print} from './parts'
import {flagpoles} from './real/poles'
import type {Stage} from './real/stage'
import {curtain,frame,pagoda} from './real/tent'
import {Tiers,alu,black,every,galv} from './real/tiers'
import {paint} from './surfaces'

const {PI,abs,floor,max,min,round,sin}=Math
const WHITE=0xf6f5f0,GREY=0x8b9196,BEAM=0x8d5e38,LATH=0xa57a4c
const white=()=>paint('fibre',WHITE),tube=()=>paint('fibre',0xf0f0ec)
// Where people come up into the rows, along the stand from its middle. The platforms jut out in front of them.
export const ways=[-38.4,-22.2,-6,10.2,26.4] as const
export function big(stage:Stage,cloth:Cloths){
 const mid=(stand.z0+stand.z1)/2,half=(stand.z1-stand.z0)/2,t=new Tiers(stage,{x:stand.x,z:mid,yaw:-PI/2},17),{b,low,r}=t,{rows,tread,rise,y:Y}=stand
 const top=Y+rise*(rows-1),back=-rows*tread,UP=7,w=white(),floor_=paint('concrete',0xa9a59b),tint=(k:number)=>{k*=1.32;b.hue=[k,k*.998,k*.985]}
 const edges=[-half,...ways,38.2,half],cuts=ways.flatMap(x=>[{x0:x-1.25,x1:x+1.25,from:0,to:UP-1}])
 t.rows({edges,aisle:1.15,gap:low?1.06:.52,tier:{z:0,y:Y,rows,tread,rise},cuts,colour:(x,j)=>(floor(x*2.1)*7+j*13)%17===0?0x9aa0a3:GREY,full:(x,j)=>j>12&&abs(x+14)<7?.5:.955,hoops:0,ends:true,deck:0xbab6ad})
 // In front of the rows: a white wall a man high with a rail on it, and at its foot three steps of concrete where one may stand.
 const parts:[number,number][]=[];{let a=-half;for(const x of ways){parts.push([a,x-2.55]);a=x+2.55}parts.push([a,half])}
 for(const [p,q] of parts){
  const n=max(1,round((q-p)/4.05));for(let i=0;i<n;i++){const u=p+(q-p)*i/n,v=p+(q-p)*(i+1)/n;tint(.93+.09*r());b.quad(w,[u,.2,.16],[v,.2,.16],[v,Y+.06,.16],[u,Y+.06,.16],[1,0,0])}b.hue=undefined
  b.quad(w,[p,Y+.06,.16],[q,Y+.06,.16],[q,Y+.06,-.06],[p,Y+.06,-.06],[1,0,0])
  for(const h of low?[1.0]:[.36,.68,1.0])b.pipe(tube(),[[p,Y+h,.05],[q,Y+h,.05]],h>.9?.026:.016,low?3:5);for(let i=0,k=round((q-p)/2);i<=k;i++)b.pipe(tube(),[[p+(q-p)*i/k,Y+.05,.05],[p+(q-p)*i/k,Y+1,.05]],.024,low?3:5)
 }
 for(let j=0;j<3;j++){const z=3.05-j*.92,y=.14+j*.27;for(const [p,q] of parts){tint(.94+.06*r());b.quad(floor_,[p,y,z],[q,y,z],[q,y,z-.92],[p,y,z-.92],[1,0,0]);b.quad(floor_,[p,y-.27,z],[q,y-.27,z],[q,y,z],[p,y,z],[1,0,0]);b.hue=undefined
  for(let x=p+.4;x<q-.3;x+=(low?1.25:.56)*(.85+.4*r()))if(r()<(j?.9:.8))t.person(x,y,z-.45,r()<(j===2?.5:.72))}}
 // The platforms: five metres of white parapet, someone always leans on it. Cloth in the colours of the house hangs on two of them.
 for(const [i,x] of ways.entries()){
  const a=x-2.5,c=x+2.5,F=1.72,p=2.5;b.quad(floor_,[a,p,F],[c,p,F],[c,p,-.05],[a,p,-.05],[1,0,0]);tint(.95+.05*r())
  b.slab(w,x,p/2+.55,F-.09,5,p+1.0,.18,'b');for(const s of [-1,1])b.slab(w,x+s*2.41,p/2+.55,F/2-.02,.18,p+1.0,F-.2,'bf');b.hue=undefined
  b.pipe(tube(),[[a,p+1.24,0],[a,p+1.24,F-.1],[c,p+1.24,F-.1],[c,p+1.24,0]],.024,low?3:5)
  for(let k=0;k<(low?2:5);k++)t.person(x-1.9+3.8*r(),p,F-.45-.3*r(),false)
  if(i%2)continue;const g=(u:number,v:number):P3=>t.world([x+u,v,F+.02]);cloth.quad(g(-1.7,p-.35),g(1.7,p-.35),g(1.7,p+.75),g(-1.7,p+.75),'letters')
 }
 // The stairs sink into the rows between two walls that fall with them.
 for(const x of ways){
  const z1=-UP*tread,y1=Y+rise*UP,n=low?8:18;for(let i=0;i<n;i++){const y=2.5+(y1-2.5)*(i+1)/n,z=z1*(i+.5)/n;b.quad(alu(),[x-.62,y,z-z1/n/2],[x+.62,y,z-z1/n/2],[x+.62,y,z+z1/n/2],[x-.62,y,z+z1/n/2],[1,0,0]);b.quad(paint('concrete',0x8e8a82),[x-1.1,y-(y1-2.5)/n,z-z1/n/2],[x+1.1,y-(y1-2.5)/n,z-z1/n/2],[x+1.1,y,z-z1/n/2],[x-1.1,y,z-z1/n/2],[1,0,0]);b.quad(paint('concrete',0x9c988f),[x-1.1,y-.004,z-z1/n/2],[x+1.1,y-.004,z-z1/n/2],[x+1.1,y-.004,z+z1/n/2],[x-1.1,y-.004,z+z1/n/2],[1,0,0])}
  for(const s of [-1,1]){
   const u=x+s*1.16,v=x+s*1.34,A:P3[]=[[u,2.4,.1],[u,Y+1.02,.1],[u,y1+.98,z1-.1],[u,y1-.4,z1-.1]],B=A.map(p=>[v,p[1],p[2]] as P3),k=.93+.08*r();tint(k)
   s>0?b.quad(w,A[3],A[0],A[1],A[2]):b.quad(w,A[0],A[3],A[2],A[1]);s>0?b.quad(w,B[0],B[3],B[2],B[1]):b.quad(w,B[3],B[0],B[1],B[2]);s>0?b.quad(w,A[1],B[1],B[2],A[2]):b.quad(w,B[1],A[1],A[2],B[2]);b.quad(w,s>0?A[0]:B[0],s>0?B[0]:A[0],s>0?B[1]:A[1],s>0?A[1]:B[1]);b.hue=undefined
   if(!low)b.pipe(tube(),[[x+s*1.04,3.5,0],[x+s*1.04,y1+.95,z1]],.02,4)
  }
  if(!low)for(let j=UP;j<rows-1;j+=1)t.hoop(x+.5,Y+j*rise,-j*tread-.12,Y+(j+1)*rise,-(j+1)*tread-.08)
 }
 // The walk along the top, white wall behind it, and over that the pale sheets between the feet of the roof.
 const W0=back,W1=back-2.5,step=2*half/16;b.quad(floor_,[-half,top,W0],[half,top,W0],[half,top,W1],[-half,top,W1],[1,0,0])
 b.quad(w,[-half,top,W1],[half,top,W1],[half,top+1.02,W1],[-half,top+1.02,W1],[1,0,0])
 for(let i=0;i<16;i++){const a=-half+i*step+.2,c=a+step-.4,n=low?1:5;for(let j=0;j<n;j++){tint(.90+.12*r());b.quad(paint('canvas',0xd5d3c8),[a+(c-a)*j/n+.03,top+1.05,W1-.12],[a+(c-a)*(j+1)/n-.03,top+1.05,W1-.12],[a+(c-a)*(j+1)/n-.03,top+2.75,W1-.12],[a+(c-a)*j/n+.03,top+2.75,W1-.12],[0,1,0])}b.hue=undefined
  b.slab(paint('timber',LATH),(a+c)/2,top+1.95,W1-.2,c-a+.3,.09,.07,'lr')}
 for(let i=0;i<(low?14:52);i++)t.person(-half+1+(2*half-2)*r(),top,W0-.5-1.4*r(),r()<.2)
 // The roof. Each beam rests on a foot of timber behind the walk, is held once more by a strut from the edge of the
 // walk, and runs out over the first row, thinner as it goes.
 const lean=(z:number)=>top+3.1+(15.05-top-3.1)*((-W1+2.4+z)/(-W1+2.4)),z0=W1-2.4,front=.15,N=16
 for(let i=0;i<=N;i++){
  const x=-half+.12+(2*half-.24)*i/N,k=.86+.24*r(),m=paint('timber',BEAM);b.hue=[k,k*.985,k*.96]
  const cut=low?[0,1]:[0,.3,.62,.84,1],deep=(q:number)=>.98-.56*max(0,(q-.35)/.65)**1.3;for(let j=1;j<cut.length;j++){const q0=cut[j-1],q1=cut[j],P=(q:number,d:number,s:number):P3=>{const z=z0+(front-z0)*q;return [x+s*.11,lean(z)-d,z]};for(const s of [-1,1]){const g:[P3,P3,P3,P3]=[P(q0,deep(q0),s),P(q1,deep(q1),s),P(q1,0,s),P(q0,0,s)];s<0?b.quad(m,g[0],g[1],g[2],g[3]):b.quad(m,g[1],g[0],g[3],g[2])}b.quad(m,P(q0,deep(q0),-1),P(q0,deep(q0),1),P(q1,deep(q1),1),P(q1,deep(q1),-1))}
  b.slab(m,x,lean(front)-.21,front,.22,.42,.02,'k')
  b.bar(m,[x,top-.1,W1-.62],[x,lean(W1-.9)-.5,W1-.9],.24,.86,false);b.bar(m,[x,top+.02,W0-.14],[x,lean(-7.6)-.72,-7.6],.15,.20,false);b.hue=undefined
  if(!low){b.slab(galv(),x,top+.12,W0-.16,.26,.26,.3,'b');b.slab(paint('steel',0x3a3d40),x,lean(-7.6)-.74,-7.6,.28,.34,.4,'t')}
 }
 const purlins=low?8:15;for(let j=0;j<=purlins;j++){const z=z0+.15+(front-.2-z0)*j/purlins,n=low?1:8;for(let i=0;i<n;i++){const k=.86+.24*r();b.hue=[k,k*.985,k*.96];b.slab(paint('timber',LATH),-half+2*half*(i+.5)/n,lean(z)+.10,z,2*half/n,.40,.10,'tlr',[1,0,0])}b.hue=undefined}
 // The skin in sheets, some of them greener than others after ten winters under the cypresses.
 const skin=paint('canvas',0xdfe1d6);for(let i=0;i<(low?8:34);i++){const n=low?8:34,a=-half-.35+(2*half+.7)*i/n,c=a+(2*half+.7)/n,k=.90+.12*r();b.hue=[k*.985,k,k*.95];b.leaf(skin,[a+.02,lean(front+.35)+.24,front+.35],[c-.02,lean(front+.35)+.24,front+.35],[c-.02,lean(z0-.5)+.24,z0-.5],[a+.02,lean(z0-.5)+.24,z0-.5],[0,0,1])}b.hue=undefined
 b.slab(tube(),0,lean(front)+.12,front+.38,2*half+.7,.34,.05,'k',[1,0,0]);for(const s of [-1,1])b.bar(tube(),[s*(half+.36),lean(front+.38)+.12,front+.38],[s*(half+.36),lean(z0-.5)+.12,z0-.5],.05,.34)
 // Both ends: white slabs in steps, with their joints, and a sheet of the same skin high up under the last beam.
 for(const s of [-1,1]){
  const x=s*(half+.02),X=s*(half+.26),e=(p:P3[],q:P3[])=>s>0?b.quad(w,p[0],p[1],p[2],p[3]):b.quad(w,q[0],q[1],q[2],q[3]),slab=(za:number,zb:number,ya:number,yb:number)=>{tint(.92+.09*r());const O=[[X,ya,za],[X,ya,zb],[X,yb,zb],[X,yb,za]] as P3[];e(O,[O[1],O[0],O[3],O[2]]);const I=O.map(p=>[x,p[1],p[2]] as P3);e([I[1],I[0],I[3],I[2]],I);b.quad(w,s>0?[x,yb,za]:[X,yb,za],s>0?[X,yb,za]:[x,yb,za],s>0?[X,yb,zb]:[x,yb,zb],s>0?[x,yb,zb]:[X,yb,zb]);b.quad(w,s>0?[x,ya,za]:[X,ya,za],s>0?[X,ya,za]:[x,ya,za],s>0?[X,yb,za]:[x,yb,za],s>0?[x,yb,za]:[X,yb,za]);b.hue=undefined}
  const n=9,run=(-W1+1.2)/n;for(let i=0;i<n;i++){const za=.18-run*i,zb=za-run,yb=Y+rise*max(0,min(rows,-zb/tread))+1.0,h=min(yb,top+1.05);for(let y=0;y<h-.05;){const d=min(h,y+1.55);slab(za,zb+.012,y,d-.012);y=d}}
  b.leaf(skin,[X-s*.1,top+1.1,W1+.4],[X-s*.1,top+1.1,W1-.7],[X-s*.1,lean(W1-.7)-.1,W1-.7],[X-s*.1,lean(W1+2.6)-.1,W1+2.6])
  // A window with a small balcony, and glass doors below it.
  const p=t.world([X,0,-7.4]),f=new Face(b,p[0],0,p[2],s>0?0:PI),dark=paint('glass',0x3b474c);f.box(dark,-1.6,.5,3.1,5.1,.01,.06,'k');f.box(paint('steel',0x8d9294),-.58,-.52,3.1,5.1,.05,.09,'k')
  void f
 }
 // The press sits in a white box with a front of glass that hangs under the roof over the last rows.
 {
  const c=-13.3,a=c-8.1,e=c+8.1,z=-4.6,zb=-12.4,y=9.55,h=3.05;tint(1);b.slab(w,c,y+.09,(z+zb)/2,16.2,.24,z-zb,'');for(const s of [-1,1])b.slab(w,c+s*8.0,y+h/2,(z+zb)/2,.2,h,z-zb,'');b.quad(paint('render',0x55595a),[a,y+.2,zb+.1],[e,y+.2,zb+.1],[e,y+h,zb+.1],[a,y+h,zb+.1])
  const n=low?4:9;for(let i=0;i<n;i++){const u=a+.15+(16-.1)*i/n,v=u+15.9/n;tint(.9+.2*r());b.quad(paint('fibre',0xaec8d4),[u+.04,y+1.12,z+.02],[v-.04,y+1.12,z+.02],[v-.04,y+h-.1,z+.10],[u+.04,y+h-.1,z+.10],[0,1,0])}b.hue=undefined
  tint(1);b.slab(w,c,y+h,(z+zb)/2+.1,16.4,.16,z-zb+.3,'');b.hue=undefined;cloth.quad(t.world([a,y+.02,z+.06]),t.world([e,y+.02,z+.06]),t.world([e,y+1.1,z+.06]),t.world([a,y+1.1,z+.06]),'name')
  for(const s of [-1,1]){b.bar(galv(),[c+s*7.9,top+.1,-10.6],[c+s*7.9,y,-10.6],.2,.2,false);b.bar(galv(),[c+s*7.9,Y+rise*7,-5.8],[c+s*7.9,y,-5.8],.2,.2,false)}
  t.stair([e+1.3,top,W0-1.4],[e+1.3,y+.2,W0+1.4],1.0);if(!low){b.slab(paint('zinc',0xb9bdbc),c+3,15.9,-10.6,4.4,1.5,2.6,'b');b.slab(paint('steel',0x6c7174),c+3,15.9,-9.27,3.8,1.0,.04,'k')}
 }
 // Loudspeakers and lamps hang under every second beam.
 for(let i=1;i<N;i+=2){const x=-half+.12+(2*half-.24)*i/N;b.slab(black(),x+.9,lean(-3.2)-1.15,-3.2,.36,.7,.4,'');b.pipe(black(),[[x+.9,lean(-3.2)-.8,-3.2],[x+.9,lean(-3.2)-.1,-3.2]],.014,3);b.slab(paint('fibre',0xdfe2e0),x-.9,lean(-1.2)-.42,-1.2,.42,.10,.34,'')}
 // Under the stand its back is a wall with doors, which nobody of the ring ever sees whole.
 b.quad(w,[half,0,W1-.02],[-half,0,W1-.02],[-half,top+1.02,W1-.02],[half,top+1.02,W1-.02],[0,1,0])
 t.end((x,y,z,_nx,ny)=>{void ny;const inside=z<-.2&&z>W1-.1&&y>Y-.5;return inside?min(1,.46+.5*max(0,1+z/12)+(y>11?.25:0)):y<Y&&z<.3?.7:1})
}
// The far stand, its planks, the band over them and the tents on the roof.
export function far(stage:Stage,cloth:Cloths,print:Print,world:Body){
 const mid=(east.x0+east.x1)/2,half=(east.x1-east.x0)/2,t=new Tiers(stage,{x:mid,z:east.z,yaw:0},23),{b,low,r}=t,{rows,tread,rise,y:Y}=east,back=-rows*tread,top=Y+rise*(rows-1),D=5.75,B=back-9.2,look={low,r}
 const edges=every(-half,2*half/5,5);t.rows({edges,aisle:1.1,gap:low?1.0:.50,tier:{z:0,y:Y,rows,tread,rise},colour:()=>0x9da2a4,full:.975,hoops:1,ends:true,deck:0x77736b})
 b.quad(paint('concrete',0xa39d92),[-half,0,.02],[half,0,.02],[half,Y,.02],[-half,Y,.02],[1,0,0])
 for(const s of [-1,1])for(let j=0;j<rows;j++)t.guard([s*half,Y+rise*j,-tread*j+.02],[s*half,Y+rise*j,-tread*(j+1)],1.05,{bars:low?9:.14,every:.77})
 for(const s of [-1,1])b.quad(paint('render',0xd9d3c4),...(s>0?[[half,0,0],[half,0,B],[half,top,B],[half,Y,0]]:[[-half,0,B],[-half,0,0],[-half,Y,0],[-half,top,B]]) as [P3,P3,P3,P3])
 // Brown planks from the last row to the roof, between posts of steel, no two of them the same brown.
 const bay=2*half/14;for(let i=0;i<14;i++){const a=-half+bay*i,n=low?3:9,y0=top+.05,h=(D-y0-.06)/n;for(let j=0;j<n;j++){const k=.72+.5*r();b.hue=[k,k*.97,k*.93];b.quad(paint('timber',0x9a6b41),[a,y0+h*j+.012,back-.1],[a+bay,y0+h*j+.012,back-.1],[a+bay,y0+h*(j+1)-.012,back-.1],[a,y0+h*(j+1)-.012,back-.1],[1,0,0])}b.hue=undefined
  b.quad(paint('render',0x1e1a17),[a,y0,back-.14],[a+bay,y0,back-.14],[a+bay,D,back-.14],[a,D,back-.14])
  b.slab(galv(),a,(top+D)/2+.5,back-.02,.12,D-top+1.2,.12,'b')
  // The band: sheets of cloth on frames, a hand of air between them.
  cloth.quad(t.world([a+.10,D+.02,back+.10]),t.world([a+bay-.10,D+.02,back+.10]),t.world([a+bay-.10,D+1.26,back+.10]),t.world([a+.10,D+1.26,back+.10]),'band',i*bay*1.02+(i>8?3:0));b.quad(alu(),[a+bay-.1,D,back+.06],[a+.1,D,back+.06],[a+.1,D+1.26,back+.06],[a+bay-.1,D+1.26,back+.06])}
 b.slab(galv(),0,D+1.3,back+.05,2*half,.05,.06,'',[1,0,0]);b.slab(paint('concrete',0xb3aea4),0,D-.1,(back+B)/2,2*half,.2,back-B,'',[1,0,0]);b.quad(paint('render',0xddd6c6),[half,0,B],[-half,0,B],[-half,D-.1,B],[half,D-.1,B],[0,1,0])
 // White on the roof: a peak at the canal end, a closed bay, and then eight open ones with their curtains tied to the posts.
 {
  const z=back-4.9,w=7.4,x0=-half+7.4,x1=half;pagoda(b,-half+4.6,D,z,0,5.4,{...look,walls:'flk',h:2.75,peak:.85})
  const f=frame(b,(x0+x1)/2,D,z,0,x1-x0,w,{...look,h:2.75,rise:1.5,bay:5.05,wall:0xe9e9e4}),l=(x1-x0)/2,n=round(2*l/5.05)
  b.quad(paint('render',0x3a3a3b),[x0,D+2.7,z+w/2-.4],[x1,D+2.7,z+w/2-.4],[x1,D+3.9,z],[x0,D+3.9,z],[1,0,0]);b.leaf(paint('canvas',0xf0f0ec),f.at(-l,0,w/2),f.at(-l+2*l/n,0,w/2),f.at(-l+2*l/n,2.7,w/2),f.at(-l,2.7,w/2))
  for(const s of [-1,1])b.leaf(paint('canvas',0xececE6),[s>0?x1:x0,D,z-w/2],[s>0?x1:x0,D,z+w/2],[s>0?x1:x0,D+2.75,z+w/2],[s>0?x1:x0,D+2.75,z-w/2]),b.tri(paint('canvas',0xf0f0ec),...(s>0?[[x1,D+2.75,z+w/2],[x1,D+2.75,z-w/2],[x1,D+4.2,z]]:[[x0,D+2.75,z-w/2],[x0,D+2.75,z+w/2],[x0,D+4.2,z]]) as [P3,P3,P3])
  for(let i=1;i<=n;i++){const x=x0+(x1-x0)*i/n-(i===n?.2:0);curtain(b,x-.2,D,D+2.65,z+w/2-.05,look,2.3);if(!low&&i<n)curtain(b,x+.22,D,D+2.65,z+w/2-.05,look,1.9)}
  for(let i=0;i<(low?18:88);i++){const x=x0+5.3+(x1-x0-6)*r(),d=r();t.person(x,D,z+w/2-.2+(d<.6?.75*r():-5.5*r()),d>.75)}
  for(let i=0;i<(low?5:13);i++){const x=x0+6+(x1-x0-7)*(i+.5)/(low?5:13),c=z-1.6+2.6*(r()-.5);b.turn(paint('canvas',0xf1efe8),x,c,[[.8,D+.05],[.77,D+.74],[0,D+.75]],low?6:12)}
 }
 // Steps of steel at either end, up to the roof.
 for(const s of [-1,1]){const x=s*(half+.95);t.stair([x,0,back+7.4],[x,D*.52,back+3.2],1.3);b.slab(alu(),x,D*.52-.03,back+2.6,1.3,.06,1.2,'');t.stair([x,D*.52,back+2.0],[x,D,back-2.2],1.3);t.scaffold([x-.6,back+2.6],[x-.6,back-2.6],q=>D*(.5+.5*q),{bay:1.7});t.guard([x-s*.6,D,back-2.2],[x-s*.6,D,back-4.4],1.1,{bars:low?9:.14})}
 // Red posts and a white chain keep the way in front of the first row free.
 for(let i=0,n=low?15:29;i<=n;i++){const x=-half+2*half*i/n;b.pipe(paint('fibre',0xb3352b),[[x,0,.62],[x,.92,.62]],.032,low?4:6);b.turn(paint('fibre',0xb3352b),x,.62,[[.17,0],[.16,.04],[.03,.07]],low?5:9);if(!low&&i<n)for(let k=0;k<4;k++){const u=(q:number):P3=>[x+2*half/n*q,.86-.22*sin(PI*q),.62];b.pipe(paint('fibre',0xe9e8e4),[u(k/4),u((k+1)/4)],.014,3)}}
 for(let i=0;i<(low?14:66);i++)t.person(-half+2*half*r(),0,1.0+2.3*r(),false)
 t.end((x,y,z)=>z<back-1.2&&y>D?.8:1)
 // Flags of the nations on white poles, in front of the tents.
 const at:P3[]=[];for(let i=0;i<12;i++)at.push([east.x0+3.4+(2*half-6)*i/11+.4*(r()-.5),D-.1,east.z+back-.62]);flagpoles(world,print,at,{...look,h:7.6,w:1.9,turn:.35,first:2})
}
