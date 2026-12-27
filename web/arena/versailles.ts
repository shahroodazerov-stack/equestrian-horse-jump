// Versailles. You ride towards the palace along the water: a long basin with
// gilded horses rising out of it, gilded gates and walls of clipped green on
// either side, marble figures, the terrace with its stairs, and the garden
// front of the palace across the whole width. The rows sit under galleries of
// green trellis; in the middle of the left one hangs the blue of the royal box.
import * as T from 'three'
import type {Making} from '../tribunes'
import {group} from '../mesh'
import {hedgerow} from '../village'
import {ridge,stand as far} from './behind'
import {Body} from './body'
import {Face,courses} from './joinery'
import {lot,scaffold,washed} from './lived'
import {arches,ball,bell,column,covered,gold,kerb,mansard,parapet,pediment,pool,sash,shadeOf,statue,steed,swag,trellis,urn,type Shape} from './masonry'
import {begin,type Work} from './parts'
import type {Setting} from './places'
import {paint} from './surfaces'

const {sin,cos,PI,abs,sqrt,max}=Math
const lime=()=>paint('stone',0xe6d3a8),pale=()=>paint('stone',0xf1e6cb),marble=()=>paint('stone',0xf3f0e8),green=()=>paint('timber',0x3a6636),deep=()=>paint('timber',0x27442a),lead=()=>paint('sheet',0x7f8178),blue=()=>paint('canvas',0x1d3a80),glass=()=>paint('glass',0x3c4b55),slates=()=>[0x4d5a68,0x556271,0x465260].map(c=>paint('stone',c))

