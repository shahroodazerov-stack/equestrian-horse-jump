// The gate end of the International Arena at Wellington: the green board with its clock on a bridge over the
// lane, two terraces behind a cream wall with their peaked tents, clipped ficus and hydrangeas before them,
// and the pair of round gazebos that stand in the ring all winter.
import {dial,Face} from './joinery'
import type {P3} from './body'
import {bush,palms} from './ring-props'
import {deck,steps} from './real/bleacher'
import {paddock} from './real/boards'
import type {garden} from './real/garden'
import {peaks,railing} from './real/pavilion'
import {sanded} from './real/soil'
import {sheet,type stamp,type Works} from './real/works'
import {paint} from './surfaces'
import {drawn,flag} from '../flags'

const {sin,cos,PI,max,min,abs}=Math
export const green=()=>paint('fibre',0x127556),black=()=>paint('steel',0x1b1d1e),cream=0xd8ccb0
export const lane={x:5.5,half:2.55}
type Garden=ReturnType<typeof garden>
// The board: an ogee over the middle carries the clock, and the lower edge is straight.
export function board(k:Works){
 const {b,low}=k,f=new Face(b,4,0,72.1,PI),G=green(),half=9.4,v0=3.95,v1=6.35,top=(u:number)=>{const t=min(1,abs(u)/4.1);return v1+(t<1?1.92*(.5+.5*cos(PI*t))**.82+.12:0)},n=low?22:64
 for(const [o,s] of [[0,1],[-.24,-1]])for(let i=0;i<n;i++){const u0=-half+2*half*i/n,u1=-half+2*half*(i+1)/n,q:[P3,P3,P3,P3]=[f.at(u0,v0,o),f.at(u1,v0,o),f.at(u1,top(u1-1e-4),o),f.at(u0,top(u0+1e-4),o)];s>0?b.quad(G,...q,f.way(1,0)):b.quad(G,q[1],q[0],q[3],q[2],f.way(1,0))}
 for(let i=0;i<n;i++){const u0=-half+2*half*i/n,u1=-half+2*half*(i+1)/n;b.quad(paint('zinc',0x9fb3aa),f.at(u0,top(u0+1e-4),0),f.at(u1,top(u1-1e-4),0),f.at(u1,top(u1-1e-4),-.24),f.at(u0,top(u0+1e-4),-.24))}
 for(const s of [-1,1])f.box(G,s*half-.01,s*half+.01,v0,v1,-.24,0);f.box(black(),-half,half,v0-.03,v0,-.24,0,'t')
 // Sheets of two and a half metres, screwed on: the joints are what one sees from the ring.
 if(!low)for(let u=-half+2.35;u<half-1;u+=2.35)f.box(paint('fibre',0x0d5c43),u-.006,u+.006,v0+.02,min(top(u),v1)-.02,.0,.003,'k')
 const name=k.print.face('wellington',1600,300,(c,w,h)=>{c.fillStyle='#127556';c.fillRect(0,0,w,h);c.fillStyle='#f4f6f1';c.textAlign='center';c.textBaseline='middle';c.font='520 172px "Archivo Variable",Archivo,sans-serif';c.letterSpacing='-1px';c.wordSpacing='34px';c.fillText('Wellington International',w/2,h*.54,w*.97)}),a=6.05,h=2.0
 k.print.quad(f.at(-a,v0+.14,.006),f.at(a,v0+.14,.006),f.at(a,v0+.14+h,.006),f.at(-a,v0+.14+h,.006),name)
 // Who keeps the time stands at both ends, in yellow, and beyond that a globe of the flags that ride here.
 const time=k.print.face('timekeeper',360,150,(c,w,h)=>{c.fillStyle='#127556';c.fillRect(0,0,w,h);c.fillStyle='#e9c93e';c.textAlign='center';c.textBaseline='middle';c.font='italic 600 62px "Lora Variable",Lora,Georgia,serif';c.fillText('Loxley',w/2,h*.34);c.font='600 30px "Archivo Variable",Archivo,sans-serif';c.letterSpacing='9px';c.fillText('& WEIR',w/2+4,h*.74)});for(const u of [-7.75,7.75])k.print.quad(f.at(u-1.02,v0+.62,.006),f.at(u+1.02,v0+.62,.006),f.at(u+1.02,v0+1.47,.006),f.at(u-1.02,v0+1.47,.006),time)
 for(const s of [-1,1])globe(k,f,s*(half+.55),v0+1.15,.45,.98,s)
 dial(k,f,0,v1+.62,.78,low,paint('zinc',0xc9a55a),'#1d2a26','#f6f4ec');
 // Behind it a truss bridge for whoever crosses from one terrace to the other, black, with lamps under it.
 const T=black(),y0=3.62,D=2.6;for(const o of [-.4,-.4-D]){f.box(T,-half,half,y0,y0+.16,o-.08,o+.08);f.box(T,-half,half,y0+.95,y0+1.05,o-.05,o+.05);for(let i=0,m=low?8:16;i<m;i++){const u0=-half+2*half*i/m,u1=-half+2*half*(i+1)/m;b.bar(T,f.at(i%2?u0:u1,y0+.12,o),f.at(i%2?u1:u0,y0+1,o),.05,.05,false)}}
 for(let i=0,m=low?9:24;i<=m;i++){const u=-half+2*half*i/m;f.box(T,u-.04,u+.04,y0+.02,y0+.14,-.4-D,-.4)}
 f.box(paint('timber',0x4a4640),-half,half,y0+.16,y0+.21,-.4-D,-.4,'');railing(k,new Face(b,...f.at(0,0,-.4-D),0),-half,half,y0+.21,0,0x1b1d1e,1.1)
 for(const u of [-1.8,2.6])f.box(paint('glass',0xf4f0df),u-.6,u+.6,y0-.07,y0-.02,-1.9,-1.72)
 // Its legs are walls of the same green on both sides of the lane.
 for(const s of [-1,1]){const u=-1.5-s*3.2;f.box(paint('render',0x1c4b3c),u-.22,u+.22,0,y0,-.4-D-.9,.2,'b')}
 k.shades.push((X,Y,Z)=>{const u=4-X,o=72.1-Z;return abs(u)<half&&o<-.3&&o>-3.1&&Y<y0+.1?.30+.4*max(0,(y0-Y)/y0-.5):undefined})
}
// Flags of all nations sewn into a ball. It is as high as the board and stands before its end.
function globe(k:Works,f:Face,u:number,v:number,o:number,r:number,turn:number){
 const list=['USA','CAN','GBR','IRL','FRA','GER','NED','BEL','SUI','SWE','BRA','ARG','MEX','COL','ESP','ITA','AUS','JPN','NOR','DEN'].filter(drawn),n=k.low?8:12,rows=k.low?4:6,at=(i:number,j:number):P3=>{const a=2*PI*i/n+turn,e=-PI/2+PI*j/rows;return f.at(u+r*cos(e)*sin(a),v+r*sin(e),o+r*cos(e)*cos(a))}
 for(let j=0;j<rows;j++)for(let i=0;i<n;i++){const t=list[(i*7+j*5+(turn>0?3:0))%list.length];k.print.quad(at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1),k.print.face('globe'+t,120,80,(c,w,h)=>{c.scale(w/60,h/40);flag(c,t)}))}
 k.b.pipe(paint('steel',0x3a3d3e),[f.at(u,v-r-.5,o),f.at(u,v-r+.03,o)],.05,6)
}
// The two terraces. Everybody who rides early or late stands there and looks on.
export function terraces(k:Works,g:Garden){
 const {b,low}=k,H=1.25
 for(const [x0,x1] of [[-36,2.2],[8.8,43]]){
  const mid=(x0+x1)/2,f=new Face(b,mid,0,62.4,PI),w=(x1-x0)/2
  deck(k,f,{u0:-w,u1:w,o0:-9.6,o1:0,h:H,wall:cream,floor:0x9a948a,coping:0xe9e2d0,rail:'fb'})
  // Baskets of flowers hang on the railing, one to every third bay.
  for(let x=x0+2.2,i=0;x<x1-1;x+=5.55,i++)g.put(bush6(i),x,62.22,PI,1,H+.35)
 }
 // They lean on the rail in twos and threes, and there are always some on the bridge.
 const r=k.r;for(const [x0,x1] of [[-34,1],[10,41]])for(let x=x0+r();x<x1;x+=r()<.4?2.2+2.4*r():.52+.3*r())if(!low||r()<.5)k.person(x,H,63.05+.35*r(),false,PI)
 for(const [x0,x1] of [[-33,0],[11,40]])for(let i=0;i<(low?5:15);i++)k.person(x0+(x1-x0)*r(),H,64.6+5.6*r(),false,r()*6.3)
 for(const u of [-7.2,-6.5,-2.1,1.4,1.9,2.6,6.1])if(!low||r()<.5)k.person(4+u,3.84,73.4+.3*r(),false,PI)
 steps(k,new Face(b,2.2,0,67.4,PI/2),0,1.5,H,0);steps(k,new Face(b,8.8,0,67.4,-PI/2),0,1.5,H,0)
 // The peaked tents over them: five in a row on the right, two and a flat one on the left.
 peaks(k,{x:26.6,z:67.4,yaw:PI,long:33.6,wide:8.6,eave:2.55,rise:2.75,n:5,ground:H,guys:false})
 peaks(k,{x:-28.4,z:67.4,yaw:PI,long:14.4,wide:8.6,eave:2.55,rise:2.75,n:2,ground:H,guys:false})
 peaks(k,{x:-12.4,z:67.4,yaw:PI,long:14.4,wide:8.6,eave:2.5,rise:1.05,n:1,ground:H,guys:false,steep:1.2})
}
const bush6=(i:number)=>(g:Parameters<ReturnType<typeof palms>>[0])=>{bush(g,[0,.08,0],[.42,.26,.24],'trail',i%2?'hydrangeas':'petunias',g.d[i%g.d.length],26,.12,.11,1.1)}
// Round, white, with a roof of grey shingles, eight posts and a white box round its foot. Ferns, lilies and
// crotons grow up to the rail.
export function gazebo(k:Works,g:Garden,x:number,z:number,turn:number){
 const {b,low}=k,W=paint('timber',0xf0efe8),n=8,R=2.05,P=(r:number,i:number,v:number):P3=>[x+r*sin(turn+i*2*PI/n),v,z+r*cos(turn+i*2*PI/n)]
 b.turn(paint('timber',0xe6e3d8),x,z,[[R+.18,0],[R+.18,.34],[R+.24,.36],[R+.24,.42],[0,.42]],n,[1,0,0],undefined,turn,turn+2*PI)
 for(let i=0;i<n;i++){
  b.pipe(W,[P(R,i,.4),P(R,i,2.62)],.052,low?5:8);if(!low){b.turn(W,P(R,i,0)[0],P(R,i,0)[2],[[.10,.42],[.10,.56],[.055,.60]],8);b.bar(W,P(R,i,2.3),P(R*.86,i,2.62),.03,.05)}
  // A low rail with crossed laths, open on one side.
  if(i!==5){b.bar(W,P(R,i,1.12),P(R,i+1,1.12),.05,.06,false);b.bar(W,P(R,i,.58),P(R,i+1,.58),.04,.05,false);if(!low)for(let j=0;j<4;j++){const t=(q:number):P3=>{const a=P(R,i,0),c=P(R,i+1,0);return [a[0]+(c[0]-a[0])*q,0,a[2]+(c[2]-a[2])*q]},a=t(j/4),c=t((j+1)/4);b.bar(W,[a[0],.6,a[2]],[c[0],1.1,c[2]],.018,.03,false);b.bar(W,[a[0],1.1,a[2]],[c[0],.6,c[2]],.018,.03,false)}}
  b.bar(W,P(R,i,2.62),P(R,i+1,2.62),.07,.16,false)
 }
 const shingle=paint('brick',0x5b5a58),rows=low?3:9;for(let i=0;i<n;i++)for(let j=0;j<rows;j++){const t0=j/rows,t1=(j+1)/rows,r=(t:number)=>(R+.48)*(1-t)+.12*t,v=(t:number)=>2.58+1.42*t**.93;b.quad(shingle,P(r(t0),i,v(t0)+.035),P(r(t0),i+1,v(t0)+.035),P(r(t1),i+1,v(t1)),P(r(t1),i,v(t1)),[cos(turn+(i+.5)*2*PI/n),0,-sin(turn+(i+.5)*2*PI/n)]);b.quad(shingle,P(r(t0),i,v(t0)),P(r(t0),i+1,v(t0)),P(r(t0),i+1,v(t0)+.035),P(r(t0),i,v(t0)+.035));if(!j)b.quad(W,P(r(0),i+1,2.56),P(r(0),i,2.56),P(.1,i,2.72),P(.1,i+1,2.72))}
 b.turn(paint('zinc',0x8b8f90),x,z,[[.16,3.98],[.12,4.06],[.05,4.12],[.09,4.24],[0,4.42]],low?6:10)
 k.shades.push((X,Y,Z,ny)=>Math.hypot(X-x,Z-z)<R+.3&&Y<2.7&&Y>.4?ny<-.1?.28:.45:undefined)
 // What grows round it.
 const m=low?9:20;for(let i=0;i<m;i++){const a=turn+i*2*PI/m,r=R+.95+.22*sin(i*2.4),X=x+r*sin(a),Z=z+r*cos(a),X2=x+r*sin(a+2*PI/m),Z2=z+r*cos(a+2*PI/m);g.row([X,Z],[X2,Z2],{leaf:'fern',h:.72,wide:.7,thick:3.4,cards:7,tint:0xdfeccb});if(i%2)g.row([X*.6+x*.4,Z*.6+z*.4],[X2*.6+x*.4,Z2*.6+z*.4],{leaf:'croton',h:.92,wide:.3,thick:2.4,tint:0xffffff});else g.row([X*.82+x*.18,Z*.82+z*.18],[X2*.82+x*.18,Z2*.82+z*.18],{leaf:'strap',h:.8,wide:.3,thick:3,flower:i%4?'agapanthus':'geraniums',every:2,dye:i%4?[0x6f86e0,0x8fa4f0]:[0xf3f1ec,0xe9586e]})}
}
// The lane: sand between two black fences, out under the bridge to the schooling ring.
export function way(k:Works,sand:number){
 const {b}=k,l=lane.x-lane.half,r=lane.x+lane.half;sheet(k.stage,sanded({colour:sand,ridden:.85,damp:.3}),[[l-.4,59.9],[r+.4,59.9],[r+.4,80],[l-.4,80]],.014,'Lane')
 for(const x of [l,r])for(const [a,c] of [[60.3,71.6],[75.4,83]] as const)paddock(k,[x,a],[x,c],{h:1.28})
 // Two leaves of the gate stand open against the fence.
 for(const s of [-1,1]){const x=lane.x+s*lane.half,m=paint('timber',0xf0efe8);for(let i=0;i<4;i++)b.bar(m,[x-s*.16,.24+i*.3,60.5],[x-s*.22,.24+i*.3,63.1],.035,.09,true);for(const z of [60.5,61.8,63.1])b.bar(m,[x-s*(.16+.06*(z-60.5)/2.6),.1,z],[x-s*(.16+.06*(z-60.5)/2.6),1.28,z],.05,.09)}
}
export const chairs=(b:Parameters<Parameters<typeof stamp>[2]>[0])=>{const m=paint('fibre',0x3a2e25),q=paint('canvas',0xe8e2d3);for(const x of [-.22,.22])for(const z of [-.2,.22])b.bar(m,[x,0,z],[x*.95,z<0?.86:.62,z<0?-.26:z],.035,.035);b.slab(m,0,.41,0,.48,.05,.46);b.slab(q,0,.455,.01,.44,.05,.42);for(let i=0;i<4;i++)b.bar(m,[-.22,.52+i*.1,-.225-.008*i],[.22,.52+i*.1,-.225-.008*i],.02,.06);for(const x of [-.23,.23])b.bar(m,[x,.63,-.22],[x,.63,.22],.045,.03)}
export const table=(b:Parameters<Parameters<typeof stamp>[2]>[0])=>{const c=paint('canvas',0xf2f1ec);b.turn(c,0,0,[[.80,.02],[.74,.35],[.755,.72],[.76,.74],[0,.745]],16);b.turn(paint('glass',0x7f8c90),.18,.1,[[.03,.745],[.034,.86],[0,.86]],6);b.turn(paint('brick',0x4d7a3e),-.05,-.05,[[.05,.745],[.10,.86],[.13,.98],[0,1.02]],7);b.turn(paint('render',0xf4f2ea),-.36,.22,[[.10,.745],[.12,.755],[0,.755]],8);b.turn(paint('render',0xf4f2ea),.3,-.34,[[.10,.745],[.12,.755],[0,.755]],8)}
