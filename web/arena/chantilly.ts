// Chantilly. A stable built for a prince fills the right side: arched windows
// as tall as a house, the dome with its trumpeter on horseback, horses of
// stone breaking out of the portal. Ahead the castle stands in its lake with
// blue slate cones on every tower, and the forest closes the sky.
import * as T from 'three'
import type {Making} from '../tribunes'
import {group} from '../mesh'
import {hedgerow} from '../village'
import {ridge,stand as far} from './behind'
import {Body,type P3} from './body'
import {Face,bracket,courses} from './joinery'
import {arches,ball,bell,column,covered,gold,kerb,mansard,parapet,pediment,pool,sash,shadeOf,statue,steed,urn,type Shape} from './masonry'
import {begin,type Work} from './parts'
import type {Setting} from './places'
import {paint} from './surfaces'

const {sin,cos,PI,abs,round,max}=Math
const lime=()=>paint('stone',0xdcc498),pale=()=>paint('stone',0xecdfc0),dim=()=>paint('stone',0xa58b5f),slates=()=>[0x4a5866,0x536170,0x43505e].map(c=>paint('stone',c)),lead=()=>paint('zinc',0x8b979f),glass=()=>paint('glass',0x27323a),oak=()=>paint('timber',0x5a3b28),wine=()=>paint('canvas',0x74253a),iron=()=>paint('steel',0x3c2229)
const disc=(b:Body,f:Face,m:T.Material,u:number,v:number,r:number,o:number,n:number,half=false)=>{for(let i=0;i<n;i++){const t=half?PI:2*PI,a=t*i/n,e=t*(i+1)/n;b.tri(m,f.at(u,v,o),f.at(u+r*cos(a),v+r*sin(a),o),f.at(u+r*cos(e),v+r*sin(e),o))}}
// A round window of stone that looks out of the slates.
function eye(b:Body,f:Face,u:number,v:number,o:number,s:number,low:boolean){const n=low?8:14,S=pale();f.box(S,u-1.35*s,u+1.35*s,v,v+2.1*s,o-3.4*s,o,'b');disc(b,f,S,u,v+2.1*s,1.35*s,o,n>>1,true);for(let i=0;i<n>>1;i++){const a=PI*i/(n>>1),e=PI*(i+1)/(n>>1),q=(t:number,z:number)=>f.at(u+1.5*s*cos(t),v+2.1*s+1.5*s*sin(t),z);b.quad(lead(),q(a,o+.2),q(a,o-3.4*s),q(e,o-3.4*s),q(e,o+.2));b.quad(S,f.at(u+1.2*s*cos(a),v+2.1*s+1.2*s*sin(a),o+.2),q(a,o+.2),q(e,o+.2),f.at(u+1.2*s*cos(e),v+2.1*s+1.2*s*sin(e),o+.2))}disc(b,f,glass(),u,v+1.75*s,.82*s,o+.08,n);for(let i=0;i<n;i++){const a=2*PI*i/n,e=2*PI*(i+1)/n,q=(r:number,t:number)=>f.at(u+r*s*cos(t),v+1.75*s+r*s*sin(t),o+.12);b.quad(dim(),q(.8,a),q(.98,a),q(.98,e),q(.8,e))}for(const w of [-.8,.8])f.box(S,u+(w>0?1.3:-1.75)*s,u+(w>0?1.75:-1.3)*s,v,v+1.1*s,o-.6,o+.05,'b')}

