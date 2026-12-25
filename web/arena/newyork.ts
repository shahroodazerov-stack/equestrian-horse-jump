// New York, on Governors Island. Brick warehouses with fire escapes and water
// tanks stand behind the rows, a planted steel viaduct runs along the other
// side, and beyond the far rail lies the harbour: piers, ferries, Lower
// Manhattan, and the bridge to Brooklyn.
import * as T from 'three'
import type {Building} from '../estate'
import {sow} from '../flora'
import {hedgerow} from '../village'
import type {Making} from '../tribunes'
import {group,V} from '../mesh'
import {lamp} from '../bulbs'
import {along,Body,type P3} from './body'
import {Face,bracket} from './joinery'
import {boxes,herd,loft,schooling,strung,tables} from './far-end'
import {cooler,downpipe,lot,washed} from './lived'
import {pool} from './masonry'
import {bark,black,girder,leg,steel,transfer} from './newyork-quay'
import {officers,storehouse} from './newyork-row'
import {P,begin,fence,flight,words,type Work} from './parts'
import type {Setting} from './places'
import {paintBoard,sponsors} from './sponsors'
import {aired} from './sward'
import {plan as city} from '../skyline/newyork'
import {paint,settle,shelter} from './surfaces'

const {sin,cos,PI,abs,round,min,max,hypot,floor,atan2}=Math
const stone=()=>paint('stone',0xb9ab92),plank=()=>paint('timber',0x9a8a74),cedar=()=>paint('timber',0x7a5a41)
const bricks=[0x6d4136,0x7c4d3e,0x613b31,0x855a45,0x674337]

// ---------------------------------------------------------------- tanks
// A tank of cedar staves with iron hoops on four braced legs.
function tank(b:Body,x:number,y:number,z:number,s:number,low:boolean){
 const h=5.4*s,R=2.15*s,H=4.1*s,m=black(),w=1.5*s
 for(const i of [-1,1])for(const j of [-1,1]){b.bar(cedar(),[x+i*w*1.12,y,z+j*w*1.12],[x+i*w,y+h,z+j*w],.26,.26);b.slab(P.concrete(),x+i*w*1.12,y+.12,z+j*w*1.12,.6,.24,.6,'b')}
 for(let k=0;k<2;k++){const y0=y+.4+k*h*.48,y1=y0+h*.46;for(const s2 of [-1,1]){for(const [p,q] of [[-1,1],[1,-1]]){b.bar(cedar(),[x+p*w*1.05,y0,z+s2*w*1.05],[x+q*w*1.05,y1,z+s2*w*1.05],.08,.16,false);b.bar(cedar(),[x+s2*w*1.05,y0,z+p*w*1.05],[x+s2*w*1.05,y1,z+q*w*1.05],.08,.16,false)}b.bar(cedar(),[x-w*1.05,y1,z+s2*w*1.05],[x+w*1.05,y1,z+s2*w*1.05],.14,.2);b.bar(cedar(),[x+s2*w*1.05,y1,z-w*1.05],[x+s2*w*1.05,y1,z+w*1.05],.14,.2)}}
 for(let i=-2;i<=2;i++)b.bar(cedar(),[x+i*w*.55,y+h+.1,z-R],[x+i*w*.55,y+h+.1,z+R],.16,.24);b.slab(cedar(),x,y+h+.27,z,2*R+.2,.1,2*R+.2)
 const n=low?14:30,woods=[0x7a5a41,0x6b4d38,0x876448,0x5f4735].map(c=>paint('timber',c));for(let i=0;i<n;i++)b.turn(woods[(i*7)%4],x,z,[[R,y+h+.3],[R*.985,y+h+.3+H]],1,[0,1,0],undefined,2*PI*i/n+.012,2*PI*(i+1)/n-.012);b.turn(paint('timber',0x2c221b),x,z,[[R-.05,y+h+.3],[R*.985-.05,y+h+.3+H]],n)
 for(let i=0;i<(low?4:8);i++){const v=y+h+.5+(H-.5)*(i/(low?4:8))**1.15;b.turn(m,x,z,[[R+.005,v-.03],[R+.03,v-.03],[R+.03,v+.03],[R+.005,v+.03]],n)}
 b.turn(paint('sheet',0x5b5550),x,z,[[R+.22,y+h+H+.24],[R+.24,y+h+H+.32],[.16,y+h+H+1.55*s],[0,y+h+H+1.62*s]],low?10:18,[0,1,0]);b.turn(m,x,z,[[R+.22,y+h+H+.24],[R*.9,y+h+H+.3]],low?10:18)
 b.pipe(m,[[x,y,z],[x,y+h,z]],.11,6);for(const e of [-.22,.22])b.pipe(m,[[x+e,y+.2,z+R+.18],[x+e,y+h+H+.5,z+R+.12]],.022,4);if(!low)for(let v=.5;v<h+H;v+=.42)b.bar(m,[x-.22,y+v,z+R+.17],[x+.22,y+v,z+R+.17],.025,.025,false)
}