// ---------------------------------------------------------------- galleries
const shape:Shape={eave:[10.3,-2.5],ridge:[12.7,-10.5],tail:[10.7,-19]}
function gallery(m:Making){
 const low=m.low,royal=m.side===1,G=green(),D=deep(),A=gold(),w=10.5
 return covered(m,{shape,tiles:lead(),lining:paint('timber',0xe9e4d2),beam:paint('timber',0x4f7a45),trim:G,wall:lime(),stone:pale(),bays:11,seed:171,step:1.9,
  post({b},x,top,z){
   // A pier of trellis on a block of stone, open so that the crowd shows through.
   const f=new Face(b,x,0,z+.36);b.slab(pale(),x,1.05,z,1.15,2.1,.86,'b');for(const s of [-1,1])for(const t of [0,-.72])f.box(G,s*.46-.06,s*.46+.06,2.1,top,t-.05,t+.05,'tb');for(const v of [2.1,4.2,6.3])f.box(D,-.56,.56,v,v+.14,-.8,.09)
   trellis(f,G,-.42,.42,2.2,6.3,.03,.3,.045);trellis(f,G,-.42,.42,6.42,top,.03,.22,.045);f.box(A,-.6,.6,6.44,6.52,-.82,.12)
  },
  back(k,inner,outer,half,top){
   const {b}=k;inner.sheet(paint('render',0xe9dfc6),-half,6.96,half,top);for(let i=0;i<11;i++){const u=-half+(i+.5)*w;trellis(inner,G,u-3.6,u+3.6,8,top-.35,.09,low?.9:.46,.05);for(const s of [-1,1])inner.box(G,u+s*3.7-.08,u+s*3.7+.08,7.1,top-.2,0,.12,'k');inner.box(G,u-3.8,u+3.8,top-.36,top-.2,0,.12,'k')}
   arches(outer,lime(),{u0:-half,u1:half,n:22,v0:0,v1:top+.3,w:2.6,spring:5.4,deep:.5,glass:glass(),bars:pale(),trim:pale(),low});for(let i=0;i<=22;i++)outer.box(pale(),-half+i*w/2-.4,-half+i*w/2+.4,0,top-.6,0,.26,'kb');outer.box(pale(),-half,half,top-.6,top+.3,0,.6,'k');void b
  },
  dress(k,f,half){
   const {b}=k,o=-2.7,crown=9.55;
   for(let i=0;i<11;i++){
    const c=-half+(i+.5)*w,r=w/2-.62,R=2.35,sp=6.6;if(royal&&i===5)continue
    const e=(u:number)=>sp+R*sqrt(max(0,1-((u-c)/r)**2));trellis(f,G,c-r,c+r,sp,crown,o,low?.62:.4,.05,(u,v)=>v>e(u)+.02);const n=low?8:16,p=(t:number,q=0)=>f.at(c-(r+q)*cos(PI*t),sp+(R+q)*sin(PI*t),o)
    for(let j=0;j<n;j++){b.bar(G,p(j/n),p((j+1)/n),.12,.15,false);b.bar(D,p(j/n,.34),p((j+1)/n,.34),.07,.07,false)}
    // A gilded shell on every crown, an orange garland below it.
    for(let j=-3;j<=3;j++){const a=j*.36;b.bar(A,f.at(c,sp+R-.1,o+.12),f.at(c+.62*sin(a),sp+R+.62*cos(a),o+.12),.1,.05)}ball(b,A,...f.at(c,sp+R-.12,o+.16),.17,6)
   }
   f.box(G,-half,half,crown,crown+.16,o-.14,o+.14);f.box(G,-half,half,crown+.72,crown+.95,o-.2,o+.32);f.box(A,-half,half,crown+.95,crown+1.04,o-.2,o+.36);trellis(f,D,-half,half,crown+.16,crown+.72,o,low?.6:.34,.045)
   for(let i=0;i<=11;i++){const x=-half+i*w;if(royal&&(i===5||i===6))continue;f.box(G,x-.36,x+.36,crown+1.04,crown+1.5,o-.36,o+.36);urn(b,A,...f.at(x,crown+1.5,o),1.15,low,A)}
   if(royal)box_(k,f,o,crown);else front(b,f,o,crown)
  }
 })
}
// The box of the king: gilded columns, blue cloth with a golden hem, a slate dome with a crown.
function box_(k:Work,f:Face,o:number,crown:number){
 const {b,low}=k,A=gold(),B=blue(),W=pale(),h=6.1,t=crown+1.1;for(const u of [-h,-h+1.5,h-1.5,h]){const p=f.at(u,2,o);b.slab(W,p[0],1,p[2],1.05,2,1.05,'b');column(b,W,p[0],2,p[2],crown-2.1,.33,low);b.turn(A,p[0],p[2],[[.34,crown-.72],[.47,crown-.42],[.5,crown-.3]],low?8:14)}
 f.box(W,-h-.7,h+.7,crown-.1,t,o-.6,o+.6);f.box(A,-h-.75,h+.75,t-.28,t-.16,o-.62,o+.66,'k');f.box(W,-h-1,h+1,t,t+.3,o-7.8,o+1);f.box(A,-h-1.02,h+1.02,t+.3,t+.42,o-7.8,o+1.05)
 const e=(u:number,v:number)=>f.at(u,v,o+.02);for(const [p,q] of [[-h+1.7,-1.5],[-1.5,1.5],[1.5,h-1.7]])swag(b,B,A,e(p,crown-.15),e(q,crown-.15),.75,.95,low)
 for(const s of [-1,1]){const n=low?4:8;for(let i=0;i<n;i++){const v0=crown-.2-i*(crown-3)/n,v1=crown-.2-(i+1)*(crown-3)/n,q=(v:number)=>{const z=(crown-.2-v)/(crown-3.2);return .35+1.5*sin(PI*z*.93)**1.4*(z<.62?1:.45)};b.leaf(B,e(s*(h-1.7),v1),e(s*(h-1.7-q(v1)),v1),e(s*(h-1.7-q(v0)),v0),e(s*(h-1.7),v0),[0,1,0])}b.pipe(A,[f.at(s*(h-1.6),4.9,o+.12),f.at(s*(h-2.4),4.7,o+.14)],.09,5)}
 const c=f.at(0,0,o-3.4);bell(b,slates()[0],c[0],c[2],[[4.4,t+.4],[4.3,t+1.2],[3.95,t+2.6],[3.25,t+3.9],[2.2,t+4.9],[1.3,t+5.6],[.85,t+6.3],[.8,t+6.7]],A,.2);f.box(W,-4.7,4.7,t+.3,t+.75,o-8,o+1.1)
 // Crown: a ring, arches that meet under a ball.
 b.turn(A,c[0],c[2],[[.95,t+6.7],[1.05,t+7],[1.15,t+7.4],[.9,t+7.4]],8);for(let i=0;i<4;i++){const a=i*PI/4,q=(s:number,v:number)=>[c[0]+s*cos(a),t+v,c[2]+s*sin(a)] as const;b.pipe(A,[q(-1.05,7.3),q(-1,8),q(0,8.5),q(1,8),q(1.05,7.3)],.09,5)}ball(b,A,c[0],t+8.75,c[2],.3,8);b.bar(A,[c[0],t+9,c[2]],[c[0],t+9.7,c[2]],.09,.09);b.bar(A,[c[0]-.28,t+9.4,c[2]],[c[0]+.28,t+9.4,c[2]],.09,.09)
 for(const s of [-1,1])steed(b,A,s*7.6,t+.45,o-.3,s*.75,1.5,low);sun(b,f,0,t+1.95,o+.9,1.15,low)
}
function front(b:Body,f:Face,o:number,crown:number){pediment(f,pale(),-5.2,5.2,crown+1.1,2.4,o+.4,4,lead());sun(b,f,0,crown+2.1,o+.35,.8,false);for(const s of [-1,1])steed(b,gold(),s*6.6,crown+1.05,o,s*.75,1.25,false)}
// The sun: a face of gold in a wreath of rays.
function sun(b:Body,f:Face,u:number,v:number,o:number,r:number,low:boolean){const A=gold(),n=low?10:20;for(let i=0;i<n;i++){const a=2*PI*i/n,l=i%2?1.75:1.35,w=.09*r,q=(R:number,s:number)=>f.at(u+R*r*cos(a)-s*sin(a),v+R*r*sin(a)+s*cos(a),o);b.leaf(A,q(.8,-w),q(l,-.01),q(l,.01),q(.8,w))}b.turn(A,0,0,[],3);const c=low?10:18;for(let i=0;i<c;i++){const a=2*PI*i/c,e=2*PI*(i+1)/c;b.tri(A,f.at(u,v,o+.28*r),f.at(u+r*.85*cos(a),v+r*.85*sin(a),o+.04),f.at(u+r*.85*cos(e),v+r*.85*sin(e),o+.04))}}

