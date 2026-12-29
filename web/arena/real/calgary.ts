// Calgary, the International Ring of Spruce Meadows in the week of the Masters: measured from the aerial survey and
// some twelve hundred photographs. A lawn with eleven corners. The horses come in under the clock tower. On their right
// hand is the terrace with its wall of boards and then the long stand with the white roof and the green fascia, on the
// left the stand under a red roof, Canada House, a bank of lawn full of rugs and the grandstand with its balcony of
// boxes, and at the far end the half-timbered clubhouses. Four old cottonwoods and a white gazebo stand on the grass itself.
// It was all measured in a survey whose lower side is the far end. In here everything is written in that frame, where the
// tower stands at the top, and build() turns it once for all: x becomes -x and z becomes -49.6 - z.
import * as T from 'three'
import {drawn as shape,type Corner,type Floor} from '../../../content/small'
import {drawn} from '../../flags'
import type {Plant} from '../../groves'
import {lamp} from '../../bulbs'
import type {Setting} from '../places'
import type {Body,P3} from '../body'
import {courses,dial,Face,gable,hip} from '../joinery'
import {lot} from '../lived'
import {arch,bank,begin,clear,fence,flank,flight,lounge,P,screen,speakers,words,type Work} from '../parts'
import type {Sponsor} from '../sponsors'
import {mound,turfed} from '../sward'
import {looksOver,paint,shelter} from '../surfaces'
import {atWork} from './at-work'
import {bleacher,deck} from './bleacher'
import {lineOf,type Line} from './bowl'
import {hoarding,laid,legend,pavement} from './edge'
import {garden} from './hedge'
import {array,nation} from './hung'
import {masts} from './masts'
import {peaks,pavilion,railing} from './pavilion'
import {shells} from './seats'
import {deep as rise,spot,track} from './spot'
import {ways} from './grass-roads'
import type {Built,Stage} from './stage'
import {stadiumRoof} from './stadium-roof'
import {sheet,stamp,works,type At,type Works} from './works'
import {sanded} from './soil'
const {sin,cos,PI,min,max,round,abs,hypot,atan2,floor}=Math
const green=0x0d4a36,dark=0x23292b,tile=[0xa16e5d,0xa87666,0x986859],metal=0x8c4032,beige=0xc9b795,brick=0x84553f,plaster=0xf0eade,beam=0x35261f
const S=(name:string,paper:string,ink:string,face:0|1|2|3=0):Sponsor=>({name,paper,ink,face})
// Who has booked the boards. All invented; colours and places are those of the show in September.
const house=S('ARNSBECK','#0f4a33','#dcc77e',1),rail=S('STRATHLINE','#f2f2ef','#c0202b',2),gas=S('HOLLET','#1b4f9c','#ffffff',2),air=S('Foothill Air','#1a8f86','#ffffff',0),trust=S('MIDNAPORE TRUST','#14294a','#f3f4f4',1),feed=S('Sheep River Feeds','#e7b92f','#2b2a26',2),drill=S('DE WINTON DRILLING','#f2f2ef','#1f5a40',2),tools=S('TURNER VALLEY TOOL','#d9621f','#ffffff',2),elk=S('Elkana Homes','#f2f2ef','#2d3b45',1)
const mixed=[rail,elk,gas,drill,trust,air,rail,tools,elk,gas,feed,drill]
const teams=['CAN','USA','BRA','GER','NED','BEL','FRA','GBR','IRL','SUI','SWE','MEX','ITA','ESP','AUT','AUS','JPN','EGY','COL','ARG','NZL','DEN'].filter(drawn)
const glow=(s:Stage,k:Work,x:number,y:number,z:number,w:number,h:number,d:number)=>{s.night||s.evening?lamp(k.glass,x,y,z,w,h,d):k.b.slab(paint('fibre',0xdfe2df),x,y,z,w,h,d,'t')}
const roofs=()=>tile.map(c=>paint('tile',c)),mirror=0x3a4543
// The lettering of the place: fat western slabs with a spur in the middle.
const western=(text:string,paper:string,ink:string,fill=.72)=>(g:CanvasRenderingContext2D,W:number,H:number)=>{g.fillStyle=paper;g.fillRect(0,0,W,H);g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';let s=H*fill;const f=()=>g.font=`900 ${s}px Besley,Georgia,serif`;f();
 // The letters on the real fascia are narrow: pull them together before making them smaller.
 const need=min(1,W*.94/g.measureText(text).width),slim=max(.68,need);s*=need/slim;f();g.save();g.translate(W/2,H*.53);g.scale(slim,1);g.fillText(text,0,0);g.lineWidth=s*.03;g.strokeStyle=ink;g.strokeText(text,0,0);g.restore()}