// ---------------------------------------------------------------- warehouses
type House={u0:number,u1:number,h:number,brick:number,trim:number,bays:number,arch:boolean,escape?:number,sign?:number}
// Painted on the brick long ago, and never painted over.
const ghosts=[['TOMPKINS','SADDLES & HARNESS','WHOLESALE'],['DELUCA & CO.','PIPE  VALVES  STOVES','CANAL 4-2170']]
const row:House[]=[{u0:-58,u1:-37,h:17.6,brick:0,trim:0xb9ab92,bays:5,arch:true,escape:1,sign:0},{u0:-37,u1:-11,h:22.4,brick:3,trim:0xcfc2a6,bays:7,arch:false,escape:4},{u0:-11,u1:11,h:18.4,brick:2,trim:0x4b5a55,bays:5,arch:true,escape:2},{u0:11,u1:36,h:23.6,brick:1,trim:0xc4b596,bays:7,arch:true,escape:3},{u0:36,u1:58,h:16.4,brick:4,trim:0x39443f,bays:6,arch:false,escape:2,sign:3}]
const wall=-17.7
// A window of steel with twelve panes, a hundred years later. Whenever one broke, somebody put in what he had:
// greener glass, milk glass, a board, tin. In the heat the middle swings open, and a few were bricked up for good.
function used(k:Work,f:Face,u:number,v:number,w:number,h:number,brick:number,low:boolean){
 const {b}=k,p=f.at(u,v,0),r=(n:number)=>lot(p,n+50);if(r(0)<.055){f.box(paint('brick',bricks[(brick+2)%5]),u-w/2,u+w/2,v,v+h,0,.05,'k');return}
 f.window(k,u,v,w,h,{frame:black(),bars:[3,4],out:.02,wide:.07,sill:false});if(low)return
 const cell=(i:number,j:number,m:T.Material,t=1,o=.034)=>washed(b,[t,t,t*.98],()=>f.box(m,u-w/2+i*w/3+.02,u-w/2+(i+1)*w/3-.02,v+j*h/4+.02,v+(j+1)*h/4-.02,.02,o,'klrtb'))
 const kinds=[paint('glass',0x8fa79a),paint('glass',0xb9beb6),paint('glass',0x2c363a),paint('timber',0x8f7a58),paint('sheet',0x8d9291),paint('glass',0xa7a48e)]
 for(let n=floor(r(1)*r(1)*7);n>0;n--)cell(floor(3*r(n+2)),floor(4*r(n+9)),kinds[floor(6*r(n+16)**1.3)],.7+.5*r(n+23))
 // Dirt lies in the corners of the lowest row.
 if(r(30)<.5)for(let i=0;i<3;i++)if(r(31+i)<.6)f.box(paint('render',0x6a6256),u-w/2+i*w/3+.02,u-w/2+(i+1)*w/3-.02,v+.02,v+.08+.14*r(34+i),.03,.036,'klrtb')
 if(r(40)<.30){const j=r(41)<.6?1:2,x0=u-w/6+.02,x1=u+w/6-.02,y0=v+j*h/4,y1=v+(j+1)*h/4,o=.14+.34*r(42),G=paint('glass',0x5f747c);f.box(paint('render',0x121416),x0,x1,y0+.02,y1-.02,.02,.037,'klrtb');b.leaf(G,f.at(x0,y0+.04,o),f.at(x1,y0+.04,o),f.at(x1,y1,.06),f.at(x0,y1,.06));f.box(black(),x0,x1,y0+.01,y0+.05,o-.02,o+.03,'');for(const e of [x0,x1])b.bar(black(),f.at(e,y0+.03,o),f.at(e,y1,.06),.03,.03,false)}
 if(r(44)<.13)cooler(f,u+(r(45)<.5?-1:1)*w/3,v+.1,.03)
}
// Rust runs down from every bolt of the iron stairs, longest where the water stands.
function rusty(f:Face,u:number,v:number,l:number,w:number){const {b}=f,m=paint('brick',0x5b3423);for(let i=0;i<3;i++){const a=u+(i-1)*w*.8,q=lot([a,v,i]),d=l*(.35+.9*q),e=w*(.25+.5*lot([a,v,i+4]));b.tri(m,f.at(a+.04*q,v-d,.012),f.at(a+e,v,.012),f.at(a-e,v,.012))}}
function house(k:Work,f:Face,g:House,low:boolean){
 const {b}=k,W=paint('brick',bricks[g.brick]),dark=paint('brick',new T.Color(bricks[g.brick]).multiplyScalar(.8).getHex()),S=paint('stone',g.trim),deep=17,w=(g.u1-g.u0)/g.bays,floor_=4.3,base=crest,n=floor((g.h-1.5-base)/floor_)
 const rear=f.turned((g.u0+g.u1)/2,0,-deep,PI),L=(g.u1-g.u0)/2;f.sheet(W,g.u0,0,g.u1,g.h);rear.sheet(W,-L,0,L,g.h)
 for(const [u,t] of [[g.u0,-PI/2],[g.u1,PI/2]]){const e=f.turned(u,0,-deep/2,t);e.sheet(dark,-deep/2,0,deep/2,g.h);e.box(paint('stone',0x8f8878),-deep/2,deep/2,g.h,g.h+.18,-.5,.12)}
 b.quad(paint('stone',0x7d7b74),f.at(g.u0,g.h-.7,0),f.at(g.u1,g.h-.7,0),f.at(g.u1,g.h-.7,-deep),f.at(g.u0,g.h-.7,-deep));for(const o of [-.32,-deep+.32])f.box(W,g.u0,g.u1,g.h-.7,g.h,o-.3,o+.3,'b')
 // Brick piers between the bays, and a belt of stone at every floor.
 for(let i=0;i<=g.bays;i++){const u=min(g.u1-.32,max(g.u0+.32,g.u0+i*w));f.box(W,u-.32,u+.32,base-1,g.h-1.5,0,.24,'kb');rear.box(W,-L+i*w-.3,-L+i*w+.3,0,g.h-1.5,0,.22,'kb')}
 for(let j=0;j<=n;j++)f.box(S,g.u0,g.u1,base+.15+j*floor_,base+.42+j*floor_,0,.3,'k')
 for(let j=0;j<n;j++)for(let i=0;i<g.bays;i++){
  const u=g.u0+(i+.5)*w,v=base+1.25+j*floor_,ww=min(w-1.5,2.2),hh=2.5;used(k,f,u,v,ww,hh,g.brick,low);f.box(S,u-ww/2-.15,u+ww/2+.15,v-.22,v-.05,0,.2,'k')
  if(g.arch){const m=low?5:9;for(let q=0;q<m;q++){const a=PI*(q/m),c=PI*((q+1)/m),r0=ww/2,r1=ww/2+.34,o=.16,P=(r:number,t:number,z:number)=>f.at(u-r*cos(t),v+hh+.02+.42*r*sin(t),z);b.quad(S,P(r0,a,o),P(r0,c,o),P(r1,c,o),P(r1,a,o));b.quad(S,P(r1,a,o),P(r1,c,o),P(r1,c,0),P(r1,a,0))}b.quad(dark,f.at(u-ww/2,v+hh,.02),f.at(u+ww/2,v+hh,.02),f.at(u+ww*.3,v+hh+.42*ww/2*.86,.02),f.at(u-ww*.3,v+hh+.42*ww/2*.86,.02))}
  else f.box(S,u-ww/2-.25,u+ww/2+.25,v+hh+.05,v+hh+.42,0,.16,'k')
 }
 for(let j=0;j<floor((g.h-2)/floor_);j++)for(let i=0;i<g.bays;i+=low?2:1)rear.window(k,-L+(i+.5)*w,1.2+j*floor_,min(w-1.5,2),2.3,{frame:black(),bars:[3,4],out:.02,wide:.06})
 // Pressed cornice on brackets.
 const c0=g.h-1.35;f.box(S,g.u0,g.u1,c0,c0+.22,0,.34,'k');f.box(S,g.u0,g.u1,c0+.22,c0+.95,0,.16,'k');f.box(S,g.u0-.1,g.u1+.1,c0+.95,c0+1.14,0,.95,'k');f.box(S,g.u0-.1,g.u1+.1,c0+1.14,c0+1.42,-.2,1.08,'k');const q=round((g.u1-g.u0)/(low?1.8:.9));for(let i=0;i<=q;i++){const u=g.u0+.15+i*(g.u1-g.u0-.3)/q;f.box(S,u-.1,u+.1,c0+.4,c0+.95,.1,.74,'k')}
 // Fire escape: a balcony at each floor, a steep stair from one to the next.
 if(g.escape!==undefined){const m=black(),u0=g.u0+g.escape*w-2.5,u1=u0+5;for(let j=0;j<n;j++){const v=base+.95+j*floor_;f.box(m,u0,u1,v-.06,v,.1,1.35);f.balustrade(m,u0,u1,v,1.32,.95,low,.16,2.5);for(const e of [u0,u1])b.pipe(m,[f.at(e,v+.95,1.32),f.at(e,v+.95,.1)],.025,4);for(const e of [u0+.3,u1-.3]){b.bar(m,f.at(e,v-1.1,.1),f.at(e,v-.06,1.3),.06,.06);if(!low){rusty(f,e,v-1.05,1.9,.13);rusty(f,e+(e<u0+1?.9:-.9),v-.1,1.1,.10)}}
  // Whoever works up here watches from the stairs. A chair, a pot of something green.
  const q=lot([g.u0,j,2]);if(!low&&q<.75){k.person(...f.at(u0+.9+q*2.6,v,.95),false,f.yaw+.3*(q-.4));if(q<.42)k.person(...f.at(u0+2.0+q*3,v,1.02),false,f.yaw-.2);b.turn(paint('stone',0x9a5a3c),f.at(u1-.5,0,1)[0],f.at(u1-.5,0,1)[2],[[.13,v],[.18,v+.32]],7);b.turn(paint('canvas',0x4c6b34),f.at(u1-.5,0,1)[0],f.at(u1-.5,0,1)[2],[[.05,v+.3],[.32,v+.5],[.26,v+.78],[0,v+.95]],7)}
  if(j<n-1){const a=f.at(u0+(j%2?4:1),v,.75),c=f.at(u0+(j%2?1.2:3.8),v+floor_,.75);for(const s of [-.32,.32]){const [ox,,oz]=f.way(0,0,s);b.bar(m,[a[0]+ox,a[1],a[2]+oz],[c[0]+ox,c[1],c[2]+oz],.035,.18,false);b.pipe(m,[[a[0]+ox,a[1]+.85,a[2]+oz],[c[0]+ox,c[1]+.85,c[2]+oz]],.02,4)}for(let i=1;i<(low?8:16);i++){const p=along(a,c,i/(low?8:16)),[ox,,oz]=f.way(0,0,.32);b.bar(m,[p[0]-ox,p[1],p[2]-oz],[p[0]+ox,p[1],p[2]+oz],.2,.03,false)}}}}
 // A sign painted on the brick a hundred years ago. The rain has had half of it.
 if(g.sign!==undefined){const [who,what,more]=ghosts[g.sign?1:0],p=k.print.face('ghost'+g.sign,640,440,(c,W2,H)=>{c.fillStyle='#'+bricks[g.brick].toString(16).padStart(6,'0');c.fillRect(0,0,W2,H);c.globalAlpha=.8;c.fillStyle='#e8dfc8';c.fillRect(18,18,W2-36,H-36);c.fillStyle='#22324a';c.fillRect(34,34,W2-68,H-68);c.fillStyle='#efe6cf';c.textAlign='center';c.textBaseline='middle';c.font='800 138px "Barlow Condensed",sans-serif';c.fillText(who,W2/2,170,W2-110);c.font='600 62px "Barlow Condensed",sans-serif';c.fillText(what,W2/2,282,W2-120);c.fillText(more,W2/2,352,W2-120);c.globalAlpha=1;for(let i=0;i<5200;i++){const x=(i*7919%6400)/10,y=(i*104729%4400)/10;c.fillStyle='rgba('+(bricks[g.brick]>>16)+','+(bricks[g.brick]>>8&255)+','+(bricks[g.brick]&255)+','+(.25+.5*((i*31)%10)/10)+')';c.fillRect(x,y,2+(i%5)*3,1+(i%3)*2)}for(let y=0;y<H;y+=9){c.fillStyle='rgba(30,15,12,.16)';c.fillRect(0,y,W2,1.4)}}),e=g.sign?f.turned(g.u1,0,-deep/2,PI/2):f.turned(g.u0,0,-deep/2,-PI/2);k.print.quad(e.at(-7,8,.03),e.at(7,8,.03),e.at(7,16.2,.03),e.at(-7,16.2,.03),p)}
 // The house at the end has a band of bare brick over the roof of the stand, and a firm that has been gone since the war.
 if(g.bays===6){
  const p=k.print.face('band',1500,214,(c,W2,H)=>{const B=bricks[g.brick],T2=(a:number)=>`rgba(${B>>16},${B>>8&255},${B&255},${a})`;c.fillStyle=T2(1);c.fillRect(0,0,W2,H);c.globalAlpha=.74;c.fillStyle='#d9ceb2';c.fillRect(8,8,W2-16,H-16);c.fillStyle='#27384a';c.textBaseline='middle';c.textAlign='left';c.font='800 150px "Barlow Condensed",sans-serif';c.fillText('KRAMER & SONS',44,H*.46,W2*.60);c.font='700 58px "Barlow Condensed",sans-serif';c.fillText('ROPE  CANVAS  OAKUM',W2*.66,H*.32,W2*.31);c.fillText('SHIP CHANDLERS  EST. 1887',W2*.66,H*.63,W2*.31);c.fillRect(44,H*.84,W2-90,7);c.globalAlpha=1
   // Rain has taken it off in tongues from the top, frost in flakes, and the joints of the brick show everywhere.
   for(let i=0;i<150;i++){const x=lot([i,1,3])*W2,w=3+16*lot([i,2,3])**2,h=H*(.15+.95*lot([i,3,3])**1.5);c.fillStyle=T2(.22+.4*lot([i,4,3]));c.fillRect(x,0,w,h)}for(let i=0;i<5200;i++){const x=lot([i,5,3])*W2,y=lot([i,6,3])*H,n=sin(x*.013+1.1)+sin(x*.0047)+.8*sin(y*.03+x*.004);if(n+lot([i,8,3])*2<1.1)continue;c.fillStyle=T2(.35+.6*lot([i,7,3]));c.fillRect(x,y,3+11*lot([i,9,3]),2+3*lot([i,10,3]))}
   for(let y=0;y<H;y+=6){c.fillStyle='rgba(52,30,24,.20)';c.fillRect(0,y,W2,1.3)}}),a0=g.u0+.7,a1=g.u1-.7,part_=(x0:number,x1:number,o:number)=>{if(x1>x0)k.print.quad(f.at(x0,11.95,o),f.at(x1,11.95,o),f.at(x1,14.7,o),f.at(x0,14.7,o),p,[(x0-a0)/(a1-a0),(x1-a0)/(a1-a0)])}
  let x=a0;for(let i=1;i<g.bays;i++){const u=g.u0+i*w;part_(x,u-.32,.015);part_(u-.32,u+.32,.255);x=u+.32}part_(x,a1,.015)}
 if(!low){downpipe(f,g.u0+.75,base,g.h-1.5,.26);if(g.bays>5)downpipe(f,g.u1-w*2+.2,base,g.h-1.5,.26)}
 // Stair house, vents and a chimney on the roof.
 const t=f.at(g.u0+3.2,0,-8);b.slab(W,t[0],g.h+.7,t[2],3,2.8,3.4,'b');for(let i=0;i<3;i++){const v=f.at(g.u0+7+i*3.1,0,-12);b.pipe(P.zinc(),[[v[0],g.h-.7,v[2]],[v[0],g.h+.7,v[2]]],.28,8);b.turn(P.zinc(),v[0],v[2],[[.5,g.h+.7],[.5,g.h+.8],[.05,g.h+1.15]],8)}
}
const crest=6.96
// Tubes and planks before the brick. Four lifts carry a sheet of printed gauze on which the painter has drawn
// what will be behind it one day. Above and beside it the men work in the open, and here and there somebody
// has hung an old dust sheet.
function netted(k:Work,f:Face,u0:number,u1:number,h:number,o:number,low:boolean){
 const {b}=f,d=1.05,n=round((u1-u0)/2.2),w=(u1-u0)/n,m=round(h/2),H=h/m,K=paint('zinc',0x9ba1a3),B=paint('timber',0x9c8159),rail=(y:number,q:number,r=.024)=>b.pipe(K,[f.at(u0-.25,y,q),f.at(u1+.3*lot([y,q,2]),y,q)],r,low?3:5)
 for(let i=0;i<=n;i++)for(const q of [o,o+d])b.pipe(K,[f.at(u0+i*w,-.2,q),f.at(u0+i*w,h+.5+.6*lot([i,q,h]),q)],.027,low?4:6)
 for(let j=1;j<=m;j++){
  const y=j*H;rail(y,o+d);rail(y+1,o+d);if(!low){rail(y+.5,o+d);rail(y,o)}
  f.box(B,u0-.1,u1+.1,y-.05,y,o+.05,o+d-.08);if(!low)f.box(B,u0,u1,y,y+.16,o+d-.06,o+d-.03)
  for(let i=j%3;i<n;i+=3)b.pipe(K,[f.at(u0+(i+(j%2))*w,y-H,o+d+.04),f.at(u0+(i+1-(j%2))*w,y,o+d+.04)],.022,low?3:5)
  // A dust sheet: grey, tied at the top, and it ends where it ends.
  for(const [q,t,l] of [[0,6,.9],[3,7,1.35],[4,2,.7]])if(t===j&&q<n&&!(low&&j%2))for(let k=0,c=low?2:7;k<c;k++){const at=(e:number,v:number)=>f.at(u0+(q+e)*w,y+1-v*(l+.25*sin(e*5+q)),o+d+.05+.10*v*sin(e*17+q)),z=.86+.2*sin(k*2.3+q);washed(b,[z,z*.99,z*.96],()=>b.leaf(paint('canvas',0xb9b4a4),at(k/c,1),at((k+1)/c,1),at((k+1)/c,0),at(k/c,0),f.way(1,0)))}
  // Bricks, sand and buckets wait where the men left off.
  if(!low&&j<m)for(let i=0;i<3;i++){const u=u0+1+(u1-u0-2.4)*lot([i,j,7]);f.box(paint(i?'brick':'render',i?0x8c4a38:0xb9ad97),u,u+.5+.5*lot([j,i,3]),y,y+.25+.35*lot([i,j,5]),o+.2,o+.65)}
 }
 // The gauze. It is laced to the outer tubes, so its edges are pulled into small bows, and the wind has a belly in it.
 const U0=u0+.25,U1=u1-2.7,V0=1.35,V1=10.6,p=k.print.face('gauze',560,600,(c,W,Q)=>{
  c.fillStyle='#b9a58c';c.fillRect(0,0,W,Q);for(let y=0;y<Q-92;y+=7){c.fillStyle=y%14?'rgba(140,84,62,.62)':'rgba(128,72,54,.62)';c.fillRect(0,y,W,5.6)}
  const X=(i:number)=>62+i*109;for(const y of [150,322]){for(let i=0;i<5;i++){const x=X(i);c.fillStyle='#d8c9ab';c.beginPath();c.ellipse(x,y-52,39,27,0,PI,0);c.fill();c.fillRect(x-39,y+76,78,9);c.fillStyle='#3d4a50';c.beginPath();c.ellipse(x,y-50,31,20,0,PI,0);c.fill();c.fillRect(x-31,y-50,62,125);c.strokeStyle='#d9d2c0';c.lineWidth=2.4;for(const e of [-10,10]){c.beginPath();c.moveTo(x+e,y-64);c.lineTo(x+e,y+75);c.stroke()}for(let q=0;q<5;q++){c.beginPath();c.moveTo(x-31,y-46+q*26);c.lineTo(x+31,y-46+q*26);c.stroke()}}c.fillStyle='#cbbb9c';c.fillRect(0,y+100,W,11)}
  c.fillStyle='#d3c4a5';c.fillRect(0,0,W,34);c.fillStyle='#8f7f66';for(let i=0;i<30;i++)c.fillRect(6+i*18.8,34,8,17);c.fillStyle='rgba(60,40,30,.25)';c.fillRect(0,51,W,7)
  c.fillStyle='#ece5d3';c.fillRect(0,Q-92,W,92);c.fillStyle='#27384a';c.textAlign='left';c.textBaseline='middle';c.font='800 44px "Barlow Condensed",sans-serif';c.fillText('THE TOMPKINS STORES, 1884',20,Q-62,W-40);c.font='500 25px "Barlow Condensed",sans-serif';c.fillText('Brick and iron under repair until spring.  Morrow & Pike, masons',20,Q-24,W-40)
  // Folds from the roll, dust along the foot, eyelets.
  for(const x of [140,281,419]){c.fillStyle='rgba(255,255,255,.12)';c.fillRect(x,0,3,Q);c.fillStyle='rgba(0,0,0,.13)';c.fillRect(x+3,0,3,Q)}for(let i=0;i<900;i++){c.fillStyle=`rgba(210,200,180,${.05+.12*lot([i,3,1])})`;c.fillRect(lot([i,1,1])*W,Q*(1-lot([i,2,1])**2.2),4+26*lot([i,4,1]),1+3*lot([i,5,1]))}
 }),c=low?3:10,q=low?2:8,at=(i:number,j:number)=>{const s=i/c,t=j/q;return f.at(U0+(U1-U0)*(s+(s-.5)*(-.02*abs(sin(t*PI*5)))),V0+(V1-V0)*(t+(t-.5)*(-.014*abs(sin(s*PI*4)))),o+d+.09+.22*sin(PI*s)*sin(PI*t)+.05*sin(s*13+t*4)*sin(PI*t))}
 for(let i=0;i<c;i++)for(let j=0;j<q;j++){const x=(v:number)=>p[0]+(p[2]-p[0])*v/c,z=(v:number)=>p[1]+(p[3]-p[1])*v/q;k.print.poly([at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)],[[x(i),z(j)],[x(i+1),z(j)],[x(i+1),z(j+1)],[x(i),z(j+1)]])}
}
const shade=(half:number)=>shelter([11.2,-10.3],[1.6,-3.3],wall,half,()=>11.4)
function stand(m:Making){
 const half=57.75,low=m.low,{k,end}=begin(m,shade(half),93),{b}=k,f=new Face(b,0,0,wall)
 b.slab(P.concrete(),0,crest-.13,(wall-15.2)/2,2*half,.26,-wall-15.2,'',[1,0,0]);for(const s of [-1,1])endWall(k,s*half,s)
 for(const h of row)house(k,f,h,low)
 // The city makes them inspect the cornice every five years.
 netted(k,new Face(b,0,crest,wall),-36.4,-25.4,14.4,.9,low)
 // Water for the upper floors, one tank to a roof.
 for(const [i,x,s] of [[0,-44,1.05],[1,-19,1.2],[2,3,1],[3,29,1.25],[3,18,.9],[4,50,1.05]])tank(b,x,row[i].h-.7,wall-7.5,s,low)
 // A dock roof of steel and ribbed sheet hangs from the brick on rods.
 for(const [u0,u1] of [[-57.5,-34],[-13,13.5],[34,57.5]]){const n=round((u1-u0)/4.4),S=steel(),y=(z:number)=>11.15+(z-wall)*.02;b.leaf(paint('sheet',0x77807d),[u0,y(-10.2)+.3,-10.2],[u1,y(-10.2)+.3,-10.2],[u1,y(wall)+.62,wall],[u0,y(wall)+.62,wall],[0,0,1])
  for(let i=0;i<=n;i++){const u=u0+i*(u1-u0)/n;b.bar(S,[u,y(wall)+.3,wall],[u,y(-10.2)+.06,-10.3],.16,.34);b.pipe(S,[[u,y(-11)+.3,-11],[u,15.2,wall+.1]],.035,5);b.slab(S,u,15.2,wall+.1,.4,.4,.1)}
  girder(b,S,[u0,y(-10.3)-.18,-10.35],[u1,y(-10.3)-.18,-10.35],.6,low,1.47);for(const z of [-12.6,-15.1])b.bar(S,[u0,y(z)+.35,z],[u1,y(z)+.35,z],.1,.18);for(let u=u0+1.1;u<u1;u+=2.2){lamp(k.glass,u,y(-10.8)-.1,-10.7,.22,.2,.22)}}
 for(let i=0,n=low?16:64;i<n;i++)k.person((k.r()-.5)*2*(half-1),crest,-15.9-1.4*k.r(),false)
 for(let i=0,n=low?0:26;i<n;i++)k.person(-36+24*k.r()+(i%2?48:0),i%2?22.95:21.75,wall-1.1-2*k.r(),false)
 return end()
}
function endWall(k:Work,x:number,s:number){const {b}=k,W=paint('brick',0x7d4a3b),z0=-3.3,q:P3[]=[[x,0,z0],[x,2,z0],[x,crest+.9,-15.4],[x,crest+.9,wall],[x,0,wall]];for(let i=1;i<4;i++)b.tri(W,...(s>0?[q[0],q[i+1],q[i]]:[q[0],q[i],q[i+1]]) as [P3,P3,P3]);for(let i=1;i<3;i++)b.bar(stone(),q[i],q[i+1],.42,.16)}

