// Where the horses wait, in the short piece beside the gate. White canvas boxes from the
// hire firm stood here in five places; these are the stables that belong to them: brick
// with a turret in Hamburg, red boards in Stockholm, a log barn above St Gallen, thatch
// low against the wind in Falsterbo, a lime wall and tiles in Vejer.
import * as T from 'three'
import {V} from '../mesh'
import {Body,type P3} from './body'
import {Face,courses} from './joinery'
import {ball} from './masonry'
import {paint} from './surfaces'
import type {Hands} from './forecourt'
const {PI,sin,cos,round,max}=Math
type Make={wall:number,of:'brick'|'timber'|'render',roof:number[],tile:'brick'|'timber'|'zinc',doors:number[],trim:number,eave:number,rise:number,deep:number,over:number,plinth:number,bay:number,step:number}
const makes:Record<number,Make>={
 14:{wall:0x8f4433,of:'brick',roof:[0x7f3f2c,0x8c4a34,0x743a2a],tile:'brick',doors:[0x24473a,0x24473a],trim:0xe9e4d6,eave:3.1,rise:2.7,deep:6.0,over:.45,plinth:0x6d6a64,bay:3.3,step:.30},
 15:{wall:0x8a2f22,of:'timber',roof:[0x2f3133,0x37393a,0x292b2d],tile:'zinc',doors:[0x1f2321,0x26302b],trim:0xf2efe6,eave:2.7,rise:2.3,deep:5.6,over:.5,plinth:0x8d8a82,bay:3.0,step:.8},
 16:{wall:0x7c5636,of:'timber',roof:[0x7b6a56,0x6e5f4d,0x887661],tile:'timber',doors:[0x5f4029,0x6d4a2e],trim:0x9b7146,eave:2.9,rise:2.0,deep:6.2,over:1.35,plinth:0x9a948a,bay:3.4,step:.26},
 18:{wall:0xf0ece0,of:'render',roof:[0xa08a5e,0x9b855a,0xa58f62],tile:'timber',doors:[0x6f8791,0x7b929a],trim:0x4b4a44,eave:2.15,rise:3.2,deep:5.6,over:.7,plinth:0x5b5a55,bay:3.1,step:.55},
 30:{wall:0xf6f3ea,of:'render',roof:[0xb9653c,0xc98a5c,0xa85832],tile:'brick',doors:[0x2f5f86,0x2f5f86],trim:0xd9a040,eave:2.95,rise:1.25,deep:5.2,over:.35,plinth:0xd9a040,bay:3.5,step:.30}}