// ---------------------------------------------------------------- gardens
// One leaf of the gilded screen: spears between two rails, scrolls above.
function grille(b:Body,f:Face,w:number,h:number,low:boolean){
 const A=gold(),n=Math.round(w/(low?.6:.3));for(const v of [.35,h*.36,h-.7])f.box(A,-w/2,w/2,v,v+.13,-.07,.07);for(let i=0;i<=n;i++){const u=-w/2+i*w/n;f.box(A,u-.035,u+.035,.1,h,-.035,.035,'tb');b.leaf(A,f.at(u-.09,h,0),f.at(u+.09,h,0),f.at(u,h+.34,0),f.at(u,h+.34,0))}
 const arc=(c:number,v:number,r:number,a0:number,a1:number)=>b.pipe(A,Array.from({length:low?6:11},(_,i)=>{const a=a0+(a1-a0)*i/(low?5:10),q=r*(1-.55*i/(low?5:10));return f.at(c+q*cos(a),v+q*sin(a),0)}),.07,4)
 for(const s of [-1,1]){arc(s*w*.26,h+.9,w*.2,s>0?-.2:PI+.2,s>0?5.4:PI-5.4);arc(s*w*.08,h+1.5,w*.15,PI/2+s*1.7,PI/2-s*3.6)}sun(b,f,0,h+1.6,0,w*.13,low)
}
// The palisade of hornbeam that faces the ring: clipped walls on bare trunks, a niche between two of
// them with a head of marble in it, no two of one height. On the left four trees had died. New ones
// stand there on canes, and the gardeners have left their ladder and gone up another one.
function palisade({b,person}:Work,hedges:number[][],s:number,low:boolean){
 const bark=paint('timber',0x54473a),lath=paint('timber',0x9a8258),x=(u:number)=>s*(53+u),wall=(u0:number,u1:number,z:number,y:number,h:number,w:number)=>hedges.push(s>0?[x(u0),z,x(u1),z,y,h,w]:[x(u1),z,x(u0),z,y,h,w])
 for(let i=0;i<6;i++){const u=i*5.9,young=s<0&&i===1,h=young?2.3:7.5+.7*lot([i,s,2])
  wall(u,u+4,-80,1.7,h,young?1.5:3.1);for(let j=0;j<(low?3:5);j++){const t=u+.45+j*3.1/(low?2:4),e=.10*(lot([i,j,s])-.5);b.pipe(bark,[[x(t),0,-79.3+3*e],[x(t+e),1.1,-79.4],[x(t+2*e),2.1,-79.6]],young?.05:.16,6,young?.04:.12)}
  if(young){for(const y of [2.4,3.9,5.4,6.9])b.bar(lath,[x(u),y,-79.9],[x(u+4),y+.05,-79.9],.05,.07);for(let j=0;j<4;j++)b.bar(lath,[x(u+.3+1.13*j),0,-79.9],[x(u+.3+1.13*j),7.6,-79.9],.07,.07)}else wall(u,u+4,-81.2,0,1.9,.8)
  if(i===5)continue;wall(u+4,u+5.9,-81.6,0,6,.9);if(!young&&!(s<0&&i===0))wall(u+4,u+5.9,-80,5.2,h-3.6-.4*lot([i,4,s]),2.7)
  const c=x(u+4.95);b.slab(pale(),c,.22,-80,1.25,.44,1.1,'b');b.turn(marble(),c,-80,[[.26,.44],[.30,.6],[.34,2.1],[.42,2.25],[.42,2.4]],low?5:9);if(i!==3){b.turn(marble(),c,-80,[[.40,2.4],[.52,2.75],[.40,3.02],[.15,3.12],[.14,3.24]],low?6:11);ball(b,marble(),c,3.48,-80+.04,.27,low?6:10)}}
 if(s>0||low)return;const X=x(13.6);for(const e of [-1,1])b.pipe(lath,[[X+e*.42,0,-76.6],[X+e*.24,5.6,-78]],.05,5);for(let j=1;j<14;j++)b.bar(lath,[X-.42+.013*j,j*.4,-76.6-.1*j],[X+.42-.013*j,j*.4,-76.6-.1*j],.05,.05);b.pipe(lath,[[X,0,-74.6],[X,5.5,-78]],.05,5);b.slab(lath,X,4.02,-77.4,.9,.06,.5);person(X,4.05,-77.3,false,PI)
 person(X+2.2,0,-76.5,false,PI*.8);for(let j=0;j<9;j++)ball(b,paint('render',0x4d6632),X-1.8+.9*lot([j,1,1])*3,.12,-77.6+1.4*lot([j,2,1]),.30+.2*lot([j,3,1]),5)
}
function gardens(m:Making,k:Work,land:T.Group){
 const {b,r}=k,low=m.low,S=lime(),W=pale(),A=gold()
 // The basin, its kerb of pale stone, and the horses of the sun coming up out of it.
 pool(land,{x0:-24,x1:24,z0:-144,z1:-74,y:.5,name:'Basin of the horses'});kerb(b,W,-24.6,24.6,-144.6,-73.4,.78,1.3)
 for(const [x,turn] of [[-6.6,-.42],[-2.3,-.13],[2.3,.13],[6.6,.42]])steed(b,A,x,.45,-88+abs(x)*.35,turn,3.1,low,{deep:true,turn:turn*.8})
 b.turn(A,0,-96,[[3.6,.4],[4.4,1.6],[4.9,3.4],[4.6,3.6],[3,2]],low?10:18);statue(b,A,0,2.6,-96,5.6,low,0,1);sun(b,new Face(b,0,0,-96.9),0,7.4,0,1.7,low);for(const s of [-1,1]){b.pipe(A,[[s*3,3.1,-93],[s*1.6,3.6,-91],[s*4,3,-87.5]],.09,4);statue(b,A,s*12.5,.4,-92,3.4,low,s*.6,1);statue(b,A,s*9,.4,-104,3.2,low,s*1.6,1)}
 // Gilded screens between piers that carry a horse each.
 for(const s of [-1,1]){const f=new Face(b,s*33,0,-77);grille(b,f,11,6.6,low);for(const u of [-6.6,6.6]){f.box(W,u-1.25,u+1.25,0,.7,-1.25,1.25,'b');f.box(S,u-1,u+1,.7,7,-1,1,'b');f.box(W,u-1.3,u+1.3,7,7.6,-1.3,1.3);f.box(W,u-.8,u+.8,2,6,1,1.08,'k');const p=f.at(u,0,0);steed(b,marble(),p[0],7.6,p[2],-s*.5+(u<0?.25:-.25),2,low)}}
 // Walls of hornbeam, cut straight, with a figure of marble at each opening.
 const hedges:number[][]=[];for(const s of [-1,1]){for(let i=0;i<4;i++){const z=-84-i*15.4;hedges.push([s*33,z,s*33,z-12,0,8.6,3.2]);const h=[8.9,10.6,9.6,11.5][i];hedges.push([s*52,z,s*52,z-14.4,0,h,4]);for(let j=0;j<(low?2:4);j++)hedges.push([s*49.7,z-(low?1:.3)-j*(low?7:4.1),s*49.7,z-(low?1:.3)-j*(low?7:4.1)-1.5,0,h+.55,1.1]);const p=z+1.7;b.slab(W,s*30.6,1,p-1.9,1.5,2,1.5,'b');statue(b,marble(),s*30.6,2,p-1.9,3.2,low,-s*.9,i%2?1:-1)}hedges.push([s*42,-147.5,s*31,-147.5,0,5,2.4],[s*28.5,-76,s*28.5,-142,0,.7,.8]);palisade(k,hedges,s,low)}hedgerow(land,hedges,low)
 // Cones and round heads along the walk.
 const leaf=[0x31512b,0x3a5c31,0x2a4726].map(c=>paint('render',c));for(const s of [-1,1])for(let i=0;i<9;i++){const z=-80-i*7.4,x=s*27.2;if(i%2){b.turn(leaf[i%3],x,z,[[1.05,.2],[.95,.6],[.12,4],[0,4.1]],low?7:12)}else{b.pipe(paint('timber',0x5c4836),[[x,.2,z],[x,2,z]],.09,5);ball(b,leaf[i%3],x,2.9,z,1.05,low?7:12)}}
 b.slab(paint('concrete',0xd8c6a0),0,.02,-112,64,.06,76,'b')
 for(let i=0,n=low?20:86;i<n;i++){const s=i%2?-1:1,q=r();if(i<n*.45)k.person(s*(1+43*r()),.05,-62.2-.9*r(),false,(r()-.5)*.5);else k.person(s*(25.4+4*r()),.06,-66-74*q,false,(r()-.5)*5)}
}