// ---------------------------------------------------------------- viaduct
// The old freight line, planted: riveted girders on laced legs, grasses and
// young birches above, a market hall between the brick piers below.
function viaduct(m:Making,k:Work,land:T.Group){
 const {b,r}=k,low=m.low,S=steel(),x0=60.5,x1=67.5,y=5.7,z0=-74,z1=60,n=13,w=(z1-z0)/n
 for(let i=0;i<=n;i++){const z=z0+i*w;for(const x of [x0+.5,x1-.5])leg(b,S,x,z,0,y-1.5,.72,low);girder(b,S,[x0-.6,y-1.45,z],[x1+.6,y-1.45,z],.95,low);for(const s of [-1,1])for(const x of [x0,x1])if(i+s>=0&&i+s<=n)bracket(b,S,[x+(x===x0?.5:-.5),y-3.1,z+s*.4],[x+(x===x0?.5:-.5),y-1.35,z+s*2.6],.07,low?4:7)}
 for(const x of [x0,x1])girder(b,S,[x,y-1.35,z0],[x,y-1.35,z1],1.35,low,1.12);b.slab(paint('concrete',0x9d998e),(x0+x1)/2,y-.12,(z0+z1)/2,x1-x0,.24,z1-z0,'');b.slab(plank(),62.9,y+.03,(z0+z1)/2,3.3,.06,z1-z0,'b',[0,0,1])
 // Rails of the freight line still lie between the beds.
 for(const x of [62,63.4])b.slab(paint('steel',0x6d5a4c),x,y+.1,(z0+z1)/2,.07,.1,z1-z0,'b');const f=new Face(b,x0,0,0,-PI/2),g=new Face(b,x1,0,0,PI/2);for(const [q,s] of [[f,1],[g,-1]] as [Face,number][])q.balustrade(S,s>0?z0:-z1,s>0?z1:-z0,y,.05,1.08,low,.15,3.4)
 // Beds of grass, mounds of white hydrangea, birches with pale stems.
 const green=group(land,0,y,0);for(let z=z0+2;z<z1-1;z+=low?2.6:1.25){for(const x of [61.15,65.3,66.4])if(r()<.86)sow(green,r()<.55?'tall':r()<.5?'patch':'bed1',V(x+(r()-.5)*.5,0,z+(r()-.5)*.8),r()*6.28,V(1,.9+.6*r(),1),r()<.6?['white','white']:['white','apricot'])}
 b.slab(paint('steel',0x6b5140),61.15,y+.2,(z0+z1)/2,1.1,.4,z1-z0-2,'b');b.slab(paint('steel',0x6b5140),65.9,y+.2,(z0+z1)/2,2.6,.4,z1-z0-2,'b')
 for(let i=0,c=low?20:80;i<c;i++)k.person(62.1+1.5*r(),y+.06,z0+3+(z1-z0-6)*r(),false,-PI/2+(r()-.5))
 for(let i=0,c=low?16:46;i<c;i++)k.person(61.0,y+.35,z0+4+(z1-z0-8)*(i+.4*r())/c,false,-PI/2)
 // Below: shop fronts of iron and glass, lit from inside, with names over them.
 const h=new Face(b,63.4,0,0,-PI/2),names=['Oysters','Coffee','Tack & Boots','Bagels','Flowers','Pickles','Ice Cream','Pretzels','Hot Corn','Lemonade'];for(let i=0;i<n;i++){const u=z0+(i+.5)*w,v=w/2-.7;h.box(paint('brick',bricks[i%5]),u-w/2+.0,u-v,0,y-1.5,-3.2,.1,'k');h.box(paint('brick',bricks[i%5]),u+v,u+w/2,0,y-1.5,-3.2,.1,'k');h.box(black(),u-v,u+v,3.05,3.25,-.1,.16,'k');h.box(black(),u-v,u+v,0,.5,-.1,.1,'k');h.window(k,u-v/2-.1,.55,v-.6,2.4,{frame:black(),bars:[3,1],sill:false});h.window(k,u+v/2+.1,.55,v-.6,2.4,{frame:black(),bars:[3,1],sill:false});const t=names[i%10],p=k.print.face('shop'+t,360,56,words(t.toUpperCase(),['#22303c','#6d2a26','#2f4a3c','#e8dcc0','#b98a3c'][i%5],['#efe4c8','#f3e6cc','#e7e2cf','#2b2a26','#241d14'][i%5],'700',.72));k.print.quad(h.at(u-v+.2,3.32,.17),h.at(u+v-.2,3.32,.17),h.at(u+v-.2,4.1,.17),h.at(u-v+.2,4.1,.17),p)
  const col=[0xb2403a,0xe9e2cf,0x2f5648,0xe0c27a,0x39506b][i%5],e=low?4:10;for(let j=0;j<e;j++){const a=u-v+2*v*j/e,c=u-v+2*v*(j+1)/e;b.leaf(paint('canvas',j%2?0xf3eee0:col),h.at(a,2.55,2.1),h.at(c,2.55,2.1),h.at(c,3.2,.16),h.at(a,3.2,.16));b.leaf(paint('canvas',j%2?0xf3eee0:col),h.at(a,2.28,2.12),h.at(c,2.28,2.12),h.at(c,2.55,2.1),h.at(a,2.55,2.1))}}
 // Two steps of planks along the rail for people on their feet.
 for(let j=0;j<3;j++)b.slab(plank(),50.2+j*1.1,.22+j*.21,0,1.1,.44+j*.42,112,'b',[0,0,1]);for(let j=0;j<3;j++)for(let i=0,c=low?60:168;i<c;i++)if(sin(i*.31+j)+sin(i*.13)+r()*1.4>.2)k.person(50.2+j*1.1,.44+j*.42,-54+i*108/c,false,-PI/2)
 flight(b,[59.4,0,56],[59.4,y,47.5],1.8,low);flight(b,[59.4,0,-66],[59.4,y,-57.5],1.8,low)
}