// ---------------------------------------------------------------- the rows
const shape:Shape={eave:[9.7,-2.4],ridge:[13.2,-10.6],tail:[10,-19.2]}
function stand(m:Making){
 const low=m.low,I=iron(),S=lime(),P0=pale(),W=wine(),A=gold();return covered(m,{shape,tiles:slates(),lining:paint('timber',0xefe6d2),beam:I,trim:P0,wall:S,stone:P0,bays:11,seed:211,step:.44,front:-3.05,
  post({b},x,top,z,i){b.slab(P0,x,1.1,z,.95,2.2,.85,'b');b.turn(I,x,z,[[.26,2.2],[.26,2.5],[.16,2.7],[.13,6.8],[.22,6.9],[.22,7.1],[.12,7.2],[.12,top]],low?6:12);for(const s of [-1,1])if(i+s>=0&&i+s<=11)bracket(b,I,[x,7.15,z],[x+s*2.4,top+.02,z],.06,low?4:9);bracket(b,I,[x,7.15,z],[x,top,z-2.2],.05,low?4:7);b.turn(A,x,z,[[.23,6.96],[.25,7],[.23,7.04]],8)},
  back(k,inner,outer,half,top){inner.sheet(S,-half,6.96,half,top);for(let i=0;i<22;i++)inner.window(k,-half+(i+.5)*5.25,7.6,1.6,1.7,{frame:P0,bars:[2,3],sill:false});arches(outer,S,{u0:-half,u1:half,n:22,v0:0,v1:top+.2,w:2.7,spring:5.2,deep:.5,glass:glass(),bars:P0,trim:P0,low});for(let i=0;i<=22;i++)outer.box(P0,-half+i*5.25-.4,-half+i*5.25+.4,0,top-.5,0,.24,'kb')},
  dress({b},f,half){
   // Lambrequins in the red of the house, edged with gold, right along the eave.
   f.box(P0,-half-.6,half+.6,9.42,9.82,-2.5,-2.2);const n=low?46:104,w=2*half/n;for(let i=0;i<n;i++){const u=-half+i*w,o=-2.26,M=i%2?W:paint('canvas',0xf1e8d4),e=low?2:5,q=(t:number)=>9.42-.42-.42*sin(PI*t)**.7;for(let j=0;j<e;j++){const s=j/e,t=(j+1)/e;b.leaf(M,f.at(u+s*w,q(s),o),f.at(u+t*w,q(t),o),f.at(u+t*w,9.42,o),f.at(u+s*w,9.42,o),[0,1,0]);if(!low)b.leaf(A,f.at(u+s*w,q(s)-.07,o+.01),f.at(u+t*w,q(t)-.07,o+.01),f.at(u+t*w,q(t),o+.01),f.at(u+s*w,q(s),o+.01))}}
   for(const s of [-1,1])for(let i=0;i<4;i++)eye(b,f,s*(13.2+i*10.5),10.9,-5.2,.78,low);for(const s of [-1,1]){b.bar(A,[s*9,13.35,-10.6],[s*half,13.35,-10.6],.12,.3)}
   // Three pavilions of stone carry steep roofs above the long one.
   for(const [x,h] of [[0,5.2],[-52.5,4],[52.5,4]]){const y=9.8,z=-8.2,d=h+.4,t=y+(x?3.6:5);b.slab(S,x,(y+t)/2,z,2*h,t-y,2*d,'b');for(const [v,e] of [[y+.1,.35],[t-.2,.5]])b.slab(P0,x,v+.15,z,2*h+2*e,.42,2*d+2*e);const g=new Face(b,x,0,z+d);if(x)eye(b,g,0,y+.6,.1,.95,low);else{arches(g,S,{u0:-2,u1:2,n:1,v0:y+.6,v1:t-.3,w:2.6,spring:y+2.4,deep:.4,glass:glass(),bars:P0,trim:P0,low});for(const s of [-1,1])steed(b,P0,x+s*3.5,y+.5,z+d+.7,s*.5,1.35,low)}for(const s of [-1,1])for(let i=0;i<4;i++)g.box(P0,s*h-(s>0?.8-.2*(i%2):0),s*h+(s>0?0:.8-.2*(i%2)),y+.5+i*(t-y-.9)/4,y+.42+(i+1)*(t-y-.9)/4,0,.08,'k')
    bell(b,slates()[1],x,z,[[h+.55,t+.2],[h*.9,t+1.4],[h*.62,t+(x?4.2:5.6)],[h*.52,t+(x?4.8:6.3)]],lead(),.22);b.slab(lead(),x,t+(x?4.9:6.4),z,h*1.1,.25,h*1.1);const c=t+(x?5:6.5);for(let i=0;i<=(low?3:7);i++)for(const q of [-1,1]){const u=x-h*.5+i*h/(low?3:7);b.bar(A,[u,c,z+q*h*.5],[u,c+.75,z+q*h*.5],.07,.07)}for(const q of [-1,1])b.bar(A,[x-h*.5,c+.4,z+q*h*.5],[x+h*.5,c+.4,z+q*h*.5],.05,.07);for(const q of [-1,1])b.turn(A,x+q*h*.5,z+h*.5,[[.2,c],[.08,c+.6],[.24,c+1],[0,c+1.9]],6)}
   void f
  }})
}