// One name several times on a long board, as large as it will go.
const again=(text:string,n:number,paper:string,ink:string,font:string,fill:number,line=false)=>(g:CanvasRenderingContext2D,W:number,H:number)=>{g.fillStyle=paper;g.fillRect(0,0,W,H);g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';let s=H*fill;const f=()=>g.font=font.replace('@',s+'px');f();const m=g.measureText(text).width;if(m>W/n*.80){s*=W/n*.80/m;f()}for(let i=0;i<n;i++){const x=W*(i+.5)/n;g.fillText(text,x,H*.54);if(line)g.fillRect(x-s*.9,H*.54-s*.92,s*1.8,s*.06)}}
// The emblem between the words, cut out of white sheet: our own bay over a fence, drawn round the way he jumps in the game. He is two hundred units long.
const leap='200,43 191,43 185,39 149,38 143,33 129,31 119,22 119,19 126,16 130,7 124,0 117,1 114,5 114,11 106,17 95,32 86,39 89,49 88,50 80,50 82,54 79,57 62,61 49,68 45,67 22,78 19,82 21,84 10,98 5,111 4,124 0,135 5,128 6,130 10,126 12,128 12,137 6,148 8,152 19,152 19,149 14,147 20,140 22,141 23,131 27,127 44,118 61,113 72,100 84,97 108,100 145,93 147,94 142,99 141,103 135,106 137,115 139,117 150,105 153,97 164,88 164,82 159,78 159,67 177,83 180,89 186,90 189,87 193,76 195,48'.split(' ').map(q=>q.split(',').map(Number))
const jumping=(paper:string,ink:string)=>(g:CanvasRenderingContext2D,W:number,H:number)=>{g.fillStyle=paper;g.fillRect(0,0,W,H);g.fillStyle=ink;const k=min(W*.94/200,H*.90/153),x=W/2-100*k,y=H/2-76*k,n=leap.length
 g.beginPath();for(let i=0;i<=n;i++){const [a,b]=leap[i%n],[c,d]=leap[(i+1)%n];if(i)g.quadraticCurveTo(x+a*k,y+b*k,x+(a+c)*k/2,y+(b+d)*k/2);else g.moveTo(x+(a+c)*k/2,y+(b+d)*k/2)}g.fill()}
// A cloth on a pole, blown out to one side.
function flying(k:Work,team:string,x:number,y0:number,z:number,h:number,wind:readonly [number,number],size=1.55,lean:readonly [number,number]=[0,0]){
 const top:P3=[x+lean[0]*h,y0+h,z+lean[1]*h],thick=h>7?.05:.03;k.b.pipe(P.zinc(),[[x,y0,z],top],thick,k.low?4:6,thick*.64)
 if(!k.low)k.b.turn(P.zinc(),top[0],top[2],[[0,top[1]-.02],[thick*1.4,top[1]],[thick*1.4,top[1]+.04],[0,top[1]+.06]],7)
 k.fly?.({at:[top[0]+wind[0]*thick,top[1]-.06,top[2]+wind[1]*thick],w:size,h:size*.62,team,dir:atan2(wind[1],wind[0]),force:.66+.12*lot([x,y0,z],2)})
}
// Half-timbering between two heights: pale stone, dark beams, a cross where the plan has one.
function timbered(f:Face,u0:number,u1:number,v0:number,v1:number,o:{posts:number,cross?:readonly number[],o?:number}){
 const z=o.o??0,W=paint('stone',0xfffaf2),B=paint('timber',beam),n=o.posts,d=(u1-u0)/n;f.sheet(W,u0,v0,u1,v1,z)
 for(let i=0;i<=n;i++)f.box(B,u0+i*d-.13,u0+i*d+.13,v0,v1,z,z+.09,'kb');for(const v of [v0,v1-.24])f.box(B,u0,u1,v,v+.24,z,z+.10,'k')
 for(const i of o.cross??[])for(const s of [-1,1]){const m=u0+(i+.5)*d,a=f.at(m-s*d/2,v0+.12,z+.05),c=f.at(m+s*d/2,v1-.12,z+.05);f.b.bar(B,a,c,.12,.24,false)}
}
// Rooms behind glass on any face: lounge() of the kit stands along x only.
function rooms(k:Work,f:Face,u0:number,u1:number,v:number,h:number,o:number,bay:number,frame:number,mullion=.09,pane=0x2c3a42){
 const n=max(1,round((u1-u0)/bay)),d=(u1-u0)/n,m=paint('steel',frame),g=paint(pane===mirror?'mirror':'glass',pane),slim=paint('steel',0x6a5f54)
 for(let i=0;i<n;i++){f.sheet(g,u0+i*d+.03,v+.03,u0+(i+1)*d-.03,v+h-.03,o)
  // Behind the pane a short curtain of cream cotton, drawn together a little differently each time, and here and there a blind left down.
  if(pane===mirror&&!k.low){const w=lot([round(u0*7),i,round(v*3)],6);f.sheet(paint('canvas',w<.5?0xb9b2a0:0xa8a294),u0+i*d+.05,v+h-.30-.05*w,u0+(i+1)*d-.05,v+h-.05,o+.012);if(w>.90)f.sheet(paint('canvas',0x9d998e),u0+i*d+.05,v+h*.45,u0+(i+1)*d-.05,v+h-.3,o+.010)}
  if(pane===mirror&&d>1.6)for(let j=1,c=round(d/1.25);j<c;j++)f.box(slim,u0+(i+j/c)*d-.025,u0+(i+j/c)*d+.025,v,v+h,o-.02,o+.05,'ktb')}
 for(let i=0;i<=n;i++)f.box(m,u0+i*d-mullion/2,u0+i*d+mullion/2,v,v+h,o-.02,o+.08,'ktb');for(const y of [v,v+h-.07])f.box(m,u0,u1,y,y+.07,o-.02,o+.08,'k')
}
// ---- the left: a white roof on nine columns, the green band along its edge ----
function white(s:Stage){
 const half=32,rows=7,up=.31,back=.84,y=1.05,top=y+(rows-1)*up,head=(z:number)=>7.35+.05*(1-z)
 const open=shelter([7.3,1.0],[1.3,.4],-13,half,(_,z)=>head(z)),{k,end,root}=rise(s,spot(s,-51.95-.35,-52.75-.05,1.4125),open,23,.5),{b,low,print,r}=k,W=paint('steel',0xc4cbcc),wall=paint('render',0xbfbfb6)
 const shell=(x:number,j:number)=>lot([round(x*2),j,3],4)<.42?0xe4e6e0:0x1f4b39
 bank(k,{x0:-half,x1:half,y,z:-1.6,rows,up,back,blocks:7,pitch:.54,aisle:1.2,full:.95,seat:shell,wall})
 // Behind the last row: a white parapet, then a floor of tables under the same roof, dark glass at its back.
 const z1=-1.6-(rows-.5)*back,fl=top+.42;b.slab(paint('render',0xdadcd6),0,top+.55,z1-.1,2*half,1.5,.16,'b');b.slab(P.concrete(),0,fl-.12,(z1-12.6)/2,2*half,.24,12.6+z1,'')
 for(const [h,q] of [[1.42,.024],[1.75,.024]])b.pipe(W,[[-half,top+h,z1-.1],[half,top+h,z1-.1]],q,low?4:6)
 b.quad(paint('render',0x262b2b),[-half,fl,-12.6],[half,fl,-12.6],[half,head(-12.6),-12.6],[-half,head(-12.6),-12.6]);for(let i=0;i<(low?10:20);i++){const w=2*half/(low?10:20);clear(k.glass,-half+(i+.5)*w,fl+1.35,-12.4,w-.12,2.5)}
 b.quad(paint('render',0xc9ccc6),[half,0,-12.75],[-half,0,-12.75],[-half,head(-12.7),-12.75],[half,head(-12.7),-12.75])
 for(let i=0;i<(low?14:40);i++){const x=-half+1.5+(2*half-3)*r(),z=z1-1.2-4.0*r();k.person(x,fl,z,r()<0,(r()-.5)*1.6)}
 // Columns, the beam on them, purlins; the roof is a skin over light trusses with a flat ridge.
 const n=7;for(let i=0;i<=n;i++){const x=-half+.6+i*(2*half-1.2)/n;b.slab(W,x,head(.2)/2-.2,.2,.24,head(.2)-.4,.24,'tb');b.slab(paint('steel',0x6d7674),x,.12,.2,.4,.24,.4,'b');b.bar(W,[x,head(.2)-.35,.4],[x,9.5,-6.2],.12,.2,false);b.bar(W,[x,9.5,-6.2],[x,head(-12.6)-.3,-12.6],.12,.2,false);b.slab(W,x,(fl+9.1)/2,-7.6,.14,9.1-fl,.14,'tb');if(!low)b.bar(W,[x,head(0)-.4,.3],[x,head(-12.6)-.35,-12.5],.07,.1,false)}
 {const skin=paint('canvas',0xf3f4f2),in_=paint('canvas',0xb9bdb8),L=half+.7,R:readonly (readonly [number,number])[]=[[1.15,7.5],[-.2,7.95],[-6.2,9.85],[-12.9,7.55]];for(let i=0;i<3;i++){const [z0,y0]=R[i],[z2,y2]=R[i+1],m=low?7:21;for(let j=0;j<m;j++){const a=-L+2*L*j/m,c=-L+2*L*(j+1)/m,t=.80+.11*lot([j,i,7],2)-(i===2?.05:0);/* A roof that has seen forty winters: every length of it is another grey, darker along the rafters where the water runs (0225). */b.hue=[t,t,t*1.015];b.quad(skin,[a,y0,z0],[c,y0,z0],[c,y2,z2],[a,y2,z2]);b.hue=undefined;if(!low&&j)b.bar(paint('canvas',0x9ea3a4),[a,y0+.02,z0],[a,y2+.02,z2],.10,.05,false);b.quad(in_,[c,y0-.06,z0],[a,y0-.06,z0],[a,y2-.06,z2],[c,y2-.06,z2])}}
  for(const e of [-1,1])b.leaf(paint('canvas',0xe9ebe8),[e*L,7.0,1.1],[e*L,7.0,-12.9],[e*L,9.8,-6.2],[e*L,9.8,-6.2])}
 // The band: name and horses by turns, a little open truss behind it.
 {const m=paint('steel',green),y0=5.35,y1=7.5,H=y1-y0,name=print.face('band-name',1024,190,western('SPRUCE MEADOWS','#0d4a36','#bcc6c4',.80)),run=print.face('band-run',420,190,jumping('#0d4a36','#b8c2c0'));let x=-half-.5;const parts:[typeof name,number][]=[];for(let i=0;i<4;i++)parts.push([name,11.2],[run,4.6]);parts.push([name,2*half+1-4*15.8]);
  b.slab(m,0,(y0+y1)/2,1.18,2*half+1.2,H,.08,'f');b.slab(m,0,(y0+y1)/2,1.225,2*half+1.2,H,.004,'klrtb');parts.pop();const each=(2*half+1)/(4*15.8);for(const [f,w] of parts){print.board(x+w*each/2,(y0+y1)/2,1.24,w*each-.1,H-.08,f);x+=w*each}
  b.slab(paint('canvas',0xf3f4f2),0,y1+.04,1.2,2*half+1.4,.1,.2);for(const e of [-1,1]){b.wall(m,e*PI/2,e>0?[e*(half+.55),0,1.2]:[e*(half+.55),0,-3.4],e>0?[e*(half+.55),0,-3.4]:[e*(half+.55),0,1.2],y0,y1,[0,0,1])}}
 for(const e of [-1,1]){flank(b,e*half,e,[[-1.1,y+.4],[-1.7,y+.5],[z1,top+.9],[z1-.02,fl]],-12.7,wall)}
 // Lamps on tall posts at the back, flags between them: one row for the whole length of the roof.
 for(let i=0;i<9;i++){const x=-half+2+i*7.5;flying(k,teams[(i*5+3)%teams.length],x,9.7,-6.1,3.0,[.88,-.47],1.9)}
 for(const x of [-half+15,-half+33,-half+51])speakers(b,x,6.4,.5,4)
 shells(root,k.seats,low);end()
}
// ---- the far end, right of the tower: thirty-two metres under one red roof ----
function far(s:Stage){
 const half=16.2,rows=14,up=.43,back=.86,y=2.75,top=y+(rows-1)*up,H=12.2,head=(z:number)=>H+2.75-.02*z
 const open=shelter([H,2.2],[1.4,1.6],-24,half,(_,z)=>head(z)-.6),{k,end,root}=rise(s,spot(s,20,-113.6,0),open,29,.5),{b,low,print}=k,steel=paint('steel',0xb4bab6),wall=paint('brick',brick),deck_=paint('steel',0x1f3b32)
 bank(k,{x0:-half+.6,x1:half-.6,y,z:-.6,rows,up,back,blocks:4,pitch:.53,aisle:1.45,full:.96,seat:()=>0x1c2c29,wall:paint('render',0x2a3b36),step:paint('precast',0x8f958f)})
 // The brick wall at the lawn, two metres high, with a walk behind it.
 b.slab(wall,0,1.05,2.25,2*half+3,2.1,.4,'b');b.wall(wall,0,[-half-1.5,0,2.46],[half+1.5,0,2.46],0,2.1,[1,0,0]);b.slab(P.precast(),0,2.15,2.25,2*half+3.1,.12,.54);b.slab(P.concrete(),0,1.7,1.0,2*half+3,.3,2.2,'b');fence(b,[-half-1.4,2.2,2.1],[half+1.4,2.2,2.1],.6,'tube',low)
 for(const [x,w,p] of [[-10.4,6.2,rail],[-1.6,6.6,house],[7.4,5.8,gas],[13.2,4.6,trust]] as const){const f=print.face('low'+p.name,512,104,words(p===rail?'STRATHLINE  STRATHLINE':p.name,p.paper,p.ink,p.face===1?'600':'800',.62));print.board(x,1.12,2.48,w,1.2,f);b.slab(P.dark(),x,1.12,2.46,w+.08,1.28,.03,'k')}
 for(let i=0;i<(low?12:30);i++)k.person(-half-.8+i*(2*half+1.6)/(low?11:29)+.3*sin(i*7),1.86,1.25,false,.4*sin(i*3))
 // Upstairs, the wall behind the last row with one board next to the other, and the rail in front of it.
 const z1=-.6-(rows-.5)*back;b.slab(deck_,0,top-.1,z1-1.5,2*half,.2,3);b.quad(paint('render',0x3a413d),[-half,top,z1-3],[half,top,z1-3],[half,H+2,z1-3],[-half,H+2,z1-3])
 for(const h of [.55,1.05])b.pipe(P.zinc(),[[-half,top+h,z1-.1],[half,top+h,z1-.1]],.026,low?4:6)
 for(const [x,w,p] of [[-10.6,7.6,house],[-2.7,6.6,elk],[4.7,7.0,rail],[12.1,6.4,gas]] as const){const f=print.face('up'+p.name,384,150,words(p.name,p.paper,p.ink,p.face===1?'600':'800',.62));print.board(x,top+2.75,z1-2.9,w,2.6,f)}
 for(let i=0;i<(low?8:26);i++)k.person(-half+1+(2*half-2)*k.r(),top,z1-.5-1.6*k.r(),false,.5*(k.r()-.5))
 // Steel: four columns in front and four behind, portal beams, the bracing one sees at the open ends.
 for(let i=0;i<4;i++){const x=-half+.3+i*(2*half-.6)/3;b.slab(steel,x,(H+2.0)/2+.9,.35,.3,H-2.0,.3,'tb');b.slab(steel,x,(H)/2,-15.6,.3,H,.3,'tb');b.bar(steel,[x,H-.1,1.9],[x,H+.2,-23.6],.26,.5,false);b.bar(steel,[x,H-1.9,.35],[x,H-.2,-2.2],.12,.14,false)}
 for(const x of [-half+.3,half-.3]){b.bar(steel,[x,2.4,.35],[x,H-.4,-15.6],.12,.16,false);b.bar(steel,[x,H-.4,.35],[x,top+.2,-15.6],.12,.16,false);b.bar(steel,[x,top+1.05,z1],[x,3.7,.2],.05,.05,false);b.bar(steel,[x,top+.6,z1],[x,3.25,.2],.05,.05,false)}
 for(let i=0;i<(low?5:11);i++){const z=1.4-i*(low?5:2.4);b.slab(steel,0,H+.1+.012*i,z,2*half,.18,.09,'')}
 // Roof: red sheet with a low ridge, a white fascia all round. On the front half a green board and half a white one.
 {const L=half+.55,T=[paint('sheet',0x9a5746),paint('sheet',0xa15e4b),paint('sheet',0x935140)],R:readonly (readonly [number,number])[]=[[2.1,H+3.0],[-11,H+3.75],[-24,H+2.7]];for(let i=0;i<2;i++){const [z0,y0]=R[i],[z2,y2]=R[i+1],n=low?6:14;for(let j=0;j<n;j++){const a=-L+2*L*j/n,c=-L+2*L*(j+1)/n;b.quad(T[(j*5+i)%3],[a,y0,z0],[c,y0,z0],[c,y2,z2],[a,y2,z2],[0,0,1])}}
  b.quad(paint('sheet',0x66716b),[L,H+.28,2.1],[-L,H+.28,2.1],[-L,H+.5,-24],[L,H+.5,-24],[0,0,1]);const F=paint('steel',0xd5d8d5);b.slab(F,0,H+1.6,2.05,2*L,2.95,.12,'');b.slab(F,0,H+1.5,-24,2*L,2.5,.12,'');for(const e of [-1,1])b.slab(F,e*L,H+1.55,-11,.12,2.8,26.2,'')
  const g=print.face('fascia-h',1400,190,again('ARNSBECK',3,'#0f4a33','#dcc77e','640 @ Besley,Georgia,serif',.44)),w=print.face('fascia-r',1400,190,again('STRATHLINE',2,'#f3f3f0','#bf1f2b','700 @ "Archivo Variable",Archivo,sans-serif',.60))
  print.board(-L/2+.02,H+1.6,2.13,L-.1,2.7,g);print.board(L/2-.02,H+1.6,2.13,L-.1,2.7,w)}
 for(let i=0;i<9;i++)flying(k,teams[(i*3+1)%teams.length],-half+4.4+i*3.45,H+2.9,1.4,3.4,[.8,.6],1.7)
 b.slab(paint('steel',0x3b4244),-half+.8,H+4.0,1.2,.5,.7,.5,'b');fence(b,[-half-.4,H+3.05,1.6],[-half+3,H+3.05,1.6],1.0,'tube',low)
 {const m=paint('sheet',0xb7bcb6);b.quad(m,[half,0,-23.8],[-half,0,-23.8],[-half,H,-23.8],[half,H,-23.8]);for(const e of [-1,1]){const x=e*half,A:P3=[x,0,-15.6],B:P3=[x,0,-23.8],C:P3=[x,H,-23.8],D:P3=[x,H,-15.6];b.leaf(m,A,B,C,D)}}
 for(const e of [-1,1])flank(b,e*(half-.6),e,[[.0,y+.4],[-.2,y+.5],[z1,top+.5],[z1-.02,top]],-15.6,paint('sheet',0x4d5a55))
 // Its two sides are what whoever comes from the warm-up rides along: ribbed sheet between posts, a kerb of concrete, and behind the stairs the shed
 // with its door, its lamp, the pipes for the rain and the box of the fire hose.
 {const rib=paint('sheet',0x3f4b46),edge_=paint('steel',0x7f8a85),pale_=paint('sheet',0xa9aea8),over=(z:number)=>y+.5+(top-y)*max(0,min(1,(-.2-z)/(-.2-z1)));for(const e of [-1,1]){const x=e*(half-.6),X=e*half
  for(let z=-.35,i=0;z>-15.5;z-=low?1.6:.40,i++){const h=over(z)-.03;b.slab(i%9===4?edge_:rib,x+e*(i%9===4?.05:.018),h/2,z,i%9===4?.10:.036,h,i%9===4?.14:.05,'b')}
  b.bar(edge_,[x+e*.05,y+.56,-.2],[x+e*.05,top+.56,z1],.12,.10,false);b.slab(edge_,x+e*.05,top+.56,(z1-15.6)/2,.12,.10,15.6+z1,'');b.slab(P.precast(),x+e*.05,.16,-7.9,.22,.32,15.4,'b')
  if(low)continue;b.slab(P.precast(),X+e*.03,.18,-19.7,.16,.36,8.4,'b');for(const z of [-15.7,-19.7,-23.7])b.slab(edge_,X+e*.03,H/2,z,.09,H,.16,'b');for(const z of [-16.1,-23.2])b.pipe(paint('steel',0xdfe2de),[[X+e*.12,H-.2,z],[X+e*.12,.25,z],[X+e*.34,.1,z]],.055,7)
  b.slab(paint('steel',0x33413c),X+e*.05,1.12,-17.9,.08,2.16,1.08,'b');b.slab(paint('steel',0xdfe2de),X+e*.03,1.15,-17.9,.08,2.30,1.24,'b');b.slab(paint('steel',0x33413c),X+e*.075,1.10,-17.9,.03,2.08,1.0,'b');b.slab(P.zinc(),X+e*.11,1.08,-17.5,.05,.03,.14,'');b.slab(paint('steel',0x2b3230),X+e*.18,2.62,-17.9,.30,.10,.22,'');b.slab(P.concrete(),X+e*.6,.07,-17.9,1.2,.14,1.6,'b')
  b.slab(paint('steel',0xa32a22),X+e*.12,1.15,-21.2,.20,.72,.62,'');b.slab(P.zinc(),X+e*.225,1.15,-20.98,.02,.12,.05,'');b.pipe(paint('steel',0xa32a22),[[X+e*.12,.79,-21.2],[X+e*.12,.05,-21.2]],.03,6)
  for(let i=0;i<7;i++)b.slab(pale_,X+e*(.05+.008*(i%2)),4.35+i*.13,-21.4,.06,.09,1.5,'');b.slab(edge_,X+e*.04,4.74,-21.4,.05,1.06,1.64,'')}}
 for(const x of [-8,0,8])if(!low)glow(s,k,x,H-.05,-3.4,1.1,.06,.3);array(k,-half+2.4,H-.2,1.2,0,6);array(k,half-2.4,H-.2,1.2,0,6)
 shells(root,k.seats,low);end()
}
// ---- the clock tower over the way the horses take ----
function clock(s:Stage,screens:NonNullable<Built['screens']>){
 const {k,end}=begin(spot(s,-4.6,-115.2,.05),()=>1,31),{b,low,print}=k,f=new Face(b,0,0,0),W=paint('stone',0xe3e1d8),B=paint('timber',0x4b5557),pier=paint('brick',brick),shaft=paint('render',0xdad8ce),w=4.6,d=5.6,y0=10.3,y1=17.0,maroon=[0x6a2a2c,0x702d2f,0x642729].map(c=>paint('sheet',c))
 // Four piers of brick, on each a round white column with its capital.
 for(const u of [-1,1])for(const o of [-1,1]){const x=u*(w-.75),z=o*(d-.8);b.slab(pier,x,1.75,z,1.9,3.5,1.9,'b');b.slab(P.precast(),x,3.58,z,2.1,.18,2.1)
  b.turn(shaft,x,z,[[.82,3.66],[.82,3.9],[.66,4.05],[.6,4.4],[.57,8.9],[.52,9.35],[.62,9.42],[.62,9.5]],low?12:22);b.slab(shaft,x,9.92,z,1.5,.34,1.5);for(const a of [0,1,2,3]){const q=a*PI/2+PI/4;b.turn(shaft,x+.62*sin(q),z+.62*cos(q),[[.0,9.45],[.2,9.55],[.2,9.75],[.0,9.8]],low?6:10)}}
 for(const e of [-1,1]){b.slab(pier,e*(w-.75),1.1,0,.5,2.2,7.6,'b');b.slab(P.precast(),e*(w-.75),2.24,0,.62,.1,7.6)}
 b.slab(paint('steel',0x3a4246),0,y0-.05,0,2*w+.5,.5,2*d+.5,'');b.slab(paint('render',0x9ea39e),0,y0-.32,0,2*w-.2,.1,2*d-.2,'t')
 // The box: white boards between dark beams, on the front the board with the name of the ring and the screen.
 const sides:[Face,number][]=[[f.turned(0,0,d,0),w],[f.turned(w,0,0,PI/2),d],[f.turned(0,0,-d,PI),w],[f.turned(-w,0,0,-PI/2),d]]
 sides.forEach(([g,h],i)=>{g.sheet(W,-h,y0,h,y1);if(i){const n=i===2?4:5;for(let j=0;j<=n;j++)g.box(B,-h+2*h*j/n-.1,-h+2*h*j/n+.1,y0,y1,0,.07,'kb');for(const v of [y0,y1-.22,(y0+y1)/2])g.box(B,-h,h,v,v+.22,0,.08,'k');for(const j of [0,n-1])for(const q of [0,1]){const u0=-h+2*h*j/n,u1=u0+2*h/n,m=(y0+y1)/2;b.bar(B,g.at(j?u1:u0,q?m:y0,.03),g.at(j?u0:u1,q?y1:m,.03),.05,.18,false)}}})
 {const g=sides[0][0],m=paint('steel',0x26343c);g.box(m,-w+.1,w-.1,y0+.05,y1-.05,.02,.34,'k');const t=print.face('ring-name',900,300,(c,W,H)=>{c.fillStyle='#26343c';c.fillRect(0,0,W,H);western('SPRUCE MEADOWS','#26343c','#eceee9',.8)(c,W,H*.52);c.fillStyle='#eceee9';c.textAlign='center';c.textBaseline='middle';let z=H*.30;do{z-=2;c.font=`700 ${z}px "Barlow",sans-serif`}while(c.measureText('INTERNATIONAL RING').width>W*.86);c.fillText('INTERNATIONAL RING',W/2,H*.72)});print.board(0,y1-1.35,d+.36,2*w-1.1,2.25,t)
  g.box(m,-w+.45,w-.45,y0+.35,y1-2.55,.34,.46,'k');const c=cos(.05),v=sin(.05),z=d+.52;screens.push({x:-4.6+v*z,y:(y0+.35+y1-2.55)/2,z:-115.2+c*z,yaw:.05,w:2*w-1.5,h:y1-y0-3.25})
  for(const e of [-1,1]){b.slab(paint('steel',0x1b2022),e*(w-.12),y0+.75,d+.42,.3,.8,.26);k.glass&&lamp(k.glass,e*(w-.12),y0+.56,d+.56,.16,.16,.03)}}
 // The roof in two steps with the clock between them.
 b.slab(paint('render',0xc9c8c0),0,y1+.02,0,2*w+2.3,.1,2*d+2.3);hip(f,{u0:-w-1.25,u1:w+1.25,o0:-d-1.25,o1:d+1.25,v:y1+.35,rise:3.9,flat:.45,tiles:maroon,trim:B,under:W,step:low?.8:.38})
 const y2=y1+3.7,q=2.0;for(const [i,t] of [0,PI/2,PI,-PI/2].entries()){const g=new Face(b,q*sin(t),0,q*cos(t),t);g.sheet(W,-q,y2,q,y2+4.1);for(const u of [-q,q-.2])g.box(B,u,u+.2,y2,y2+4.1,0,.07,'k');g.box(B,-q,q,y2+.6,y2+.8,0,.07,'k');g.box(B,-q,q,y2+3.85,y2+4.1,0,.07,'k');for(const e of [-1,1])for(const u of [-1,1]){b.bar(B,g.at(u*q*.95,y2+2.3+e*1.5,.03),g.at(u*q*.38,y2+2.3+e*.72,.03),.05,.16,false)}if(i!==2)dial(k,g,0,y2+2.3,1.25,low,paint('steel',0xc7a75a),'#1d2a30','#ffffff')}
 hip(f,{u0:-q-.6,u1:q+.6,o0:-q-.6,o1:q+.6,v:y2+4.2,rise:2.5,tiles:maroon,trim:B,under:W,step:low?.8:.38});b.pipe(P.zinc(),[[0,y2+6.6,0],[0,y2+8.0,0]],.05,6)
 // Leaves of iron bars at the way in, both open. The cart of the men who rake stands beside one of them (web/arena/real/at-work.ts).
 for(const e of [-1,1])railing({b,low} as Works,new Face(b,e*(w-1.7),0,d-.8,e*PI/2),e>0?.2:-3.4,e>0?3.4:-.2,0,0,0x1c2422,1.9,.14)
 end()
}
// ---- the terrace on the far left: brick in two steps, two white tents, a wall of boards behind ----
function terrace(s:Stage,line:Line){
 const {k,end}=works(s,61,[1536,1024]),{b,low,print,r}=k
 // Its frame: along the brick wall at the lawn from left to right, out of it to the ring.
 const A:Corner=[-43.9,-94.6],C:Corner=[-10.4,-114.2],L=hypot(C[0]-A[0],C[1]-A[1]),yaw=atan2(-(C[1]-A[1]),C[0]-A[0]),f=new Face(b,(A[0]+C[0])/2,0,(A[1]+C[1])/2,yaw),h=L/2,wall=paint('brick',brick),cap=paint('precast',0xc4b69c),pave=paint('precast',0xa98f7c)
 void line
 for(const [o0,v,o1] of [[0,1.35,-3.8],[-3.8,2.55,-16.4]] as const){const e=o0?h+4:h;f.box(wall,-e,e,0,v,o0-.36,o0,'bk');f.box(cap,-e,e,v,v+.1,o0-.44,o0+.06,'b');b.quad(pave,f.at(-e,v-.12,o0-.3),f.at(e,v-.12,o0-.3),f.at(e,v-.12,o1),f.at(-e,v-.12,o1),f.way(1,0));for(const u of [-e,e])b.leaf(wall,f.at(u,0,o0),f.at(u,0,o1),f.at(u,v,o1),f.at(u,v,o0));railing(k,f,-e+.2,e-.2,v+.08,o0-.2,0x1d2321,.95,.13)}
 for(const [u,w,p] of [[-13.4,6.2,elk],[-5.0,6.6,rail],[4.0,6.4,house],[12.6,6.2,rail]] as const){const g=print.face('terr'+p.name,512,96,words(p===rail?'STRATHLINE  STRATHLINE':p.name,p.paper,p.ink,p.face===1?'600':'800',.6));print.quad(f.at(u-w/2,.24,.03),f.at(u+w/2,.24,.03),f.at(u+w/2,1.2,.03),f.at(u-w/2,1.2,.03),g)}
 // The wall of boards. In September the whole of it is one green, three times the name: fresh print, a clear green under a grey sky as well (0369, 0680).
 const z=-17.2,Y0=2.2,Y1=10.4,U=21.4,m=paint('sheet',0xcfd3ce);f.box(m,-U,U,0,Y1,z-.5,z,'b');for(let i=0;i<=9;i++)f.box(paint('steel',0x7a8482),-U+i*2*U/9-.1,-U+i*2*U/9+.1,0,Y1-.4,z-1.4,z-.5,'')
 {const g=print.face('great',1500,280,again('ARNSBECK',3,'#157151','#e6d350','640 @ Besley,Georgia,serif',.46,true)),n=6;for(let i=0;i<n;i++){const u0=-U+2*U*i/n,u1=-U+2*U*(i+1)/n;print.quad(f.at(u0,Y0+1.0,z+.04),f.at(u1,Y0+1.0,z+.04),f.at(u1,Y1-.1,z+.04),f.at(u0,Y1-.1,z+.04),g,[i/n,(i+1)/n])}f.box(paint('steel',0xe8eae6),-U-.05,U+.05,Y1-.1,Y1+.06,z-.55,z+.1,'')}
 for(let i=0;i<9;i++){const p=f.at(-U+2.4+i*4.75,Y1,z-.3);flying(k,teams[(i*4)%teams.length],p[0],p[1],p[2],3.3,[.8,.6],1.75)}
 for(const u of [-8.6,8.6]){const p=f.at(u,2.45,-9.6);peaks(k,{x:p[0],z:p[2],yaw,long:9.4,wide:9.4,ground:p[1],eave:2.5,rise:4.6,n:1,guys:false,sides:true,colour:u<0?0xf2f3f0:0x47735f})}
 for(const u of [-10.2,8.4]){const p=f.at(u,0,.9);b.pipe(paint('steel',0xe1e4e2),[[p[0],0,p[2]],[p[0],7.9,p[2]]],.11,low?6:10,.08);for(const e of [-1,1]){b.slab(paint('steel',0x4b5455),p[0]+e*.55,8.0,p[2],.62,.34,.5);b.bar(paint('steel',0xe1e4e2),[p[0],7.8,p[2]],[p[0]+e*.6,8.15,p[2]],.06,.06,false)}}
 // Tables with green parasols on both steps, and a full house round them.
 const round_:At[]=[],shade:At[]=[],chairs:At[]=[];for(let i=0;i<(low?16:34);i++){const up=i%3>0,u=-h+1.6+(2*h-3.2)*((i*.618)%1),o=up?-5.6-9.2*r():-1.9-.8*r(),v=up?2.45:1.25;if(up&&(abs(abs(u)-8.6)<5.2&&o<-5.6))continue;const p=f.at(u,v,o);round_.push([p[0],p[1],p[2],0]);if(i%2)shade.push([p[0],p[1],p[2],r()*3,1,i%4===1?0x1d4d3b:0xe9e7dc]);for(let j=0;j<3;j++){const a=j*2.1+r()*1.2,c=f.at(u+.85*sin(a),v,o+.85*cos(a));chairs.push([c[0],c[1],c[2],yaw+a+PI]);if(r()<.86)k.person(c[0],c[1],c[2],true,yaw+(r()<.7?(r()-.5)*.7:a+PI))}}
 for(let i=0;i<(low?22:64);i++){const up=i%3>0,u=-h+.8+(2*h-1.6)*r(),p=f.at(u,up?2.45:1.25,up?-4.4-.5*r():-.7-.4*r());k.person(p[0],p[1],p[2],false,yaw+(r()-.5)*.8)}
 table(s,round_);parasol(s,shade);chair(s,chairs);end('Stand terrace')
}
const table=(s:Stage,at:readonly At[])=>stamp(s,'Round tables',b=>{b.turn(paint('steel',0x2b3532),0,0,[[0,.735],[.44,.735],[.44,.70],[0,.70]],s.low?10:18);b.pipe(paint('steel',0x2b3532),[[0,.02,0],[0,.7,0]],.03,6);b.turn(paint('steel',0x2b3532),0,0,[[.26,0],[.26,.02],[0,.04]],10)},at)
const chair=(s:Stage,at:readonly At[])=>stamp(s,'Terrace chairs',b=>{const m=paint('steel',0x232a28);b.slab(m,0,.45,0,.44,.03,.42);b.slab(m,0,.70,-.2,.44,.36,.025);for(const x of [-.2,.2])for(const z of [-.18,.18])b.pipe(m,[[x,0,z],[x,z<0?.86:.45,z]],.012,4)},at)
const parasol=(s:Stage,at:readonly At[])=>stamp(s,'Parasols',b=>{const n=8,R=1.35,c=paint('canvas',0xffffff);b.pipe(paint('timber',0xcbb58a),[[0,0,0],[0,2.62,0]],.022,6);for(let i=0;i<n;i++){const a=i*2*PI/n,e=(i+1)*2*PI/n,p=(w:number,y:number,q=R):P3=>[q*sin(w),y,q*cos(w)];b.leaf(c,p(a,2.08),p(e,2.08),[0,2.6,0],[0,2.6,0]);b.leaf(c,p(a,1.94),p(e,1.94),p(e,2.08),p(a,2.08))}},at)
// ---- Canada House: two floors on dark steel under seven white peaks ----
function canada(s:Stage,screens:NonNullable<Built['screens']>){
 const {k,end}=works(s,67,[1536,768]),{b,low,print,r}=k,yaw=-.850,f=new Face(b,57.8,0,-101.8,yaw),h=17.4,D=-13.6,steel=paint('steel',0xdfe2df),night=paint('render',0x242b2c),y1=5.0,y2=8.5,y3=11.6
 k.shades.push((x,y,z,ny)=>{const dx=x-57.8,dz=z+101.8,u=dx*cos(yaw)-dz*sin(yaw),o=dx*sin(yaw)+dz*cos(yaw);if(abs(u)>h||o>.6||o<D||y>y3)return;const e=min(.6-o,o-D+2,h-abs(u))/6;return y>y1?max(.34,.9-.5*e):ny<-.4?.3:max(.45,.95-.6*e)})
 // Below: a dark base with glass, half buried in the bank of the lawn. Two floors with balconies over it.
 f.box(night,-h,h,0,y1-.3,D,-1.6,'b');rooms(k,f,-h+.4,h-.4,2.0,2.55,-1.56,2.9,0x4a5354)
 for(const [v,o] of [[y1,.35],[y2,.1]] as const){f.box(paint('steel',0xc9cfcd),-h,h,v-.34,v,D,o,'');if(v===y2)railing(k,f,-h+.1,h-.1,v,o-.12,0xe4e7e4,1.05,.14);else{for(let i=0;i<(low?12:24);i++){const d=2*h/(low?12:24),p=f.at(-h+(i+.5)*d,v+.55,o-.08);clear(k.glass,p[0],p[1],p[2],d-.05,1.0,yaw)}f.box(steel,-h,h,v+1.07,v+1.12,o-.12,o-.04)}
  rooms(k,f,-h+.3,h-.3,v+.05,v===y1?2.95:2.85,-3.7,2.9,0x39423f)}
 f.box(night,-h,h,y1,y3-.2,D,-3.9,'b')
 for(let i=0;i<=7;i++){const u=-h+i*2*h/7;f.box(steel,u-.09,u+.09,0,y3,.08,.26,'tb');if(i<7)for(const v of [y1,y2])for(let j=0;j<(low?3:7);j++){const a=u+.5+r()*(2*h/7-1),o=-.5-2.4*r();k.person(...f.at(a,v,o),r()<.35,yaw+(r()-.5)*.9)}}
 // Seven bays of white cloth, each with a peak of its own along the front.
 {const w=2*h/7,C=paint('canvas',0xf5f5f2),in_=paint('canvas',0xc2c5c0),n=low?4:8;for(let i=0;i<7;i++){const u0=-h+i*w,F=(t:number,o:number):P3=>f.at(u0+t*w,y3+1.5*(1-abs(2*t-1)**1.35)*(1-.12*o/D)+.1,.75+(D-.95)*o);for(let j=0;j<n;j++){const t=j/n,e=(j+1)/n;for(let q=0;q<(low?1:3);q++){const a=q/(low?1:3),c=(q+1)/(low?1:3);b.quad(C,F(t,a),F(e,a),F(e,c),F(t,c));b.quad(in_,F(e,a),F(t,a),F(t,c),F(e,c))}b.leaf(C,f.at(u0+t*w,y3-.1,.75),f.at(u0+e*w,y3-.1,.75),F(e,0),F(t,0))}}}
 // What it says on it: left of the middle the place, then a screen, then the house in red between two flags.
 const board=(u:number,w:number,v:number,q:number,key:string,W:number,H:number,draw:Parameters<typeof print.face>[3])=>{const p=print.face(key,W,H,draw);print.quad(f.at(u-w/2,v-q/2,.86),f.at(u+w/2,v-q/2,.86),f.at(u+w/2,v+q/2,.86),f.at(u-w/2,v+q/2,.86),p);f.box(P.dark(),u-w/2-.04,u+w/2+.04,v-q/2-.04,v+q/2+.04,.76,.84,'')}
 board(10.1,13.2,y3-.05,1.75,'canada',1100,130,(c,W,H)=>{c.fillStyle='#c4202b';c.fillRect(0,0,W,H);c.fillStyle='#ffffff';c.fillRect(W*.055,H*.1,H*1.5,H*.8);c.fillRect(W*.945-H*1.5,H*.1,H*1.5,H*.8);for(const x of [W*.055,W*.945-H*1.5]){c.fillStyle='#c4202b';c.fillRect(x,H*.1,H*.38,H*.8);c.fillRect(x+H*1.12,H*.1,H*.38,H*.8);c.save();c.translate(x+H*.75,H*.52);c.beginPath();[[0,-26],[6,-15],[13,-18],[11,-4],[19,-10],[22,-5],[29,-6],[25,3],[28,6],[14,16],[15,21],[1.5,19],[1.5,31],[-1.5,31],[-1.5,19],[-15,21],[-14,16],[-28,6],[-25,3],[-29,-6],[-22,-5],[-19,-10],[-11,-4],[-13,-18],[-6,-15]].forEach(([a,q],i)=>i?c.lineTo(a,q):c.moveTo(a,q));c.fill();c.restore()}c.fillStyle='#fff';c.font=`700 ${H*.62}px "Barlow Condensed",sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText('CANADA HOUSE',W/2,H*.55)})
 {const p=f.at(.1,y3-.55,.95);f.box(P.dark(),-3.1,3.3,y3-2.4,y3+1.3,.55,.88,'');screens.push({x:p[0],y:p[1],z:p[2],yaw,w:6.2,h:3.49})}
 for(const [u,w,p] of [[-13,5,air],[-6.6,4.6,drill],[3.4,4.6,gas],[9.8,5,elk],[14.8,3.6,rail]] as const){const q=print.face('ch'+p.name,420,84,words(p.name,p.paper,p.ink,'800',.62));print.quad(f.at(u-w/2,y1-.95,.42),f.at(u+w/2,y1-.95,.42),f.at(u+w/2,y1-.05,.42),f.at(u-w/2,y1-.05,.42),q)}
 for(let i=0;i<8;i++){const p=f.at(-h+i*2*h/7,y3+.1,.5);flying(k,i%2?'CAN':teams[(i*7+4)%teams.length],p[0],p[1],p[2],3.0,[.7,.71],1.5,[-.05,.05])}
 // The tall white pole in the corner of the lawn.
 b.pipe(paint('steel',0xeceeec),[[42.6,0,-96.4],[42.6,17.5,-96.4]],.09,low?6:10,.05);k.fly?.({at:[42.7,17.2,-96.33],w:3.6,h:2.0,team:'CAN',dir:atan2(.54,.84),force:.58})
 end('Stand, Canada House')
 // The lawn climbs to its foot: a smooth steep bank from the corner of the ring, no wall before it.
 const [ax,az]=corner,out:Corner=[.71,-.70],way:Corner=[.70,.71];mound(s.root,turfed('foothills',{as:'calgary',wild:.05,mown:0,bare:0x7d7352}),{x0:30,x1:72,z0:-122,z1:-80,nx:low?26:60,nz:low?26:60,name:'Bank before Canada House',h:(x,z)=>{const d=(x-ax)*out[0]+(z-az)*out[1],u=(x-ax)*way[0]+(z-az)*way[1];if(d<-.3||d>11.5||u<-9||u>30)return -.6;const e=min(1,max(0,(u+9)/9))*min(1,max(0,(30-u)/5)),q=min(1,max(0,d/7.4));return 2.75*q*q*(3-2*q)*e*e*(3-2*e)-.03}})
}
const corner:Corner=[37.5,-109.6]
// ---- the right: a bank of lawn, a walk of pavers, steps of concrete, and over them the balcony of the boxes ----
const walk=2.5
function right(s:Stage){
 const half=39.5,y=walk+.35,up=.40,back=.86,rows=9,top=y+(rows-1)*up,z0=-.5,z1=z0-(rows-.5)*back,fl=7.4,roofAt=arch([13.0,-4.0],[15.1,-11.2],[11.8,-16.4]),head=(z:number)=>roofAt(max(0,min(1,(-4-z)/12.4)))[0]
 const open=shelter([12.5,-4.2],[1.6,0],-16,half,(_,z)=>head(z)),{k,end,root}=rise(s,spot(s,69.3,-46.5,-PI/2),(x,Y,z,a,c,d)=>Y<fl-.2&&z<-6.4?.52+.1*max(0,z+9):open(x,Y,z,a,c,d),37,.55),{b,low,print,r}=k,steel=paint('steel',0x4d4f4c),conc=paint('concrete',0x9db0aa),pink=paint('steel',0xb39f93)
 bank(k,{x0:-half,x1:half,y,z:z0,rows,up,back,blocks:12,pitch:.55,aisle:1.25,full:.96,foot:walk-.05,seat:()=>0x202a2c,step:conc,wall:paint('concrete',0x6f8f86)})
 // The walk under the balcony: a black railing, people who stand, dark doors to the kitchens.
 b.slab(P.concrete(),0,top-.1,(z1-15.8)/2,2*half,.2,15.8+z1);railing({b,low} as Works,new Face(b,0,0,z1),-half,half,top,-.12,0x1a1f1e,1.05,.13);b.quad(paint('render',0x3b4a44),[-half,top,-12.4],[half,top,-12.4],[half,fl-.3,-12.4],[-half,fl-.3,-12.4])
 for(let i=0;i<(low?24:74);i++)k.person(-half+1+(2*half-2)*r(),top,z1-.5-1.9*r(),false,(r()-.5)*.8)
 // The balcony: boxes of ten seats in three steps, glass at the edge, slanting white walls between them.
 const o0=-6.3,n=30,w=2*half/n;b.slab(P.concrete(),0,fl-.14,(o0-12.2)/2,2*half,.28,12.2+o0,'');b.slab(pink,0,fl-.12,o0+.06,2*half,.44,.14,'');b.slab(paint('fibre',0x22292a),0,fl-.32,(o0-12)/2,2*half,.02,5.6)
 for(let i=0;i<=n;i++){const x=-half+i*w;b.slab(pink,x,fl+.5,o0+.02,.09,1.25,.1,'b');const A:P3=[x,fl,o0-.2],B:P3=[x,fl+1.2,-10.6],C:P3=[x,fl+2.5,-10.6],D:P3=[x,fl+1.05,o0-.2];if(i>0&&i<n)b.leaf(paint('fibre',0xd2d8d6),A,B,C,D);b.slab(steel,x,(top+fl)/2-.1,-6.9,.2,fl-top-.2,.2,'tb');if(i%2===0){b.slab(steel,x,(fl+head(-10.8))/2,-10.8,.16,head(-10.8)-fl,.16,'tb')}}
 for(let i=0;i<n;i++){const x=-half+(i+.5)*w;clear(k.glass,x,fl+.62,o0+.02,w-.12,.98);for(let j=0;j<3;j++){const Y=fl+j*.42,z=o0-.95-j*1.12;if(j)b.slab(P.concrete(),x,Y-.21,z-.1,w-.04,.42,1.14,'bk');for(let q=0;q<4;q++){const u=x+(q-1.5)*.56;k.seats.push([u,Y,z,0,0x1d2628,open(u,Y+.6,z,0,1,0)]);if(r()<.90&&(!low||q%2===0))k.person(u,Y,z+.04,true)}}}
 // Behind the boxes a wall of cream frames and glass, the lights already on.
 lounge(k,{x0:-half,x1:half,y:fl+1.15,h:2.75,z:-11.0,bay:2.0,frame:'timber',colour:0xd9d4c2,deep:3.2})
 // The roof: red ribbed sheet that bends down to both sides, brackets under its edge, lamps, a flag from every other post.
 const roof=stadiumRoof(k,{x0:-half-.9,x1:half+.9,line:roofAt,girders:16,depth:t=>.2+.3*sin(PI*min(1,.1+t)),steel:0x4d4f4c,top:0xa8412c,cover:'tile',under:0xa9a79c,trim:0x5d5a54,columns:[{z:-10.8,floor:fl,every:5.3,r:.09,head:'plain'}],purlins:9,lamps:2,lit:s.night||s.evening})
 for(let i=0;i<15;i++){const x=-half+2.7+i*5.27;if(!low){b.slab(paint('steel',0x2d3432),x,roof.L(.03,.6)[0],-3.9,.5,.3,.34);glow(s,k,x,roof.L(.03,.6)[0]-.17,-3.85,.4,.03,.26)}if(i%2===0)flying(k,teams[(i*5+6)%teams.length],x+1.2,fl+2.9,o0+2.0,3.0,[.96,-.28],1.6,[0,.28])}
 for(const x of [-half+9,-13,13,half-9])array(k,x,roof.L(.05,.9)[0],-4.6,0,6)
 // The back: cream boards, a porch with a gable where the public comes in.
 {const m=paint('render',0xcfc6b0),B=new Face(b,0,0,-15.6,PI);B.sheet(m,-half,0,half,11.2);for(let i=0;i<20;i++){B.box(paint('timber',beam),-half+i*2*half/19-.12,-half+i*2*half/19+.12,0,11.2,0,.09,'kb')}rooms(k,B,-half+1,half-1,6.4,2.2,.05,2.6,0x39423f);const g=new Face(b,.6,0,-24.0,PI);g.box(m,-4.4,4.4,0,6.2,-8.4,0,'b');gable(g,{u0:-4.4,u1:4.4,v:6.2,rise:3.6,deep:8.4,over:.8,tiles:roofs(),trim:paint('timber',beam),wall:paint('render',plaster),step:low?.8:.4});rooms(k,g,-3,3,.1,3.1,.05,1.5,0x39423f)}
 for(const e of [-1,1]){flank(b,e*half,e,[[.0,y+.3],[z0,y+.4],[z1,top+.4],[z1-.02,top]],-15.6,paint('concrete',0x8fa39c));const x=e*(half+.1),m=paint('render',0xcfc6b0);b.leaf(m,[x,top,-10.4],[x,top,-15.6],[x,head(-15.6),-15.6],[x,head(-10.4),-10.4])}
 {const f=print.face('section',64,64,words('81','#22312c','#eceee9','800',.6));for(let i=0;i<6;i++)print.board(-half+7+i*13,top+1.9,-12.36,.7,.7,f)}
 // The walk in front, laid in rose pavers, with a railing on the side of the lawn.
 b.slab(paint('precast',0xb79a92),0,walk-.1,2.0,2*half+3,.2,4.0,'b');for(const e of [0,1,2,3,4])if(!low)b.slab(paint('precast',0x9f857f),0,walk+.004,.6+e*.8,2*half+3,.004,.05,'b')
 for(let i=0;i<4;i++){const a=-half-1+i*(2*half+2)/4,c=a+(2*half+2)/4-2.4;railing({b,low} as Works,new Face(b,0,0,3.9),a,c,walk,0,0x1a1f1e,1.0,.5)}
 for(let i=0;i<(low?16:54);i++)k.person(-half+1+(2*half-2)*r(),walk,.9+2.4*r(),false,r()*6.28)
 b.slab(paint('steel',0xd8a72c),-half+12,walk+.55,1.3,1.3,1.0,.8);shells(root,k.seats,low);end()
}
// The bank itself with everybody on it: rugs, low chairs, cool boxes, and a path of concrete with steps down the middle.
function slope(s:Stage){
 const X0=53.9,X1=65.3,Z0=-87.5,Z1=-8.5,H=(x:number,z:number)=>{const t=max(0,min(1,(x-X0)/(X1-X0-.6))),e=min(1,min(z-Z0,Z1-z)/2.2);return x<X0-.4||z<Z0-1||z>Z1+1?-.5:.35*max(0,e)+(walk-.41)*(t*(1.35-.35*t))*max(0,e)+.03}
 mound(s.root,turfed('foothills',{as:'calgary',wild:.15,mown:0,bare:0x7d7352}),{x0:X0-.8,x1:X1,z0:Z0-1.5,z1:Z1+1.5,nx:s.low?8:16,nz:s.low?30:70,h:H,name:'Bank with rugs'})
 const {k,end}=works(s,71,[256,256]),{b,low,r}=k,tints=[0x3a4d63,0x74423c,0x4c6049,0xa3976e,0x57505f,0xb5b0a0,0x35484b,0x8f6547,0x737c80]
 const taken:[number,number][]=[];for(let i=0,n=low?46:150;i<n;i++){
  const x=X0+1.4+(X1-X0-2.6)*((i*.755)%1)+.4*(r()-.5),z=Z0+3+(Z1-Z0-6)*((i*.5698)%1)+.6*(r()-.5);if(abs(z+50)<2.4||abs(z+38)<6&&x<58.6)continue;const v=H(x,z),e=H(x+.9,z),a=-PI/2+(r()-.5)*.5,w=.62+.2*r(),l=.8+.2*r(),tilt=(e-v)/.9;taken.push([x,z])
  if(r()<.7){const q=(u:number,d:number):P3=>{const X=x+u*cos(a)+d*sin(a),Z=z-u*sin(a)+d*cos(a);return [X,v+(X-x)*tilt+.022,Z]};b.quad(paint('canvas',tints[floor(r()*tints.length)]),q(-w,l),q(w,l),q(w,-l),q(-w,-l));for(let j=0,m=1+floor(r()*2.6);j<m;j++){const u=(j-(m-1)/2)*.62,p=q(u,-.1);k.person(p[0],p[1]-.01,p[2],true,a+(r()-.5)*.6,undefined,max(0,tilt))}if(r()<.3){const p=q(w*.7,-l*.6);b.slab(paint('fibre',[0x3c5878,0x8f3f39,0xd6d5cc,0x6b6f6c][floor(r()*4)]),p[0],p[1]+.18,p[2],.44,.30,.30)}}
  else{const m=paint('canvas',tints[floor(r()*tints.length)]),q=(u:number,h:number,d:number):P3=>[x+u*cos(a)+d*sin(a),v+h,z-u*sin(a)+d*cos(a)];b.leaf(m,q(-.27,.30,.24),q(.27,.30,.24),q(.27,.28,-.2),q(-.27,.28,-.2));b.leaf(m,q(-.27,.28,-.2),q(.27,.28,-.2),q(.27,.85,-.34),q(-.27,.85,-.34));for(const u of [-.27,.27])b.pipe(P.zinc(),[q(u,0,.24),q(u,.5,-.24)],.012,4);k.person(x,v-.15,z,true,a)}}
 // On the Sunday of the Masters nobody finds a rug's width of grass here: they sit knee to back from the boards to the walk,
 // in rows that nobody drew, a little thinner towards the top.
 for(let j=0,m=low?6:12;j<m;j++)for(let z=Z0+2.2+r()*.5;z<Z1-2;z+=(low?1.7:.60)+.22*r()){
  const x=X0+1.05+(X1-X0-2.3)*(j+.5)/m+.34*sin(z*.31+j*2.3)+.3*(r()-.5);if(r()>.90-.16*j/m-.10*max(0,sin(z*.23+j*.4))||abs(z+50)<1.9||abs(z+38)<5.9&&x<58.4||taken.some(([X,Z])=>abs(X-x)<.75&&abs(Z-z)<.8))continue
  k.person(x,H(x,z)-.01,z,true,-PI/2+(r()-.5)*.7,undefined,max(0,H(x+.5,z)-H(x-.5,z)))}
 // The path with its two flights, and a deck for the cameras half way up.
 {const m=paint('concrete',0xb3aea2);for(let i=0;i<12;i++){const x=X0+.3+i*(X1-X0-.5)/12,v=.3+(walk-.3)*(i+1)/12;b.slab(m,x+.45,v/2-.2,-50,(X1-X0)/12+.02,v+.4,2.6,'b')}for(const e of [-1.35,1.35])b.pipe(paint('steel',0x1a1f1e),[[X0+.3,.95,-50+e],[X1-.3,walk+.95,-50+e]],.026,6)}
 deck(k,new Face(b,56.3,0,-38,-PI/2),{u0:-5.2,u1:5.2,o0:-1.7,o1:1.7,h:1.55,wall:0x8a7b62,rail:'flbr',railColour:0x2b2a26});for(let i=0;i<4;i++)k.person(56.3-.4*(i%2),1.55,-41.5+i*2.4,false,-PI/2);for(const z of [-40.6,-36]){b.pipe(P.dark(),[[55.5,1.55,z],[55.5,2.7,z]],.05,6);b.slab(P.dark(),55.4,2.85,z,.75,.34,.3)}
 end('Bank public')
}
// ---- the clubhouses: half-timber and brown tiles, two floors of glass that look into the ring ----
function clubs(s:Stage){
 looksOver(-51,-108,53,58)
 const {k,end}=works(s,73,[1024,512]),{b,low,print,r}=k,B=paint('timber',beam),stone_=paint('render',plaster),wall=paint('brick',brick),R=roofs(),step=low?.9:.42
 // One: the great hall at the end of the grandstand, its long side to the lawn (0224, 0185, 0183). Three floors: glass behind a low white sill, a
 // terrace set back under the house, and above it one long band of dark glass between brown posts, white boards below it. Its first five metres are
 // the box of the television, which stands forward and has a front of its own up into the roof.
 {const yaw=-2.228,f=new Face(b,55.2,0,8.9,yaw),h=16.2,D=-13.6,W=paint('timber',0xf3eee4),post=paint('timber',0x3b2d26),deck=paint('precast',0x8d8a82),U=(i:number)=>-11.25+3.92*i,dim=paint('render',0x3a3632)
  f.box(stone_,-h,h,0,10.0,D,-2.3,'b');f.box(wall,-h-.05,h+.05,0,1.0,D-.05,-2.25,'b')
  // Below: the bar behind its low wall.
  f.box(W,U(0),h,0,.95,-1.6,-1.42,'b');rooms(k,f,U(0)+.05,h-.05,.98,2.05,-1.5,1.96,0x3b2d26,.10);
  // The terrace: a deck with a pale edge, dark rooms behind it, a rail, and people with a glass in their hands.
  f.box(deck,U(0),h,3.12,3.42,-2.3,.95,'');f.box(post,U(0),h,3.0,3.12,.80,.97,'k');rooms(k,f,U(0)+.1,U(6)-.1,3.45,2.7,-2.24,1.96,0x3b2d26,.10,mirror);f.box(dim,U(0),h,6.12,6.30,-2.3,.0,'k');railing(k,f,U(0)+.1,U(6),3.42,.86,0x2a211c,1.02,.13)
  for(let i=0;i<(low?12:36);i++){const u=U(0)+.6+(U(6)-U(0)-1.2)*r();k.person(...f.at(u,3.42,.45-1.9*r()**1.6),r()<.15,yaw+(r()-.5)*.8)}
  // The last bay is closed: a strip of windows with boards below it.
  f.box(stone_,U(6),h,3.42,6.3,-2.3,-.04,'b');f.boards(W,U(6)+.1,h,3.45,4.75,-.02,.20);f.boards(W,U(6)+.1,h,5.95,6.3,-.02,.20);rooms(k,f,U(6)+.15,h-.1,4.8,1.12,.02,.98,0x3b2d26,.09,mirror)
  // Above: seven bays.
  f.box(stone_,U(0),h,6.3,10.0,-2.3,-.04,'k');f.box(post,U(0),h,6.24,6.42,-.04,.16,'k');f.boards(W,U(0),h,6.42,7.42,.0,.20);f.box(post,U(0),h,7.42,7.54,-.04,.14,'k');rooms(k,f,U(0)+.12,h-.12,7.54,2.34,.02,3.92,0x3b2d26,.30,mirror)
  for(let i=0;i<=7;i++){const u=U(i)+(i?i<7?0:-.15:.15);f.box(post,u-.17,u+.17,3.42,10.0,-.04,.24,'b');f.box(post,u-.12,u+.12,0,3.0,.62,.86,'b')}
  // The name of the house on the boards, our bay over his fence between the two words.
  for(const [i,t] of [[2,'SPRUCE'],[4,'MEADOWS']] as const){const q=print.face('hall'+t,320,84,western(t,'#efeae0','#2f2723',.62)),u=U(i)+1.96;print.quad(f.at(u-1.6,6.50,.05),f.at(u+1.6,6.50,.05),f.at(u+1.6,7.34,.05),f.at(u-1.6,7.34,.05),q)}
  {const q=print.face('hallbay',120,84,jumping('#efeae0','#2f2723')),u=U(3)+1.96;print.quad(f.at(u-.6,6.50,.05),f.at(u+.6,6.50,.05),f.at(u+.6,7.34,.05),f.at(u-.6,7.34,.05),q)}
  // Fans of bunting on the rail, one against the next, as they hang there in September: five rings from the red heart to the red hem,
  // gathered at the rail and open below. The wind has turned a pleat over here and there, and no two hang equally deep.
  if(!low)for(let i=0;i<10;i++){const w=lot([i*3+1,7,2],6),v=lot([i*5+2,3,9],6),u=U(0)+1.3+i*2.36+.10*(v-.5),n=12,deep=.80+.12*w,tilt=.05*(v-.5);
   const p=(R:number,j:number):P3=>{const t=j/n,a=PI*t,hem=R>.9?.035*cos(j*2.1+w*9):0;return f.at(u-R*cos(a),4.42-(R+hem)*deep*sin(a)*(1+.10*sin(a))+tilt*R*cos(a),.94+R*(.06*(j%2)+.03*sin(j*1.7+v*7))+.05*R*sin(a))};
   for(const [R0,R1,c] of [[.94,1.15,0xb02a33],[.73,.94,0xeceae4],[.47,.73,0x2b3a6b],[.23,.47,0xeceae4],[0,.23,0xb02a33]] as const){const m=paint('canvas',c);for(let j=0;j<n;j++)b.leaf(m,p(R1,j),p(R1,j+1),p(R0,j+1),p(R0,j))}
   // A small flag on a stick now and then, hanging straight down.
   if(v>.62){const x=u+1.18,W_=paint('canvas',0xeceae4),R_=paint('canvas',0xb02a33);for(let q=0;q<3;q++){const y1=4.62-q*.20,y0=y1-.20,d=.03*sin(q*2.2+w*5);b.leaf(q===1?W_:R_,f.at(x-.13+d,y0-.02,1.03),f.at(x+.12+d,y0,1.08),f.at(x+.12,y1,1.06),f.at(x-.13,y1-.02,1.05))}}}
  // The box of the television: boards at its side and over it, a loggia with a sheet of glass before it, and below it a board with the horse of the place.
  {const a=-h,c=U(0),o=1.0,G=(u:number)=>12.0-.0*u;f.box(stone_,a,c,6.3,7.3,-2.3,o,'');f.boards(W,a,c,6.34,7.26,o+.01,.20);f.box(deck,a,c,7.26,7.36,-2.3,o+.06,'');f.box(dim,a,c,7.36,9.9,-2.3,-2.2,'k');rooms(k,f,a+.3,c-.2,7.4,2.3,-2.16,1.5,0x3b2d26,.10,mirror);f.box(dim,a,c,9.72,9.84,-2.3,o,'t')
   for(const u of [a,c-.16])f.box(stone_,u,u+.16,7.36,9.9,-2.3,o,'');f.box(post,a-.02,a+.2,0,12.0,o-.02,o+.16,'b');f.box(post,c-.2,c+.02,3.0,9.8,o-.02,o+.16,'b')
   f.box(stone_,a,c+.55,9.84,G(0),-4.4,o,'b');f.boards(W,a+.1,c+.45,9.86,11.94,o+.01,.20);{const ry=9.95+4.9+.10,mid=(D+.15)/2,l=a-.22,q=c+.78;f.box(post,l,q,11.98,12.12,o-.1,o+.26,'');courses(b,R,f.at(l,12.12,o+.34),f.at(q,12.12,o+.34),f.at(q,ry,mid),f.at(l,ry,mid),step);
    for(const [u,e] of [[a,0],[c+.55,1]] as const){const A=f.at(u,9.9,o),B_=f.at(u,12.0,o),C_=f.at(u,ry-.08,mid),E_=f.at(u,9.9,mid);if(e)b.quad(W,A,E_,C_,B_);else b.quad(W,E_,A,B_,C_);b.bar(post,f.at(u+(e?.16:-.16),12.02,o+.3),f.at(u+(e?.16:-.16),ry-.06,mid),.16,.20,false)}}b.bar(W,f.at(c+.55,9.9,o+.06),f.at(c+.55,12.0,o+.06),.10,.12,false)
   const q=print.face('halltv',300,92,(g,X,Y)=>{g.fillStyle='#efeae0';g.fillRect(0,0,X,Y);g.fillStyle='#2f2723';g.textAlign='center';g.textBaseline='middle';g.font=`800 ${Y*.36}px Besley,Georgia,serif`;g.fillText('SPRUCE MEADOWS',X/2,Y*.30,X*.94);g.fillText('TELEVISION',X/2,Y*.74,X*.62)});print.quad(f.at(a+.7,10.0,o+.06),f.at(c-.3,10.0,o+.06),f.at(c-.3,11.2,o+.06),f.at(a+.7,11.2,o+.06),q)
   for(let i=0;i<3;i++){const u0=a+.3+i*(c-a-.5)/3;clear(k.glass,...f.at(u0+(c-a-.5)/6,7.92,o-.02),(c-a-.5)/3-.05,1.05,yaw)}f.box(P.zinc(),a+.2,c-.2,8.46,8.51,o-.06,o,'');for(let i=0;i<2;i++)k.person(...f.at(a+1.3+2.2*i,7.36,.2-.5*r()),false,yaw+(r()-.5)*.5)
   f.box(wall,a-.05,c,0,3.0,-2.3,-.2,'b');f.box(stone_,a,c,3.0,6.3,-2.3,-.2,'b');for(const u of [a+.4,c-.3])f.box(post,u-.14,u+.14,0,6.3,.5,.78,'b')
   const pic=print.face('hallhorse',256,182,jumping('#e9e6dd','#4a433c'));f.box(W,a+1.45,c+1.85,3.42,6.75,1.12,1.22,'');print.quad(f.at(a+1.5,3.46,1.235),f.at(c+1.8,3.46,1.235),f.at(c+1.8,6.70,1.235),f.at(a+1.5,6.70,1.235),pic);const web=print.face('hallname',500,56,western('SPRUCE MEADOWS','#0f4a33','#f1efe8',.70));f.box(paint('steel',green),a+1.1,c+2.2,2.62,3.36,1.12,1.22,'');print.quad(f.at(a+1.15,2.65,1.235),f.at(c+2.15,2.65,1.235),f.at(c+2.15,3.33,1.235),f.at(a+1.15,3.33,1.235),web)
   // A stair of green boards comes down beside it to the lawn.
   const g=f.turned(a-.9,0,2.2,-PI/2);for(let j=0;j<(low?6:14);j++){const t=j/(low?6:14),w=3.1*(1-t);f.box(paint('timber',0x2f5a47),a-.6-4.6*t,a-.6-4.6*(t-(low?1/6:1/14))-.0,w-.09,w,1.3,2.5,'k')}void g;for(const q of [1.3,2.5]){const R=(t:number,y:number)=>f.at(a-.6-4.6*t,3.1*(1-t)+y,q);for(const y of [.35,.68,1.02])b.bar(paint('timber',0x2f5a47),R(0,y),R(1,y),.05,.12,false);for(let j=0;j<=4;j++)b.bar(paint('timber',0x2f5a47),R(j/4,-.1),R(j/4,1.06),.09,.09,false)}}
  // The roof: red tiles from end to end, hipped, and lower on the side of the television box.
  hip(f,{u0:-h-2.1,u1:h+.8,o0:D-1.1,o1:1.25,v:9.95,rise:4.9,flat:.0,tiles:R,trim:B,under:paint('timber',0x8a7358),step})
  for(const [t,w] of [[PI/2,1],[-PI/2,-1]] as const){const g=new Face(b,...f.at(w*h,0,(D-2.3)/2),yaw+t),a=-(D+2.3)/2;g.sheet(wall,-a,0,a,4.4,.03);g.boards(W,-a,a,4.4,9.9,.02,.22);for(const v of [4.4,6.9])g.box(post,-a,a,v,v+.2,0,.10,'k');for(const i of [0,2])rooms(k,g,-a+i*a/1.5+.5,-a+(i+1)*a/1.5-.5,7.5,1.8,.10,1.4,beam,.12,mirror)}
  // Between this house and the next a bridge of two floors, a passage under it, its own low roof.
  f.box(stone_,h,h+4.9,3.3,9.6,D+2,-3.6,'');f.box(dim,h,h+4.9,3.1,3.3,D+2,-3.4,'');for(const [v,q] of [[7.3,2.2],[4.4,2.0]] as const){rooms(k,f,h+.2,h+4.7,v,q,-3.57,2.25,0x3b2d26,.16,mirror);f.boards(W,h,h+4.9,v-1.0,v-.05,-3.58,.20)}hip(f,{u0:h-1.6,u1:h+6.2,o0:D+1,o1:-2.6,v:9.6,rise:2.4,flat:.35,tiles:R,trim:B,under:paint('timber',0x8a7358),step})
  const p=f.at(h-2,0,-8.4);b.slab(wall,p[0],12.9,p[2],1.15,2.5,.95,'b');b.slab(P.precast(),p[0],14.2,p[2],1.4,.16,1.2)}
 // Before it no stand: a strip of lawn. Along the glass a hedge that is cut by eye, taller where nobody has to look over it, with rounder shrubs grown into it.
 {const f=new Face(b,55.2,0,8.9,-2.228),g=garden(s.site,low,11),run=(u0:number,u1:number,o:number,h:number)=>{const n=max(4,round((u1-u0)*1.6));g.bank(Array.from({length:n+1},(_,i)=>{const u=u0+(u1-u0)*i/n,p=f.at(u,0,o+.10*sin(u*1.7));return [p[0],p[2],0,1.05+.14*sin(u*2.3+1),h+.10*sin(u*1.1)+.05*sin(u*3.7)] as const}),{soft:.25,gap:2.2,tint:0xc9cf9e})}
  run(-7.6,2.4,2.3,1.18);run(4.6,14.8,1.95,1.32);for(const [u,o,r,h] of [[-9.4,2.6,.8,1.5],[2.9,2.6,.7,1.7],[4.2,2.4,.62,1.2],[9.1,2.1,.8,1.75],[15.3,2.0,.75,1.6]])g.dome(...((p:P3)=>[p[0],p[2]] as const)(f.at(u,0,o)),r,h,{tint:0xb9c48c});g.end(s.root)
  for(let i=0;i<(low?4:11);i++){const u=-14+27*((i*.618+.1*r())%1),o=3.5+.6*r();if(u<8)k.person(...f.at(u,0,o),false,-2.228+(r()-.5)*2.4)}}
 bleacher(k,{x:18.6,z:55.2,yaw:-2.26,long:12.6,rows:7,first:.9,up:.36,back:.78,blocks:2,seat:()=>0x25312f,full:.97,rail:0x9aa2a2})
 // Two: the restaurant behind the long white awning.
 {const yaw=-2.2144,f=new Face(b,37.8,0,38.6,yaw),h=13.4,D=-10.6
  f.box(stone_,-h,h,0,8.9,D,0,'b');f.box(wall,-h-.05,h+.05,0,.9,D-.05,.05,'b');for(const [v,q,w] of [[3.0,2.2,.42],[6.2,2.4,1.0]] as const){rooms(k,f,-h+.5,h-.5,v,q,.03,3.8,0x4c3b31,.24,mirror);f.box(stone_,-h,h,v-w,v-.04,.0,.12,'k');for(let i=0;i<=7;i++)f.box(paint('steel',0x4c3b31),-h+.5+i*(2*h-1)/7-.12,-h+.5+i*(2*h-1)/7+.12,v-w,v,.10,.15,'tb')}
  // The name of the place on the band between the floors, in brown letters on boards of its own.
  for(const [u,w,t] of [[-6.6,3.3,'SPRUCE'],[5.4,3.3,'MEADOWS']] as const){const q=print.face('club'+t,360,84,(c,W,H)=>{c.fillStyle='#e9e6da';c.fillRect(0,0,W,H);c.strokeStyle='#8d8371';c.lineWidth=3;c.strokeRect(2,2,W-4,H-4);c.fillStyle='#3a2a20';c.textAlign='center';c.textBaseline='middle';c.font=`800 ${H*.60}px Besley,Georgia,serif`;c.fillText(t,W/2,H*.54)});print.quad(f.at(u-w/2,5.32,.17),f.at(u+w/2,5.32,.17),f.at(u+w/2,6.06,.17),f.at(u-w/2,6.06,.17),q)}f.box(B,-h,h,8.6,8.9,0,.16,'k');rooms(k,f,-h+.8,h-.8,.5,2.1,.03,2.6,beam,.16,mirror)
  // A low roof runs all round over the glass, and out of it rise two broad ones with their gables to the lawn: the one at the near end comes down over the end wall.
  hip(f,{u0:-h-1.2,u1:h+1.2,o0:D-1.1,o1:1.3,v:8.9,rise:1.7,flat:.62,tiles:R,trim:B,under:paint('timber',0x8a7358),step})
  for(const [t,w] of [[PI/2,1],[-PI/2,-1]] as const){const g=new Face(b,...f.at(w*h,0,D/2),yaw+t),a=-D/2;timbered(g,-a,a,2.7,8.8,{posts:3,cross:[1],o:.03});for(const i of [0,2])for(const v of [3.2,6.1])rooms(k,g,-a+i*a/1.5+.35,-a+(i+1)*a/1.5-.35,v,2.2,.10,1.3,beam,.12,mirror);g.sheet(wall,-a,0,a,2.7,.03)}
  // The upper deck of the press between two gables.
  for(const [u,w,up,deep] of [[-7.6,5.2,4.4,9.6],[h-6.2,6.4,5.3,10.9]] as const){const g=new Face(b,...f.at(u,0,-.5),yaw);g.box(stone_,-w+.7,w-.7,8.9,10.3,-deep+.8,0,'bk');gable(g,{u0:-w-.3,u1:w+.3,v:9.5-.3*up/w,rise:up+.3*up/w,deep,over:.45,tiles:R,trim:B,wall:stone_,step})
   rooms(k,g,-w*.52,w*.52,9.9,1.8,.05,1.15,beam,.12,mirror);for(const e of [-1,0,1])g.box(B,e*w*.56-.11,e*w*.56+.11,9.5,9.5+up*(e?.42:.97),.02,.14,'kb');{const q=w*(up-2.4)/up;g.box(B,-q,q,11.75,11.98,.02,.13,'k')}for(const e of [-1,1])b.bar(B,g.at(e*w,9.36,.03),g.at(0,9.36+up,.03),.08,.36,false);for(const e of [-1,1])b.bar(B,g.at(e*w*.5,12.0,.09),g.at(0,9.5+up-.5,.09),.10,.17,false)
   // Its back is hipped, so that from the terrace behind the end one sees a long slope and no wall.
   const A=(q:number,v:number,o:number)=>g.at(q,v,o);b.quad(stone_,A(-w,9.4,-deep),A(w,9.4,-deep),A(w*.2,9.5+up*.8,-deep),A(-w*.2,9.5+up*.8,-deep),g.way(0,0,-1))}
  // The box of the speaker between the gables: blue glass from the floor to the lid with the sky in it, bars of black steel (calgary-around 0151).
  {const bar=paint('steel',0x23292d),blue=[0x7d9fb4,0x7294aa,0x89abc0].map(c=>paint('mirror',c)),V0=10.4,V1=13.6,lean=(v:number)=>-2.2-.06*(v-V0)/(V1-V0);f.box(bar,-3.6,2.6,V0,V1,-5.8,-2.7,'bflr');f.box(bar,-3.75,2.75,V1,V1+.18,-5.95,-1.85,'');f.box(bar,-3.7,2.7,V0-.12,V0+.06,-5.9,-2.5,'')
   for(let j=0;j<2;j++){const v=j?V0+2.15:V0+.06,w=j?V1:V0+2.1;for(let i=0;i<5;i++){const a=-3.6+i*1.24,c=a+1.24;b.quad(blue[(i*2+j)%3],f.at(a,v,lean(v)),f.at(c,v,lean(v)),f.at(c,w,lean(w)),f.at(a,w,lean(w)))}
    for(const e of [-1,1]){const u=e<0?-3.6:2.6;for(let i=0;i<3;i++){const p=-5.8+i*1.06,q=p+1.06,o0=(o:number,v:number)=>i===2&&o>-3?lean(v):o,A=f.at(u,v,o0(p,v)),B=f.at(u,v,o0(q,v)),C=f.at(u,w,o0(q,w)),D=f.at(u,w,o0(p,w));b.quad(blue[(i+j)%3],...(e>0?[B,A,D,C]:[A,B,C,D]) as [P3,P3,P3,P3])}}}
   for(let i=0;i<=5;i++)b.bar(bar,f.at(-3.6+i*1.24,V0,lean(V0)+.02),f.at(-3.6+i*1.24,V1,lean(V1)+.02),.07,.09,false);b.bar(bar,f.at(-3.6,V0+2.12,lean(V0+2.12)+.02),f.at(2.6,V0+2.12,lean(V0+2.12)+.02),.08,.08,false)
   for(const u of [-3.62,2.62]){for(let i=0;i<3;i++)f.box(bar,u-.03,u+.03,V0,V1,-5.83+i*1.06,-5.76+i*1.06,'tb');f.box(bar,u-.03,u+.03,V0+2.08,V0+2.16,-5.8,-2.2,'')}
   b.pipe(P.zinc(),[f.at(1.2,V1+.18,-4.4),f.at(1.2,V1+3.4,-4.4)],.03,5);b.turn(paint('fibre',0xdcdcd6),...((q:P3)=>[q[0],q[2]] as [number,number])(f.at(-1.4,0,-4.2)),[[.62,V1+.18],[.62,V1+.5],[.52,V1+.86],[.28,V1+1.1],[.02,V1+1.18]],low?8:14)}
  // The awning: cloth on frames, two metres twenty at the wall, twice as high at the house.
  const C=paint('canvas',0xb4b3ad),un=paint('canvas',0xa9aca8),a=16.2,n=low?8:32,F=(t:number,o:number):P3=>f.at(-a+2*a*t,3.9-1.25*o-.05*sin(PI*min(1,o))-.075*abs(sin(PI*t*8))*(.5+.5*o),1.0+5.6*o);for(let i=0;i<n;i++)for(let j=0;j<2;j++){const t=i/n,e=(i+1)/n,o=j/2,q=(j+1)/2;b.quad(C,F(t,q),F(e,q),F(e,o),F(t,o));b.quad(un,F(e,q),F(t,q),F(t,o),F(e,o))}
  // Over every frame the cloth is sewn and rubbed grey.
  for(let i=0;i<=16;i++){const t=i/16,p=F(t,0),q=F(t,.5),e=F(t,1),up=(v:P3):P3=>[v[0],v[1]+.012,v[2]],m=paint('canvas',i%2?0x74766f:0x62645f);b.bar(m,up(p),up(q),.05,.012,false);b.bar(m,up(q),up(e),.05,.012,false)}
  for(let i=0;i<n*2;i++){const t=i/n/2,e=(i+1)/n/2,g=(v:P3,d:number):P3=>[v[0],v[1]-d,v[2]];b.leaf(C,g(F(t,1),.26),g(F(e,1),i%2?.26:.34),F(e,1),F(t,1))}for(let i=0;i<=8;i++){const u=-a+.2+i*(2*a-.4)/8;f.box(paint('steel',0x4a3a30),u-.05,u+.05,0,2.6,6.3,6.4,'tb')}
  k.shades.push((x,y,z)=>{const dx=x-37.8,dz=z-38.6,u=dx*cos(yaw)-dz*sin(yaw),o=dx*sin(yaw)+dz*cos(yaw);return y<3.4&&abs(u)<a&&o>.2&&o<6.8?.42+.35*max(0,(o-3)/3.8):undefined})
  const t:At[]=[],c:At[]=[];for(let i=0;i<(low?12:26);i++){const u=-a+1.6+(2*a-3.2)*(i+.5)/(low?12:26),o=2.2+3.4*((i*.618)%1),p=f.at(u,.25,o);t.push([p[0],p[1],p[2]]);for(let j=0;j<3;j++){const w=j*2.1+i,q=f.at(u+.8*sin(w),.25,o+.8*cos(w));c.push([q[0],q[1],q[2],yaw+w+PI]);k.person(q[0],q[1],q[2],true,yaw+(r()<.7?(r()-.5)*.8:w+PI))}}table(s,t);chair(s,c);f.box(paint('precast',0xa98f7c),-a-.4,a+.4,0,.25,.3,6.7,'b')}
 // Three: the house beside the gate. Below it is brick, above two open galleries under a hipped roof.
 {const f=new Face(b,.6,0,68.4,PI),h=18.6,D=-15,E=9.6
  f.box(wall,-h,h,0,3.2,D,0,'b');f.box(stone_,-h+.2,h-.2,3.2,E,D,-3.4,'b');for(const [v,q] of [[3.45,2.5],[6.55,2.6]] as const){rooms(k,f,-h+.8,h-.8,v,q,-3.36,2.4,beam,.2,mirror);f.box(P.concrete(),-h,h,v-.28,v,-3.4,.3,'k');f.box(B,-h,h,v-.34,v-.02,.28,.4,'k');railing(k,f,-h+.1,h-.1,v,.2,0x2a211c,1.02,.13);for(let i=0;i<(low?18:52);i++)k.person(...f.at(-h+.8+(2*h-1.6)*r(),v,-.3-2.1*r()),r()<.3,PI+(r()-.5)*.9)}
  k.shades.push((x,y,z)=>{const u=-(x-.6),o=-(z-68.4);return y>3.2&&y<E+.2&&abs(u)<h&&o<.4&&o>-3.4?.40+.12*(o+3.4):undefined})
  rooms(k,f,-h+1.4,h-1.4,.35,2.3,.05,2.9,beam,.24,mirror);for(let i=0;i<=8;i++){const u=-h+.2+i*(2*h-.4)/8;f.box(i%4?B:wall,u-(i%4?.13:.45),u+(i%4?.13:.45),i%4?3.2:0,E,.0,i%4?.28:.6,'b')}
  hip(f,{u0:-h-1.2,u1:h+1.2,o0:D-1.2,o1:1.5,v:E,rise:5.4,flat:.0,tiles:R,trim:B,under:paint('timber',0x8a7358),step});for(const [t,w] of [[PI/2,1],[-PI/2,-1]] as const){const g=new Face(b,...f.at(w*h,0,D/2),PI+t);timbered(g,D/2,-D/2,3.2,E-.1,{posts:5,cross:[1,3],o:.03})}
  // A roof of ribbed white sheet over the tables, hung under the upper gallery: from up there one looks out over it.
  const C=paint('sheet',0x9f9b92),a=15.4,n=low?6:14;for(let i=0;i<n;i++){const u0=-a+2*a*i/n,u1=u0+2*a/n;b.quad(C,f.at(u0,5.35,6.1),f.at(u1,5.35,6.1),f.at(u1,6.1,.42),f.at(u0,6.1,.42),f.way(0,0,1));b.quad(paint('sheet',0xa9ada8),f.at(u1,5.29,6.1),f.at(u0,5.29,6.1),f.at(u0,6.04,.42),f.at(u1,6.04,.42),f.way(0,0,1));if(!(i%2))f.box(paint('steel',0x4a3a30),u0,u0+.1,0,5.32,5.8,5.9,'tb')}f.box(paint('steel',0xd5d8d5),-a,a,5.1,5.36,6.06,6.14,'')
  k.shades.push((x,y,z)=>{const u=-(x-.6),o=-(z-68.4);return y<2.7&&abs(u)<a&&o>0&&o<6?.45:undefined})
  const t:At[]=[],c:At[]=[];for(let i=0;i<(low?10:22);i++){const u=-a+1.4+(2*a-2.8)*(i+.5)/(low?10:22),o=2+3*((i*.618)%1),p=f.at(u,.02,o);t.push([p[0],p[1],p[2]]);for(let j=0;j<3;j++){const w=j*2.1+i*1.7,q=f.at(u+.8*sin(w),.02,o+.8*cos(w));c.push([q[0],q[1],q[2],PI+w+PI]);k.person(q[0],q[1],q[2],true,PI+(r()<.7?(r()-.5)*.8:w+PI))}}table(s,t);chair(s,c)}
 end('Stand, clubhouses')
}
// ---- the new house at the lower left corner: two pavilions of white plaster and glass, a terrace between them ----
function hall(s:Stage,screens:NonNullable<Built['screens']>){
 const {k,end}=works(s,79,[1024,512]),{b,low,print,r}=k,yaw=2.522,f=new Face(b,-37.5,0,52.5,yaw),W=paint('render',0xe9e7de),B=paint('timber',beam),R=roofs(),step=low?.9:.42,E=10.2
 // Seen from the lawn its left hand is the gate. u runs to the left of the ring.
 for(const [u,o,w,d] of [[6.4,-14.6,7.3,-21],[-14.2,-10.2,6.4,-20]] as const){const g=new Face(b,...f.at(u,0,o),yaw);g.box(W,-w,w,0,E,d,0,'b');for(const [v,q] of [[.5,2.7],[3.9,2.6],[7.1,2.6]] as const)rooms(k,g,-w+.7,w-.7,v,q,.04,2.3,0x3c4a4e,.12);for(const v of [3.5,6.75])g.box(B,-w,w,v,v+.26,0,.1,'k');for(const e of [-w+.3,0,w-.3])g.box(B,e-.15,e+.15,0,E,0,.12,'kb')
  for(const [t,e] of [[PI/2,1],[-PI/2,-1]] as const){const q=new Face(b,...g.at(e*w,0,d/2),yaw+t);for(const v of [3.9,7.1])rooms(k,q,d/2+1.4,-d/2-1.4,v,2.2,.04,3.2,0x3c4a4e,.12)}
  hip(g,{u0:-w-1.3,u1:w+1.3,o0:d-1.3,o1:1.5,v:E,rise:4.8,flat:.0,tiles:R,trim:B,under:W,step})}
 {const g=new Face(b,...f.at(-3.6,0,-23),yaw);g.box(W,-6,6,0,9.4,-9,0,'b');rooms(k,g,-5,5,.4,8.4,.05,2.4,0x3c4a4e,.12);hip(g,{u0:-6.4,u1:6.4,o0:-9.6,o1:.8,v:9.4,rise:3.0,flat:.2,tiles:R,trim:B,under:W,step})}
 // The terrace: a floor on columns before both pavilions, a glass rail, ribbed white sheet over the lowest walk.
 f.box(P.concrete(),-20,13.6,3.3,3.6,-10.2,-3.6,'');f.box(W,-20,13.6,2.7,3.62,-3.7,-3.5,'k');for(let i=0;i<=8;i++){const u=-19.6+i*4.1;f.box(W,u-.2,u+.2,0,3.3,-4.2,-3.8,'tb')}
 for(let i=0;i<(low?9:18);i++){const w=33.4/(low?9:18),p=f.at(-19.9+(i+.5)*w,4.2,-3.7);clear(k.glass,p[0],p[1],p[2],w-.06,1.05,yaw)}f.box(paint('steel',0x2b3230),-20,13.6,4.72,4.78,-3.74,-3.66)
 for(let i=0;i<(low?14:46);i++){const u=-19.2+32*r();k.person(...f.at(u,3.6,-4.4-3.6*r()),r()<.3,yaw+(r()-.5)*.8)}
 {const C=paint('sheet',0x9f9b92),n=low?6:12;for(let i=0;i<n;i++){const u0=-20.4+34.4*i/n,u1=u0+34.4/n;b.quad(C,f.at(u0,2.55,1.1),f.at(u1,2.55,1.1),f.at(u1,3.15,-3.6),f.at(u0,3.15,-3.6),f.way(0,0,1));b.quad(paint('sheet',0xa9ada8),f.at(u1,2.48,1.1),f.at(u0,2.48,1.1),f.at(u0,3.08,-3.6),f.at(u1,3.08,-3.6),f.way(0,0,1))}f.box(paint('steel',0xd5d8d5),-20.4,14,2.3,2.58,1.05,1.12,'');for(let i=0;i<=8;i++){const u=-20+i*4.2;f.box(paint('steel',0x3b4244),u-.05,u+.05,0,2.5,.9,1.0,'tb')}}
 for(let i=0;i<(low?10:34);i++)k.person(...f.at(-19+32*r(),0,-.4-2.4*r()),false,yaw+(r()-.5)*.9)
 // The second screen of the ring, black, on two legs beside the gate.
 {const p=f.at(-13.5,0,-1.2);void p;const x=-50.8,z=52.6,t=2.2;const g=new Face(b,x,0,z,t);g.box(P.dark(),-3.6,3.6,3.2,7.5,-.4,0,'');for(const e of [-2.6,2.6])g.box(paint('steel',0x3b4244),e-.14,e+.14,0,3.3,-.35,-.07,'tb');const q=g.at(0,5.35,.05);screens.push({x:q[0],y:q[1],z:q[2],yaw:t,w:6.9,h:3.88});const n=print.face('second',700,72,words('SPRUCE MEADOWS','#0d4a36','#eef0ea','700',.6));print.quad(g.at(-3.6,2.5,.02),g.at(3.6,2.5,.02),g.at(3.6,3.18,.02),g.at(-3.6,3.18,.02),n)}
 end('Stand, new house')
}
// ---- the open side at the lower left: tables behind the wall under green parasols, a bank of dry grass over the road ----
function patio(s:Stage){
 const {k,end}=works(s,83,[512,256]),{b,low,r}=k,A:Corner=[-55.9,-18.6],C:Corner=[-48.6,44.4],yaw=atan2(-(C[1]-A[1]),C[0]-A[0])+PI,f=new Face(b,(A[0]+C[0])/2,0,(A[1]+C[1])/2,yaw),h=hypot(C[0]-A[0],C[1]-A[1])/2
 f.box(paint('precast',0xb39c8e),-h,h,0,.06,-4.4,-.3,'b');f.box(paint('timber',0x857a68),-h,h,0,.62,-10.6,-4.4,'b');f.box(paint('timber',0x2f3b36),-h,h,0,.64,-4.42,-4.3,'b');railing(k,f,-h,h,.62,-4.5,0x1d2321,.95,.14)
 const t:At[]=[],c:At[]=[],q:At[]=[];for(let i=0;i<(low?18:44);i++){const u=-h+1.8+(2*h-3.6)*(i>>1)/(low?8:21),o=i%2?-6.0-.5*r():-9.0-.5*r(),p=f.at(u+(i%2)*1.1,.62,o);t.push([p[0],p[1],p[2]]);if((i*7)%3)q.push([p[0],p[1],p[2],r()*3,1,[0x1d4d3b,0x1d4d3b,0xe8e6db,0x1d4d3b][i%4]]);for(let j=0;j<3;j++){const w=j*2.1+i*1.3,e=f.at(u+(i%2)*1.1+.85*sin(w),.62,o+.85*cos(w));c.push([e[0],e[1],e[2],yaw+w+PI]);if(r()<.88)k.person(e[0],e[1],e[2],true,yaw+(r()<.7?(r()-.5)*.8:w+PI))}}
 table(s,t);chair(s,c);parasol(s,q);for(let i=0;i<(low?16:58);i++)k.person(...f.at(-h+1+(2*h-2)*r(),.06,-1.0-2.6*r()),false,yaw+(r()-.5)*1.4)
 // Small tents of the kitchens at both ends.
 for(const u of [-h+2.5,h-3]){const p=f.at(u,.6,-13);peaks(k,{x:p[0],z:p[2],yaw,long:5,wide:5,eave:2.4,rise:2.0,n:1,guys:false,sides:true})}
 end('Stand patio')
 const H=(x:number,z:number)=>{const dx=x-(A[0]+C[0])/2,dz=z-(A[1]+C[1])/2,u=dx*cos(yaw)-dz*sin(yaw),o=dx*sin(yaw)+dz*cos(yaw);if(abs(u)>h+1||o>-10.4||o<-22)return -.6;const e=min(1,(h+1-abs(u))/3),q=o>-13?(-10.4-o)/2.6:o<-17?(o+22)/5:1;return 1.7*min(1,q)*e+.08*sin(x*.7+z*.4)-.05}
 mound(s.root,turfed('foothills',{as:'calgary',wild:.8,bare:0x9a8a62}),{x0:-84,x1:-56,z0:-24,z1:52,nx:s.low?14:28,nz:s.low?26:54,h:H,name:'Bank over the road'})
}
// ---- the wall round the lawn, the brick and the gravel ----
function ground(s:Stage){
 // The path of the horses, under the tower and on to the road between the barns: sand between old sleepers, sunk and set by hand.
 {const x=-4.8,z0=-111.6,z1=-140.4;sheet(s,sanded({colour:0x8f7f69,ridden:.75,damp:.5}),[[x-2.15,z0],[x+2.15,z0],[x+2.15,z1],[x-2.15,z1]],.024,'Path of the riders')
  const {k,end}=works(s,71,[256,256]),{b,low}=k;for(const e of [-1,1])for(let i=0,z=z0;z>z1+.1;i++,z-=2.42){const q=(j:number)=>lot([i,e+2,j],5)-.5,t=.88+.24*lot([i,e+2,9],3);b.hue=[t,t*.985,t*.96];b.bar(paint('timber',0x6d5a45),[x+e*(2.24+.03*q(1)),.055+.03*q(2),z],[x+e*(2.24+.03*q(3)),.055+.03*q(4),max(z1,z-2.37)],.20,.17,false);if(!low)for(const o of [.22,2.12])b.slab(paint('steel',0x5b4a3e),x+e*2.24,.145,z-o,.035,.015,.035,'b')}b.hue=undefined;end('Path edge')}
 const {k,end}=begin(spot(s,0,0,0),()=>1,15),{b,low}=k,o=survey.outline!,line=lineOf(o,true),skin=paint('render',0xd9cfb9),cap=paint('precast',beige)
 const at=(p:Corner)=>{let q=0,m=1e9;for(let t=0;t<=line.length;t+=.1){const v=line.at(t),d=hypot(v[0]-p[0],v[2]-p[1]);if(d<m){m=d;q=t}}return q}
 // A low wall with a beige coping, broken where a stand of brick takes over.
 const wall=(from:number,to:number,h=.98)=>{const n=max(1,round((to-from)/(low?6:2.6)));for(let i=0;i<n;i++){const a=from+(to-from)*i/n,c=from+(to-from)*(i+1)/n,q=(t:number,d:number,y:number):P3=>{const p=line.at(min(t,line.length-.001),d);return [p[0],y,p[2]]},e=line.length>0?1:1;void e;const A=a+.002,C=c-.002;b.hue=[1-.06*lot([a,i,3],1),1-.06*lot([a,i,3],1),1-.07*lot([a,i,3],1)];b.quad(skin,q(A,.02,0),q(C,.02,0),q(C,.02,h),q(A,.02,h));b.quad(skin,q(C,.36,0),q(A,.36,0),q(A,.36,h),q(C,.36,h));b.quad(cap,q(A,-.05,h),q(C,-.05,h),q(C,-.05,h+.12),q(A,-.05,h+.12));b.quad(cap,q(C,.43,h),q(A,.43,h),q(A,.43,h+.12),q(C,.43,h+.12));b.quad(cap,q(A,-.05,h+.12),q(C,-.05,h+.12),q(C,.43,h+.12),q(A,.43,h+.12))}b.hue=undefined}
 const corner=o.map(at),[p0,,p2,p3,p4,p5,p6,p7,p8,p9]=corner,last=line.length;void p0;void p6
 wall(0,p5-1.4);wall(p8,last)
 const boards=(from:number,to:number,list:readonly Sponsor[],each=3.4,often=1)=>hoarding(k,line,{from,to,d:-.03,y:.13,h:.82,each,list,often,scale:.95,key:'wall'})
 // Along the left the band of the place itself: white horses on green, one to every two metres.
 {const f=k.print.face('wall-run',512,132,(g,W,H)=>{jumping('#0d4a36','#b8c2c0')(g,W,H*.62);g.fillStyle='#0d4a36';g.fillRect(0,H*.62,W,H*.38);g.fillStyle='#b8c2c0';g.font=`900 ${H*.17}px Besley,Georgia,serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('SPRUCE MEADOWS',W/2,H*.76)});for(let t=p3+.6;t+3.2<p4-1;t+=3.2){const q=(u:number,y:number):P3=>{const p=line.at(u,-.035);return [p[0],y,p[2]]};k.print.quad(q(t,.1),q(t+3.18,.1),q(t+3.18,.95),q(t,.95),f)}}
 boards(1.2,corner[1]-1,[house,rail,gas,elk,drill,air,trust]);boards(corner[1]+1,p2-.5,[gas,gas,rail,rail,elk,drill,air,house,house,trust,feed,tools],3.6)
 {const [a,c]=[p8+.6,p9-.6],L=c-a;boards(a,a+L*.16,[house,house]);legend(k,line,{from:a+L*.16,to:a+L*.42,d:-.03,y:.13,h:.82,text:'STRATHLINE INTERNATIONAL   ·   MASTERS',paper:'#f2f2ef',ink:'#b51f2a'});boards(a+L*.42,c,mixed)}
 for(let i=9;i<corner.length-1;i++)boards(corner[i]+.6,corner[i+1]-.6,i%2?[tools,air,elk,gas,trust,rail]:[elk,air,feed,rail,gas,drill],3.3)
 // Paving: rose brick round the clubhouses and under the tower, pale gravel on the road behind.
 pavement(k,[[-52,46],[-27,60.2],[11.7,60.2],[22.6,47],[41.8,21.5],[50.2,3.4],[53.4,-7],[69,-6.5],[86,-6.5],[88,8],[70,40],[44,72],[22,96],[-30,96],[-70,92],[-72,54]],'precast',0x9b8172,.012)
 pavement(k,[[84.4,-90],[92,-90],[92,-6.5],[84.4,-6.5]],'precast',0x9b8172,.012);laid(s,{kind:'asphalt',tone:0x77726a,strewn:0xb0a48c,cover:.2},[[[-13,-107.8],[4,-107.8],[4,-140],[-13,-140]]],0.02)
 laid(s,{kind:'gravel',tone:0xa89c86},[[[-90,-140],[-60,-140],[-47,-94],[-49,-88],[-74,-88],[-83,-20],[-84,48],[-98,48],[-98,-60]]],0.012)
 // The gate between the two club houses, for the tractors: two leaves of white rail on posts of brick, shut during the show.
 for(const x of [survey.gate-3.1,survey.gate+3.1]){b.slab(paint('brick',brick),x,.75,60.1,.62,1.5,.62,'b');b.slab(cap,x,1.55,60.1,.78,.12,.78)}
 for(const e of [-1,1]){const m=P.white(),x0=survey.gate+e*2.75,x1=survey.gate+e*.06;for(const y of [.35,.7,1.05])b.bar(m,[x0,y,60.15],[x1,y,60.15],.05,.1,false);for(const x of [x0-e*.05,x1])b.bar(m,[x,.2,60.15],[x,1.15,60.15],.07,.07);b.bar(m,[x0,.35,60.15],[x1,1.05,60.15],.045,.08,false)}
 end()
}
// ---- what stands on the lawn itself ----
function lawn(s:Stage):NonNullable<Built['things']>{
 const things:NonNullable<Built['things']>=[],near=track(s.c),free=(x:number,z:number,r:number)=>near(x,z)>r,{k,end}=works(s,89,[1024,512]),{b,low,print,r}=k,g=garden(s.site,low,3)
 // The gazebo of the judges: white rails and posts on a low floor, a green roof in two steps, flowers all round.
 if(free(3.2,-25,4.2)){const [x,z]=[3.2,-25],n=8,R=2.75,W=P.white(),G=[0x1f5b45,0x24644c,0x1b5340].map(c=>paint('sheet',c)),a=(i:number)=>(i+.5)*2*PI/n,p=(i:number,q:number,y:number):P3=>[x+q*sin(a(i)),y,z+q*cos(a(i))]
  b.turn(paint('timber',0xdcdcd4),x,z,[[R+.1,0],[R+.1,.42],[0,.42]],n);for(let i=0;i<n;i++){b.bar(W,p(i,R,.42),p(i,R,2.75),.11,.11);const A=p(i,R,0),C=p(i+1,R,0),L=hypot(C[0]-A[0],C[2]-A[2]);if(i!==1){for(const y of [.55,1.25])b.bar(W,[A[0],y,A[2]],[C[0],y,C[2]],.06,.07,false);for(let j=1,m=round(L/(low?.4:.16));j<m;j++){const t=j/m;b.bar(W,[A[0]+(C[0]-A[0])*t,.55,A[2]+(C[2]-A[2])*t],[A[0]+(C[0]-A[0])*t,1.25,A[2]+(C[2]-A[2])*t],.03,.03,false)}}b.bar(W,[A[0],2.7,A[2]],[C[0],2.7,C[2]],.1,.16,false);b.leaf(W,[A[0],2.4,A[2]],[C[0],2.46,C[2]],[C[0],2.66,C[2]],[A[0],2.66,A[2]])
   for(const [q0,y0,q1,y1] of [[3.5,2.6,1.15,3.72],[1.35,3.86,0,4.6]] as const)for(let j=0,m=low?1:3;j<m;j++){const t=j/m,e=(j+1)/m,Q=(i:number,t:number)=>p(i,q0+(q1-q0)*t,y0+(y1-y0)*t);b.quad(G[(i+j)%3],Q(i,t),Q(i+1,t),Q(i+1,e),Q(i,e));if(!j)b.quad(paint('timber',0xd8d6ca),Q(i+1,0),Q(i,0),p(i,q1,y0+.02),p(i+1,q1,y0+.02))}b.quad(W,p(i,1.1,3.7),p(i+1,1.1,3.7),p(i+1,1.1,3.9),p(i,1.1,3.9))}
  for(let i=0;i<n;i++)b.tri(paint('timber',0xd8d6ca),p(i+1,1.15,2.62),p(i,1.15,2.62),[x,2.62,z],[1,0,0],[0,-1,0],[0,-1,0],[0,-1,0]);b.pipe(W,[[x,4.55,z],[x,5.0,z]],.05,6);for(let i=0;i<4;i++)k.person(x+1.5*sin(i*1.7),.42,z+1.5*cos(i*1.7),i%2===0,i*1.4)
  for(let i=0;i<n;i++)if(i!==1){const A=p(i,R+.55,0),C=p(i+1,R+.55,0);g.bed([[A[0],A[2]],[C[0],C[2]],[p(i+1,R+.15,0)[0],p(i+1,R+.15,0)[2]],[p(i,R+.15,0)[0],p(i,R+.15,0)[2]]],{leaf:'geranium',flower:'marigolds',tints:[0xe2b32c,0xe9c03a,0xd99a26],h:.46,s:.3,gap:.22})}
  things.push({x,z,r:3.4,h:4.6})}
 // Old cottonwoods: the trees are planted by the country (land.plants), here is only the room they need.
 for(const [x,z] of trunks)things.push({x,z,r:1.1,h:14});things.push({x:42.6,z:-96.4,r:.3,h:17})
 // Two bent runs of split rail with rough growth on both sides, as old as the ring.
 {const runs:Corner[][]=[[[9.6,33],[12.2,28],[16.4,23.6],[20,19]],[[14.6,37.4],[18.4,33.4],[22,28],[24.2,22.4]]];for(const run of runs){while(run.length&&!free(run[0][0],run[0][1],2.6))run.shift();if(run.length<2||!run.every(q=>free(q[0],q[1],2.6)))continue;const m=paint('timber',0x84705a);for(let i=0;i<run.length-1;i++){const [A,C]=[run[i],run[i+1]],L=hypot(C[0]-A[0],C[1]-A[1]);for(const y of [.42,.78,1.12])b.pipe(m,[[A[0],y+.03*sin(i*3+y*9),A[1]],[C[0],y+.03*sin(i*5+y*7),C[1]]],.06,low?5:7,.05,true);for(const e of i?[C]:[A,C])b.pipe(m,[[e[0],0,e[1]],[e[0],1.32,e[1]]],.085,low?5:8,.08,true)
   const nx=-(C[1]-A[1])/L,nz=(C[0]-A[0])/L;for(const e of [-1,1])g.bed([[A[0]+nx*e*.15,A[1]+nz*e*.15],[C[0]+nx*e*.15,C[1]+nz*e*.15],[C[0]+nx*e*1.05,C[1]+nz*e*1.05],[A[0]+nx*e*1.05,A[1]+nz*e*1.05]],{leaf:'geranium',flower:i%2?['geraniums','marigolds']:['marigolds','petunias','geraniums'],tints:i%2?[0xb23a2b,0xd6c44a]:[0xd6c44a,0xe8e4d2,0xb85a3a],h:.62,s:.34,gap:.42});things.push({x:(A[0]+C[0])/2,z:(A[1]+C[1])/2,r:1.9,h:1.3})}}}
 // A black buggy with its hood up, twice, where the course leaves room for it.
 for(const [list,turn] of [[[[31,33],[-36,31],[38,-14],[-40,8]],.7],[[[-39,-2],[44,-44],[-12,46],[33,-74]],-.5]] as [Corner[],number][]){const q=list.find(q=>free(q[0],q[1],3.4)&&things.every(t=>hypot(t.x-q[0],t.z-q[1])>6));if(q){buggy(k,q[0],q[1],turn);things.push({x:q[0],z:q[1],r:1.7,h:2.2})}}
 // Green boards on posts with a clock, and signposts with the names of the rings.
 let n=0;for(const q of [[-9,-6],[27,-52],[-34,-62],[34,-20],[-32,24],[8,46],[-6,-84],[40,-64]] as Corner[]){if(n>3||!free(q[0],q[1],2.8)||things.some(t=>hypot(t.x-q[0],t.z-q[1])<5))continue;n++;const f=new Face(b,q[0],0,q[1],atan2(-q[0],8-q[1]));f.box(paint('timber',0x14513b),-.07,.07,0,1.5,-.05,.05,'b');f.box(paint('steel',0x10492f),-.62,.62,1.45,3.0,-.09,.09,'');for(const e of [0,1]){const F=e?f.turned(0,0,0,PI):f;const t=print.face('clockboard',220,90,words('ARNSBECK','#0f4a33','#dcc77e','600',.6));print.quad(F.at(-.56,2.45,.10),F.at(.56,2.45,.10),F.at(.56,2.9,.10),F.at(-.56,2.9,.10),t);dial(k,F,0,1.98,.38,low,paint('steel',0xcdb56c),'#17241e','#f4f2ea')}
  g.bed([[q[0]-.9,q[1]-.7],[q[0]+.9,q[1]-.7],[q[0]+.9,q[1]+.7],[q[0]-.9,q[1]+.7]],{leaf:'geranium',flower:'marigolds',tints:[0xe2b32c,0xe9c03a],h:.6,s:.32,gap:.3});things.push({x:q[0],z:q[1],r:1.1,h:3})}
 // Stewards in green jackets with nothing to do for a minute.
 g.end(s.root);end('Ring dress',true);return things
}
function buggy(k:Works,x:number,z:number,turn:number){
 const {b,low}=k,f=new Face(b,x,0,z,turn),ink=paint('steel',0x16181a),wood=paint('timber',0x2a211d),n=low?12:22
 const wheel=(u:number,o:number,R:number)=>{const p=(a:number,q=R):P3=>f.at(u+q*cos(a),R+q*sin(a),o);for(let i=0;i<n;i++)b.bar(wood,p(i*2*PI/n),p((i+1)*2*PI/n),.045,.05,false);for(let i=0;i<(low?6:12);i++)b.bar(wood,p(i*2*PI/(low?6:12),.09),p(i*2*PI/(low?6:12)),.022,.022,false);b.bar(ink,f.at(u,R,o-.12),f.at(u,R,o+.12),.14,.14)}
 for(const o of [-.72,.72]){wheel(-.62,o,.58);wheel(.72,o,.50)}
 for(const u of [-.62,.72])b.pipe(ink,[f.at(u,.55,-.72),f.at(u,.55,.72)],.03,5);f.box(ink,-.75,.95,.78,1.05,-.42,.42,'');f.box(ink,-.72,-.02,1.05,1.30,-.44,.44,'b');f.box(ink,-.78,-.66,1.3,1.85,-.44,.44,'b');b.pipe(ink,[f.at(.95,.8,-.4),f.at(1.15,1.35,-.4),f.at(1.15,1.35,.4),f.at(.95,.8,.4)],.025,5)
 // The hood: four hoops with cloth over them.
 const hoop=(t:number,u:number):P3=>{const a=PI*t;return f.at(u,1.2+1.05*sin(a)**.6,-.5*cos(a))};for(let i=0;i<4;i++)for(let j=0;j<6;j++){const u0=-.82+i*.27,u1=u0+.27;b.leaf(ink,hoop(j/6,u0),hoop((j+1)/6,u0),hoop((j+1)/6,u1),hoop(j/6,u1))}
 f.box(paint('canvas',0x7c2222),-.7,-.05,1.30,1.36,-.4,.4,'b');for(const s of [-.25,.25])b.pipe(wood,[f.at(.9,.62,s),f.at(2.3,.42,s*.9)],.028,5)
}
// The ring as the survey has it, with the gate of the tractors below.
const survey:Floor=shape(-22.5,[[-27,60],[-48,45],[-55.4,-17.9],[-57,-21.1],[-46.9,-84.4],[-43.9,-94.6],[-10.4,-109.6],[37.5,-109.6],[53.3,-96],[53.3,-7.2],[50,3.4],[41.6,21.5],[22.4,47.1],[11.7,60]])
const across=-49.6
export function* build(world:Stage):Generator<undefined,Built,undefined>{
 // The same stage in the frame of the survey: its own group, half a turn round, and lists of its own.
 const root=new T.Group(),mine:Stage={...world,root,guests:[],chairs:[],bays:[],flown:[],floor:survey,c:{...world.c,route:world.c.route.map(([x,v])=>[-x,-across-v])}};root.rotation.y=PI;root.position.z=across;world.root.add(root);root.updateMatrixWorld(true)
 const {screens,things}=yield* raise(mine),over=<Q extends {x:number,z:number}>(q:Q):Q=>({...q,x:-q.x,z:across-q.z}),turned=<Q extends {x:number,z:number,yaw:number}>(q:Q):Q=>({...over(q),yaw:q.yaw+PI})
 // What was put up goes over into the ring, and nothing of the turn is left behind.
 for(const o of [...root.children]){o.applyMatrix4(root.matrix);world.root.add(o)}world.root.remove(root)
 for(const g of mine.guests)world.guests.push(turned(g));for(const q of mine.chairs)world.chairs.push([-q[0],q[1],across-q[2],...q.slice(3,7),q[7]+PI]);for(const f of mine.flown)world.flown.push({...f,at:[-f.at[0],f.at[1],across-f.at[2]],dir:f.dir+PI});for(const q of mine.bays)world.bays.push({...over(q),people:q.people.map(turned)})
 const all=things.map(over);all.push(...atWork(world,all));return {screens:screens.map(turned),things:all,step:ways(world,'calgary')}
}
function* raise(s:Stage):Generator<undefined,{screens:NonNullable<Built['screens']>,things:NonNullable<Built['things']>},undefined>{
 const screens:NonNullable<Built['screens']>=[],line=lineOf(survey.outline!,true)
 ground(s);yield
 clock(s,screens);yield
 white(s);yield
 far(s);yield
 terrace(s,line);yield
 canada(s,screens);yield
 right(s);yield
 slope(s);yield
 clubs(s);yield
 hall(s,screens);patio(s);yield
 // White halls for the horses beyond the road, and the floodlights of the ring.
 fabricHall(s);
 {const {k,end}=works(s,97,[256,256]);pavilion(k,{x:-104,z:20,yaw:1.48,long:60,wide:18,eave:4,rise:3.6,bay:s.low?12:5,sides:['white','white','white','white'],roof:0xe9ebe8});peaks(k,{x:104,z:-88,yaw:.4,long:9,wide:9,eave:2.8,rise:3.6,n:1,guys:false,sides:true});peaks(k,{x:104,z:-73,yaw:.4,long:9,wide:9,eave:2.8,rise:3.6,n:1,guys:false,sides:true});end('Show village')}
 masts(s.root,[[-64.5,-93,15],[42.5,-131,24],[90,-93,20],[-66,-15,15]].map(([x,z,h],i)=>({x,z,h,pole:'tube' as const,foot:.42,neck:.26,colour:0xb9c0bf,aim:[x>0?10:-10,-24] as [number,number],lamps:{cols:i===1?5:3,rows:2,gap:[.78,.8] as [number,number],size:.5},dead:[],uneven:.4})),{lit:s.night,low:s.low});yield
 const things=lawn(s);yield
 return {screens,things}
}
// The cottonwoods stand in two clumps where they stood when the ring was laid round them.
const trunks:Corner[]=[[-27.6,-38.2],[-21.8,-37.4],[-24.4,-32.2],[-28.2,-17.2],[-23.0,-18.6],[-25.4,-11.8]]
const tree=(x:number,z:number,h:number,i:number,w=.62,name?:string):Plant=>({kind:'olive',x,y:0,z,w:h*(w+.08*sin(i*2.7)),h,yaw:i*2.4,tint:.86+.16*abs(sin(i*4.1)),...(name??i%6?{name:name??['poplar0+','poplar2+','birch1+','poplar1+','maple2+'][i%5]}:{})})
// Cottonwood leaves are paler than those of the poplars behind the stands, with grey backs that the wind turns up.
const belt:[number,number,number]=[.66,.68,.72],side:[number,number,number]=[1.02,1.05,1.0]
// Two kinds of picture stand for them, and one of them is painted half as light. In the photographs the crowns are the darkest green in the ring,
// a median of 61 75 41 with leaves of 96 111 73 on it (0073, 0151 round the ring).
const leafy=(p:Plant):Plant=>({...p,dye:p.name!.startsWith('poplar')?[2.35,2.20,2.35]:p.name!.startsWith('giant')?[1.80,1.64,1.95]:p.name!.startsWith('oak')?[1.30,1.42,1.34]:[1.12,1.22,1.16]})
// Beyond the green wall and past the stables stand the halls where one rides in when it rains: white cloth over steel arches, a dark green band
// round both ends, as the picture from the air has them (0823). The cloth hangs a hand deeper between two arches than on them.
// Middle, turn, half the length, half the width and the ground of each, off the map.
const cloths=[[-129,-261.8,.014,23.1,10.5,-4.1],[133.5,128.7,1.665,20,9.6,1.3],[177.5,213.9,.112,23.5,9.2,6.6],[178.7,235.6,.112,22.4,8.2,6.8],[231.3,235,1.749,24.1,8.6,8.9],[270.5,223.8,1.604,25.1,9.9,9.7],[301.7,223,1.58,24.4,9.8,10.3]] as const
function fabricHall(s:Stage){
 const {k,end}=works(s,139,[64,64])
 cloths.forEach((c,i)=>fabric(k,c,s.low||i>0))
 end('Riding halls')
}
function fabric(k:ReturnType<typeof works>['k'],[X,Z,turn,H,W,Y]:(typeof cloths)[number],low:boolean){
 const {b}=k,f=new Face(b,X,Y,Z,turn),cloth=paint('canvas',0xeceeea),green=paint('canvas',0x1f5a45),steel=paint('steel',0xb9bdba),dark=paint('render',0x2b2f30),n=9,edge=([[12.2,0],[12.1,3.4],[11.5,5.6],[10.1,7.5],[7.8,9.2],[4.6,10.8],[1.4,12.2],[0,12.7]] as Corner[]).map(([u,v]):Corner=>[u*W/12.2,v]),all:Corner[]=[...edge,...edge.slice(0,-1).reverse().map(([u,v]):Corner=>[-u,v])]
 // f looks out of the long side: u runs along the hall, o across it.
 const at=(i:number,u:number,sag:number):P3=>{const [o,v]=all[i],q=1-sag/13;return f.at(u,v*q,o*q)},way:P3=f.way(1,0)
 for(let j=0;j<n;j++){const u0=-H+j*2*H/n,u1=u0+2*H/n,m=low?1:4,t=.95+.07*lot([j,3,1],2);for(let e=0;e<m;e++){const a=u0+e*(u1-u0)/m,c=u0+(e+1)*(u1-u0)/m,S=(e:number)=>low?0:.16*sin(PI*e/m),g=(j===0&&c<=u0+1.7)||(j===n-1&&a>=u1-1.7);b.hue=[t,t,t*.995];for(let i=1;i<all.length;i++)b.quad(g?green:cloth,at(i-1,c,S(e+1)),at(i-1,a,S(e)),at(i,a,S(e)),at(i,c,S(e+1)),way)}}b.hue=undefined
 if(!low)for(let j=0;j<=n;j++){const u=-H+j*2*H/n;for(let i=1;i<all.length;i++)b.bar(steel,at(i-1,u,-.04),at(i,u,-.04),.05,.05,false)}
 // Ends of the same cloth, laced to a frame, a door for the tractor and one for people, a fan in the point.
 for(const e of [-1,1]){const g=f.turned(e*H,0,0,e*PI/2);for(let i=1;i<edge.length;i++){const [u0,v0]=edge[i-1],[u1,v1]=edge[i];if(i<2)b.quad(cloth,g.at(-u0,v0),g.at(u0,v0),g.at(u1,v1),g.at(-u1,v1),g.way(1,0));else b.quad(cloth,g.at(-u0,v0),g.at(u0,v0),g.at(u1,v1),g.at(-u1,v1),g.way(1,0))}
  for(let i=1;i<all.length;i++){const [p,v]=all[i-1],[q,w]=all[i];b.bar(green,g.at(p,v,.03),g.at(q,w,.03),.10,.55,false)}for(const u of [-.64,-.33,.33,.64])g.box(steel,u*W-.06,u*W+.06,0,u*u>.3?8.8:10.6,.0,.06,'kb')
  g.box(dark,-2.6,2.6,0,4.6,0,.05,'kb');for(let i=0;i<9;i++)g.box(paint('sheet',0xc9ccc8),-2.5,2.5,.06+i*.5,.52+i*.5,.05,.09+(i%2)*.012,'kb');for(const x of [-2.7,2.7])g.box(green,x-.1,x+.1,0,4.8,0,.14,'kb');g.box(green,-2.8,2.8,4.6,4.85,0,.14,'k');g.box(paint('timber',0x2d4a3e),5.4,6.4,0,2.15,0,.06,'kb');g.box(dark,-.6,.6,9.7,10.9,0,.05,'k');for(let i=0;i<5;i++)g.box(steel,-.6,.6,9.78+i*.22,9.86+i*.22,.05,.14,'k')}
 // Along the foot a kick board, weights of concrete, a row of vents under the eaves, one flap rolled up.
 for(const e of [0,PI]){const g=f.turned(0,0,0,e).turned(0,0,W,0);g.box(paint('timber',0x8a8272),-H,H,0,.45,-.05,.06,'k');for(let j=0;j<=n;j++)g.box(paint('concrete',0xa7a49b),-H+j*2*H/n-.5,-H+j*2*H/n+.5,0,.55,.1,.9,'b');for(let j=1;j<n;j+=2){const u=-H+(j+.5)*2*H/n;g.box(green,u-.7,u+.7,2.3,2.95,-.02,.10,'k');g.box(dark,u-.6,u+.6,2.38,2.86,.08,.12,'k')}}
}
// So many metres along the front of the great clubhouse and so many behind it.
const behindHall=(u:number,d:number):Corner=>[55.2+u*cos(-2.228)-d*sin(-2.228),8.9-u*sin(-2.228)-d*cos(-2.228)]
const trees:Plant[]=([...trunks.map(([x,z],i)=>{const h=[19.6,19.4,18.6,19.0,18.4,18.0][i];/* From the stand one sees grey trunks to twice the height of a rider, then upright heads, ragged at the top, all of one grey green, with sky between them. */return {...tree(x,z,h*1.07,i,[.50,.47,.46,.49,.44,.47][i],i%3===1?'poplar0+':'poplar2+'),y:-.07*h}}).map(leafy),
 // Two of them have a second stem from the same root. It leans away over the lawn with a head of its own, and its lowest leaves hang four metres
 // over the grass (0223).
 ...trunks.flatMap(([x,z],i)=>(i%3?[]:[0]).map(j=>{const h=[16.4,17.0,15.2,16.2,15.6,14.8][i],a=i*2.3,d=2.9;return {...tree(x+d*cos(a),z+d*sin(a),h*1.12,i+3+j*2,.80,(i+j)%2?'poplar5+':'poplar6+'),y:-.12*h,tint:.94+.05*j}})).map(leafy),
 // Behind the great clubhouse they are older than the house and stand half as high again as its ridge, a spruce among them (0224).
 ...([[-19,20,24.5,'poplar0+'],[-13.5,25,19.5,'poplar2+'],[-7,31,21,'poplar1+'],[1.6,21,27.0,'poplar1+'],[7.6,24,25.0,'poplar0+'],[12.5,33,22,'poplar2+'],[18.2,22,23.5,'poplar0+'],[24,29,21,'poplar1+']] as const).map(([u,d,h,name],i)=>{const [x,z]=behindHall(u,d);return {...tree(x,z,h,i+7,.60,name),y:-.10*h,tint:.62+.10*(i%3),dye:[1.75,1.72,1.45] as [number,number,number]}}),
 ...([[-1.6,20,21.5],[-15.5,24,16.5],[14.6,27,18]] as const).map(([u,d,h],i):Plant=>{const [x,z]=behindHall(u,d);return {kind:'pine',x,y:0,z,w:h*.34,h,yaw:i*2.1,tint:.9}}),
 // Behind the grandstand and the clubhouses grows a belt of them, with spruces between.
 ...Array.from({length:22},(_,i)=>tree(97+6*sin(i*3.1)+(i%3)*5,-112+i*5.4,17+5*abs(sin(i*2.3)),i+10)),...Array.from({length:14},(_,i)=>tree(44+i*3.6+3*sin(i*2.2),-138+4*sin(i*1.7),14+5*abs(sin(i*1.9)),i+40)),...Array.from({length:32},(_,i)=>tree(20+i*2.2+2*sin(i*1.3),80+6*sin(i*2.9)-i*1.75+(i%2)*7,18+6*abs(sin(i*2.1)),i+60)),...Array.from({length:17},(_,i)=>tree(-46+i*4.1,86+6*sin(i*2.3),17+6*abs(sin(i*1.9)),i+100)),
 ...Array.from({length:9},(_,i)=>tree(-15+i*2.4+2*sin(i*2),-146-5*abs(sin(i*2.4)),9+5*abs(sin(i*1.7)),i+80)),...[[-14,-128],[-9.5,-137],[2,-130],[1.6,-141]].map(([x,z],i):Plant=>({kind:'pine',x,y:0,z,w:4.2,h:8.5+2.4*sin(i*2),yaw:i,tint:.9}))] as Plant[]).map(p=>({...p,dye:p.dye??(hypot(50-p.x,across-p.z+78)<26?side:belt),x:-p.x,z:across-p.z,yaw:(p.yaw??0)+PI}))
 // Whoever rides in comes from between them: the lane stays as wide as a lorry.
 .map(p=>abs(p.x-4.8)<3.6&&p.z>58&&p.z<108?{...p,x:p.x+(p.x<4.8?-3.4:3.4)}:p)
type Land=NonNullable<Setting['land']>
export const calgary={fair:null,whole:build,land:{plants:trees,mark:()=>undefined,town:b=>{const x=b.p.filter((_,i)=>i%2===0),z=b.p.filter((_,i)=>i%2),m=(a:number[])=>a.reduce((p,q)=>p+q,0)/a.length,[u,v]=[-m(x),across-m(z)];
 // The barns of the place: cream walls, red roofs, one floor and the hay above it. My own houses stand where the map has the clubhouses. Behind the green wall the map has a long grey hall that no photograph shows from the ring.
 if(u>-135&&u<-84&&v>-20&&v<70||cloths.some(([x,z])=>hypot(u-x,v-z)<5)||hypot(u+83.7,v+175.2)<5)return undefined;return {...b,h:min(b.h,8.5),c:b.k?'cream':'white',rc:abs(u*7+v)%5<3.4?'#8a4338':'#9b9a93'}}} as Partial<Land>}
export type {Body}