// ---------------------------------------------------------------- waterfront
const quay=-81,level=-1.1
function piles(b:Body,x0:number,x1:number,z:number,low:boolean,top=.1){for(let x=x0;x<=x1;x+=low?3.6:1.8)b.pipe(paint('timber',0x3d352c),[[x,level-1,z],[x+.05*sin(x*9),top+.25*sin(x*3.1)**2,z]],.19,low?5:7,.17,true)}
function waterfront(m:Making,k:Work,land:T.Group){
 const {b,r}=k,low=m.low
 b.slab(plank(),4,.0,-72.8,150,.24,17,'b',[1,0,0]);b.slab(paint('timber',0x54473a),4,-.7,-81.2,150,1.3,.3);piles(b,-70,78,-81.7,low);fence(b,[-70,.12,-80.8],[78,.12,-80.8],1.1,'tube',low,undefined,2.4)
 for(let i=0;i<9;i++){const x=-22+i*10.4,z=-79.4;b.slab(paint('timber',0x9c7a55),x,.55,z,2.4,.09,.6);for(const s of [-.9,.9])b.slab(black(),x+s,.33,z,.07,.42,.5,'b');b.slab(paint('timber',0x9c7a55),x,.9,z-.3,2.4,.42,.06)
  // Cast lamps with two globes.
  const u=x+5.2;b.turn(black(),u,-79.8,[[.2,.12],[.16,.5],[.08,.75],[.06,3.6],[.09,3.7],[.05,3.9]],low?6:10);b.pipe(black(),[[u-.55,4.05,-79.8],[u-.4,3.75,-79.8],[u,3.65,-79.8],[u+.4,3.75,-79.8],[u+.55,4.05,-79.8]],.035,5);for(const s of [-1,1]){const c=paint('glass',0xf2efe2);b.turn(c,u+s*.55,-79.8,[[.05,4.05],[.2,4.15],[.24,4.32],[.18,4.5],[0,4.58]],low?7:12)}}
 for(let i=0,c=low?26:90;i<c;i++){const x=-24+88*r(),z=-66.5-11*r()**1.6,t=(r()-.5)*1.6+(r()<.3?PI:0);if(x<6||x>17)k.person(x,.12,z,false,t)}
 // Seen from the saddle the river was as pale as the sky and nobody took it for water. It gets the dark of
 // deep water by day; between the bar and the carts nothing stands before it. At night the lamps have it.
 if(!m.night)pool(land,{x0:-900,x1:900,z0:-1300,z1:-82.4,y:level+.12,colour:0x24586a,name:'The river by day',lift:[210,760,1.5]})
 const hedges:number[][]=[];for(let i=0;i<5;i++)if(i!==1)hedges.push([-18+i*19,-68.6,-6+i*19,-68.6,.1,1.05,.9]);hedgerow(land,hedges,low)
 // A pier shed on the left, its front to the water street, a ferry alongside.
 pier(k,-52,-150,17,low);slip(k,79,-190,12,low);workingPier(k,land,m)
 tug(land,31,-139,1.25,low);tug(land,-6,-262,-1.1,low)
 // On the right an old ship lies with her bow over the street, and the gates of the car floats stand behind the viaduct.
 bark(k,94,-126,-PI/2+.05,low);transfer(k,81,-33,low)
}
// The show on the water: steel boxes stacked for a bar, carts under umbrellas, a tank of cedar staves
// on the roof of the pier shed, and a second pier laid with sand where the next horses are ridden in.
function workingPier(k:Work,land:T.Group,m:Making){
 const {b,r}=k,low=m.low,y=.12,K=black(),Z=paint('zinc',0xb9bfc0)
 // Two boxes below, one across them, a terrace on the rest. Doors open, bulbs along the edge.
 {const crate=(x:number,v:number,z:number,yaw:number,L:number,c:number,open:boolean)=>{const f=new Face(b,x,y+v,z,yaw),C=paint('sheet',c),h=2.59,d=2.44,n=low?10:Math.round(L/.28);for(let i=0;i<n;i++){const u0=-L/2+i*L/n,u1=u0+L/n,o=i%2?.05:0,t=.88+.16*lot([x,i,v]);if(open&&u0>-L*.36&&u1<L*.30)continue;washed(b,[t,t*.99,t*.97],()=>{f.box(C,u0,u1,.12,h-.12,-.1,o,'k')})}f.box(C,-L/2,L/2,0,h,-d,-d+.05,'');for(const s of [-1,1])f.box(C,s*L/2-.06,s*L/2+.06,0,h,-d,.06,'');for(const [a,e] of [[0,.14],[h-.14,h]])f.box(C,-L/2-.04,L/2+.04,a,e,-d-.03,.07,'');f.box(C,-L/2,L/2,h-.06,h,-d,0,'');if(open){f.box(paint('render',0x2e2720),-L*.36,L*.30,.14,h-.14,-1.9,-1.85,'k');f.box(paint('timber',0xa9825a),-L*.34,L*.28,.14,1.12,-.5,.12,'');for(let i=0;i<(low?1:4);i++)k.person(...f.at(-L*.28+L*.5*r(),.14,-1),false,yaw);for(let i=0;i<(low?2:6);i++)k.person(...f.at((r()-.5)*L*.7,0,.9+1.2*r()),false,yaw+PI+(r()-.5));f.box(C,-L*.36,L*.30,h-.1,h-.02,0,1.5,'');for(const s of [-.36,.30])b.pipe(Z,[f.at(L*s,h-.1,1.45),f.at(L*s,h+.55,.05)],.02,4)}}
  crate(-21.2,0,-75.4,.03,12.2,0x8a3a2c,true);crate(-8.2,0,-75.9,-.02,12.2,0x2f5560,false);crate(-18.4,2.62,-76.3,-.05,12.2,0xb08a3a,true)
  const f=new Face(b,-7.4,y+2.62,-75.9,-.02);for(const s of [-5.2,5.4])for(const o of [-2.2,-.1])f.box(Z,s-.03,s+.03,0,1.1,o-.03,o+.03,'b');for(const v of [.55,1.08])f.box(Z,-5.2,5.4,v-.02,v+.02,-.12,-.08,'');for(let i=0;i<(low?4:14);i++)k.person(...f.at(-4.8+9.8*r(),0,-.4-1.6*r()),false,(r()-.5)*1.1)
  tables(k,[[-6.4,-76.8],[-3.3,-77.2]],y+2.62,[0xefe8d6,0xd9b25f],211)}
 // Carts: a box of quilted steel on two wheels, one umbrella each and never the same one.
 for(const [i,[x,z,yaw,c1,c2]] of ([[13.4,-74.6,.12,0xd9a53a,0xf2ecdc],[20.8,-75.6,-.1,0x2f5f86,0xd9a53a],[29.6,-74.2,.2,0xb8402f,0xf2ecdc],[37.8,-75.8,0,0x3f6b4c,0xf2ecdc]] as [number,number,number,number,number][]).entries()){const f=new Face(b,x,y,z,yaw),lean=.12*Math.sin(i*5);f.box(paint('zinc',0xc9cdcd),-1.1,1.1,.42,1.18,-.42,.42,'');f.box(paint('sheet',c1),-1.02,1.02,.5,.82,.42,.44,'k');f.box(paint('glass',0x87979a),-.9,.3,1.18,1.6,-.3,.3,'b');for(const s of [-.62,.62]){const p=f.at(s,.3,.46);b.pipe(K,[f.at(s,.3,.40),f.at(s,.3,.5)],.3,low?8:14,.3,true);void p}
  b.pipe(paint('timber',0xd9cba8),[f.at(.75,1.1,0),f.at(.75+lean,2.75,0)],.025,5);const n=8,q=(t:number):P3=>f.at(.75+lean+1.25*Math.cos(t),2.3,1.25*Math.sin(t)),top=f.at(.75+lean,2.78,0);for(let j=0;j<n;j++){const a=j*2*PI/n+i,e=(j+1)*2*PI/n+i,M=paint('canvas',j%2?c1:c2);b.tri(M,top,q(e),q(a));b.tri(M,top,q(a),q(e));const l=(v:P3):P3=>[v[0],v[1]-.18,v[2]];b.leaf(M,l(q(e)),l(q(a)),q(a),q(e))}
  k.person(...f.at(-.2,0,-.85),false,yaw);for(let j=0;j<1+i%3;j++)k.person(...f.at(-.3+.2*j,0,1.1+.7*j),false,yaw+PI+(r()-.5))}
 tank_(b,-54,8.9,-88,low);tank_(b,-47.4,8.7,-121,low)
 // The second pier.
 {const x0=18,x1=71,z1=-119,z0=-82.2,y=1.5;b.slab(plank(),(x0+x1)/2,y-.13,(z0+z1)/2,x1-x0,.26,z0-z1,'');b.slab(paint('timber',0x54473a),(x0+x1)/2,.65,z0+.1,x1-x0,1.4,.2,'b');for(let i=0;i<6;i++)b.slab(plank(),38,.24+i*.23,z0+2.1-i*.33,5,.12,.4,'');b.slab(paint('timber',0x54473a),(x0+x1)/2,-.75,z1-.2,x1-x0,1.4,.4);for(const x of [x0,x1])for(let z=z0;z>z1;z-=low?8:3.4)b.pipe(paint('timber',0x3d352c),[[x,level-1,z],[x,y+.45,z]],.2,6,.18,true)
  const ride=schooling(k,{x0:24,x1:55,z0:-109,z1:-89,y,sand:0xcdb893,edge:'white',poles:[[0x2d4a3f,0xf2ecdc],[0xd9b25f,0xf2ecdc]],gate:24,seed:21}),home=boxes(k,{x:52,y,z:-113.4,yaw:0,n:9,cloth:0xf2efe4,door:0x6b4a32,trim:0x2d4a3f,seed:213,rise:1.7})
  loft(k,{x:62.4,y,z:-84.6,yaw:-.12,w:13,d:6,h:3.6,floor:plank(),post:K,front:[0x2d4a3f,0xefe8d6],shade:{c1:0xefe8d6,c2:0xefe8d6,rise:1.1,wave:.2},seed:214,full:.75});herd(land,[...ride,...home,{x:7,y:.12,z:-70,yaw:1.9,coat:.35,gait:'stand'}]);k.person(8.1,.12,-69.4,false,-1.2)}
 if(!low)strung(b,[[-20,4.6,-73],[-6,6.2,-73.4],[8,4.7,-73],[22,4.9,-73.2],[36,4.6,-73],[48,4.9,-73.2]],.7,1.35,p=>b.turn(paint('glass',0xffe6b0),p[0],p[2],[[0,p[1]-.17],[.07,p[1]-.1],[.05,p[1]],[0,p[1]+.01]],5));for(const x of [8,22,36,48])b.pipe(K,[[x,y,-73.1],[x,4.95,-73.1]],.05,6)
}
// Cedar staves, iron hoops, a hat of tar paper: it has leaked since 1931.
function tank_(b:Body,x:number,y:number,z:number,low:boolean){
 const n=low?10:20,W=paint('timber',0x7a5c42),K=black(),R=1.95,h=3.3,v=y+3.4;for(const i of [-1,1])for(const j of [-1,1]){b.pipe(K,[[x+i*1.6,y-.6,z+j*1.6],[x+i*1.35,v,z+j*1.35]],.09,5);b.pipe(K,[[x+i*1.55,y+.2,z+j*1.55],[x-i*1.42,v-.5,z+j*1.42]],.03,4)}b.slab(W,x,v+.08,z,4.1,.18,4.1)
 for(let i=0;i<n;i++){const a=i*2*PI/n,c=(i+1)*2*PI/n,t=.78+.36*lot([i,x,z]),p=(e:number,q:number,r:number):P3=>[x+r*Math.sin(e),q,z+r*Math.cos(e)];washed(b,[t,t*.98,t*.95],()=>b.quad(W,p(a,v+.17,R),p(c,v+.17,R),p(c,v+h,R*.94),p(a,v+h,R*.94),[0,1,0]));b.tri(paint('sheet',0x4c4f4e),p(a,v+h-.05,R*1.06),p(c,v+h-.05,R*1.06),[x,v+h+1.25,z])}
 for(const q of [.35,.8,1.3,1.9,2.6])b.turn(K,x,z,[[R*(1-.06*q/h)+.005,v+.17+q],[R*(1-.06*q/h)+.035,v+.2+q],[R*(1-.06*q/h)+.005,v+.24+q]],n);b.pipe(K,[[x+.3,y-.5,z],[x+.3,v,z]],.12,6)
}
function pier(k:Work,x:number,z1:number,w:number,low:boolean){
 // An iron front with three arches and a clock gable, the shed runs out over the water.
 const {b}=k,z0=quay+1,f=new Face(b,x,0,z0),G=paint('sheet',0x5f8573),C=paint('render',0xd9cdb0),h=w/2;b.slab(plank(),x,-.05,(z0+z1)/2,w+5,.3,z0-z1,'');for(const s of [-1,1])for(let z=z0;z>z1;z-=low?6:3)b.pipe(paint('timber',0x3d352c),[[x+s*(h+2.6),level-1,z],[x+s*(h+2.6),.5,z]],.2,6,.18,true)
 for(const s of [-1,1])f.box(C,s*h-.9,s*h+.9,0,8.6,-1.2,.5);for(const u of [-h/3,h/3])f.box(C,u-.5,u+.5,0,6,-1,.4);f.box(C,-h,h,5.9,8.3,-1,.3);f.box(G,-h-1.3,h+1.3,8.3,8.75,-1.4,.9);const n=low?6:12;for(let i=0;i<3;i++){const u=(i-1)*w/3,r=w/6-.55;for(let j=0;j<n;j++){const a=PI*j/n,c=PI*(j+1)/n,q=(t:number,R:number,o:number)=>f.at(u-R*cos(t),4+R*.75*sin(t),o);b.quad(C,q(a,r,.3),q(c,r,.3),f.at(u-r*cos(c),6,.3),f.at(u-r*cos(a),6,.3));b.quad(G,q(a,r-.16,.42),q(c,r-.16,.42),q(c,r,.42),q(a,r,.42))}for(let j=1;j<6;j++)f.box(G,u-r+j*r/3-.04,u-r+j*r/3+.04,0,4+r*.7*sin(PI*j/6),.1,.18,'k')}
 const P=(u:number,v:number,o=0)=>f.at(u,v,o);b.leaf(C,P(-h*.55,8.75,.2),P(h*.55,8.75,.2),P(h*.3,12.2,.2),P(-h*.3,12.2,.2));for(const s of [-1,1])b.bar(G,P(s*h*.58,8.7,.2),P(s*h*.3,12.3,.2),.5,.3);b.bar(G,P(-h*.36,12.35,.2),P(h*.36,12.35,.2),.6,.35);b.pipe(black(),[P(0,12.4,.1),P(0,18.6,.1)],.07,6)
 k.print.quad(P(-h+1,6.45,.33),P(h-1,6.45,.33),P(h-1,7.95,.33),P(-h+1,7.95,.33),k.print.face('pier',720,72,words('PIER 4 · HARBOUR FERRIES','#d9cdb0','#2d4a3f','700',.86)))
 // Shed: ribbed walls with a band of glass, a low vaulted roof.
 for(const s of [-1,1]){const e=new Face(b,x+s*h,0,(z0+z1)/2,s*PI/2),L=(z0-z1)/2-1;e.sheet(paint('sheet',0x8fa395),-L,0,L,4.4,0,'v');for(let i=0,c=round(L/3);i<c;i++)e.window(k,-L+(i+.5)*2*L/c,4.5,2*L/c-.4,1.9,{frame:G,bars:[4,2],sill:false});e.box(G,-L,L,6.4,6.8,-.1,.5)}
 const N=low?6:12;for(let i=0;i<N;i++){const q=(t:number):[number,number]=>[x-(h+.4)*cos(PI*t/N),6.7+2.9*sin(PI*t/N)],[a,c]=[q(i),q(i+1)];b.leaf(paint('sheet',0x6d7f78),[a[0],a[1],z0-1],[c[0],c[1],z0-1],[c[0],c[1],z1],[a[0],a[1],z1],[c[0]-a[0],c[1]-a[1],0])}
}
function slip(k:Work,x:number,z1:number,w:number,low:boolean){const {b}=k;b.slab(plank(),x,-.05,(quay+z1)/2,w,.3,quay-z1,'');for(const s of [-1,1])for(let z=quay;z>z1;z-=low?6:3)b.pipe(paint('timber',0x3d352c),[[x+s*(w/2+.15),level-1,z],[x+s*(w/2+.15),.8,z]],.22,6,.2,true);for(let i=0;i<6;i++){const z=quay-9-i*17;b.pipe(black(),[[x,0,z],[x,4.4,z]],.06,6);b.slab(paint('glass',0xf2efe2),x,4.55,z,.34,.4,.34)}}
function tug(root:T.Group,x:number,z:number,yaw:number,low:boolean){const g=group(root,x,level,z);g.rotation.y=yaw;const b=new Body(),H=paint('steel',0x7a241f),C=paint('steel',0xe9ddbd);for(let i=0;i<8;i++)for(const e of [-1,1]){const q=(t:number):[number,number]=>[-9+18*t,3*(1-(2*t-1)**4*.8)],[a,c]=[q(i/8),q((i+1)/8)],h=1.5+1.1*(i/8)**2,j=1.5+1.1*((i+1)/8)**2,p:P3[]=[[a[0],-.5,e*a[1]*.8],[c[0],-.5,e*c[1]*.8],[c[0],j,e*c[1]],[a[0],h,e*a[1]]];b.quad(H,...(e>0?p:[p[1],p[0],p[3],p[2]]) as [P3,P3,P3,P3]);if(e>0)b.quad(paint('timber',0x6d5a45),[a[0],h-.1,a[1]],[c[0],j-.1,c[1]],[c[0],j-.1,-c[1]],[a[0],h-.1,-a[1]])}b.slab(C,1.5,2.8,0,8,2.4,3.6,'b');b.slab(C,3.2,5,0,3.4,2.2,3,'b');b.slab(paint('glass',0x26333a),3.2,5.3,0,3.5,.9,3.1,'tb');b.slab(H,3.2,6.2,0,3.9,.16,3.5);b.pipe(black(),[[-1,4,0],[-1,7.4,0]],.6,low?7:12);b.pipe(P.white(),[[2,6,0],[2,10,0]],.06,5);for(const e of [-1,1])for(const [u,v,o,w] of [[3.1,5.95,1.58,.5],[-.4,3.8,1.86,.35],[1.9,3.8,1.86,.35],[-5,2.6,1.2,.2]])lamp(g,u,v,e*o,w,.09,.08);lamp(g,2,10,0,.16,.16,.16);b.into(g);settle(g);for(const o of g.children)o.userData.noShadow=true}
function build(m:Making){
 const {k,end}=begin(m,()=>1,501),land=group(m.sc);land.name='Harbour';viaduct(m,k,land);waterfront(m,k,land);officers(k,-34.6,92.4,PI-.05,m.low);storehouse(k,-7.6,93,PI+.07,m.low)
 // The board hangs in a frame of riveted steel.
 const {b}=k,S=steel(),{x,z}=board;for(const s of [-1,1]){leg(b,S,x+s*9.6,z-1,0,12.6,1,m.low)}girder(b,S,[x-10.2,12.4,z-1],[x+10.2,12.4,z-1],1.1,m.low);girder(b,S,[x-9.6,2.2,z-1],[x+9.6,2.2,z-1],.7,m.low);for(const s of [-1,1])bracket(b,S,[x+s*9.1,10.6,z-1],[x+s*6.9,12.4,z-1],.09);const p=k.print.face('gantry',900,72,(c,w,h)=>paintBoard(c,sponsors[2],w,h));k.print.board(x,12.95,z-.78,13,1.02,p)
 const root=end();root.name='Harbour works';return root
}
export const board={x:-34,y:.2,z:-67.5}