// ---------------------------------------------------------------- the great stables
function stables(k:Work,low:boolean){
 const {b}=k,S=lime(),P0=pale(),G=glass(),D=dim(),f=new Face(b,67,0,-26,-PI/2),H=14,ridge_=26.5,deep=20
 b.slab(paint('concrete',0xd2bf98),60.5,.06,-26,13,.12,150,'b');
 for(const [u0,u1,n] of [[-62,-13.5,8],[13.5,56,7]]){
  arches(f,S,{u0,u1,n,v0:.9,v1:12.4,w:3.3,spring:7.4,deep:1,glass:G,bars:P0,trim:P0,low});f.box(P0,u0,u1,0,.9,-.2,.3,'k');f.sheet(S,u0,12.4,u1,H);const w=(u1-u0)/n;for(let i=0;i<=n;i++){const u=u0+i*w;f.box(P0,u-.7,u+.7,.9,12.3,0,.42,'kb');f.box(D,u+.7,u+1.05,1,12,0,.02,'k');f.box(P0,u-.9,u+.9,11.6,12.4,0,.6,'k');if(!low)for(let j=0;j<10;j++)f.box(D,u-.72,u+.72,1.9+j*1.02,1.96+j*1.02,.42,.435,'k')}
  f.box(P0,u0,u1,12.4,13,0,.35,'k');f.box(D,u0,u1,13,13.3,0,.1,'k');f.box(P0,u0,u1,13.3,14.1,-.4,1.1,'');const q=round((u1-u0)/(low?2:.9));for(let i=0;i<q;i++){const u=u0+(i+.5)*(u1-u0)/q;f.box(P0,u-.2,u+.2,12.95,13.3,0,.8,'kt')}
  courses(b,slates(),f.at(u0,H+.1,1),f.at(u1,H+.1,1),f.at(u1,ridge_,-deep/2),f.at(u0,ridge_,-deep/2),low?1.4:.62);courses(b,slates(),f.at(u1,H+.1,-deep-1),f.at(u0,H+.1,-deep-1),f.at(u0,ridge_,-deep/2),f.at(u1,ridge_,-deep/2),1.4);b.bar(lead(),f.at(u0,ridge_+.15,-deep/2),f.at(u1,ridge_+.15,-deep/2),.7,.4);f.box(S,u0,u1,0,H,-deep,-deep+.4,'f')
  for(let i=0;i<n;i++)eye(b,f,u0+(i+.5)*w,H+1.1,-.3,i%2?1.25:1.05,low)}
 // End pavilions step forward under their own steep roofs.
 for(const [u0,u1] of [[-78,-62],[56,72]]){const c=(u0+u1)/2,g=new Face(b,...f.at(c,0,2),f.yaw),L=(u1-u0)/2;arches(g,S,{u0:-3.4,u1:3.4,n:1,v0:.4,v1:12.6,w:4.6,spring:8,deep:1.2,glass:G,bars:P0,trim:P0,low});for(const s of [-1,1]){g.sheet(S,s>0?3.4:-L,0,s>0?L:-3.4,12.6);for(const u of [4.4,7.1]){const p=g.at(s*u,0,.7);b.slab(P0,p[0],1,p[2],1.9,2,1.9,'b');column(b,P0,p[0],2,p[2],10.4,.66,low)}const e=g.turned(s*L,0,-12,s*PI/2);e.sheet(S,-12,0,12,H+.2);arches(e,S,{u0:-4,u1:4,n:1,v0:.6,v1:12,w:3.4,spring:7.6,deep:.6,glass:G,bars:P0,low})}g.box(P0,-L-.3,L+.3,12.5,13.6,-.3,1.5,'');g.box(P0,-L-.9,L+.9,13.6,14.4,-24.6,2.2,'');pediment(g,S,-L,L,14.4,4,1.2,6,slates()[0]);disc(b,g,P0,0,15.9,1.1,1.0,12);mansard(g,{u0:-L-.4,u1:L+.4,o0:-24,o1:-.4,v:14.4,up:10.4,set:4.4,rise:2.4,tiles:slates(),trim:lead(),step:low?1.6:.7})}
 // The portal: an arch as deep as a room, three horses coming out of it, columns in pairs.
 const g=new Face(b,...f.at(0,0,4),f.yaw),L=13.5;for(const s of [-1,1]){g.sheet(S,s>0?6.4:-L,0,s>0?L:-6.4,21);const e=g.turned(s*L,0,-14,s*PI/2);e.sheet(S,-14,0,14,21)
  for(const u of [8.1,11.7]){const p=g.at(s*u,0,1);b.slab(P0,p[0],1.3,p[2],2.5,2.6,2.5,'b');column(b,P0,p[0],2.6,p[2],15,.92,low)}
  const t=g.at(s*9.9,20.2,1);steed(b,P0,t[0]-1,22.4,t[2],-PI/2+s*.45,2.3,low);statue(b,P0,t[0]-.6,24.8,t[2]+s*.3,3.4,low,-PI/2,1);b.pipe(gold(),[[t[0]-1.4,28.4,t[2]],[t[0]-4,29.6,t[2]+s*1.2]],.1,6,.42)}
 arches(g,S,{u0:-6.4,u1:6.4,n:1,v0:0,v1:21,w:10.6,spring:11.6,deep:5,trim:P0,low});g.sheet(D,-6,0,6,18.6,-5);g.box(P0,-3.4,3.4,0,8.6,-5,-4.5,'k');g.box(oak(),-2.5,2.5,0,7.4,-4.5,-4.3,'k');for(const s of [-1,1])for(let i=0;i<4;i++)g.box(paint('timber',0x46301f),s*1.25-.9,s*1.25+.9,.5+i*1.75,1.9+i*1.75,-4.3,-4.22,'k');g.box(P0,-5.2,5.2,8.6,9.5,-5,-2.2,'k')
 for(const [u,t,h] of [[-3.1,.42,9.4],[0,0,10.1],[3.1,-.42,9.4]]){const p=g.at(u,h,-2.6);steed(b,P0,...p,-PI/2+t,2.5,low,{deep:true,turn:t*.5})}
 g.box(P0,-L-.3,L+.3,17.6,18.4,0,2.4,'k');g.box(S,-L-.1,L+.1,18.4,20,0,2.1,'k');g.box(P0,-L-1.1,L+1.1,20,21.2,-29,3.2,'');g.box(S,-6,6,21.2,25,-2,1.4,'b');g.box(P0,-6.6,6.6,25,25.7,-2.4,1.9);disc(b,g,P0,0,23.2,1.5,1.45,16);disc(b,g,gold(),0,23.2,1.05,1.5,16);for(const s of [-1,1]){const p=g.at(s*6,25.8,0);urn(b,P0,...p,2,low)}
 // The dome of slate: eight sides, eight ribs, the trumpeter on his horse at the top.
 const c=f.at(0,0,-10),o=PI/8,n=8,rows=[[14.2,21.2],[14.2,23],[13.6,25],[12.2,28.6],[10,32],[7.2,35],[4.6,37],[4,37.6]];b.turn(slates()[1],c[0],c[2],rows,n,[0,1,0],undefined,o,o+2*PI);for(let i=0;i<n;i++){const a=o+i*PI/4;for(let j=1;j<rows.length;j++){const [r,y]=rows[j-1],[R,Y]=rows[j];b.bar(lead(),[c[0]+r*sin(a),y,c[2]+r*cos(a)],[c[0]+R*sin(a),Y,c[2]+R*cos(a)],.6,.4,false)}const e=i*PI/4,q=new Face(b,c[0]+12.6*sin(e),0,c[2]+12.6*cos(e),e);eye(b,q,0,23.4,.3,1.5,low)}
 b.turn(P0,c[0],c[2],[[4.6,37.4],[4.6,38.2],[3.2,38.4],[3.2,41.6],[4,42],[4,42.6]],n,[1,0,0],undefined,o,o+2*PI);for(let i=0;i<8;i++){const e=i*PI/4;new Face(b,c[0]+3*sin(e),0,c[2]+3*cos(e),e).box(G,-.7,.7,38.8,41,-.2,.05,'k')}b.turn(lead(),c[0],c[2],[[4,42.6],[3.4,43.8],[2,44.6],[1.7,45]],low?8:14);const A=gold();steed(b,A,c[0],45,c[2],-PI/2,2.7,low);statue(b,A,c[0]+.3,47.8,c[2],4,low,-PI/2,1);b.pipe(A,[[c[0]-.8,51.6,c[2]],[c[0]-3.8,53,c[2]+.6]],.12,6,.45)
 // Along the front: stone horses at rest on plinths, clipped oranges, people.
 for(let i=0;i<8;i++){const z=f.at(-55+i*15.4,0,0)[2];if(abs(z+26)<10)continue;b.slab(P0,58.6,1,z,1.8,2,2.6,'b');b.slab(S,58.6,2.05,z,2.1,.2,2.9);steed(b,P0,58.6,2.15,z,-PI/2+.3*sin(i*3),1.35,low,{calm:i%2>0})}
 for(let i=0,c2=low?16:70;i<c2;i++)k.person(56.4+6*k.r(),.12,-92+134*k.r(),false,-PI/2+(k.r()-.5)*2.4)
}

