// Dublin, the Main Arena of the Royal Dublin Society in the week of the Horse Show: measured from the aerial survey,
// the plans of the new stand and some eleven hundred photographs, most of them of August 2026. A lawn two hundred
// metres long. On the right the new Anglesea Stand, on the left the Grandstand under its white cloth, behind the gate
// the long pavilion, the clock tower and the bar, then the flags of the nations before an old stone wall, and at the
// far end the judges' stand with the red roof. The place is turned: the riders come in beside the clock tower.
import * as T from 'three'
import type {Corner} from '../../../content/small'
import {floorAt} from '../../../content/small'
import {drawn} from '../../flags'
import type {Plant} from '../../groves'
import type {Setting} from '../places'
import type {Building} from '../../estate'
import type {Body,P3} from '../body'
import {dial,Face,gable,hip,limb,membrane} from '../joinery'
import {lot} from '../lived'
import {bank,begin,clear,fence,flank,flight,lounge,P,speakers,words,type Exit} from '../parts'
import type {Sponsor} from '../sponsors'
import {ease,mound,turfed} from '../sward'
import {paint,shelter} from '../surfaces'
import {carvedHead,crafted} from './carved'
import {M} from '../fences-craft'
import {angleseaRoad,onAngleseaRoad} from './anglesea-road'
import {atWork} from './at-work'
import {graniteWing,herbertPark,onHerbertPark} from './ballsbridge'
import {chair,flying,glow,lettered,rooms,table} from './bits'
import {lineOf,nearest,type Line} from './bowl'
import {hoarding,laid,legend,paling,pavement} from './edge'
import {garden} from './hedge'
import {array} from './hung'
import {masts} from './masts'
import {pierced} from './pierced'
import {peaks,pavilion,railing} from './pavilion'
import {shells} from './seats'
import {deep as rise,spot,track} from './spot'
import {ways} from './grass-roads'
import type {Built,Stage} from './stage'
import {sheet,stamp,works,type At,type Works} from './works'
import {sanded} from './soil'
const {sin,cos,PI,min,max,round,abs,hypot,atan2,floor,sqrt}=Math
const navy=0x26304f,sky=0x3f76a6,pink=0xd0246f,cement=0xc9c8c2,verdigris=0x9cc2ac,bottle=0x14593c,brick=0x9b5a45,granite=0x8c887e
const S=(name:string,paper:string,ink:string,face:0|1|2|3=0,line?:string):Sponsor=>({name,paper,ink,face,...(line?{line}:{})})
// Who has booked the boards. All invented; colours and places are those of the show in August.
const house=S('ARNSBECK','#0e5c3c','#e8d27c',1),black=S('HARROWAY','#17191b','#f1f1ee',2),rds=S('RDS','#1d2845','#f3f4f4',1,'DUBLIN HORSE SHOW'),health=S('RATHMORE','#cf246d','#ffffff',2),green=S('Cloonagh','#f1f2ee','#2c8a5a',0),
 sales=S('BRANNIGAN’S 1871','#143d2e','#e9e6d6',1),feed=S('Tullow Feeds','#1c3f78','#ffffff',0),farm=S('Farm Weekly','#f3f3ef','#1d1d1b',3),box=S('Tuohy Horseboxes','#23346a','#f0c84a',0),vets=S('Mulrennan Vets','#f0f1ee','#2a6fae',0),teal=S('fetlock+','#138a86','#ffffff',2),lodge=S('KILCOOLE HOUSE','#8d8f92','#ffffff',1)