export const shedded=(site:number)=>!!makes[site]
export function shed(site:number,b:Body,h:Hands,x0:number,x1:number,z:number){
 const q=makes[site],{low}=h,w=x1-x0,n=max(2,round(w/q.bay)),d=w/n,X=(x0+x1)/2,half=w/2,wall=paint(q.of,q.wall),trim=paint(q.of==='brick'?'stone':q.of==='render'?'render':'timber',q.trim),f=new Face(b,X,0,z,PI),dark=paint('timber',0x15110d),iron=paint('steel',0x24282a),t=(c:number)=>paint('timber',c),D=q.deep,roof=q.roof.map(c=>paint(q.tile,c)),log=site===16,thatch=site===18
 b.slab(paint('stone',0xa39d90),X,.04,z-.75,w+.6,.08,1.7,'b')
 // The front: piers between the openings and what lies over them. A door is two halves.
 const o=site===30?1.36:1.28,H=site===18?1.98:2.24
 for(let i=0;i<n;i++){
  const u=-half+(i+.5)*d,x=X-u
  for(const [a,c] of [[u-d/2,u-o/2],[u+o/2,u+d/2]]){if(log)for(let j=0;j<11;j++){const y=.42+j*.232;b.pipe(wall,[[X-a,y,z],[X-c,y,z]],.122,low?5:8,.122,true)}else f.box(wall,a,c,0,q.eave,-.22,0,site===15?'':'');if(site===15)f.boards(wall,a,c,.3,q.eave,.005,.16);f.box(paint(q.of==='timber'?'stone':q.of,q.plinth),a,c,0,site===30?.72:.34,0,.035,'k')}
  f.box(log?t(q.wall):wall,u-o/2,u+o/2,H,q.eave,-.2,.0);f.box(trim,u-o/2-.11,u-o/2,0,H+.02,-.02,.05,'k');f.box(trim,u+o/2,u+o/2+.11,0,H+.02,-.02,.05,'k');f.box(trim,u-o/2-.16,u+o/2+.16,H,H+(site===14?.22:.13),-.02,.07,'k')
  f.box(dark,u-o/2,u+o/2,0,H,-2.6,-2.55);for(const e of [-1,1])f.box(t(0x4c3a29),u+e*o/2-.02,u+e*o/2+.02,0,H,-2.6,-.05);f.box(t(0xb79c5e),u-o/2,u+o/2,0,.12,-2.6,-.3);h.lantern(x,H-.12,z+1.4,.05,1.6)
  // The lower half is shut with its boards, rail and brace; the upper one stands open.
  const c=t(q.doors[i%2]),c2=t(new T.Color(q.doors[i%2]).multiplyScalar(.72).getHex()),m=low?4:8;for(let j=0;j<m;j++)f.box(c,u-o/2+.02+j*(o-.04)/m,u-o/2+.012+(j+1)*(o-.04)/m,.05,1.20,-.09,-.04,'k');for(const v of [.12,1.06])f.box(c2,u-o/2+.03,u+o/2-.03,v,v+.13,-.04,-.012,'k');f.box(iron,u-o/2+.01,u+o/2-.01,1.20,1.225,-.10,-.02)
  b.bar(c2,[x+o/2-.1,.24,z-.004+.03],[x-o/2+.1,1.06,z-.004+.03],.035,.11);f.box(iron,u+o/2-.20,u+o/2-.05,.90,.93,-.02,.02)
  const S=i%2?1:-1,hx=x+S*(o/2+.03);b.slab(c,hx+S*.30,1.24+(H-1.26)/2,z-.12,.62,H-1.28,.045);b.slab(c2,hx+S*.30,1.40,z-.150,.60,.11,.02);b.slab(c2,hx+S*.30,H-.16,z-.150,.60,.11,.02)
  if(i%3!==1)h.horse?.(x+(h.r()-.5)*.2,-.02,z+.98,PI+(h.r()-.5)*.35)
  // On the wall between two doors: a rug on its bar, a head collar, a bucket under it.
  if(i<n-1){const px=X-(u+d/2),rug=[0x27466b,0x7a2a2c,0x3c5a3f,0xb9a878][(i+site)%4];if(i%2===0){b.pipe(iron,[[px-.42,1.55,z-.16],[px+.42,1.55,z-.16]],.018,5);h.cloth([1.57,1.2,.86].map((y,l)=>[-.38,-.13,.13,.38].map((s,j)=>V(px+s*(1+.03*l),y+.02*((j*7)%3),z-.20-.03*((j+l)%2)))),rug,.2);h.cloth([1.57,1.3,1.08].map((y,l)=>[-.38,-.13,.13,.38].map((s,j)=>V(px+s,y,z-.12+.01*((j+l)%2)))),rug,.2)}else{b.pipe(paint('canvas',rug),[[px-.10,1.62,z-.06],[px-.13,1.30,z-.08],[px,1.14,z-.09],[px+.13,1.30,z-.08],[px+.10,1.62,z-.06]],.014,5)}b.turn(paint('fibre',[0x2f6fa8,0x3d8a55,0x2b2f33][i%3]),px+.30,z-.42,[[.0,.02],[.13,.02],[.17,.31],[.155,.31]],low?8:14)}
 }
 for(const s of [-1,1])b.slab(log?t(q.wall):wall,X+s*(half-.1),q.eave/2,z+D/2,.2,q.eave,D,'b');b.slab(wall,X,q.eave/2,z+D,w,q.eave,.2,'b')
 const E=q.over,e=q.eave+.04,back=z+D,mid=z+D/2,R=q.eave+q.rise,under=t(log?0x8a6a48:0x6a5a48)
 const drop=E*q.rise/(D/2)
 if(thatch){// Reed a foot thick, rounded at the edge, with a sewn ridge.
  const N=low?5:12;for(const s of [-1,1])for(let j=0;j<N;j++){const at=(t_:number,up:number):[number,number]=>{const y=e-drop*.55+(R-e+drop*.55)*t_,k=mid+s*(D/2+E)*(1-t_);return [y+up,k]},a=at(j/N,.30),c=at((j+1)/N,.30),l=(xx:number,p:[number,number]):P3=>[xx,p[0]+.02*sin(xx*1.7+p[1]*2.3),p[1]],M=low?3:9;for(let i=0;i<M;i++){const xa=X-half-.5+(w+1)*i/M,xb=X-half-.5+(w+1)*(i+1)/M;s<0?b.quad(roof[(i*5+j*3)%7%3],l(xb,a),l(xa,a),l(xa,c),l(xb,c),[0,1,s*.8]):b.quad(roof[(i*5+j*3)%7%3],l(xa,a),l(xb,a),l(xb,c),l(xa,c),[0,1,s*.8])}}
  for(const s of [-1,1]){const y=e-drop*.55,k=mid+s*(D/2+E),a:P3=[X-half-.48,y+.02,k],c:P3=[X+half+.48,y+.02,k],d_:P3=[X+half+.48,R+.02,mid],f_:P3=[X-half-.48,R+.02,mid];s<0?b.quad(under,a,c,d_,f_,[1,0,0]):b.quad(under,c,a,f_,d_,[1,0,0]);b.pipe(roof[1],[[X-half-.5,y+.15,k],[X+half+.5,y+.15,k]],.165,low?6:10,.165,true);b.bar(roof[1],[X+s*(half+.48),y+.15,mid-D/2-E],[X+s*(half+.48),R+.15,mid],.14,.32);b.bar(roof[1],[X+s*(half+.48),R+.15,mid],[X+s*(half+.48),y+.15,mid+D/2+E],.14,.32)}b.pipe(paint('timber',0x7d6a42),[[X-half-.55,R+.30,mid],[X+half+.55,R+.30,mid]],.24,low?6:10,.24,true);for(let i=0;i<(low?5:15);i++){const x=X-half+(i+.5)*w/(low?5:15);for(const s of [-1,1])b.pipe(paint('timber',0x5a4a30),[[x-.25,R+.42,mid+s*.18],[x+.25,R+.02,mid+s*.58]],.018,4)}
 }else{
  const T_=t(q.of==='brick'?0xe9e4d6:q.trim);courses(b,roof,[X+half+.4,e-drop,z-E],[X-half-.4,e-drop,z-E],[X-half-.4,R,mid],[X+half+.4,R,mid],q.step,under);courses(b,roof,[X-half-.4,e-drop,back+E],[X+half+.4,e-drop,back+E],[X+half+.4,R,mid],[X-half-.4,R,mid],.6,under);b.slab(roof[1],X,R+.05,mid,w+.8,.14,.28)
  for(const s of [-1,1]){b.bar(T_,[X+s*(half+.38),e-drop-.05,z-E],[X+s*(half+.38),R-.05,mid],.05,.20);b.bar(T_,[X+s*(half+.38),R-.05,mid],[X+s*(half+.38),e-drop-.05,back+E],.05,.20)}
  if(!low)for(let i=0;i<=n*3;i++){const x=X-half+i*w/(n*3);b.bar(under,[x,e-.06,z],[x,e-drop-.06,z-E+.04],.09,.10)}
 }
 for(const s of [-1,1]){const x=X+s*half,p:P3[]=s<0?[[x,q.eave,z],[x,q.eave,back],[x,R-.12,mid]]:[[x,q.eave,back],[x,q.eave,z],[x,R-.12,mid]];b.tri(log?t(q.wall):wall,p[0],p[1],p[2])}
 // What makes it this place's and nobody else's.
 if(site===14){const y=R;b.slab(paint('timber',0xe9e4d6),X,y+.35,mid,1.1,.9,1.1);for(const s of [-1,1])for(let i=0;i<4;i++)b.slab(t(0x6d7a72),X,y+.14+i*.17,mid+s*.56,.8,.03,.05);courses(b,roof,[X+.8,y+.8,mid-.8],[X-.8,y+.8,mid-.8],[X-.02,y+1.7,mid],[X+.02,y+1.7,mid],.24);courses(b,roof,[X-.8,y+.8,mid+.8],[X+.8,y+.8,mid+.8],[X+.02,y+1.7,mid],[X-.02,y+1.7,mid],.24);for(const s of [-1,1])b.tri(roof[0],...(s<0?[[X-.8,y+.8,mid-.8],[X-.8,y+.8,mid+.8],[X,y+1.7,mid]]:[[X+.8,y+.8,mid+.8],[X+.8,y+.8,mid-.8],[X,y+1.7,mid]]) as [P3,P3,P3]);b.pipe(iron,[[X,y+1.65,mid],[X,y+2.4,mid]],.02,6);b.leaf(paint('zinc',0xc79a4a),[X-.35,y+2.1,mid],[X+.30,y+2.1,mid],[X+.36,y+2.35,mid],[X-.2,y+2.32,mid])
  for(let i=0;i<=n;i++)f.box(wall,-half+i*d-.22,-half+i*d+.22,0,q.eave-.1,0,.11,'k')}
 if(site===15){for(const s of [-1,1])f.box(trim,s*(half-.09)-.09,s*(half-.09)+.09,.3,q.eave,.0,.06,'k');for(let i=0;i<n;i++){const u=-half+(i+.5)*d;f.box(trim,u-.3,u+.3,H+.18,q.eave-.06+.0,.0,.04,'k')}for(let i=0;i<2;i++){const x=X+(i?1:-1)*w*.24;b.pipe(paint('stone',0x3b3e40),[[x,R,mid],[x,R+.7,mid]],.16,8,.16,true)}}
 if(log){// Wood for the winter under the eave, hay in the loft, red above the doors.
  for(let j=0;j<(low?3:6);j++)for(let i=0;i<(low?8:20);i++)b.pipe(t([0xb58d5c,0xa57e50,0xc39c6a][(i*3+j)%3]),[[X-half+.25+i*.165+(j%2)*.08,.16+j*.15,z-.58],[X-half+.25+i*.165+(j%2)*.08,.16+j*.15,z-.14]],.076,6,.076,true)
  for(let i=0;i<n;i++){const x=X-half+(i+.5)*d;b.slab(t(0x6a4a2e),x,H+.14,z-.26,1.3,.18,.24);for(let j=0;j<(low?3:8);j++){ball(b,paint('fibre',j%3?0xb8261f:0x3f6a2c),x-.55+j*.157,H+.28+.03*(j%2),z-.28,.10,6)}}
  b.slab(t(0x2a1e14),X-half-.01,q.eave+.9,mid,.03,1.0,1.2);b.bar(t(0x6a4a2e),[X-half-1.2,R-.35,mid],[X-half+.6,R-.35,mid],.14,.16)}
 if(site===30){for(let i=0;i<n-1;i++){const x=X-half+(i+1)*d;b.turn(paint('render',0xb9683e),x,z-.62,[[.10,.08],[.13,.10],[.26,.42],[.27,.56],[.19,.72],[.21,.78],[.17,.78]],low?9:18)}for(const s of [-.3,.3]){const x=X+s*w;b.pipe(paint('steel',0x1d1f21),[[x,2.72,z],[x,2.72,z-.42],[x,2.60,z-.46]],.014,5)}}
 for(let i=0;i<2;i++){const x=x0+1.1+h.r()*(w-2.2);h.person(x,.08,z-1.3-.5*h.r(),PI*h.r()*2,i)}
}
void cos