// ---------------------------------------------------------------- the castle in the lake
function castle(root:T.Object3D,low:boolean){
 const b=new Body(),S=paint('stone',0xdfd3b8),W=paint('stone',0xcbb893),D=dim(),G=paint('glass',0x1f2a31),A=gold(),blue=[0x48525e,0x515c68,0x414b57].map(c=>paint('stone',c)),y0=5
 const tower=(x:number,z:number,r:number,h:number,cone:number)=>{const n=low?10:20;b.turn(W,x,z,[[r+1.4,-1],[r+.3,y0]],n);b.turn(S,x,z,[[r,y0],[r,h-1.6],[r+.8,h-.9],[r+.8,h]],n);b.turn(D,x,z,[[r+.06,h-2.4],[r+.06,h-1.7]],n);b.turn(blue[0],x,z,[[r+1.1,h],[r*.86,h+cone*.22],[.35,h+cone],[0,h+cone+.2]],n);b.turn(A,x,z,[[.3,h+cone],[.7,h+cone+.8],[.1,h+cone+1.4],[.05,h+cone+3.4],[0,h+cone+3.5]],6);b.turn(lead(),x,z,[[r+1.2,h-.05],[r+1.2,h+.25],[r+.9,h+.3]],n);for(let i=0;i<(low?5:8);i++){const a=(i+.5)*2*PI/(low?5:8)-PI/2;if(cos(a)<-.2)continue;const f=new Face(b,x+(r+.02)*sin(a),0,z+(r+.02)*cos(a),a);for(let v=y0+3;v<h-5;v+=6.4)sash(f,0,v,1.5,3.6,0,W,G,true);const q=new Face(b,x+r*.72*sin(a),0,z+r*.72*cos(a),a);if(i%2===0){q.box(S,-1,1,h+cone*.16,h+cone*.16+3,-1.4,1.5,'b');q.box(G,-.6,.6,h+cone*.16+.5,h+cone*.16+2.5,1.5,1.9,'k');b.tri(S,q.at(-1.2,h+cone*.16+3,1.5),q.at(1.2,h+cone*.16+3,1.5),q.at(0,h+cone*.16+4.8,1.5));for(const s of [-1,1])b.quad(blue[1],...(s<0?[q.at(-1.3,h+cone*.16+2.9,-1.6),q.at(-1.3,h+cone*.16+2.9,1.8),q.at(0,h+cone*.16+5,1.8),q.at(0,h+cone*.16+5,-1.6)]:[q.at(1.3,h+cone*.16+2.9,1.8),q.at(1.3,h+cone*.16+2.9,-1.6),q.at(0,h+cone*.16+5,-1.6),q.at(0,h+cone*.16+5,1.8)]) as [P3,P3,P3,P3])}}}
 const range=(x0:number,x1:number,z:number,h:number,roof:number,d=15)=>{const f=new Face(b,(x0+x1)/2,0,z),L=(x1-x0)/2,n=max(2,round(2*L/5.2));f.box(W,-L,L,-1,y0,-d,.8,'b');f.sheet(S,-L,y0,L,h);f.box(D,-L,L,h-1.8,h-.9,0,.16,'k');f.box(W,-L,L,h-.9,h,-d,.9,'');courses(b,blue,f.at(-L,h,.9),f.at(L,h,.9),f.at(L,h+roof,-d/2),f.at(-L,h+roof,-d/2),low?2:1);courses(b,blue,f.at(L,h,-d),f.at(-L,h,-d),f.at(-L,h+roof,-d/2),f.at(L,h+roof,-d/2),2);b.bar(A,f.at(-L,h+roof+.2,-d/2),f.at(L,h+roof+.2,-d/2),.35,.7);for(let i=0;i<n;i++){const u=-L+(i+.5)*2*L/n;for(let v=y0+2.4;v<h-5;v+=6.6)sash(f,u,v,1.9,4,0,W,G,low,2,4,.3);f.box(W,u-1.3,u+1.3,h,h+4.4,-2.4,.7,'b');f.box(G,u-.75,u+.75,h+.8,h+3.7,.7,1.1,'k');b.tri(W,f.at(u-1.6,h+4.4,.7),f.at(u+1.6,h+4.4,.7),f.at(u,h+7,.7));for(const s of [-1,1])b.quad(blue[2],...(s<0?[f.at(u-1.7,h+4.3,-4),f.at(u-1.7,h+4.3,1),f.at(u,h+7.1,1),f.at(u,h+7.1,-4)]:[f.at(u+1.7,h+4.3,1),f.at(u+1.7,h+4.3,-4),f.at(u,h+7.1,-4),f.at(u,h+7.1,1)]) as [P3,P3,P3,P3])}for(const u of [-L*.5,L*.45]){f.box(S,u-1.2,u+1.2,h+roof*.4,h+roof+5,-d/2-1,-d/2+1,'b');f.box(W,u-1.5,u+1.5,h+roof+4.4,h+roof+5,-d/2-1.3,-d/2+1.3)}}
 range(-46,-14,-158,23,12);range(-14,16,-152,20,11);range(16,44,-160,25,13);range(44,72,-150,15,8);for(const [x,z,r,h,c] of [[-48,-156,7.4,27,19],[-13,-150,6,25,17],[17,-150,8.2,30,22],[45,-154,7,27,18],[73,-150,5.6,18,14],[-30,-176,6,34,17]])tower(x,z,r,h,c)
 // Chapel: a high roof, a round west window, a needle of lead and gold.
 const c=new Face(b,60,0,-166);c.box(S,-6,6,0,25,-26,0,'b');b.tri(S,c.at(-6,25,0),c.at(6,25,0),c.at(0,37,0));courses(b,blue,c.at(-7,24.6,-26),c.at(-7,24.6,.6),c.at(0,37.6,.6),c.at(0,37.6,-26),2);courses(b,blue,c.at(7,24.6,.6),c.at(7,24.6,-26),c.at(0,37.6,-26),c.at(0,37.6,.6),2);disc(b,c,G,0,24,2.6,.3,14);const p=c.at(0,0,-9);b.turn(S,p[0],p[2],[[1.9,35],[1.9,42],[2.4,42.4]],8);b.turn(blue[1],p[0],p[2],[[2.4,42.4],[1.2,47],[.12,61]],8);b.turn(A,p[0],p[2],[[.1,60.6],[.6,61.4],[.05,62.2],[.04,64.6]],6)
 // Terrace in the water, the bridge to the gate, two hounds of stone at its head.
 b.slab(W,14,1.6,-147,134,3.4,8,'b');parapet(new Face(b,14,3.3,-143.2),S,-67,67,0,0,1.3,true,6);const g=new Face(b,-24,0,-106,-PI/2);for(const o of [-3.4,3.4]){const e=o<0?new Face(b,-24-3.4,0,-110,-PI/2):new Face(b,-24+3.4,0,-110,PI/2);arches(e,W,{u0:-34,u1:34,n:6,v0:-.6,v1:4,w:8,spring:.4,rise:.7,deep:3.4,trim:S,low});parapet(e,S,-34,34,4,0,1.1,low,5.6,.7)}b.slab(paint('concrete',0xcdbb95),-24,3.95,-110,6.6,.3,68,'b');void g
 for(const s of [-1,1]){const x=-24+s*5.4,z=-75.4;b.slab(W,x,1.3,z,2.6,2.6,3.6,'b');b.pipe(S,[[x,3.2,z-1.2],[x,3.5,z],[x,4,z+.9]],.42,low?5:8,.5,true);b.pipe(S,[[x,4.1,z+.9],[x,5.1,z+1.2]],.36,low?5:8,.26,true);b.pipe(S,[[x,5.2,z+1],[x,5,z+2]],.3,low?5:8,.14,true);for(const q of [-.26,.26]){b.pipe(S,[[x+q,4,z+1.1],[x+q,2.6,z+1.4]],.15,5,.11);b.pipe(S,[[x+q,3.2,z-1.1],[x+q*1.3,2.75,z-.2]],.24,5,.16,true);b.pipe(S,[[x+q*.8,5.3,z+.95],[x+q*1.4,4.8,z+1]],.1,4,.05,true)}}
 far(root,b,'Castle in the lake',1.8,1.9)
}
// Behind the gate: the lodge of the racecourse, brick with stone chains, and the forest.
function racecourse(root:T.Object3D,low:boolean){
 const b=new Body(),B=paint('brick',0x96553f),S=pale(),z=168,f=new Face(b,6,1,z,PI);for(const [c,L,h,up] of [[0,11,17,9],[-31,20,11,6.5],[31,20,11,6.5],[-58,8,14,8.5],[58,8,14,8.5]]){const o=c===0?2:abs(c)>40?1.4:0,n=max(3,round(L/2.4)),g=new Face(b,...f.at(c,0,o),PI);g.box(B,-L,L,-2,h,-13,0,'b');for(const s of [-1,1])for(let i=0;i<(low?1:round(h/1.1));i++){const w=low?.8:i%2?1.3:.8;g.box(S,s>0?L-w:-L,s>0?L:w-L,low?0:i*1.1,low?h:i*1.1+1.04,0,.14,'k')}g.box(S,-L-.5,L+.5,h-.7,h+.2,-13.5,.8,'');for(let i=0;i<n;i++)for(let v=1.4;v<h-3.4;v+=5)sash(g,-L+(i+.5)*2*L/n,v,1.5,3,0,S,glass(),low,2,3,.34);mansard(g,{u0:-L-.4,u1:L+.4,o0:-13.4,o1:.6,v:h+.2,up,set:3.4,rise:1.6,tiles:slates(),trim:lead(),step:low?1.6:.9});for(let i=0;i<n;i+=2)eye(b,g,-L+(i+.5)*2*L/n,h+.8,.2,.85,low)}
 bell(b,slates()[1],6,z+6,[[3,27],[2.8,29],[1.6,31],[1.5,34],[2.1,34.3],[1.2,36],[.1,40]],lead(),.2);b.turn(gold(),6,z+6,[[.1,39.8],[.5,40.6],[.05,41.4],[.04,44]],6)
 // The finish of the race: rail, post with its red disc.
 const W=paint('steel',0xf6f3ea);for(let i=0;i<=(low?20:50);i++){const x=-110+i*220/(low?20:50);b.bar(W,[x,0,136],[x,1.2,136],.1,.1)}b.bar(W,[-110,1.25,136],[110,1.25,136],.16,.12);b.pipe(W,[[-22,0,137],[-22,10,137]],.22,6);const q=new Face(b,-22,0,136.7,PI);disc(b,q,paint('steel',0xc2262d),0,10.6,1.6,.1,16);disc(b,q,W,0,10.6,.8,.16,12)
 far(root,b,'Racecourse lodge',1.2,1.3);ridge(root,{name:'Forest',h:58,low,wave:2.2,seed:83,z:430,cloth:['#4f6632','#5c7539','#47602f'],wood:['#2f4427','#3a5230','#28391f','#45602f','#4f6a35'],trees:9000})
}
function build(m:Making){
 const {k,end}=begin(m,()=>1,1013),{b,r}=k,low=m.low,land=group(m.sc);land.name='Domain of the prince';stables(k,low);castle(land,low);racecourse(land,low)
 const lake=pool(land,{x0:-92,x1:92,z0:-143,z1:-79,y:.3,colour:0x1c302e,name:'Castle lake'});void lake;kerb(b,pale(),-92.4,92.4,-143.4,-78.6,.6,1);const w=group(land);w.rotation.y=PI;ridge(w,{name:'Forest of the hunt',h:64,low,wave:.4,seed:19,z:470,cloth:['#4f6632','#5c7539','#47602f'],wood:['#2f4427','#3a5230','#28391f','#45602f'],trees:9000})
 const hedges:number[][]=[];for(let i=0;i<4;i++)hedges.push([-14+i*14.4,-76,-3+i*14.4,-76,0,.9,.9],[-76+i*11,-76.4,-68+i*11,-76.4,0,.9,.9]);hedgerow(land,hedges,low);for(let i=0;i<9;i++){const x=-15.4+i*7.2;b.slab(pale(),x,.6,-74.6,1,1.2,1,'b');urn(b,pale(),x,1.2,-74.6,.95,low);ball(b,paint('render',0x3a5a2e),x,2.7,-74.6,.62,low?6:9)}
 for(let i=0,n=low?22:92;i<n;i++)if(i%3)k.person(-42+85*r(),.03,-62.2-1.2*r(),false,(r()-.5)*.5);else k.person(-40+84*r(),.05,-66-7*r(),false,(r()-.5)*5)
 const root=end();root.name='Great stables';return root
}
const tree=(x:number,z:number,h:number)=>({kind:'olive' as const,x,z,h,w:h*.47,yaw:x+z*1.3,tint:.8+.2*sin(x*2+z)**2})
export const chantilly:Setting={
 roofs:{1:{build:stand,way:'stone',open:shadeOf(shape),full:.82}},build,
 fair:{open:[false,false,true,false],clear:[200,26,30,52],lorries:1,rows:[{kind:'olive',h:18,gap:14,off:31,sides:[1]}]},
 land:{keep:(x,z,h)=>!(z<-58&&z>-200&&abs(x)<106)&&!(x>50&&x<112&&z<66&&z>-120)&&!(h>0&&z<20&&x<120&&x>-260&&z>-300)&&!(z>126&&z<196&&abs(x)<92),
  plants:[...Array.from({length:9},(_,i)=>tree(-104-10*(i%2),-74-i*11,19+3*sin(i*5))),...Array.from({length:9},(_,i)=>tree(100+9*(i%2)+i*2,-112-i*9,20+3*sin(i*4))),tree(-60,-196,24),tree(-84,-190,22),tree(4,-198,25),tree(34,-200,23),tree(82,-190,24)]}
}