const mixed=[feed,green,teal,rds,vets,box,farm,health]
const teams=['IRL','GBR','FRA','GER','NED','BEL','SUI','SWE','USA','BRA','ESP','ITA','MEX','CAN','AUT','DEN'].filter(drawn)
// A sheet of clear glass between two points that are not level, its sides upright.
function slanted(g:T.Object3D,a:P3,c:P3,h:number){
 const o=new T.Group(),u=new T.Vector3(c[0]-a[0],c[1]-a[1],c[2]-a[2]),w=u.length(),up=new T.Vector3(0,1,0);u.normalize()
 o.matrixAutoUpdate=false;o.matrix.makeBasis(u,up,new T.Vector3().crossVectors(u,up).normalize()).setPosition((a[0]+c[0])/2,(a[1]+c[1])/2,(a[2]+c[2])/2);g.add(o);clear(o,0,0,0,w,h)
}
// ---- the right: the stand of 2026. Eight rows at the lawn, a floor of glass, eighteen rows and a flat roof over all ----
function anglesea(s:Stage){
 // Measured on three photographs (0132 from the end, 0135 from the pitch, 0223 from across), whose cameras were found first: the roof begins nearly
 // three metres before the front row, falls by a metre and a half to the line of the columns and turns up again behind them. Seven wide blocks of
 // fourteen metres and three quarters, a narrow one at each end: a hundred and nineteen metres in all.
 const half=59.6,F=21.7,z0=2.9,zc=-25.2,zr=-29.4,head=(z:number)=>z>zc?F-1.5*(z0-z)/(z0-zc):F-1.5+.35*(zc-z),open=shelter([F,z0-.2],[1.2,7],zr+.2,half,(_,z)=>head(z)-.4)
 const edge=8,wide=(2*half-2*edge)/7,cut=(i:number)=>-half+edge+(i-1)*wide,parts=[[-half,cut(1),1],[cut(1),cut(8),7],[cut(8),half,1]] as const,blocks=Array.from({length:9},(_,i)=>[i?cut(i):-half,i<8?cut(i+1):half] as const)
 const {k,end,root}=rise(s,spot(s,43.0,-52.5,-PI/2),open,91,.62),{b,low,print,r}=k,cast=paint('render',cement),white=paint('render',0xdad9d3),steel=paint('steel',0xb9bfc1),floor_=paint('concrete',0xa7a59d),lined=paint('steel',0x93204c)
 // Below: a wall of white concrete, cut by the stairs that come down between the blocks.
 // Beside every one of them but the first a way into the stand is cut down to the grass, its cheeks painted crimson.
 const y=1.6,up=.42,back=.90,rows=8,low_:Exit[]=[];for(let i=2;i<9;i++)low_.push({x:cut(i)-1.88,w:1.9,from:0,to:3,floor:.12,lined})
 for(const [x0,x1,blocks] of parts)bank(k,{x0,x1,y,z:-1.0,rows,up,back,blocks,pitch:.5,aisle:blocks>1?1.5:.5,full:.86,seat:()=>navy,wall:white,exits:low_.filter(e=>e.x>=x0-.1&&e.x<=x1+.1)})
 for(let i=1;i<9;i++){const x=cut(i);flight(b,[x,0,1.7],[x,y,-.42],1.45,low);for(const e of [-1,1])b.slab(white,x+e*.84,.85,.45,.16,1.7,2.2,'b');if(i>1){const m=paint('steel',0xe9ebea);for(const h of [.5,.98])b.pipe(P.zinc(),[[x-2.75,h,.05],[x-1.0,h,.05]],.022,low?4:6);b.slab(m,x-1.88,.50,.09,1.6,.82,.03,'b')}}
 // The floor behind them: people with glasses in their hands, doors of glass, a rail in front.
 const fl=y+rows*up-.1,zf=-1.0-(rows-.5)*back;b.slab(floor_,0,fl-.12,(zf-14)/2,2*half,.24,14+zf,'');fence(b,[cut(1)-1.4,fl,zf-.12],[cut(8)+1.4,fl,zf-.12],1.06,'tube',low)
 lounge(k,{x0:cut(1),x1:cut(8),y:fl,h:3.0,z:-10.8,bay:2.46,frame:'steel',colour:0xd5d7d4,deep:3})
 // At either end, over the short block, a box for whoever speaks and judges: glass right behind the last row, beige board under it.
 for(const [p,q] of [[-half+.5,cut(1)-1.5],[cut(8)+1.5,half-.5]] as const){const m=(p+q)/2;b.slab(paint('render',0xb9b1a0),m,fl+.42,-7.92,q-p,.84,.16,'');lounge(k,{x0:p,x1:q,y:fl+.84,h:2.16,z:-7.95,bay:(q-p)/4,frame:'steel',colour:0x3a4043,deep:3});for(const e of [p,q])b.slab(white,e,fl+1.5,-9.4,.16,3.0,2.9,'')}
 for(let i=0;i<(low?26:96);i++)k.person(cut(1)+(cut(8)-cut(1))*r(),fl,zf-.7-1.9*r(),r()<.12,(r()-.5)*1.4)
 // Upstairs. The front is one band of white concrete, with a pane on top of it.
 const Y=8.7,UP=.54,BACK=.87,ROWS=18,Z=-8.9,top=Y+(ROWS-1)*UP,Zb=Z-(ROWS-.5)*BACK
 b.slab(white,0,8.51,-8.17,2*half+.4,1.06,.34,'');b.quad(cast,[half,7.98,-19.4],[-half,7.98,-19.4],[-half,7.98,-8.05],[half,7.98,-8.05],[1,0,0]);const bay=[-half,...blocks.slice(1,8).flatMap(([p,q])=>[p,(p+q)/2]),cut(8),half];for(const [i,x] of bay.entries())b.slab(white,x,(fl+7.98)/2,-9.6,i%2?.95:.55,7.98-fl,.6,'tb')
 // Cameras and small lamps under the band, and the name of the house once on it.
 if(!low)for(const [i,x] of bay.entries()){if(i%3)continue;b.slab(paint('steel',0xe4e5e2),x+1.1,7.86,-8.3,.16,.12,.2,'');b.pipe(paint('steel',0x26292b),[[x+1.1,7.80,-8.25],[x+1.1,7.74,-8.08]],.06,8)}
 // White seats across the navy ones, a letter to every other block.
 const said=(x:number,j:number)=>[['R',3],['D',5],['S',7]].some(([c,i])=>lettered(c as string,(x-cut(i as number)-3.2)/8.4,(j-2.5)/12.001))
 const exits:Exit[]=[];for(let i=1;i<9;i++)exits.push({x:cut(i),w:1.7,from:0,to:3,floor:8.4,lined,side:.82})
 for(const [x0,x1,blocks] of parts)bank(k,{x0,x1,y:Y,z:Z,rows:ROWS,up:UP,back:BACK,blocks,pitch:.5,aisle:blocks>1?1.35:.3,full:.16,foot:7.98,seat:(x,j)=>said(x,j)?0xe8e9e6:navy,wall:cast,exits:exits.filter(e=>e.x>=x0-.1&&e.x<=x1+.1)})
 // The number of the block over the door, white on crimson.
 for(const e of exits){const t=print.face('way'+round(e.x),64,64,words(String(201+round((e.x-cut(1))/wide)),'#93204c','#ffffff','700',.5));print.board(e.x,Y+4*UP+.05,Z-3*BACK-.33,.62,.62,t)}
 // The walk behind the last row, a wind screen of glass between the columns, daylight above it.
 b.slab(floor_,0,top-.1,Zb-.55,2*half,.2,1.1,'');for(const h of [.55,1.05])b.pipe(P.zinc(),[[-half,top+h,Zb+.02],[half,top+h,Zb+.02]],.024,low?4:6)
 {const n=36,w=2*half/n;for(let i=0;i<n;i++)clear(k.glass,-half+(i+.5)*w,top+.95,Zb-1.0,w-.08,1.7)}
 for(let i=0;i<(low?12:34);i++)k.person(-half+1+(2*half-2)*r(),top,Zb-.3-.5*r(),false,(r()-.5)*1.2)
 // The roof: sheet folded finely from front to back, on fourteen deep beams that run the whole length. What carries them lies on top.
 const L=half+2.6,folds=[z0,-6.5,-15.9,zc,zr],under=paint('sheet',0x79776a),skin=paint('sheet',0xd2d6d6),m=low?6:18
 for(let j=0;j<4;j++){const a=folds[j],c=folds[j+1];for(let i=0;i<m;i++){const x0=-L+2*L*i/m,x1=-L+2*L*(i+1)/m;b.quad(under,[x1,head(a),a],[x0,head(a),a],[x0,head(c),c],[x1,head(c),c],[0,0,1]);b.quad(skin,[x0,head(a)+.42,a],[x1,head(a)+.42,a],[x1,head(c)+.42,c],[x0,head(c)+.42,c],[1,0,0])}}
 for(let j=0,n=low?7:14;j<n;j++){const z=z0-.9-j*(low?4.6:2.3);b.slab(paint('steel',0x666a65),0,head(z)-.15,z,2*L-.3,.30,.12,'t')}
 {const f=paint('steel',0xc3c8c8);b.slab(f,0,F+.22,z0,2*L,.56,.14,'');b.slab(f,0,head(zr)+.2,zr,2*L,.5,.14,'');for(const e of [-1,1])for(const [a,c] of [[z0,zc],[zc,zr]]){b.quad(f,[e*L,head(a)-.04,a],[e*L,head(c)-.04,c],[e*L,head(c)+.44,c],[e*L,head(a)+.44,a]);b.quad(f,[e*L,head(c)-.04,c],[e*L,head(a)-.04,a],[e*L,head(a)+.44,a],[e*L,head(c)+.44,c])}}
 for(const [i,x] of bay.entries()){const c=(z:number,q=0):P3=>[x,head(z)+q,z]
  b.slab(steel,x,(top+head(zc))/2,zc+.1,.36,head(zc)-top,.36,'tb');b.pipe(steel,[[x,7.4,Zb-1.2],[x,head(-28.4)-.1,-28.4]],.19,low?5:8)
  // The trusses lie on top of it: up from the back edge, a peak, then a long way down to the front.
  if(low&&i%2)continue;const N:P3[]=[c(zr+.3,.5),[x,head(-22)+2.9,-23.2],[x,head(-11)+1.9,-11],c(z0-.6,.6)];for(let j=0;j<3;j++)b.bar(steel,N[j],N[j+1],.2,.24,false);b.bar(steel,N[1],c(-23.2,.4),.18,.18,false);b.bar(steel,N[2],c(-11,.4),.14,.14,false);if(!low){b.bar(steel,N[1],c(-15.6,.5),.12,.12,false);b.bar(steel,c(-15.6,.5),N[2],.12,.12,false);b.bar(steel,N[2],c(-6,.5),.1,.1,false)}}
 b.pipe(steel,[[-L+1,head(-22)+2.9,-23.2],[L-1,head(-22)+2.9,-23.2]],.13,low?4:7);b.pipe(steel,[[-L+1,head(-11)+1.9,-11],[L-1,head(-11)+1.9,-11]],.09,low?4:6)
 // Floodlights in pairs along the front edge, black boxes that look down on the lawn.
 for(let i=0;i<16;i++){const x=-half+3.72+i*7.44;for(const e of low?[0]:[-.75,.75]){const v=i%3===1?-9.6:.8;b.slab(paint('steel',0x1b1d1f),x+e,head(v)-.46,v,1.15,.5,.42,'');glow(s,k,x+e,head(v)-.73,v+.05,1.0,.05,.34)}}
 for(let i=0;i<7;i++)array(k,-50.4+i*16.8,head(-2.4)-.3,-2.4,0,low?4:6)
 // Seen from behind: feet of concrete, a floor of grey panels with a band of green glass in it, the ribs of the terrace.
 {const pan=paint('sheet',0x9da2a4),zp=-25.4;b.quad(paint('render',0x4b4f51),[half,0,-22.2],[-half,0,-22.2],[-half,3,-22.2],[half,3,-22.2]);b.quad(pan,[half,3,zp],[-half,3,zp],[-half,6.1,zp],[half,6.1,zp]);b.quad(pan,[-half,6.1,zp],[-half,6.1,-21.6],[half,6.1,-21.6],[half,6.1,zp]);b.quad(cast,[half,3,-22.2],[-half,3,-22.2],[-half,3,zp],[half,3,zp])
  for(const [p,q] of blocks){const g=paint('glass',0x36544d);b.quad(g,[q-1.1,3.35,zp-.05],[p+1.1,3.35,zp-.05],[p+1.1,5.0,zp-.05],[q-1.1,5.0,zp-.05])}
  for(const x of bay){b.slab(cast,x,1.5,-24.4,.6,3,.6,'tb');b.bar(cast,[x,Y-.95,-9.4],[x,top-1.05,Zb],.42,.85,false);b.slab(cast,x,(top-1)/2+1.5,Zb+.3,.5,top-4,.8,'tb')}}
 // The open ends: a frame of concrete with the stairs behind it, and glass along the slope.
 for(const e of [-1,1]){const x=e*(half+.12),B=(a:P3,c:P3,w:number,h:number)=>b.bar(white,a,c,w,h,false)
  // The beam under the seats is stepped on top like the rows it carries, and so is the wall below: that is what one sees of it from the lawn.
  const under=(z:number)=>Y-.75+(top-Y)*(Z-z)/(Z-Zb+BACK/2);B([x,Y-.75,Z+.6],[x,top-.75,Zb-.5],.42,.9);if(!low)for(let j=0;j<ROWS;j++)b.slab(white,x,Y+j*UP-.21,Z-j*BACK,.42,.62,BACK+.02,'');if(!low)for(let j=0;j<rows;j++)b.slab(white,x+e*.02,y+j*up-.05,-1-j*back,.30,.7,back+.02,'')
  B([x,fl-.16,-7.9],[x,fl-.16,-24.6],.42,1.05);B([x,9.2,-10.6],[x,9.2,-25.6],.42,1.15);for(const z of [-10.9])b.slab(white,x,(under(z)-.3)/2,z,.44,under(z)-.3,.85,'tb');for(const [h,v] of [[fl-.68,-1],[8.62,-1]] as const)for(const [q,d] of [[-11.3,-1],[Zb+.08,1]] as const)b.leaf(white,[x,h,q],[x,h,q+d*1.1],[x,h+v*.62,q],[x,h+v*.62,q]);b.slab(white,x,(top-.2)/2,Zb-.4,.46,top-.2,.95,'b')
  flank(b,e*half,e,[[-.2,y-.2],[-1.1,y-.16],[zf,y-.16+up*(-1.1-zf)/back],[zf-.02,fl]],-9,white)
  // Every row shows as a step in the wall, and a sheet of glass stands on the steps.
  if(!low)for(let j=0;j<4;j++){const a=-.95-j*2*back,c=a-2*back+.05,g=(q:number)=>y+.36+up*(-1-q)/back;{const p=[x,g(a)+.55,a] as P3,q=[x,g(c)+.55,c] as P3;slanted(k.glass,e>0?p:q,e>0?q:p,1.1)};b.pipe(P.zinc(),[[x,g(a)+1.12,a],[x,g(c)+1.12,c]],.022,4);b.pipe(P.zinc(),[[x,g(a),a],[x,g(a)+1.12,a]],.018,4)}
  for(let j=0,n=low?6:12;j<n;j++){const t=(j+.5)/n,z=Z+(Zb-Z)*t,h=Y+(top-Y)*t;{const a=Z-(Z-Zb)*j/n,c=Z-(Z-Zb)*(j+1)/n+.05,g=(q:number)=>Y+(top-Y)*(Z-q)/(Z-Zb)+.12;{const p=[x,g(a)+.62,a] as P3,q=[x,g(c)+.62,c] as P3;slanted(k.glass,e>0?p:q,e>0?q:p,1.25)};b.pipe(P.zinc(),[[x,g(a)+1.27,a],[x,g(c)+1.27,c]],.022,4);b.pipe(P.zinc(),[[x,g(a)+.02,a],[x,g(a)+1.27,a]],.018,4)}void z;void h}
  // Behind the front column the wall is closed: a panel, and the window of the box beside the seats.
  b.slab(white,x-e*.06,(fl+7.98)/2,-9.55,.30,8.0-fl,2.3,'');b.slab(paint('steel',0x2b3134),x+e*.10,fl+1.75,-9.15,.05,2.5,1.45,'');for(const q of [-9.48,-8.82])b.slab(paint('glass',0x3b5a5c),x+e*.14,fl+1.75,q,.03,2.3,.60,'');b.slab(white,x-e*.06,2.1,-9.95,.30,4.2,2.2,'b')
  for(let j=0;j<2;j++)flight(b,[e*(half-1.4),fl+j*4.2,-13.4-j*2],[e*(half-1.4),fl+j*4.2+3.4,-19.4],1.5,low)}
 shells(root,k.seats,low);end()
}
// ---- the left: the Grandstand of 1927 behind, and before it a roof of cloth on twelve frames ----
function grandstand(s:Stage){
 const half=60,front=15.4,H=(z:number)=>front-(2.8-z)*.158,open=shelter([front-.6,2.6],[1.1,6],-24,half,(_,z)=>H(z)-.2)
 const {k,end,root}=rise(s,spot(s,-38.6,-42,PI/2),open,97,.62),{b,low,print,r}=k,iron=paint('steel',0x868e91),steel=paint('steel',0xb4babb),wall=paint('render',0x98a6a3),white=paint('render',0xe3e2dc),linen=paint('render',0xdedfdb)
 const y=1.45,up=.40,back=.80,rows=20,top=y+(rows-1)*up,z1=-1.3-(rows-.5)*back,x0=-19.5
 // Seven blocks of blue seats with cream stairs. In the middle of the first two the way to the box of honour.
 bank(k,{x0,x1:half,y,z:-1.3,rows,up,back,blocks:7,pitch:.5,aisle:1.25,full:.84,seat:(x,j)=>lot([round(x*2),j,1],7)<.03?0x5b8fb8:sky,step:paint('precast',0xbdb79f),wall,exits:[{x:2.4,w:3.0,from:0,to:7},{x:25.9,w:2.4,from:0,to:4},{x:48.6,w:2.4,from:0,to:4}]})
 // The way under the seats in the middle of the first two blocks has the shield of the society over it, on a panel the colour of stone.
 {const x=2.4,g=paint('render',0xa99d8c);b.slab(g,x,4.22,-7.17,2.96,2.12,.07,'b');for(let i=0;i<(low?2:4);i++)k.person(x-.9+1.8*r(),1.08,-3.4-2.6*r(),false,(r()-.5)*.7);const crest=print.face('crest',256,256,(c,W)=>{c.fillStyle='#a99d8c';c.fillRect(0,0,W,W);c.fillStyle='#1d2845';c.beginPath();c.moveTo(W*.2,W*.12);c.lineTo(W*.8,W*.12);c.lineTo(W*.8,W*.55);c.quadraticCurveTo(W*.76,W*.8,W*.5,W*.92);c.quadraticCurveTo(W*.24,W*.8,W*.2,W*.55);c.fill();c.fillStyle='#e6dfc4';c.font=`700 ${W*.26}px Besley,Georgia,serif`;c.textAlign='center';c.textBaseline='middle';c.fillText('RDS',W/2,W*.46)});print.board(x,4.42,-7.12,.95,.95,crest)
  // Two flights with a red carpet, left and right of the first block.
  const red=paint('fibre',0x8e1c2c);for(const X of [x0-.2,-8.1]){for(let j=0;j<rows;j++){const Z=-1.3-j*back+back/2,Y=y+j*up;b.quad(red,[X-.8,Y+.03,Z],[X+.8,Y+.03,Z],[X+.8,Y+.03,Z-back],[X-.8,Y+.03,Z-back]);b.quad(red,[X-.8,Y-up+.02,Z+.01],[X+.8,Y-up+.02,Z+.01],[X+.8,Y+.03,Z+.01],[X-.8,Y+.03,Z+.01])}for(const e of [-1,1])b.bar(white,[X+e*.86,y+.75,-.9],[X+e*.86,top+.9,z1],.05,.05,false)}}
 // The end by the gate: six rows of seats at the lawn, above them four long steps laid for lunch. Each front is a
 // navy board with the name of whoever has booked it, and over its top hangs the white cloth of the tables.
 bank(k,{x0:-half,x1:x0-1.4,y,z:-1.3,rows:6,up,back,blocks:4,pitch:.5,aisle:1.25,full:.9,seat:()=>sky,step:paint('precast',0xbdb79f),wall})
 {const T:At[]=[],C:At[]=[],laid_:At[][]=[[],[],[]],n=4,z0=-1.3-5.5*back,y0=y+6*up,deep=(rows-6)*back/n,x1=x0-1.4,w=half+x1,rise=(rows-6)*up/n,board=paint('render',0x232d49),name=print.face('lunch',1024,40,(c,W,Hh)=>{c.fillStyle='#232d49';c.fillRect(0,0,W,Hh);c.textAlign='center';c.textBaseline='middle';for(const [i,t] of ['Tuohy','BRANNIGAN’S','Rathmore','HARROWAY'].entries()){c.fillStyle=i%2?'#e9e4d2':'#cfd8e6';c.font=`600 ${Hh*.6}px ${i%2?'Besley,Georgia,serif':'Archivo Variable,Archivo,sans-serif'}`;c.fillText(t,W*(i+.5)/4,Hh*.54)}})
  for(let j=0;j<n;j++){const Z=z0-j*deep,Y=y0+j*rise;b.slab(paint('concrete',0xa9a69c),(x1-half)/2,Y-.15,Z-deep/2,w,.3,deep,'b')
   // Three stairs cut through it, so the long front falls into four pieces of unequal length.
   const cuts=[-half,-half+w*.27,-half+w*.52,-half+w*.78,x1];for(let q=0;q<4;q++){const a=cuts[q]+.55,c=cuts[q+1]-.55,m=(a+c)/2,W=c-a;b.slab(board,m,Y-.25,Z+.03,W,1.3,.07,'b');b.slab(linen,m,Y+.60,Z+.02,W,.44,.11,'b');b.slab(linen,m,Y+.80,Z-.24,W,.05,.52,'');if(!low||q%2)print.board(m,Y-.16,Z+.075,min(W,9.4),.37,name)
    for(let i=0,N=round(W/(low?3.2:1.5));i<N;i++)if(r()<.9)k.person(a+.4+(W-.8)*(i+.5)/N+.2*(r()-.5),Y,Z-.78,true,(r()-.5)*.7)
    // What a lunch of three hours leaves on the cloth: plates, glasses, a bottle, the catalogue of the day.
    if(!low)for(let i=0,N=round(W/.62);i<N;i++)if(r()<.8)laid_[floor(2.99*r())].push([a+.3+(W-.6)*(i+.5)/N+.16*(r()-.5),Y+.826,Z-.25+.12*(r()-.5),(r()-.5)*1.2,.94+.12*r()])}
   // Nobody looks out under the steps, neither behind the stairs nor beside the carpet.
   for(let q=1;q<4;q++)b.slab(paint('concrete',0x8f8c84),cuts[q],Y-rise/2-.15,Z-.42,1.3,rise,.1,'b');b.slab(paint('concrete',0xa9a69c),x1+.06,Y-.6*rise,Z-deep/2,.12,1.4*rise,deep+.1,'b')
   for(let q=1;q<4;q++)for(let i=0;i<4;i++)b.slab(paint('precast',0xbdb79f),cuts[q],Y-rise+(i+.5)*rise/4,Z+.55-i*.28,1.0,rise/4,.3,'b')
   for(let i=0;i<(low?5:12);i++){let x=-half+1.8+(w-3.6)*(i+.5)/(low?5:12);const z=Z-1.85;for(let q=1;q<4;q++)if(abs(x-cuts[q])<1.5)x=cuts[q]+(x<cuts[q]?-1.5:1.5);T.push([x,Y,z]);for(let q=0;q<3;q++){const a=PI*.5+(q-1)*1.35+PI,X=x+.86*cos(a),V=z+.62*sin(a);C.push([X,Y,V,atan2(x-X,z-V)]);if(r()<.8)k.person(X,Y,V,true,(r()-.5)*1.1)}}}
  // They were counted in the frame of the stand: into the world with them.
  const w_=(l:At[]):At[]=>l.map(([x,y,z,t=0])=>[-38.6+z,y,-42-x,t+PI/2]);const seen=(x:number,y:number,z:number)=>.72*open(-42-z,y,x+38.6,0,1,0);table(s,w_(T),0xd9d7cf,seen);chair(s,w_(C),0xd6d5ce,seen)
  const bowl=(b:Body,x:number,z:number,h=.19)=>b.turn(paint('glass',0xc9d2d2),x,z,[[.032,0],[.030,.006],[.005,.012],[.005,h*.5],[.034,h*.66],[.036,h*.82],[.029,h]],7),plate=(b:Body,x:number,z:number,R:number)=>b.turn(paint('render',0xf1f0ea),x,z,[[R*.55,0],[R,.016],[R*.96,.020],[R*.6,.008],[0,.008]],11)
  stamp(s,'Lunch',b=>{plate(b,0,0,.125);bowl(b,.17,.10);b.slab(paint('canvas',0x31415f),-.18,.012,0,.09,.02,.17,'')},w_(laid_[0]),{cast:false})
  stamp(s,'Lunch',b=>{b.turn(paint('glass',0x1c3324),0,.05,[[.036,0],[.037,.18],[.014,.235],[.014,.30],[0,.30]],8);b.turn(paint('render',0xe9e2cc),0,.05,[[.0378,.06],[.0378,.14]],8);bowl(b,-.13,.02);bowl(b,.12,-.06,.17)},w_(laid_[1]),{cast:false})
  stamp(s,'Lunch',b=>{b.slab(paint('render',0xf0efe8),0,.006,0,.15,.012,.21,'');b.slab(paint('render',0x9d2740),0,.0125,-.04,.13,.002,.08,'');bowl(b,.16,.05);plate(b,-.2,.03,.09)},w_(laid_[2]),{cast:false})
  flank(b,-half,-1,[[-.6,y+.7],[-1.5,y+.8],[z1,top+.9],[z1-.02,top]],-18,wall)}
 b.slab(linen,0,y-.35,-.72,2*half,1.3,.08,'b')
 // Behind the last row the band with the letters of the place, then white rooms with a long window.
 b.slab(paint('render',0x1f2a45),0,top+1.05,z1-.35,2*half,.95,.2,'b');{const f=print.face('rds-row',2048,64,(c,W,Hh)=>{c.fillStyle='#1d2845';c.fillRect(0,0,W,Hh);c.fillStyle='#dfe3ea';c.font=`600 ${Hh*.62}px Besley,Georgia,serif`;c.textBaseline='middle';c.textAlign='center';for(let i=0;i<14;i++)c.fillText('RDS',W*(i+.5)/14,Hh*.54)});for(const x of [-30,30])print.board(x,top+1.05,z1-.23,59.8,.8,f)}
 b.slab(white,0,top+1.6,z1-3.3,2*half,3.6,5.6,'kt');for(const [a,c] of [[-58,-24],[-18,-5.5],[9,30],[33,57]] as const)lounge(k,{x0:a,x1:c,y:top+1.75,h:1.35,z:z1-.42,bay:1.9,frame:'steel',colour:0xdfe0dc})
 b.slab(paint('render',0x23272b),1.8,top+2.5,z1+.2,13.5,1.9,1.6,'');{const w=13,n=7;for(let i=0;i<n;i++)clear(k.glass,1.8-w/2+(i+.5)*w/n,top+2.5,z1+1.02,w/n-.08,1.4)}
 // The cloth. High at the lawn, low at the back; between two frames it hangs, and its edge draws in.
 {const n=11,w=2*half/n,zb=-24.2,skin=paint('canvas',0xdcd9cd),in_=paint('canvas',0x807f78),weld=paint('canvas',0x47463e);for(let i=0;i<n;i++){const Q=(lift:number)=>(u:number,v:number):P3=>{const sag=sin(PI*u)**1.25,z=2.95-2.05*sin(PI*u)**.85*(1-v)-(2.75-zb)*v;return [-half+(i+u)*w,H(z)+lift-sag*(.10+2.7*v*v*(1.35-v*.55)),z]};const a=Q(.05),t=Q(0);membrane(b,skin,(u,v)=>a(u,v),low?5:10,low?3:6,false,'v');membrane(b,in_,(u,v)=>t(1-u,v),low?5:10,low?4:8,false,'v')
   // The sheets are welded: two seams to the back in every bay, four across, and a wider pocket along the frame.
   if(!low){/* A seam lies on the facets of the sheet and not on the curve they stand for: between two corners it sank into the cloth. */const true_=Q(-.018),under=(u:number,v:number):P3=>{const f=min(9,floor(u*10+1e-6)),g=min(7,floor(v*8+1e-6)),p=u*10-f,q=v*8-g,A=true_(f/10,g/8),B=true_((f+1)/10,g/8),C=true_(f/10,(g+1)/8),D=true_((f+1)/10,(g+1)/8);return [0,1,2].map(k=>p+q<=1?A[k]+(B[k]-A[k])*p+(C[k]-A[k])*q:D[k]+(C[k]-D[k])*(1-p)+(B[k]-D[k])*(1-q)) as unknown as P3},strip=(p:(q:number)=>[number,number],du:number,dv:number,m:number)=>{for(let j=0;j<m;j++){const [a0,b0]=p(j/m),[a1,b1]=p((j+1)/m);b.leaf(weld,under(a0,b0),under(a1,b1),under(a1+du,b1+dv),under(a0+du,b0+dv),[1,0,0])}}
    for(const u of [.335,.665])strip(q=>[u,q],.0055,0,8);for(const v of [.2,.4,.6,.8])strip(q=>[q,v],0,.0022,10);strip(q=>[.0,q],.028,0,8);strip(q=>[.972,q],.028,0,8)}}
  for(let i=0;i<=n;i++){const x=-half+i*w,c=(z:number,q:number):P3=>[x,H(z)+q,z]
   // A lattice over every seam, a mast of four legs on it, stays to the front tube.
   b.bar(steel,c(2.9,.55),c(-13,.75),.14,.16,false);b.bar(steel,c(2.9,.12),c(-23.8,.12),.12,.14,false);if(!low)for(let j=0;j<8;j++)b.bar(steel,c(2.6-j*1.95,j%2?.55:.15),c(.65-j*1.95,j%2?.15:.6),.05,.05,false)
   for(const e of [-.55,.55])for(const o of low?[0]:[0,-1.1])b.bar(iron,[x+e,H(-11.8)+.2,-11.8+o],[x+e*.55,H(-11.8)+5.4,-12.3+o*.55],.13,.13,false);b.slab(iron,x,H(-11.8)+5.45,-12.6,.95,.16,.95,'');if(!low)for(let j=0;j<4;j++)b.bar(iron,[x-.5+.06*j,H(-11.8)+.6+j*1.2,-11.9],[x+.5-.06*j,H(-11.8)+1.7+j*1.2,-12.0],.06,.06,false)
   for(const e of low?[0]:[-1.7,1.7])b.bar(iron,[x+e*.15,H(-11.8)+5.3,-12.4],[x+e,H(1.9)+.5,1.9],.075,.075,false);b.bar(iron,[x,H(-11.8)+5.3,-12.8],c(-23.8,.2),.10,.10,false)
   b.slab(paint('steel',0x9ea4a5),x,front+.12,3.0,.95,.34,.62,'');b.slab(paint('steel',0x24272a),x,front-.22,3.05,.8,.34,.5,'');glow(s,k,x,front-.42,3.05,.66,.05,.4);b.slab(steel,x,(top+H(-19))/2,-19.2,.3,H(-19)-top,.3,'tb');b.slab(steel,x,H(-23.6)/2,-23.6,.36,H(-23.6),.36,'tb')}
  b.pipe(steel,[[-half-.4,front+.42,2.95],[half+.4,front+.42,2.95]],.10,low?5:8)}
 b.quad(paint('render',0xb7b5ac),[half,0,-23.4],[-half,0,-23.4],[-half,H(-23.4)-1.6,-23.4],[half,H(-23.4)-1.6,-23.4]);flank(b,half,1,[[-.6,y+.4],[-1.5,y+.5],[z1,top+.9],[z1-.02,top]],-23.4,wall);for(const x of [-41,-14,14,41])speakers(b,x,H(-3)-.8,-3,4)
 shells(root,k.seats,low);end()
}
// ---- behind the gate: the long white pavilion, the way in, the clock tower and the bar at its foot ----
function gateside(s:Stage,screens:NonNullable<Built['screens']>){
 const {k,end}=works(s,103,[1024,1024]),{b,low,print,r}=k,W=paint('timber',0xeeede6),G=paint('timber',bottle),lead=paint('sheet',verdigris)
 // The pavilion goes on where the stand ends. Its floor is a hand above the grass, its front is open.
 {const x=51.3,z=34.4,yaw=-PI/2,long=52.4,wide=14.6,f=new Face(b,x,.5,z,yaw),T:At[]=[],C:At[]=[];pavilion(k,{x,z,yaw,long,wide,eave:3.7,rise:3.6,bay:low?10:5,floor:.5,skirt:0xe6e6e0,sides:['open','glass','white','glass'],gable:['glass','glass'],tones:[0xdddcd5,0xd0d1cb,0xe2e0d8,0xc9cac5],folds:1} as never)
  b.slab(paint('timber',0x8f8a7d),x,.42,z,wide,.16,long,'b');f.box(paint('canvas',0xe9e9e3),-long/2,long/2,-.5,.06,wide/2-.05,wide/2+.02,'k');fence(b,f.at(-long/2+.1,0,wide/2-.12),f.at(long/2-.1,0,wide/2-.12),1.02,'tube',low);f.box(paint('canvas',0x2a3a63),-long/2,long/2,.15,.85,wide/2-.10,wide/2-.06,'k')
  for(let i=0;i<(low?14:36);i++){const u=-long/2+1.8+(long-3.6)*((i*.618)%1),o=-wide/2+2.4+(wide-4.4)*((i*.381)%1),p=f.at(u,0,o);T.push(p);for(let j=0;j<4;j++){const a=j*PI/2+i,q=f.at(u+.92*cos(a),0,o+.92*sin(a));C.push([q[0],q[1],q[2],atan2(p[0]-q[0],p[2]-q[2])]);if(r()<.8)k.person(q[0],q[1],q[2],true,r()<.6?yaw+(r()-.5):atan2(p[0]-q[0],p[2]-q[2]))}}
  for(let i=0;i<(low?10:34);i++)k.person(...f.at(-long/2+1+(long-2)*r(),0,wide/2-.6-.8*r()),false,yaw+(r()-.5)*.8);table(s,T);chair(s,C)}
 // The way in: two dark posts with a beam, sand on the grass, white boards behind and a bend in the path.
 const f=floorAt(s.site),g=f.gate;for(const e of [-1,1])b.slab(paint('steel',0x2c3a40),g+e*2.35,2.35,60.3,.36,4.7,.36,'b');b.slab(paint('steel',0x2c3a40),g,4.6,60.3,5.1,.46,.4,'');if(!low)for(const e of [-1,1]){b.slab(paint('steel',0x3b484d),g+e*2.35,.03,60.3,.62,.05,.62,'b');for(const [p,q] of [[-1,-1],[1,-1],[-1,1],[1,1]] as const)b.slab(P.zinc(),g+e*2.35+p*.25,.07,60.3+q*.25,.05,.05,.05,'b');for(const q of [-1,1])b.slab(paint('steel',0x3b484d),g+e*2.35,4.38,60.3+q*.19,.44,.86,.02,'b');for(const y of [4.06,4.22,4.54,4.70])for(const p of [-.13,.13])for(const q of [-1,1])b.slab(P.zinc(),g+e*2.35+p,y,60.3+q*.21,.035,.035,.025,'')}{const t=print.face('gate',384,34,words('RDS  MAIN ARENA','#2c3a40','#dfe4e2','600',.6));print.quad([g+2.1,4.42,60.09],[g-2.1,4.42,60.09],[g-2.1,4.79,60.09],[g+2.1,4.79,60.09],t)}
 // In Ballsbridge the path bends behind the boards. Here it runs on as far as whoever rides in needs it, and bends behind the offices.
 sheet(s,sanded({colour:0x9c8a70,ridden:.8,damp:.4}),[[g-2.4,59.2],[g+2.4,59.2],[g+2.9,66],[g+3.1,96],[g+5.4,99.4],[g+14,101],[g+14,106.4],[g-3.2,106.4],[g-3.1,66]],.022,'Path of the riders')
 for(const [a,c,h] of [[[g+4.4,64],[g+12,66],2.1],[[g-3.6,65],[g-3.6,81],2.1],[[g-3.6,86.5],[g-3.6,107],2.1],[[g-3.6,107],[g+14,107],2.1]] as [Corner,Corner,number][]){const L=hypot(c[0]-a[0],c[1]-a[1]);b.bar(W,[a[0],h/2,a[1]],[c[0],h/2,c[1]],.1,h,false);/* Painted planks, one beside the other, and a rail with a nose on top. */b.bar(W,[a[0],h+.03,a[1]],[c[0],h+.03,c[1]],.17,.06,false);if(!low){const X=(c[0]-a[0])/L,Z=(c[1]-a[1])/L,seam=paint('timber',0x9c9a90);for(let t=.22;t<L;t+=.245){const w=.006+.003*sin(t*37),q=t+.012*sin(t*11);for(const o of [-.053,.053]){const P=(t:number,y:number):P3=>[a[0]+X*t-Z*o,y,a[1]+Z*t+X*o];b.leaf(seam,P(q-w,.03),P(q+w,.03),P(q+w,h),P(q-w,h))}}}for(let i=0;i<=L/2;i++){const t=min(1,i*2/L);b.slab(W,a[0]+(c[0]-a[0])*t,h/2+.05,a[1]+(c[1]-a[1])*t,.16,h+.1,.16,'b')}}
 // Behind the path the offices of the week: white cabins on white cabins, a row of small windows above, their flat edge as high as the ridge of the tent.
 {const cabinWindow=(f:Face,m:number,v:number,i:number)=>{const W=paint('timber',0xf2f1ec),G=[0x4d585e,0x3e484e,0x5a666b].map(c=>paint('mirror',c));for(const [p,q,y,t] of [[-.66,-.56,0,1.2],[.56,.66,0,1.2],[-.66,.66,1.1,1.2],[-.66,.66,0,.1]] as const)f.box(W,m+p,m+q,v+y,v+t,.03,.13,'k');f.sheet(G[i%3],m-.56,v+.1,m+.56,v+1.1,.06);f.box(W,m-.03,m+.03,v+.1,v+1.1,.05,.11,'ktb');f.box(P.zinc(),m-.74,m+.74,v-.05,v,.03,.2,'k');if(i%4===1)f.sheet(paint('render',0xd9d6cc),m-.55,v+.62,m+.55,v+1.09,.075)}
  const f=new Face(b,47.6,0,84,PI-.04),h=12.2,w0=paint('sheet',0xdfdfd9),w1=paint('sheet',0xd2d3ce),pane=paint('glass',0x4d585e),dark=paint('steel',0x8f9694);f.box(w0,-h,h,0,8.1,-6,0,'b');for(let i=0,n=8;i<n;i++){const u=-h+i*2*h/n,e=u+2*h/n;for(const [v,q] of [[.15,3.7],[4.15,3.75]] as const){f.box(i*3%4?w0:w1,u+.04,e-.04,v,v+q,0,.05,'k');if(i===6&&v>4)continue;for(const c of v>4?[.25,.75]:[.5]){const m=u+(e-u)*c;cabinWindow(f,m,v+1.25,i*7+round(v))}}f.box(dark,u-.05,u+.05,0,8.05,0,.08,'k')}
  f.box(dark,-h-.1,h+.1,8.05,8.3,-6.1,.12,'');f.box(dark,-h,h,3.95,4.12,0,.09,'k');
  // The end of them is what whoever rides in passes: the joints of the cabins, a window up and one down, a door on steel steps, a pipe for the rain and the meters.
  {const e=f.turned(h,0,-3,PI/2);for(const [v,q] of [[.15,3.7],[4.15,3.75]] as const)for(const [p,t] of [[-2.96,-1.02],[-.98,.98],[1.02,2.96]] as const)e.box(p>-2&&p<0?w1:w0,p,t,v,v+q,0,.045,'k');for(const u of [-3,3])e.box(dark,u-.06,u+.06,0,8.05,-.02,.09,'k');e.box(dark,-3,3,3.95,4.12,0,.09,'k');e.box(dark,-3.1,3.1,8.05,8.3,-.05,.12,'');cabinWindow(e,-1.95,5.4,3);cabinWindow(e,1.7,5.4,9);cabinWindow(e,1.7,1.4,5)
   e.box(paint('timber',0xc9ccc9),-1.95,-.95,.55,2.65,.05,.11,'k');e.box(paint('mirror',0x4d585e),-1.73,-1.17,1.65,2.4,.11,.125,'k');e.box(paint('steel',0x2f3537),-1.11,-1.05,1.45,1.6,.11,.18,'k');e.box(P.zinc(),-2.15,-.75,2.86,2.92,.05,.75,'');b.pipe(paint('render',0xdadad4),[e.at(2.8,8.0,.12),e.at(2.8,.2,.12)],.045,6)
   if(!low){for(let j=0;j<3;j++)e.box(P.zinc(),-2.07,-.83,.12+j*.17,.17+j*.17,.1+(2-j)*.28,.42+(2-j)*.28,'');for(const q of [-2.07,-.83])b.pipe(P.zinc(),[e.at(q,.1,.95),e.at(q,1.05,.95),e.at(q,1.5,.1)],.02,5);e.box(paint('sheet',0xe6e6e0),-.42,.46,.5,1.12,.09,.42,'');for(let j=0;j<5;j++)e.box(paint('steel',0x3c4346),-.36,.16,.58+j*.1,.62+j*.1,.42,.43,'k');e.box(paint('steel',0x868d8f),-.35,.25,2.2,3.1,.05,.24,'b');b.pipe(paint('render',0x26282a),[e.at(-.05,2.2,.14),e.at(-.05,.05,.12)],.02,4)}}
  // The machine that cools them, behind louvres; two doors with steel steps, boxes on the wall, cables in a tray, pipes for the rain, a rail on the roof.
  f.box(paint('steel',0x565d60),-h+.5,-h+5.1,4.7,7.5,.1,.3,'');for(let j=0;j<(low?6:17);j++)f.box(paint('steel',0x8b9396),-h+.45,-h+5.15,4.66+j*(low?.48:.17),4.75+j*(low?.48:.17),.3,.42,'k');for(const u of [-h+.4,-h+2.76,-h+5.12])f.box(paint('steel',0x737b7e),u-.05,u+.05,4.6,7.6,.1,.46,'')
  if(!low){for(const u of [-4.1,8.0]){f.box(paint('timber',0xc9ccc9),u-.5,u+.5,.55,2.65,.05,.11,'k');f.box(paint('mirror',0x4d585e),u-.28,u+.28,1.65,2.4,.11,.125,'k');f.box(paint('steel',0x2f3537),u+.34,u+.4,1.45,1.6,.11,.18,'k');for(let j=0;j<3;j++)f.box(P.zinc(),u-.62,u+.62,.12+j*.17,.17+j*.17,.1+(2-j)*.28,.42+(2-j)*.28,'');for(const e of [-.62,.62])b.pipe(P.zinc(),[f.at(u+e,.1,.95),f.at(u+e,1.05,.95),f.at(u+e,1.5,.1)],.02,5)}
   for(const [u,v] of [[-1.6,4.75],[4.6,4.7],[10.4,.55],[-7.6,.5]] as const){f.box(paint('sheet',0xe6e6e0),u-.44,u+.44,v,v+.62,.09,.42,'');for(let j=0;j<5;j++)f.box(paint('steel',0x3c4346),u-.38,u+.14,v+.08+j*.1,v+.12+j*.1,.42,.43,'k');b.pipe(paint('render',0xd8d8d2),[f.at(u+.3,v+.1,.12),f.at(u+.3,v-.4,.1)],.03,5)}
   f.box(P.zinc(),-h+5.6,h-.4,3.55,3.66,.05,.2,'k');for(const c of [.11,.14,.17])b.pipe(paint('render',c>.12?0x26282a:0x7a2a22),[f.at(-h+5.6,3.68,c),f.at(0,3.70,c),f.at(h-.4,3.68,c)],.014,4);for(const u of [-h+.15,0,h-.15])b.pipe(paint('render',0xdadad4),[f.at(u,8.0,.12),f.at(u,.2,.12)],.045,6);for(const v of [8.75,9.25])b.pipe(P.zinc(),[f.at(-h,v,-.5),f.at(h,v,-.5)],.02,5);for(let i=0;i<=8;i++)b.pipe(P.zinc(),[f.at(-h+i*h/4,8.2,-.5),f.at(-h+i*h/4,9.27,-.5)],.02,5);b.pipe(P.zinc(),[f.at(5,8.2,-2.4),f.at(5,12.4,-2.4)],.035,5);b.pipe(P.zinc(),[f.at(4.4,11.9,-2.4),f.at(5.6,11.9,-2.4)],.015,4)}
  for(let i=0;i<=4;i++)f.box(P.zinc(),-h+6+i*4.4,-h+6.06+i*4.4,4,8.6,.5,.56,'tb');for(const v of [4.0,5.05])f.box(P.zinc(),-h+6,h-.2,v,v+.06,.46,.58,'')}
 // Between the gate and the tower a pergola, and the board with the times above it.
 {const y=3.1,X=g-4.35,Z=69.6;for(let i=0;i<4;i++)for(const o of [0,1.65])b.slab(W,X+o,y/2,Z-3.6+i*2.4,.14,y,.14,'tb');for(const o of [0,1.65])b.slab(W,X+o,y,Z,.12,.2,7.9,'');for(let i=0;i<10;i++)b.slab(W,X+.82,y+.17,Z-3.7+i*.82,2.5,.14,.07,'')
  const p:P3=[28.2,6.3,70.6],t=PI-.35,F=new Face(b,p[0],0,p[2],t);screens.push({x:F.at(0,0,.12)[0],y:p[1],z:F.at(0,0,.12)[2],yaw:t,w:5.2,h:2.93});F.box(P.dark(),-2.75,2.75,4.7,7.9,-.35,.05,'');// Its two posts stand on the side of the tower, so that nobody rides against one: from there two arms carry it out over the path.
  const Q=paint('steel',0x5e6567);for(const e of [.62,2.3])F.box(Q,e-.11,e+.11,0,7.7,-.62,-.40,'b');for(const v of [4.95,7.35]){F.box(Q,-2.6,2.6,v,v+.16,-.58,-.42,'');for(const e of [-2.3,-.8])F.box(Q,e-.05,e+.05,v+.02,v+.14,-.44,-.33,'')}b.bar(Q,F.at(.6,5.1,-.5),F.at(-2.4,7.35,-.5),.09,.09,false);b.bar(Q,F.at(.62,4.9,-.51),F.at(2.3,3.2,-.51),.07,.07,false);b.bar(Q,F.at(2.3,4.9,-.51),F.at(.62,3.2,-.51),.07,.07,false);for(const e of [.62,2.3])F.box(paint('precast',0x9a968c),e-.34,e+.34,0,.34,-.85,-.17,'b')}
 // The clock tower. White frame, green panels, a clock to each side and a cap of old copper with a horse in the wind.
 {const x=23.6,z=67.6,w=1.9,F=new Face(b,x,0,z,PI-.12);F.box(paint('timber',0xe9e8e0),-w,w,0,8.1,-w*2,0,'b');for(let i=0;i<4;i++){const t=F.turned(...([[0,0,0],[w,0,-w],[0,0,-2*w],[-w,0,-w]] as P3[])[i],i*PI/2),half=w
   for(const e of [-1,1])t.box(W,e*half-.16,e*half+.16,0,8.1,-.1,.1,'kb');for(const [v,h] of [[.2,.3],[3.3,.24],[5.1,.42],[7.75,.36]] as const)t.box(W,-half-.05,half+.05,v,v+h,0,.14,'k');t.sheet(G,-half+.16,3.54,half-.16,5.1,.04);t.sheet(G,-half+.16,5.52,half-.16,7.75,.04)
   if(i%2){t.box(W,-.06,.06,5.5,7.75,.02,.08,'k');for(let j=0;j<(low?0:9);j++)t.box(paint('timber',0x0f4730),-half+.2,half-.2,5.66+j*.22,5.72+j*.22,.04,.09,'k')}else{t.box(paint('timber',0xf2f0e4),-1.12,1.12,5.56,7.72,.05,.10,'k');dial(k,new Face(b,...t.at(0,0,.12),t.yaw),0,6.64,.92,low,paint('steel',0x2b2f2c),'#22302a','#f3efdf')}}
  const c=F.at(0,0,-w),q=w+.62;b.slab(W,c[0],8.2,c[2],2*w+1.1,.24,2*w+1.1,'');const a=(i:number,q:number,y:number):P3=>{const t=PI-.12+PI/4+i*PI/2;return [c[0]+q*1.414*sin(t),y,c[2]+q*1.414*cos(t)]};for(let i=0;i<4;i++){b.quad(lead,a(i,q,8.3),a(i+1,q,8.3),a(i+1,q*.52,9.35),a(i,q*.52,9.35));b.tri(lead,a(i,q*.52,9.35),a(i+1,q*.52,9.35),[c[0],10.5,c[2]])}
  b.pipe(P.dark(),[[c[0],10.4,c[2]],[c[0],12.1,c[2]]],.03,5);b.bar(P.dark(),[c[0]-.5,11.3,c[2]],[c[0]+.5,11.3,c[2]],.03,.03,false);b.leaf(P.dark(),[c[0]-.5,11.75,c[2]],[c[0]+.45,11.75,c[2]],[c[0]+.4,12.2,c[2]],[c[0]-.3,12.1,c[2]])}
 // The bar: a roof of red-brown tiles along the front, over it boxes of flowers, a deck and its white tents.
 {const F=new Face(b,13.2,0,66.4,PI-.06),R=[0x7c4636,0x86503d,0x744030].map(c=>paint('sheet',c));F.box(paint('timber',0xe8e7df),-8.6,8.6,0,3.3,-5,-1.6,'b');for(let i=0;i<5;i++){F.box(paint('render',0x2b2a27),-8+i*3.25,-5.5+i*3.25,.98,2.5,-1.6,-1.57,'k');F.box(W,-8.1+i*3.25,-5.4+i*3.25,.9,1.0,-1.6,-1.2,'b')
   // What one sees through the hatch: two shelves with bottles and glasses, the taps on the counter, a shutter that is not all the way up, a frame round it.
   const u0=-8+i*3.25,u1=u0+2.5,Z=-1.55;for(const [p,q,v,t] of [[u0-.09,u0+.02,.98,2.58],[u1-.02,u1+.09,.98,2.58],[u0-.09,u1+.09,2.5,2.62]] as const)F.box(W,p,q,v,t,-1.6,-1.5,'k');F.box(paint('steel',0x8f9694),u0,u1,2.5-(i===3?.52:.14+.05*(i%2)),2.5,-1.57,-1.53,'k');if(low)continue
   for(const v of [1.42,1.84]){F.box(paint('timber',0x6b4a30),u0+.1,u1-.1,v,v+.035,Z-.02,Z+.05,'k');for(let j=0;j<17;j++){const n=lot([i*31+j,round(v*10),3],7),u=u0+.17+j*.133+.02*n,h=.15+.13*lot([j,i+5,round(v*7)],3);if(n<.12)continue;F.box(paint(n<.5?'mirror':'sheet',[0x3d5a34,0x6e3a1c,0xc7b48c,0x8f2f28,0xd8dcd8,0x24403a][(j*5+i*3)%6]),u-.028,u+.028,v+.035,v+.035+h*.7,Z-.01,Z+.045,'k');F.box(paint('sheet',0x2a2824),u-.011,u+.011,v+.035+h*.7,v+.035+h,Z,Z+.03,'k')}}
   for(const u of [u0+.55,u0+.68,u0+.81])if(i%2===0){b.pipe(P.zinc(),[F.at(u,1.0,-1.32),F.at(u,1.27,-1.32),F.at(u,1.29,-1.24)],.018,5);F.box(paint('timber',0x1c1d1e),u-.016,u+.016,1.28,1.44,-1.34,-1.31,'')}F.box(paint('sheet',0xefe9da),u1-.95,u1-.3,2.02,2.30,Z,Z+.03,'k')}
  for(let i=0;i<17;i++){const a=-9.4+i*1.1,p=(u:number,v:number,o:number)=>F.at(u,v,o);b.quad(R[(i*5)%3],p(a,2.7,1.2),p(a+1.09,2.7,1.2),p(a+1.09,3.75,-1.7),p(a,3.75,-1.7))}F.box(W,-9.4,9.3,2.55,2.72,1.12,1.2,'');for(let i=0;i<=5;i++)F.box(W,-9.2+i*3.66,-9.06+i*3.66,0,2.6,1.0,1.14,'tb')
  for(let i=0;i<(low?10:32);i++)k.person(...F.at(-8.6+17.2*r(),0,-1.0+2.0*r()),false,F.yaw+(r()-.5)*1.6);F.box(paint('timber',0x9b9788),-8.6,8.6,3.3,3.5,-9.5,-1.6,'');railing(k,F,-8.6,8.6,3.5,-1.75,0xe9e8e0,1.0,.14)
  for(let i=0;i<(low?8:26);i++)k.person(...F.at(-8+16*r(),3.5,-2.4-4*r()),r()<.3,F.yaw+(r()-.5)*1.4);const c=F.at(-.6,0,-5.9);peaks(k,{x:c[0],z:c[2],yaw:F.yaw,long:15.6,wide:6.4,eave:2.7,rise:2.5,n:3,ground:3.5,guys:false,steep:1.4})
  // The tent of the green cloth merchant stands lower, beside it.
  const q=F.at(14.6,0,-2.6);peaks(k,{x:q[0],z:q[2],yaw:F.yaw,long:9.4,wide:7,eave:4.4,rise:2.6,n:2,ground:0,guys:false,steep:1.4});const G2=new Face(b,...F.at(14.6,0,.98),F.yaw),t=print.face('cloon',512,64,words('Cloonagh   Cloonagh','#f1f2ee','#2c6e52','600',.72));G2.box(paint('canvas',0xf1f2ee),-4.7,4.7,3.75,4.55,-.05,.0,'');print.quad(G2.at(-4.6,3.8,.03),G2.at(4.6,3.8,.03),G2.at(4.6,4.5,.03),G2.at(-4.6,4.5,.03),t)
  for(let i=0;i<(low?8:24);i++)k.person(...F.at(10.4+8.4*r(),0,.4-4.4*r()),r()<.3,F.yaw+(r()-.5)*1.4)}
 end('Stand gateside')
}
// ---- left of the gate: nations, the bank where people stand, the wall of the road ----
function terrace(s:Stage,line:Line){
 const {k,end}=works(s,107,[512,512]),{b,low,print,r}=k,from=nearest(line,-3,61),to=nearest(line,-36.5,28),dir=to>from?1:-1,L=abs(to-from),at=(t:number,d:number)=>line.at(from+dir*t,d),stone=paint('stone',granite),cap=paint('precast',0xa39e91)
 // Twelve poles, one for every team of the week.
 for(let i=0;i<12;i++){const p=at(2+i*(L-6)/11,2.5);flying(k,teams[i%teams.length],p[0],0,p[2],8.6,[.80,-.6],1.9)}
 // Tarmac in two steps for whoever has a ticket without a seat, a rail before them, the wall of rubble behind.
 const n=max(4,round(L/(low?6:3)));for(let i=0;i<n;i++){const a=i*L/n,c=(i+1)*L/n,Q=(d:number,h:number,d2:number,h2:number,m=paint('concrete',0x8d8a82))=>b.quad(m,[at(a,d)[0],h,at(a,d)[2]],[at(c,d)[0],h,at(c,d)[2]],[at(c,d2)[0],h2,at(c,d2)[2]],[at(a,d2)[0],h2,at(a,d2)[2]],[1,0,0])
  Q(3.4,.03,5.2,.03);Q(5.2,.03,5.22,.30);Q(5.22,.30,7.0,.30);Q(7.0,.30,7.02,.58);Q(7.02,.58,9.4,.62)
  const t=1-.16*lot([i,3,5],2);b.hue=[t,t*.99,t*.96];const p=at(a,9.4),q=at(c,9.4),p2=at(a,9.9),q2=at(c,9.9),h=2.9;b.quad(stone,[p[0],.4,p[2]],[q[0],.4,q[2]],[q[0],h,q[2]],[p[0],h,p[2]]);b.quad(stone,[q2[0],0,q2[2]],[p2[0],0,p2[2]],[p2[0],h,p2[2]],[q2[0],h,q2[2]]);b.hue=undefined;b.quad(cap,[p[0],h+.06,p[2]],[q[0],h+.06,q[2]],[q2[0],h+.12,q2[2]],[p2[0],h+.12,p2[2]]);b.quad(cap,[p[0],h-.04,p[2]],[q[0],h-.04,q[2]],[q[0],h+.06,q[2]],[p[0],h+.06,p[2]])}
 for(const d of [3.5]){const pts:P3[]=Array.from({length:n+1},(_,i)=>{const p=at(i*L/n,d);return [p[0],1.05,p[2]]});b.pipe(P.zinc(),pts,.028,low?4:6);b.pipe(P.zinc(),pts.map(p=>[p[0],.55,p[2]] as P3),.02,low?4:5);for(const p of pts)b.pipe(P.zinc(),[[p[0],0,p[2]],[p[0],1.05,p[2]]],.026,low?4:6)}
 for(let i=0;i<(low?46:170);i++){const t=.6+(L-1.2)*r(),j=i%3,p=at(t,[3.9,5.6,7.4][j]+.7*r()),o=line.out(max(0,min(line.length,from+dir*t)));k.person(p[0],[.03,.30,.6][j],p[2],false,atan2(-o[0],-o[1])+(r()-.5)*.9)}
 // At the corner of the Grandstand the black tent of the brewer, with its lamp.
 {const q=new Face(b,-41.5,0,33.5,2.25),m=paint('canvas',0x1b1c1e);q.box(m,-4.2,4.2,2.6,3.5,-3.2,.1,'b');for(const e of [-4.1,4.1])for(const o of [-3.1,0])q.box(m,e-.06,e+.06,0,2.7,o-.06,o+.06,'tb');q.box(paint('timber',0x3a2c22),-3.8,3.8,0,1.12,-.5,-.1,'b');const t=print.face('brew',384,52,words('KEOGH’S  STOUT','#1b1c1e','#e6d6a8','600',.66));print.quad(q.at(-3.6,2.75,.13),q.at(3.6,2.75,.13),q.at(3.6,3.35,.13),q.at(-3.6,3.35,.13),t);for(let i=0;i<(low?4:12);i++)k.person(...q.at(-3.8+7.6*r(),0,.5+1.6*r()),false,r()*6)}
 end('Stand of the nations')
}
// ---- the far end: the judges' stand with the red roof, a screen, hedges as high as a house ----
function far(s:Stage,line:Line,screens:NonNullable<Built['screens']>){
 const {k,end}=works(s,109,[1024,512]),{b,low,print,r}=k,W=paint('timber',0xeceae2),G=paint('timber',0x1f3f37),f=new Face(b,-19.6,0,-142.6,.2974),h=19.6,D=-5.3,R=[0xa8544a,0xb05e52,0xa04e45].map(c=>paint('sheet',c))
 f.box(paint('render',0xe2e0d6),-h,h,0,3.1,D,-1.5,'b');for(let i=0,n=low?6:12;i<n;i++){const u=-h+(i+.5)*2*h/n,w=h/n*.62;f.box(paint('render',0x1c1d1c),u-w,u+w,0,2.0,-1.5,-1.46,'k');f.fan(u,2.0,w,{frame:paint('render',0x1c1d1c),stone:W,out:-1.44,rise:.55,n:low?5:9,bars:1,wide:.16})}
 f.box(G,-h-.2,h+.2,2.75,3.45,-1.6,.25,'');f.box(W,-h-.2,h+.2,3.45,3.56,-1.6,.32,'');railing(k,f,-h,h,3.56,.18,0xefeee6,.95,.13);f.sheet(paint('render',0xd9d6ca),-h,3.5,h,6.3,D+.1);b.quad(paint('timber',0x9b9788),f.at(-h,3.5,.2),f.at(h,3.5,.2),f.at(h,3.5,D),f.at(-h,3.5,D))
 for(let i=0;i<=11;i++){const u=-h+.1+i*(2*h-.2)/11;f.box(W,u-.08,u+.08,3.5,6.3,.05,.2,'tb');for(const e of [-1,1])if(i+(e+1)/2>0&&i+(e-1)/2<11)b.bar(W,f.at(u,5.75,.12),f.at(u+e*.55,6.25,.12),.07,.07,false)}
 for(let j=0;j<3;j++){f.box(paint('timber',0x8d897c),-h+.3,h-.3,3.5,3.55+j*.32,-1.1-j*.95,-.5-j*.95,'kb');for(let i=0,n=low?14:44;i<n;i++)if(r()<.92)k.person(...f.at(-h+.8+(2*h-1.6)*(i+.5)/n,3.56+j*.32,-1.0-j*.95),true,f.yaw+(r()-.5)*.3)}
 // Standing seams in a red that has gone pink in the sun, a valance of white boards below.
 {const n=low?12:44,a=2*(h+.7)/n;for(let i=0;i<n;i++){const u=-h-.7+i*a;b.quad(R[(i*7)%3],f.at(u,6.2,.75),f.at(u+a-.02,6.2,.75),f.at(u+a-.02,8.3,-2.5),f.at(u,8.3,-2.5));b.quad(R[(i*5)%3],f.at(u+a-.02,6.4,D-.5),f.at(u,6.4,D-.5),f.at(u,8.3,-2.5),f.at(u+a-.02,8.3,-2.5));if(!low)b.bar(R[1],f.at(u,6.24,.75),f.at(u,8.34,-2.5),.04,.05,false)}
  b.quad(paint('timber',0xc9c6ba),f.at(h+.7,6.18,.75),f.at(-h-.7,6.18,.75),f.at(-h-.7,8.2,-2.5),f.at(h+.7,8.2,-2.5));f.box(W,-h-.7,h+.7,6.0,6.24,.66,.76,'');for(const e of [-1,1]){const u=e*(h+.02);b.tri(W,f.at(u,6.2,.4),f.at(u,6.3,D),f.at(u,8.2,-2.5));b.tri(W,f.at(u,6.3,D),f.at(u,6.2,.4),f.at(u,8.2,-2.5))}
  b.pipe(paint('sheet',0x9a4a42),[f.at(-h-.7,8.36,-2.5),f.at(h+.7,8.36,-2.5)],.09,5)}
 // Stairs up to it with geraniums on every step, then the screen on its frame.
 {const a=f.at(h+4.6,0,-2.2),c=f.at(h+.2,3.5,-2.2);flight(b,a,c,2.0,low)}
 {const x=13.5,z=-152.6,t=.10,q=new Face(b,x,0,z,t);screens.push({x:q.at(0,0,.42)[0],y:7.3,z:q.at(0,0,.42)[2],yaw:t,w:8.4,h:4.73});q.box(P.dark(),-4.3,4.3,4.85,9.75,-.5,.36,'');for(const e of [-3.9,3.9])for(const o of [-.4,-2.2]){q.box(P.zinc(),e-.09,e+.09,0,10.2,o-.09,o+.09,'tb')}for(let j=0;j<5;j++)for(const e of [-3.9,3.9])b.bar(P.zinc(),q.at(e,j*2,-.4),q.at(e,j*2+2,-2.2),.05,.05,false);q.box(paint('canvas',0x1d2845),-4.3,4.3,2.6,4.7,-.2,.3,'b');const n=print.face('farboard',640,150,words('DUBLIN HORSE SHOW','#1d2845','#eef0f2','600',.44));print.quad(q.at(-4.2,2.7,.32),q.at(4.2,2.7,.32),q.at(4.2,4.6,.32),q.at(-4.2,4.6,.32),n)}
 // The public behind the hedge.
 const a=nearest(line,-34,-134),c=nearest(line,33,-137),own:[number,number,number,number][]=[];for(let i=0;i<(low?40:150);i++){const t=min(a,c)+2+(abs(c-a)-4)*r(),p=line.at(t,2.4+1.9*r()),o=line.out(t);const sits=r()<.12,yaw=atan2(-o[0],-o[1])+(r()-.5)*.8;k.person(p[0],0,p[2],sits,yaw);if(sits)own.push([p[0],0,p[2],yaw])}chair(s,own,0x39424a);
 {const n=low?14:36,pts:P3[]=Array.from({length:n+1},(_,i)=>{const p=line.at(min(a,c)+1+(abs(c-a)-2)*i/n,2.0);return [p[0],1.0,p[2]]});b.pipe(P.white(),pts,.03,low?4:6);b.pipe(P.white(),pts.map(p=>[p[0],.55,p[2]] as P3),.022,5);for(const p of pts)b.pipe(P.white(),[[p[0],0,p[2]],[p[0],1.0,p[2]]],.03,low?4:6)}
 end('Stand of the judges')
}
// The hotel on the road behind: seven floors of light brick, white frames in every bay, three bays that step out of the
// wall with loggias in them, a small gable with a tall stack beside it and a big one with a round window over a strip of
// glass from the first floor to the eaves. All of it as photograph 0223 shows the side that looks into the ring.
function hotel(k:Works,wing:(x:number,z:number,yaw:number,w:number,d:number,h:number,gables:readonly number[])=>void){
 const {b,low}=k,B=[0xad8c5e,0xa6865a,0xb39265].map(c=>paint('brick',c)),T=paint('stone',0xe9e4d6),slate=[0x8b8376,0x837b6f,0x948c7f].map(c=>paint('sheet',c)),pane=paint('glass',0x76858a),frame=paint('timber',0xf4f2ea),dark=paint('render',0x4a4038)
 const f=new Face(b,143,0,111.75,-PI/2),hw=34.25,h=22.6,d=22,storey=3.1
 f.box(B[0],-hw,hw,0,h,-d,0,'b');f.box(T,-hw-.05,hw+.05,3.7,4.0,-d-.05,.07,'k')
 // One window is a white frame as wide as a room, in three lights, the middle one the widest.
 const window_=(g:Face,u:number,v:number,o:number,w=3.1,t=2.15)=>{g.sheet(frame,u-w/2,v,u+w/2,v+t,o+.07);const a=w*.27;for(const [p,q] of [[-w/2+.12,-w/2+a],[-w/2+a+.12,w/2-a-.12],[w/2-a,w/2-.12]] as const){g.sheet(pane,u+p,v+.14,u+q,v+t*.62,o+.14);g.sheet(pane,u+p,v+t*.62+.10,u+q,v+t-.12,o+.14)}g.box(T,u-w/2-.15,u+w/2+.15,v-.22,v,o,o+.20,'k')}
 const row=[-31,-25.4,-19,-13.6,-8.4,-2.9,2.3,22.8,27.1,31.3],bays=[-30.3,-7.2,31.2]
 for(const u of row)for(let j=0;j<7;j++){const v=.75+j*storey;if(bays.some(c=>abs(c-u)<2.7)&&j<5)continue;window_(f,u,v,0,2.9)}
 // The bays: brick again, a white coping on top, on every floor an opening one looks into, with a white rail.
 for(const c of bays){const u=c>30?31.4:c;f.box(B[2],u-2.8,u+2.8,0,16.1,0,1.5,'kb');f.box(T,u-2.95,u+2.95,16.1,16.5,0,1.65,'k');for(let j=0;j<5;j++){const v=.75+j*storey;f.sheet(dark,u-1.25,v,u+1.25,v+2.2,1.53);f.box(frame,u-1.3,u+1.3,v-.05,v+.12,1.5,1.72,'k');f.box(frame,u-1.3,u+1.3,v+.80,v+.92,1.55,1.70,'k');for(let i=0;i<(low?0:9);i++)f.box(frame,u-1.2+i*.3-.03,u-1.2+i*.3+.03,v+.1,v+.8,1.6,1.66,'ktb')}}
 // Between two rows of loggias the strip of glass under the big gable.
 for(const u of [8.1,18.6])for(let j=0;j<7;j++){const v=.75+j*storey;f.sheet(dark,u-1.2,v,u+1.2,v+2.25,.08);f.box(frame,u-1.45,u+1.45,v-.12,v+.12,0,.55,'k');f.box(frame,u-1.45,u+1.45,v+.82,v+.94,.42,.55,'k');for(let i=0;i<(low?0:9);i++)f.box(frame,u-1.36+i*.34-.03,u-1.36+i*.34+.03,v+.1,v+.82,.46,.52,'ktb')}
 f.sheet(frame,11.5,3.9,15.3,21.4,.07);for(let j=0;j<11;j++)for(let i=0;i<3;i++)f.sheet(pane,11.66+i*1.22,4.05+j*1.58,12.72+i*1.22,5.5+j*1.58,.14)
 for(const u of [-hw,-22.6,5.2,21.6,hw]){f.box(T,u-.28,u+.28,0,h,0,.10,'kb')}
 // The two sides one sees slantwise.
 for(const e of [-1,1]){const g=f.turned(e*hw,0,-d/2,e*PI/2);for(let i=0;i<4;i++)for(let j=0;j<7;j++)window_(g,-d/2+2.9+i*5.4,.75+j*storey,0,2.7);for(const u of [-d/2+.3,0,d/2-.3])g.box(T,u-.28,u+.28,0,h,0,.10,'kb')}
 hip(f,{u0:-hw-.45,u1:hw+.45,o0:-d-.45,o1:.45,v:h,rise:5.4,flat:.0,tiles:slate,trim:T,step:low?1.8:.9})
 gable(f.turned(-19.3,0,.14,0),{u0:-3.8,u1:3.8,v:h-.3,rise:2.9,deep:8,over:.35,tiles:slate,trim:T,wall:B[1],step:low?1.8:.9});gable(f.turned(13.4,0,.14,0),{u0:-7.9,u1:7.9,v:h-.3,rise:5.0,deep:9,over:.4,tiles:slate,trim:T,wall:B[1],step:low?1.8:.9})
 {const c=f.at(13.4,h+2.1,.2),n=low?10:18,q=new Face(b,c[0],c[1],c[2],f.yaw),p=(a:number,r:number,o:number):P3=>q.at(r*sin(a),r*cos(a),o);for(let i=0;i<n;i++){const a=i*2*PI/n,e=(i+1)*2*PI/n;b.tri(frame,p(a,1.05,.03),q.at(0,0,.03),p(e,1.05,.03),q.way(1,0),q.way(0,0,1),q.way(0,0,1),q.way(0,0,1));b.tri(pane,p(a,.74,.06),q.at(0,0,.06),p(e,.74,.06),q.way(1,0),q.way(0,0,1),q.way(0,0,1),q.way(0,0,1))}}
 const stack=(u:number,o:number,w:number,top:number)=>{f.box(B[2],u-w/2,u+w/2,h-.5,top,o-1.3,o,'b');f.box(T,u-w/2-.15,u+w/2+.15,top,top+.3,o-1.45,o+.15,'');for(const e of [-.28,.28])f.box(paint('render',0xb0704e),u+e*w-.22,u+e*w+.22,top+.3,top+1.1,o-.9,o-.45,'b')};stack(-16.4,-1.4,3.4,h+6.4);stack(-27,-12,2.6,h+6.6);stack(28,-15,2.6,h+6.2)
 // The lantern on the ridge: a white drum with openings, a rail round its foot, a low cap of old lead and a ball.
 {const x=162,z=122,W=paint('timber',0xeeece4),L=paint('sheet',0xa79f92),n=low?8:12;b.slab(T,x,28.6,z,6.6,1.2,6.6,'b');for(let i=0;i<=8;i++)for(const [p,q] of [[-3.2+i*.8,-3.2],[-3.2+i*.8,3.2],[-3.2,-3.2+i*.8],[3.2,-3.2+i*.8]] as const)b.slab(W,x+p,29.7,z+q,.12,1.0,.12,'b');b.slab(W,x,30.25,z,6.6,.12,6.6,'');b.turn(W,x,z,[[2.1,29.2],[2.1,33.6],[2.35,33.7],[2.35,34.1]],n);for(let i=0;i<n;i++){const a=(i+.5)*2*PI/n,q=new Face(b,x+2.05*cos(PI/n)*sin(a),0,z+2.05*cos(PI/n)*cos(a),a);q.sheet(pane,-.36,30.4,.36,32.9,.05)}b.turn(L,x,z,[[2.45,34.1],[2.0,35.2],[.9,36.2],[.16,36.7],[.1,38.2],[0,38.3]],n)}
 // Lower wings go on along the side road.
 wing(203,108.6,PI,84,15,20.4,[-30,-8,14,34]);wing(236,77.6,PI,44,26,21.4,[-12,12])
}
// The offices beyond the road: long houses of pale green glass, floor on floor between white bands, a glass parapet on
// top. pts goes round the house against the clock, as the map has it.
function glasshouse(k:Works,pts:readonly Corner[],h:number,storey:number){
 const {b,low}=k,G=[0xb4cdc2,0xc2d8cd,0xa6c0b5,0xcfe0d4].map(c=>paint('mirror',c)),W=paint('sheet',0xcfd8d0),n=round(h/storey),roof=paint('sheet',0xaeb6b2),dim=[0x5d7f7a,0x6c8c85].map(c=>paint('glass',c)),blind=paint('sheet',0xbccbc3),dark=paint('steel',0x4d5a58);
 // Behind a third of the panes the room is dark, behind a few the blind is down: only the rest gives back the sky.
 const behind=(t:number,q:number)=>q<.34?dim[t<.5?0:1]:q<.44?blind:G[floor(4*t)];let area=0;for(let i=0;i<pts.length;i++){const p=pts[i],q=pts[(i+1)%pts.length];area+=p[0]*q[1]-q[0]*p[1]}
 const P=area>0?[...pts].reverse():pts,mx=P.reduce((a,p)=>a+p[0],0)/P.length,mz=P.reduce((a,p)=>a+p[1],0)/P.length
 for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length],L=hypot(q[0]-p[0],q[1]-p[1]);let yaw=atan2(-(q[1]-p[1]),q[0]-p[0]);const g0=new Face(b,(p[0]+q[0])/2,0,(p[1]+q[1])/2,yaw),out=g0.way(0,0,1);if(out[0]*(g0.x-mx)+out[2]*(g0.z-mz)<0)yaw+=PI;const g=new Face(b,g0.x,0,g0.z,yaw),m=max(1,round(L/(low?6:1.5)))
  for(let j=0;j<n;j++){const v=j*h/n;for(let e=0;e<m;e++)g.sheet(behind(lot([round(p[0]),i*9+(e>>1),j],3),lot([round(p[1]),e>>1,j],7)),-L/2+L*e/m+.03,v+.55,-L/2+L*(e+1)/m-.03,v+h/n,0)
   // Between the floors a band of white glass with a shadow gap, on every second joint a fin that stands out, a rail at the height of a hand.
   g.box(W,-L/2,L/2,v+.08,v+.55,-.3,.12,'k');g.box(dark,-L/2,L/2,v,v+.08,-.3,.02,'k');if(!low){for(let e=0;e<=m;e++){const u=-L/2+L*e/m;g.box(e%2?dark:W,u-.03,u+.03,v+.55,v+h/n,0,e%2?.05:.24,'ktb')}g.box(dark,-L/2,L/2,v+1.55,v+1.60,0,.05,'klr');g.box(dark,-L/2,L/2,v+h/n-.62,v+h/n-.57,0,.05,'klr')}}
  g.box(W,-L/2-.1,L/2+.1,h,h+.35,-.5,.34,'');for(let e=0;e<m;e++)g.sheet(G[(e*3)%4],-L/2+L*e/m+.02,h+.35,-L/2+L*(e+1)/m-.02,h+1.55,-.25);g.box(dark,-L/2,L/2,h+1.55,h+1.62,-.29,-.21,'')
  b.tri(roof,[p[0],h+.3,p[1]],[q[0],h+.3,q[1]],[mx,h+.3,mz],[1,0,0],[0,1,0],[0,1,0],[0,1,0]);b.tri(roof,[q[0],h+.3,q[1]],[p[0],h+.3,p[1]],[mx,h+.3,mz],[1,0,0],[0,1,0],[0,1,0],[0,1,0])}
}
// ---- what one sees over the roofs: the hotel, the stables, the tower of Saint Mary's ----
function town(s:Stage){
 const {k,end}=works(s,113,[256,256]),{b,low}=k,B=[0xb08765,0xa98060,0xb68e6c].map(c=>paint('brick',c)),T=paint('stone',0xd8cfb8),slate=[0x7d766b,0x857d71,0x756e64].map(c=>paint('sheet',c)),pane=paint('glass',0x39434a),frame=paint('timber',0xf0eee6)
 // The hotel: five floors of red brick with stone bands, windows in pairs, a gable where every wing begins, tall stacks.
 const wing=(x:number,z:number,yaw:number,w:number,d:number,h:number,gables:readonly number[])=>{const f=new Face(b,x,0,z,yaw),hw=w/2;f.box(B[round(abs(x))%3],-hw,hw,0,h,-d,0,'b');for(const v of [3.6,h-3.1])f.box(T,-hw-.05,hw+.05,v,v+.3,-d-.05,.08,'k')
  for(const [g,W] of [[f,w],[f.turned(hw,0,-d/2,PI/2),d],[f.turned(-hw,0,-d/2,-PI/2),d]] as const){const n=max(2,round(W/3.4));for(let i=0;i<n;i++)for(let j=0;j<6;j++){const u=-W/2+(i+.5)*W/n,v=.9+j*(h-.6)/6;g.sheet(frame,u-.95,v-.05,u+.95,v+1.75,.07);for(const e of [-.46,.46])g.sheet(pane,u+e-.39,v+.03,u+e+.39,v+1.67,.14)}}
  hip(f,{u0:-hw-.5,u1:hw+.5,o0:-d-.5,o1:.5,v:h,rise:5.4,flat:.0,tiles:slate,trim:T,step:low?1.8:.9});for(const u of gables)gable(f.turned(u,0,.12,0),{u0:u?-3.4:-6.2,u1:u?3.4:6.2,v:h-.3,rise:u?3.6:5.6,deep:7,over:.35,tiles:slate,trim:T,wall:B[1],step:low?1.8:.9});for(let i=0,n=max(2,round(w/15));i<n;i++){const p=f.at(-hw+(i+.5)*w/n+2,0,-d*.45);b.slab(B[2],p[0],h+4.6,p[2],2.2,4.2,1.2,'b');b.slab(T,p[0],h+6.8,p[2],2.5,.25,1.5,'')}}
 hotel(k,wing)
 glasshouse(k,[[47.4,123.2],[40.3,145.5],[33.2,167.8],[29.7,179],[47.5,189.1],[54.1,166.8],[64.1,133.4]],23.6,3.9);glasshouse(k,[[97.4,153.8],[79.4,170.6],[54.6,193.7],[71.6,203.9],[95.3,183.7],[114.1,164.2]],24.6,4.1)
 graniteWing(k,[[123.3,140.8],[56.6,99.9],[52.8,106.4],[119.3,147.1]],0);herbertPark(k)
 // The stables of the society: a long low house of white plaster and black beams under brown tiles, three gables to the lawn.
 {const f=new Face(b,130,0,29.4,-PI/2),h=37,W=paint('render',0xe6e3d9),K=paint('timber',0x2b2724),R=[0x7a4a3c,0x845243,0x704336].map(c=>paint('sheet',c));f.box(W,-h,h,0,5.6,-17,0,'b');for(let i=0,n=low?18:36;i<=n;i++)f.box(K,-h+i*2*h/n-.11,-h+i*2*h/n+.11,2.7,5.6,0,.07,'kb');for(const v of [2.6,5.4])f.box(K,-h,h,v,v+.24,0,.09,'k');for(let i=0,n=18;i<n;i++)f.box(paint('timber',0x232322),-h+(i+.5)*2*h/n-.8,-h+(i+.5)*2*h/n+.8,0,2.3,-.02,.03,'kb')
  gable(new Face(b,...f.at(0,0,0),f.yaw+PI/2),{u0:0,u1:17,v:5.6,rise:4.6,deep:.1,tiles:R,trim:K,step:1.2});for(let i=0,n=low?10:30;i<n;i++){const u=-h+i*2*h/n,a=2*h/n;b.quad(R[(i*7)%3],f.at(u,5.5,.6),f.at(u+a,5.5,.6),f.at(u+a,10.2,-8.5),f.at(u,10.2,-8.5));b.quad(R[(i*5)%3],f.at(u+a,5.5,-17.6),f.at(u,5.5,-17.6),f.at(u,10.2,-8.5),f.at(u+a,10.2,-8.5))}
  for(const u of [-24,0,22]){const g=f.turned(u,0,1.2,0);g.box(W,-2.4,2.4,0,6.4,-2,0,'bk');gable(g,{u0:-2.4,u1:2.4,v:6.4,rise:2.6,deep:7,over:.4,tiles:R,trim:K,wall:W,step:.9});for(const e of [-1.2,0,1.2])g.box(K,e-.1,e+.1,2.7,6.4,0,.07,'kb')}}
 // Saint Mary's, a tower of grey granite with four pinnacles, right behind the middle of the Grandstand.
 {const x=-114,z=-45,g=paint('stone',0x77746c),t=paint('stone',0x86837a),w=2.9,H=20.6,f=new Face(b,x,0,z,PI/2-.06);f.box(g,-w,w,0,H,-w,w,'b');for(let i=0;i<4;i++){const q=f.turned(...([[0,0,w],[w,0,0],[0,0,-w],[-w,0,0]] as P3[])[i],i*PI/2);for(const e of [-1,1]){q.box(t,e*w-.36,e*w+.36,0,H+1.5,-.3,.34,'b');const p=q.at(e*w,0,.02);b.turn(t,p[0],p[2],[[.40,H+1.5],[.34,H+2.1],[0,H+4.9]],6)}for(const [v,h] of [[14.4,4.3],[7,3.0]] as const)for(const e of [-.85,.85]){q.sheet(paint('render',0x23221f),e-.45,v,e+.45,v+h,.03);q.box(t,e-.58,e+.58,v-.2,v,0,.14,'k')}for(const v of [6,13.4,H-.5])q.box(t,-w,w,v,v+.3,0,.16,'k');for(let j=0;j<4;j++)q.box(t,-w+.55+j*1.4,-w+1.25+j*1.4,H,H+1.0,-.35,.05,'b')}
  // Its nave of the same stone, slates on it, towards the gate. A block of flats of pale render farther off, left of the tower.
  const n=new Face(b,-111,0,-41,PI/2-.32);n.box(g,-29,0,0,8.4,-13,0,'b');for(let i=0;i<7;i++){n.sheet(paint('render',0x2a2924),-27+i*4,3.2,-25.6+i*4,7.2,.04);n.box(t,-29.2+i*4,-28.5+i*4,0,7.6,0,.6,'b')}gable(n.turned(0,0,-6.5,PI/2),{u0:-6.9,u1:6.9,v:8.4,rise:8.2,deep:29,over:.3,tiles:slate,trim:t,wall:g,step:low?2.4:1.1})
  const u=new Face(b,-262,0,-20,PI/2-.1),c=paint('render',0xc3b69c);u.box(c,-7,7,0,25,-12,0,'bfrl');u.box(c,-3,3,25,27.4,-8,-3,'b');const white=paint('timber',0xefece2),band=paint('precast',0xb4ab98);for(const [g,L] of [[u,14],[u.turned(7,0,-6,PI/2),12],[u.turned(-7,0,-6,-PI/2),12]] as const){const n=L>13?4:3;pierced(g,c,-L/2,L/2,0,25,Array.from({length:n*8},(_,i)=>({u:-L/2+(i%n+.5)*L/n,v:1.1+floor(i/n)*3,w:i%n===1?2.3:1.6,h:i%n===1?2.1:1.5,kind:'casement' as const,nx:i%n===1?3:2,deep:i%n===1?.5:.14})),{low,frame:white,sill:band,shade:.5});for(let j=1;j<=8;j++){g.box(band,-L/2-.03,L/2+.03,j*3-.12,j*3+.10,0,.05,'k');const x=-L/2+1.5*L/n;if(j<8){g.box(band,x-1.3,x+1.3,j*3+.98,j*3+1.12,0,.75,'k');railing(k,g,x-1.28,x+1.28,j*3+1.12,.7,0x4a4e50,.95,.2)}}}u.box(band,-7.3,7.3,25,25.5,-12.3,.3,'');u.box(P.dark(),-.03,.03,27.4,31,-5.5,-5.44,'b')}
 end('Town')
}
// ---- the edge of the lawn: boards, clipped hedges behind them, white gates, tarmac ----
function edge(s:Stage,line:Line){
 const {k,end}=works(s,117,[2048,1024]),{b,low}=k,g=garden(s.site,low,5),f=floorAt(s.site),N=(x:number,z:number)=>nearest(line,x,z),on=(a:number,c:number,list:readonly Sponsor[],each=3.3,o:Record<string,unknown>={})=>hoarding(k,line,{from:min(a,c),to:max(a,c),d:.30,y:.12,h:.86,each,list,scale:.95,key:'e',...o})
 const side=(z0:number,z1:number,left:boolean,d:number,w:number,h:number)=>{const n=max(1,round(abs(z1-z0)/(low?14:7)));for(let i=0;i<n;i++){const a=line.at(N(left?-36:40.4,z0+(z1-z0)*i/n),d),c=line.at(N(left?-36:40.4,z0+(z1-z0)*(i+1)/n),d);g.hedge([a[0],a[2]],[c[0],c[2]],w,h,{piece:low?8:3.5})}}
 // Before the Grandstand a hedge as high as the boards; green and gold before the box, the rest by turns. Two white gates.
 side(29,-20,true,.95,1.1,1.02);side(-24,-66,true,.95,1.1,1.02);side(-70,-125,true,.95,1.1,1.02)
 on(N(-36,28),N(-36,10),[rds,black,rds,black]);on(N(-36,8),N(-36,-19.5),[house],2.75);on(N(-36,-24.5),N(-36,-65),[house],2.75);on(N(-36,-70.5),N(-36,-96),[green,teal,feed,vets,box]);on(N(-36,-98),N(-36,-125),[farm,lodge,green,feed])
 for(const z of [-22,-68]){const f0=new Face(b,-36.15,0,z,PI/2);for(const e of [-1.55,1.55])f0.box(P.white(),e-.09,e+.09,0,1.25,-.09,.09,'b');for(const v of [.25,.62,1.02])f0.box(P.white(),-1.5,1.5,v,v+.09,-.03,.03,'');for(const [a,c] of [[-1.5,0],[0,1.5]])for(const [v,w] of [[.3,1.05],[1.05,.3]])b.bar(P.white(),f0.at(a,v,0),f0.at(c,w,0),.04,.06,false)}
 // Before the new stand: black, white, magenta, and low box with yellow in it.
 side(17,-60,false,.95,.9,.78);side(-61,-116,false,.95,.9,.78);on(N(40.5,17),N(40.5,-20),[black,health,rds,black,health]);on(N(40.5,-21),N(40.5,-78),[health,health,health,rds,black,health,house],3.6);on(N(40.5,-79),N(40.5,-116),[black,feed,green,health,vets])
 for(let i=0;i<(low?5:14);i++){const z=12-i*(low?26:9.2),p=line.at(N(40.5,z),1.75);g.bed([[p[0]-.32,p[2]-2.2],[p[0]+.32,p[2]-2.2],[p[0]+.32,p[2]+2.2],[p[0]-.32,p[2]+2.2]],{leaf:'geranium',flower:i%3?'marigolds':'petunias',tints:i%3?[0xe3b832,0xeac64a]:[0xd8556a,0xe9e6da],h:.55,s:.3,gap:.32})}
 // Before the pavilion green and gold with flowers behind, from the clock tower on dark green, white and green again.
 // The side of the gate is no part of the line round the ring: it has one of its own, from the way in to the bar.
 const front=lineOf([[26.4,60],[-1,60]],true);for(const [from,to,who,each] of [[0,10.4,sales,5.1],[10.9,17.4,house,3.1],[17.9,27.4,green,3.1]] as const)hoarding(k,front,{from,to,d:.30,y:.12,h:.86,each,list:[who],scale:.95,key:'e'})
 on(N(40.4,18),N(40.2,27),[black]);on(N(40.0,27.5),N(35.4,56),[house],2.75);on(N(-2.5,59.5),N(-27,43),[house],2.75);on(N(-28,42),N(-35.6,31),[rds,box,feed])
 on(N(-35.8,-127),N(-10,-144),[feed,farm,health,rds]);on(N(-9,-144.4),N(18,-146),[house],2.75);on(N(19,-145.8),N(39.5,-125),[green,vets,teal,lodge,box])
 for(const [x,z,c] of [[25.6,61.8,1],[24.4,62.1,2],[34.6,61.9,1],[35.6,60.6,0],[36.6,58.4,2]] as const){g.dome(x,z,.5+.12*c,.9+.2*c,{tint:c===1?0xffffff:0xd9e2b0});g.bed([[x-.7,z-1.3],[x+.7,z-1.3],[x+.7,z-.6],[x-.7,z-.6]],{leaf:'geranium',flower:['petunias','marigolds'],tints:[0xe6dfc0,0xe2b52f],h:.5,s:.3,gap:.3})}
 // High clipped hedges at the far end, beside the screen.
 g.hedge([4.5,-151.4],[8.6,-151.6],2.4,3.4);g.dome(20.8,-151.5,2.6,4.3);g.hedge([24,-149.5],[34,-143.5],1.8,2.6)
 // Ground: tarmac under the stands and behind the gate, brick before the bar.
  pavement(k,[[-1.5,60.6],[27,60.6],[27,76],[52,82],[52,96],[-6,96],[-18,64],[-11,57.6]],'precast',0x857a70,.011);laid(s,{kind:'asphalt',tone:0x6a6964,strewn:0x9a917f,cover:.22},[[[-9,74],[27,73],[36,74],[52,80],[54,109],[-8,109]]],.017);laid(s,{kind:'asphalt',tone:0x605f5c,strewn:0x9a917f,cover:.12},[[[40.9,18],[40.9,-117],[43.4,-128],[78,-128],[78,24],[62,24],[62,64],[43,64],[37.2,62],[39,46],[40.6,33]],[[-36.5,31],[-36.5,-127],[-40,-138],[-88,-138],[-88,60],[-60,64],[-44,48]],[[-40,-138],[-34,-135.6],[-28,-140.6],[-10,-145],[5,-148.6],[17,-147.2],[26,-143],[34,-136.6],[40,-127],[60,-128],[60,-176],[52,-173.6],[30,-167.1],[4,-159.1],[-30,-149.1],[-48,-141.6],[-60,-134]]],0.012)
 // Past the stand lie two more rings, each behind a fence of white rails.
 for(const z of [-13,-2])paling(k,lineOf([[80,z],[126,z]],true),{h:1.15,rails:2,every:low?9:3,colour:0xe9e8e2,finish:'timber',wear:.4});paling(k,lineOf([[79.5,-2],[79.5,60]],true),{h:1.15,rails:2,every:low?9:3,colour:0xe9e8e2,finish:'timber',wear:.4});paling(k,lineOf([[79.5,-110],[79.5,-13]],true),{h:1.15,rails:2,every:low?9:3,colour:0xe9e8e2,finish:'timber',wear:.4})
 g.end(s.root);end('Ring edge');void f;void legend
}
// ---- what stands on the lawn: the bed with the flags and the two wooden horses, the old bank with its hedges ----
function lawn(s:Stage):NonNullable<Built['things']>{
 const things:NonNullable<Built['things']>=[],near=track(s.c),free=(x:number,z:number,r:number)=>near(x,z)>r,{k,end}=works(s,119,[512,512]),{b,low,print,r}=k,g=garden(s.site,low,9)
 {const x=-13,z=-42,oval=(R:number,q:number,n=low?14:26):Corner[]=>Array.from({length:n},(_,i)=>{const a=i*2*PI/n;return [x+q*cos(a)*(1+.06*sin(a*3)),z+R*sin(a)*(1+.05*cos(a*2))]})
  const rim=oval(6.8,2.5),stone=paint('stone',0x7d6a58);// Kerbs cut to meet at every bend, each laid a finger higher or lower than the next.
  const edge=(q:Corner,o:number,y:number):P3=>{const l=hypot(q[0]-x,(q[1]-z)*.42)||1;return [q[0]+(q[0]-x)/l*o,y,q[1]+(q[1]-z)*.42/l*o]};rim.forEach((p,i)=>{const q=rim[(i+1)%rim.length],y=.33+.022*sin(i*5);b.quad(stone,edge(p,-.15,y),edge(q,-.15,y),edge(q,.15,y),edge(p,.15,y));b.quad(stone,edge(q,.17,-.06),edge(p,.17,-.06),edge(p,.15,y),edge(q,.15,y));b.quad(stone,edge(p,-.15,.05),edge(q,-.15,.05),edge(q,-.15,y),edge(p,-.15,y));const e=edge(p,.15,0),f=edge(p,-.15,0);b.bar(paint('stone',0x4a3f35),[e[0],y+.001,e[2]],[f[0],y+.001,f[2]],.014,.006,false)});g.bed(oval(6.5,2.2),{leaf:'geranium',flower:['dahlias','geraniums','geraniums','dahlias','marigolds'],tints:[0x7a2436,0x9c2f44,0xa8322e,0x8a3048,0xc9a04a],h:.78,s:.36,gap:low?.6:.36,y:.12})
  for(const [u,v,R,h] of [[-4.6,.4,.7,1.15],[-2.2,-.7,.6,.95],[1.6,.6,.8,1.25],[4.2,-.4,.65,1.05],[.1,-.9,.5,.8]] as const)g.dome(x+v,z+u,R,h)
  for(const [i,t] of ['GBR','IRL','NED'].filter(drawn).entries())flying(k,t,x+.2*(i%2),0,z-3.2+i*3.2,10.8,[.86,-.5],2.3)
  // Two heads of horses, carved from oak and oiled every spring, back to back at the ends of the bed.
  crafted(s,'Carved heads',319,q=>{for(const e of [-1,1]){const h=carvedHead(low);if(h)q.in(x-.1,.86,z+e*4.9,()=>q.geo(M('oak',0xb98a52,{rough:.5,wear:.35,size:.9}),h),{ry:-e*PI/2+.12*e,s:1.5})}})
  things.push({x,z:z-4,r:3.2,h:2.6},{x,z,r:3.2,h:2.6},{x,z:z+4,r:3.2,h:2.6})
  // The clock on its green post beside it.
  const f=new Face(b,x+1.2,0,z+9.4,PI/2);f.box(paint('timber',0x14513b),-.09,.09,0,1.4,-.07,.07,'b');f.box(paint('steel',0x0f5236),-.62,.62,1.35,3.38,-.62,.62,'');
  // Four faces, a dial in a gold ring on each, the name above.
  for(let e=0;e<4;e++){const F=f.turned(0,0,0,e*PI/2).turned(0,0,.53,0),t=print.face('clockboard',220,80,words('ARNSBECK','#0f5236','#dcc77e','600',.6));print.quad(F.at(-.56,2.76,.10),F.at(.56,2.76,.10),F.at(.56,3.16,.10),F.at(-.56,3.16,.10),t);dial(k,F,0,2.04,.47,low,paint('steel',0xcdb56c),'#1b4636','#f4f2ea');F.box(paint('steel',0x0b3f2a),-.62,.62,2.60,2.62,.09,.10,'')}
  things.push({x:x+1.2,z:z+9.4,r:1.0,h:3.4})}
 // The old bank: a long back of turf between two low hedges, with two benches of split logs before it.
 {const Z=43,h=(x:number,z:number)=>{const u=abs(x-0)/12.2,v=abs(z-Z)/2.7;return u>1.02||v>1.02?-.3:.82*(1-u**6)*(1-v**4)+.01};mound(s.root,turfed('ballsbridge',{as:'dublin',wild:.25,mown:0,bare:0x7f7350}),{x0:-13,x1:13,z0:Z-3.2,z1:Z+3.2,nx:low?18:44,nz:low?8:16,h,name:'Old bank'});for(const e of [-1,1])g.hedge([-11,Z+e*2.5],[11,Z+e*2.5],.62,.86,{piece:low?6:2.4})
  for(const x of [-3.4,2.6]){const m=paint('timber',0x8b7a63);b.bar(m,[x-1.1,.46,Z-4.3],[x+1.1,.46,Z-4.3],.42,.09,false);for(const e of [-.8,.8])b.slab(m,x+e,.21,Z-4.3,.16,.42,.34,'tb');for(const e of [-.82,.82])b.bar(m,[x+e,.06,Z-4.0],[x+e*1.01,.97,Z-3.90],.10,.075,false);b.bar(m,[x-1.1,.84,Z-3.98],[x+1.1,.83,Z-3.98],.055,.2,false)}
  for(const x of [-8,0,8])things.push({x,z:Z,r:4.5,h:1.4})}
 // The two-step bank at the far end (0321, 0381): two walls of red boards, chips of wood on both treads, turf drawn up round them on three sides and
 // what flowers in August along the top. It lies where the course of the day leaves it room, as near to its place before the judges' stand as it can.
 {let c:Corner|undefined,best=1e9;for(let x=-16;x<=22;x+=2)for(let z=-128;z<=-86;z+=2){const d=hypot(x+1.5,z+124);if(d<best&&near(x,z)>10.6&&hypot(x+13,z+42)>22){best=d;c=[x,z]}}
  if(c){const [cx,cz]=c,rise=(w:number)=>w<-2.1?.56+.72*ease(-4.4,-2.3,w):1.28*(1-ease(1.7,8.4,w)),wide=(w:number)=>5.25-1.25*max(0,min(1,(w+5)/3))
   const h=(x:number,z:number)=>{const u=abs(x-cx),w=z-cz+1.5;if(u<5.24&&w<-5.04)return -.35;if(u<5.24&&w<-2.04)return u<wide(-1)+.04?.42:max(.42,.52+.74*ease(4.05,4.7,u)*ease(-4.8,-2.4,w))
    const side=1-ease(wide(w)-.1,wide(w)+(x>cx?4.3:5.4),u),front=ease(-8.0,-4.9,w);return (w<-4.9?.56*front:rise(w))*side*(1+.05*sin(x*1.7+z*1.1))-.05+(u<4&&w<1.6?-.10:0)}
   const cuts=[-9.8,-8.6,-7.6,-6.8,-6.1,-5.5,-5.26,-5.20,-4.7,-4.3,-3.98,-3.4,-2,0,2,3.4,3.98,4.3,4.7,5.20,5.26,5.5,6.1,6.8,7.6,8.6,9.8],deep=[-8.2,-7.4,-6.6,-5.9,-5.4,-5.10,-4.98,-4.4,-3.7,-3.0,-2.5,-2.08,-1.98,-1,0,1,1.7,2.4,3.2,4.1,5,6,7,8.5]
   mound(s.root,turfed('ballsbridge',{as:'dublin',wild:.2,mown:0,bare:0x7f7350,dim:1.3}),{x0:-1,x1:1,z0:-1,z1:1,nx:1,nz:1,xs:cuts.map(v=>cx+v),zs:deep.map(v=>cz-1.5+v),h,name:'Two-step bank'})
   const red=paint('timber',0x4e1a19),dark=paint('timber',0x1f1b1b),f=new Face(b,cx,0,cz-1.5,PI)
   for(const [w,q,v0,v1] of [[-5.06,5.22,0,.58],[-2.06,4.02,.40,1.29]] as const){f.sheet(red,-q,v0-.05,q,v1-.05,-w);const n=low?20:round(q*2/.145);for(let i=0;i<n;i++){const u=-q+(i+.5)*2*q/n,t=.88+.24*lot([i,round(q*9),3],4);b.hue=[t,t*.98,t*.97];f.box(red,u-.052,u+.052,v0-.05,v1-.07+.006*sin(i*3.1),-w,-w+.035,'k')}b.hue=undefined
    f.box(dark,-q-.05,q+.05,v1-.08,v1+.015,-w-.06,-w+.075,'');f.box(red,-q,q,v0,v0+.13,-w+.03,-w+.06,'k')}
   // At its ends the lower wall runs back into the turf and down.
   for(const e of [-1,1])b.quad(red,...(e<0?[f.at(-5.95,.0,4.55),f.at(-5.22,-.05,5.06),f.at(-5.22,.55,5.06),f.at(-5.95,.16,4.55)]:[f.at(5.22,-.05,5.06),f.at(5.95,.0,4.55),f.at(5.95,.16,4.55),f.at(5.22,.55,5.06)]) as [P3,P3,P3,P3])
   laid(s,{kind:'gravel',tone:0x83745c,strewn:0xaf9a78,cover:.45},[[[cx-5.2,cz-6.52],[cx+5.2,cz-6.52],[cx+4.05,cz-3.55],[cx-4.05,cz-3.55]]],.555);laid(s,{kind:'gravel',tone:0x83745c,strewn:0xaf9a78,cover:.45},[[[cx-4,cz-3.54],[cx+4,cz-3.54],[cx+3.7,cz+.35],[cx-3.7,cz+.35]]],1.27)
   for(const e of [-1,1])g.bed([[cx+e*3.75,cz-3.3],[cx+e*4.75,cz-3.1],[cx+e*4.9,cz-1.4],[cx+e*4.6,cz+.6],[cx+e*3.7,cz+.9]],{leaf:'geranium',flower:['marigolds','geraniums','petunias'],tints:[0xd9772b,0xe3a23a,0xc4405a],h:.30,s:.2,gap:.26,y:1.05})
   if(!low){const chips=[0xb99a70,0x8d6f4c,0xd0b48a,0x6e553a].map(c=>paint('timber',c));for(let i=0;i<620;i++){const up=i%2,q=up?3.7:4.9,x=cx+(2*r()-1)*q,z=up?cz-3.4+3.7*r():cz-6.4+2.8*r(),y=up?1.282:.567,a=r()*PI,l=.025+.045*r(),w=.010+.016*r(),t=.012*r(),u:P3=[cos(a)*l,t,sin(a)*l],v:P3=[-sin(a)*w,0,cos(a)*w];b.quad(chips[i%4]!,[x-u[0]-v[0],y,z-u[2]-v[2]],[x-u[0]+v[0],y+.004,z-u[2]+v[2]],[x+u[0]+v[0],y+u[1]+.004,z+u[2]+v[2]],[x+u[0]-v[0],y+u[1],z+u[2]-v[2]])}}
   // Pots of clay, a sawn log and a bench at its foot, on the side of the new stand.
   for(const [u,w,R] of [[11.2,-1.4,.42],[12.6,.2,.34],[10.6,1.3,.30]] as const){const x=cx+u,z=cz+w;if(near(x,z)<3)continue;b.turn(paint('fibre',0xa8583a),x,z,[[R*.62,0],[R*.86,R*.9],[R,R*1.35],[R*1.08,R*1.36],[R*1.08,R*1.52],[R*.92,R*1.5],[R*.86,R*1.3]],low?9:18);g.shrub(x,R*1.35,z,R*.95,R*1.5,'olive',{tint:0xe9d468});things.push({x,z,r:.8,h:1})}
   things.push({x:cx,z:cz-2.5,r:6.6,h:1.4},{x:cx,z:cz+2,r:6.4,h:1.4})}}
 // Stewards and a gardener who wait for the next rider.
 for(const q of [[-9,-34],[-9.6,-49],[19,49],[-22,20]] as Corner[])if(free(q[0],q[1],2.4)){k.person(q[0],0,q[1],false,r()*6);k.person(q[0]+.9,0,q[1]+.4,false,r()*6)}
 g.end(s.root);end('Ring dress',true);void hypot;void sqrt;void floor;return things
}
function* build(s:Stage):Generator<undefined,Built,undefined>{
 const screens:NonNullable<Built['screens']>=[],line=lineOf(floorAt(s.site).outline!,true)
 {const {end}=begin(spot(s,0,0,0),()=>1,1);end()}
 edge(s,line);yield
 anglesea(s);yield
 grandstand(s);yield
 gateside(s,screens);yield
 terrace(s,line);yield
 far(s,line,screens);yield
 town(s);yield
 angleseaRoad(s);yield
 masts(s.root,[[-38.4,23.5,31],[-39.6,-108,31]].map(([x,z,h])=>({x,z,h,pole:'tube' as const,foot:.46,neck:.24,colour:0xaab0b1,aim:[6,-42] as [number,number],lamps:{cols:4,rows:3,gap:[.8,.8] as [number,number],size:.52},dead:[],uneven:.4})),{lit:s.night,low:s.low});yield
 const things=lawn(s);yield
 things.push(...atWork(s,things));yield
 const go=ways(s,'dublin');return {screens,things,step:go}
}
type Land=NonNullable<Setting['land']>
const tree=(x:number,z:number,h:number,i:number,w=.62):Plant=>({kind:'olive',x,y:0,z,w:h*(w+.08*sin(i*2.7)),h,yaw:i*2.4,tint:.84+.18*abs(sin(i*4.1)),name:['maple1+','oak2+','maple2+','oak1+','oak0+'][(i*7)%5]})
const hedge:[number,number,number]=[1.22,1.10,.76],lime:[number,number,number]=[1.22,1.38,.98],olive:[number,number,number]=[1.05,1.0,.76],gold:[number,number,number]=[1.20,1.06,.70]
const trees:Plant[]=[
 // Limes and planes along the road behind the flags, and round the far end.
 ...[[-14,73,20],[-24,64,22],[-34,57,19],[-46,56,21],[-52,43,17],[-62,31,19],[4,87,18],[-6,83,21],[-36,74,18],[-20,84,20],[14,90,17],[-46,72,20],[-58,62,18],[-30,90,19],[-4,98,20],[23.4,97,18]].map(([x,z,h],i)=>({...tree(x,z,h,i,.74),dye:lime})),
 // Along Anglesea Road they stand on the verge behind the wall, old limes and planes with gaps where one has come down, so that the houses
 // look through; past the last house they close up. A second row grows on the bank of the river behind the gardens.
 ...([[-77,13.5],[-67.5,15.5],[-47.5,10.5],[-31.5,17.5],[-22,15.0],[-9.5,18.5],[1.5,16.0],[9,20],[17,18],[26,21],[33,19],[41.5,22],[50,20],[57,18.5]] as const).map(([x,h],i)=>tree(x,(x<-66?-131-(x+66)*.81:x<-48?-142-(x+48)*.61:-149.5-(x+30)*.30)-2.1-.5*sin(i*2.7),h,i+20,.62+.10*sin(i*1.9))),
 ...Array.from({length:12},(_,i)=>tree(-62+i*8.6+3*sin(i*3.1),(i<8?-207+i*1.6:-196+(i-8)*2)-2*abs(sin(i*1.3)),19+5*abs(sin(i*2.7)),i+110,.7)),
 // The clipped limes between the two small rings and the stables: round heads on straight stems.
 ...Array.from({length:17},(_,i)=>tree(126+.6*sin(i*3),-44+i*6.1,9.2+.7*sin(i*2.7),i+50,.66)),...Array.from({length:7},(_,i)=>tree(138+.5*sin(i*2),-50+i*6.2,8.8+.6*sin(i*2.1),i+66,.66)),
 // Before the hotel stand two rows of old limes whose heads have grown together: each still has its own round back, with a fold where two of
 // them meet. They hide its lower floors (photograph 0223).
 ...Array.from({length:18},(_,i)=>({...tree(81.5+(i>>1)*5.7+(i%2)*2.6+.8*sin(i*2.9),(i%2?64.4:59.6)+.6*sin(i*1.7),8.7+1.1*abs(sin(i*2.3)),i+240,.92),dye:hedge})),
 ...Array.from({length:7},(_,i)=>tree(74.5,-104+i*12.4,8.6+.8*sin(i*2),i+70,.62))]