// ---------------------------------------------------------------- skyline
// The city itself is web/skyline/newyork.ts. Of the survey only the near shores are left. The two houses
// behind the gate have been built by hand, see newyork-row.ts.
// The avenue is kept clear of what the survey has there, and the other old houses get the brown of island brick.
const clay=['#80513f','#8b6a53','#75503f','#947c63','#6d5245']
const town=(b:Building,far:boolean)=>{const [x,z]=b.p;return far||z>85&&z<120&&abs(x)<50&&b.h>5||z>120&&z<330&&x>-45&&x<78&&b.h>9?undefined:z>60&&!b.c?{...b,c:clay[floor(lot([x,z,1])*5)]}:b}
// The trees of the island are all of one age, and behind the gate they stood like a hedge. Storms have
// thinned them: where the avenue, the dome and the chimneys are one sees out, and older ones are left in groups.
const felled=(x:number,z:number)=>{if(z<62||hypot(x,z)>430)return z>545;const a=(atan2(x,-z)*180/PI+360)%360;return abs(a-172.6)<3.6||abs(a-189.5)<5.4||abs(a-153.6)<2.6||lot([x,z,3])<.40+.34*sin(a*.42+1)}
const elders=([[161,118,16.5],[164.5,131,13],[158.6,146,18],[180.4,124,12],[182.6,141,16],[199.6,127,17.5],[202.4,118,12.5],[206,150,19],[211,131,14],[147,128,15],[143.6,150,18.5],[217.5,141,17]] as const).map(([a,d,h],i)=>({kind:(i%5===3?'pine':'olive') as 'pine'|'olive',x:d*sin(a*PI/180),z:-d*cos(a*PI/180),h,w:h*(.38+.2*lot([a,d,1])),yaw:i*1.7,tint:.72+.4*lot([a,d,2])}))
export const newyork:Setting={
 roofs:{1:{build:stand,way:'brick',open:shade,full:.8}},build,
 fair:{open:[false,false,true,false],clear:[640,42,30,24],halls:2,shops:1,boxes:1,rows:[],cameras:[[51.8,68.5,0]]},
 land:{keep:(x,z,h)=>z>-63&&(h>0||!felled(x,z))&&!(h>20&&x<-130&&x>-160&&z>80&&z<110)&&!(x>45&&z<8&&x<420&&(h<1||h>9))&&!(x>45&&x<74&&z<64)&&!(x<-44&&x>-84&&abs(z)<66),town,quay,city,mark:m=>m.k==='freedom'?undefined:m,
  plants:[...elders,...[[-23,-81.5,8.5],[-14.6,-81.2,9],[33,-80.8,7.6],[66,-83,9.5]].map(([x,z,h],i)=>({kind:'olive' as const,x,z,h,w:h*.62,yaw:i*2.1,tint:.95+.1*(i%3),up:.3})),...Array.from({length:4},(_,i)=>({kind:'olive' as const,x:80+4*sin(i*3),z:14+i*15,h:12+3*sin(i*7),w:5.4,yaw:i,tint:.9+.2*sin(i*5)}))]}
}