// ---------------------------------------------------------------- the palace
const Y=9.5
function wing(b:Body,f:Face,u0:number,u1:number,n:number,low:boolean,deepth=24,roof=true){
 const S=lime(),W=pale(),G=paint('glass',0x202b33),D=paint('stone',0xa38c62),w=(u1-u0)/n,H=28.5;
 arches(f,S,{u0,u1,n,v0:.8,v1:9,w:w*.58,spring:5.4,deep:.9,glass:G,bars:D,low});arches(f,S,{u0,u1,n,v0:10.6,v1:21,w:w*.56,spring:17,deep:.9,glass:G,bars:D,trim:low?undefined:W,low});
 // What the ledges and pilasters keep in the shade, which no shadow map reaches out here.
 for(const [v,h] of [[7.9,.9],[19.9,1],[26,1.1]])f.box(D,u0,u1,v,v+h,0,.16,'k');for(let i=0;i<=n;i++)f.box(D,u0+i*w+.5,u0+i*w+.95,10.5,20,0,.16,'k');f.sheet(S,u0,9,u1,10.6);f.sheet(S,u0,21,u1,H);f.box(W,u0,u1,-1,.8,-1,.4,'k')
 for(const [v,h,d] of [[8.8,.8,.9],[10.1,.35,.6],[20.9,1.1,1.1],[26.6,.5,.8],[27.1,.7,1.5]])f.box(W,u0-.2,u1+.2,v,v+h,-.5,d,'k');
 for(let i=0;i<=n;i++){const u=u0+i*w;f.box(W,u-.5,u+.5,10.4,20.9,0,.55,'kb');if(i<n){sash(f,u+w/2,22.6,w*.46,3,0,W,G,true);
  // Behind the glass: white shutters closed on an empty room, half a curtain, a chandelier somebody forgot.
  const q=lot(f.at(u,15,0)),e=lot(f.at(u,5,0),3),m=u+w/2,g=w*.28-.06,V=(c:number,t:number,a:number,d:number,v0:number,v1:number)=>washed(b,[t,t,t*.98],()=>f.box(paint('timber',c),a,d,v0,v1,-.92,-.86,'k'));if(!low){if(q<.27)V(0xe6dfcc,.62+.3*e,m-g,m+g,10.7,17);else if(q<.42)V(0xe6dfcc,.6+.3*e,m-g,m-.05,10.7,17);else if(q<.58){V(0xb08a5a,.55,m-g,m-g+.45,10.7,17);V(0xb08a5a,.5,m+g-.5,m+g,10.7,17)}else if(q>.94)washed(b,[1,1,1],()=>f.box(paint('glass',0xf2c987),m-.5,m+.5,14,16.2,-.9,-.86,'k'));if(e<.2)V(0xe6dfcc,.7,m-g,m+g,1,5.6);else if(e<.34)V(0x6b5236,.8,m-g,m+g,1,3.4);for(const s of [-1,1])b.drip(f.yaw,f.at(m+s*w*.3,20.8,0),.5+.5*q,2.5+3*e,.55);b.drip(f.yaw,f.at(m,10,0),.7,2.2*e+.6,.6)}}}
 const back=f.turned((u0+u1)/2,0,-deepth,PI),L=(u1-u0)/2;back.sheet(S,-L,0,L,H);for(const [u,t] of [[u0,-PI/2],[u1,PI/2]])f.turned(u,0,-deepth/2,t).sheet(S,-deepth/2,0,deepth/2,H)
 parapet(f,W,u0,u1,27.8,.6,1.9,true,w*2);for(let i=0;i<=n;i+=2){const p=f.at(u0+i*w,29.7,.6);if(i%4)urn(b,W,...p,1.9,true);else{b.turn(W,p[0],p[2],[[1,p[1]],[.5,p[1]+.8],[.95,p[1]+1.6],[.3,p[1]+2.7],[0,p[1]+3.6]],6);for(const s of [-1,1])b.bar(W,[p[0]-s,p[1]+.6,p[2]],[p[0]+s*1.2,p[1]+3.1,p[2]],.16,.16)}}
 // Slate with a gilded ridge, as around the court of marble.
 if(roof){mansard(f,{u0:u0+2,u1:u1-2,o0:-deepth+1.5,o1:-2.6,v:H-.2,up:5.4,set:3.2,rise:1.6,tiles:slates(),trim:gold(),step:1.5});for(let i=1;i<n;i+=2){const u=u0+i*w+w/2,z=-3.4;f.box(W,u-1.1,u+1.1,H+.4,H+3.5,z-2,z+.5,'b');f.box(G,u-.65,u+.65,H+.9,H+2.9,z+.5,z+.54,'k');b.turn(gold(),...[f.at(u,0,z)[0],f.at(u,0,z)[2]] as [number,number],[[1.2,H+3.5],[.7,H+4.3],[.12,H+4.6],[.0,H+5.4]],5)}}
}
function porch(b:Body,f:Face,u:number,w:number,low:boolean){
 const S=lime(),W=pale(),n=6;f.box(S,u-w/2,u+w/2,0,9,0,3.4,'k');for(const [v,h,d] of [[8.8,.8,4.4],[20.9,1.4,4.6]])f.box(W,u-w/2-.4,u+w/2+.4,v,v+h,0,d,'k');for(let i=0;i<3;i++){const c=u+(i-1)*w/3;arches(new Face(b,...f.at(0,0,3.45),f.yaw),S,{u0:c-w/6,u1:c+w/6,n:1,v0:.8,v1:9,w:w*.17,spring:5.4,deep:.5,glass:glass(),low})}
 for(let i=0;i<n;i++){const p=f.at(u-w/2+.9+i*(w-1.8)/(n-1),0,3.5);column(b,W,p[0],p[1]+9.6,p[2],11.3,.68,low);statue(b,marble(),p[0],p[1]+22.3,p[2],3.6,true,f.yaw+(i-2.5)*.2,i%2?1:-1)}
}
function palace(root:T.Object3D,low:boolean){
 const b=new Body(),S=lime(),W=pale(),f=new Face(b,0,Y,-176);wing(b,f,-52,52,25,low);scaffold(f,-51.4,-42.6,27,1.7,0x8d947e);for(const u of [-34,0,34])porch(b,f,u,17,low);for(const s of [-1,1]){const g=new Face(b,s*104,Y,-206);wing(b,g,-52,52,21,low);porch(b,g,0,17,low);const e=f.turned(s*52,0,-15,s*PI/2);wing(b,e,-15,15,6,low,20,false)}
 // The chapel rises over the north wing: a tall slate roof, flying figures, gilded lead.
 const c=new Face(b,86,Y,-232);c.box(S,-9,9,0,36,-34,0,'b');for(let i=0;i<4;i++)sash(c,-6.4+i*4.3,16,1.9,14,0,W,glass(),low,2,5);courses(b,slates(),c.at(-10,36,-35),c.at(-10,36,1),c.at(0,50,1),c.at(0,50,-35),1.5);courses(b,slates(),c.at(10,36,1),c.at(10,36,-35),c.at(0,50,-35),c.at(0,50,1),1.5);b.tri(S,c.at(-10,36,.6),c.at(10,36,.6),c.at(0,49.6,.6));b.bar(gold(),c.at(0,50.3,1),c.at(0,50.3,-35),.7,.6);statue(b,gold(),...c.at(0,50.4,0),5,true)
 // Terrace over the orangery, twin stairs, pots along the edge.
 const t=new Face(b,0,0,-152);arches(t,S,{u0:-156,u1:-20,n:22,v0:0,v1:Y-.6,w:3.6,spring:5,deep:1,glass:glass(),bars:W,trim:low?undefined:W,low});arches(t,S,{u0:20,u1:156,n:22,v0:0,v1:Y-.6,w:3.6,spring:5,deep:1,glass:glass(),bars:W,trim:low?undefined:W,low});t.box(W,-156,156,Y-.6,Y,-1,.5,'');b.quad(paint('concrete',0xd9c9a4),[-156,Y,-152],[156,Y,-152],[156,Y,-206],[-156,Y,-206]);parapet(t,W,-156,-20,Y,0,1.3,true,6);parapet(t,W,20,156,Y,0,1.3,true,6)
 const n=low?12:24;for(let i=0;i<n;i++)b.slab(W,0,Y*(i+.5)/n,-146.5-i*7/n-3.5,40,Y/n,7,'bk');for(const s of [-1,1]){b.bar(S,[s*20.6,Y*.5+.2,-148.6],[s*20.6,Y+.7,-154],1.4,2);statue(b,marble(),s*20.6,Y+1.4,-152,4,true,-s*.5,1);b.slab(S,s*20.6,2.6,-146.8,2.6,5.2,2.6,'b');steed(b,marble(),s*20.6,5.2,-146.8,-s*.6,2.4,low)}
 const leaf=paint('render',0x35552d);for(let i=0;i<14;i++)for(const s of [-1,1]){const x=s*(27+i*8.6);if(i%2)b.turn(leaf,x,-156.5,[[1.6,Y],[1.4,Y+.6],[.1,Y+5.4],[0,Y+5.5]],low?6:9);else{b.slab(marble(),x,Y+.8,-156.5,1.6,1.6,1.6,'b');b.pipe(paint('timber',0x5c4836),[[x,Y+1.6,-156.5],[x,Y+3,-156.5]],.14,4);ball(b,leaf,x,Y+4.2,-156.5,1.5,low?6:9)}}
 far(root,b,'Palace',1.7,1.5)
}
// Behind the gate: the great stables of the town, a crescent of arches with a
// portal of three horses, and the wooded heights.
function stables(root:T.Object3D,low:boolean){
 const b=new Body(),S=lime(),W=pale();for(let i=-3;i<=3;i++){const a=PI+i*.2,R=150,x=-R*sin(a)*1.02,z=R*-cos(a)+14,f=new Face(b,x+(i?0:0),0,z,PI+i*.2),h=15.4;if(!i)continue;arches(f,S,{u0:-15,u1:15,n:7,v0:.4,v1:9.4,w:2.9,spring:5.8,deep:.6,glass:glass(),bars:W,trim:W,low});for(let j=0;j<7;j++)sash(f,-15+(j+.5)*30/7,10.6,1.6,2.2,0,W,glass(),true);f.sheet(S,-15,9.4,15,14);f.box(W,-15.2,15.2,9.3,9.9,0,.6,'k');f.box(W,-15.3,15.3,13.6,14.3,-.4,.9,'k');mansard(f,{u0:-15.4,u1:15.4,o0:-14,o1:.4,v:14.2,up:4.6,set:2.4,rise:2,tiles:slates(),trim:lead(),step:1.2});void h}
 const f=new Face(b,0,0,158,PI);arches(f,S,{u0:-9,u1:9,n:1,v0:0,v1:17,w:9,spring:8.4,deep:3,glass:paint('timber',0x2d4c3d),trim:W,low});for(const u of [-7.6,-5.6,5.6,7.6]){const p=f.at(u,0,.9);column(b,W,p[0],0,p[2],16.6,.8,low)}f.box(W,-9.6,9.6,16.6,18.2,-2,1.8);pediment(f,S,-9.4,9.4,18.4,5,1.4,14,slates()[0]);for(const [u,t] of [[-2.4,.5],[0,0],[2.4,-.5]]){const p=f.at(u,11.6,.9);steed(b,W,p[0],p[1],p[2],PI+t,1.7,low,{deep:true})}
 far(root,b,'Great stables of the town',1.1,1.4);ridge(root,{name:'Wooded heights',h:66,low,wave:.7,seed:29,cloth:['#5d7038','#6d7f42','#54692f','#9a9656']})
}
function build(m:Making){
 const {k,end}=begin(m,()=>1,811),land=group(m.sc);land.name='Gardens of the palace';gardens(m,k,land);palace(land,m.low);stables(land,m.low);const root=end();root.name='Garden works';return root
}
const tree=(x:number,z:number,h:number)=>({kind:'olive' as const,x,z,h,w:h*.46,yaw:x*1.7+z,tint:.8+.2*sin(x+z)**2})
export const versailles:Setting={
 roofs:{1:{build:gallery,way:'stone',open:shadeOf(shape),full:.82},3:{build:gallery,way:'stone',open:shadeOf(shape),full:.8}},build,
 fair:{open:[false,false,true,false],clear:[260,26,30,26],halls:2,shops:1,boxes:1,lorries:0},
 land:{keep:(x,z,h)=>!(z<-60&&z>-262&&abs(x)<172)&&!(z>112&&z<190&&abs(x)<110)&&!h,
  plants:[-1,1].flatMap(s=>[...Array.from({length:12},(_,i)=>tree(s*(62+14*(i%2)+3*sin(i*5)),-86-i*5.4,15+3*sin(i*7))),...Array.from({length:7},(_,i)=>tree(s*(172+i%3*12),-160-i*14,21+3*sin(i*3)))])}
}