// Before the hotel and the offices stand planes older than either: crowns of eighteen to twenty metres that leave only the top floors to be seen,
// gone olive and gold by August.
trees.push(...[[70,107,17.4],[77,104,18.2],[84,107.5,17.0],[91,105,18.4],[98,108,17.2],[105,104.5,18.0],[112,107,17.6]].map(([x,z,h],i)=>({...tree(x,z,h,i+190,.86),dye:olive})),
 ...[[62,114,18.4],[46,106,19.4],[38.5,97.5,19.6],[21,113,22],[14,108,21.4],[3,103,19.6],[37,110,20.4]].map(([x,z,h],i)=>({...tree(x,z,h,i+200,.92,),dye:i%3===1?gold:olive})))
// The houses that are built here in detail, and everything under the stands, leave the map.
// Colours of the quarter: houses of brown brick or pale plaster under slates, the halls of the society in grey, the
// flats behind the far end in sandstone. The two offices of green glass behind the clock tower are built above.
const quarter=(b:Building):Building|undefined=>{const x=b.p.filter((_,i)=>i%2===0),z=b.p.filter((_,i)=>i%2),m=(a:number[])=>a.reduce((p,q)=>p+q,0)/a.length,u=m(x),v=m(z),t=abs(round(u*7+v*3))%10,near=(a:number,c:number)=>hypot(u-a,v-c)<9
 if(near(-105,-31)||near(-10,-148))return undefined
 // The old block across the path: whoever rides in would come through its wall.
 if(near(33,90))return undefined
 if(near(-33,141))return {...b,k:1,h:9.5,c:'#a29c8e',rc:'#5a5d5f'}
 if(near(47,156)||near(85,180))return undefined
 // The wing of granite between the planes, the houses on Anglesea Road and the flats on Herbert Park Lane are built above.
 if(near(88,124)||onAngleseaRoad(u,v)||onHerbertPark(u,v))return undefined
 if(b.h>19)return {...b,c:'#c6b899',rc:'#6e7376'}
 if(u>74&&v>-260&&v<130&&b.h>7)return {...b,c:t<5?'#aba79c':'#9c8f7d',rc:t<6?'#8b9194':'#767b7d'}
 return {...b,c:t<5?'#86604f':t<7?'#93705c':t<9?'#cfc9ba':'#b7a78f',rc:t<8?'#54585c':'#6f5145'}}
const own:readonly [number,number,number,number][]=[[140,262,74,154],[126,150,-10,70],[-42,21,-162,-134],[-120,-104,-52,-36],[-66,-36,-104,20],[40,72,-120,66]]
export const dublin={fair:null,whole:build,land:{plants:trees,mark:()=>undefined,town:quarter,keep:(x:number,z:number)=>!own.some(([a,b,c,d])=>x>a&&x<b&&z>c&&z<d)&&!(x>-46&&x<72&&z>-158&&z<78)} satisfies Partial<Land>}
export type {Body}
