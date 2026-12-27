// Stockholm. A castle of dark brick built for the Games of 1912: round arches
// behind every row, a timber gallery on brick piers under copper gone green,
// turrets on the corners, and at the far end the two towers with the board
// between them. Over the wall stand the spires of the old town and the tall
// tower of the city hall with its lantern and its golden crowns.
import * as T from 'three'
import type {Making} from '../tribunes'
import {group} from '../mesh'
import {box,ridge,stand as far} from './behind'
import {Body,type P3} from './body'
import {Face,courses,dial} from './joinery'
import {lot,washed} from './lived'
import {arches,ball,column,covered,gold,sash,shadeOf,statue,type Shape} from './masonry'
import {begin,type Work} from './parts'
import type {Setting} from './places'
import {aired} from './sward'
import {paint,settle} from './surfaces'

const {sin,cos,PI,abs,round,max,min}=Math
const brick=()=>paint('brick',0x7c4637),dark=()=>paint('brick',0x5f362c),light=()=>paint('brick',0x96584a),granite=()=>paint('stone',0x98948c),copper=()=>[0x5c8a78,0x668f7e,0x548070].map(c=>paint('sheet',c)),deep=()=>paint('sheet',0x3f6759),oak=()=>paint('timber',0x4a3324),pine=()=>paint('timber',0x7a5638),glass=()=>paint('glass',0x202a30),night=()=>paint('render',0x201d1c)

// Five yards sent the bricks and it took two summers: every few courses are of another burning. Under the eaves
// a hundred winters of coal, below the copper lime and verdigris, and one field that was mended after a frost.
function walled(f:Face,u0:number,v0:number,u1:number,v1:number,low:boolean,seed:number,mend?:readonly [number,number,number,number]){
 const {b}=f,B=brick(),N=light(),rows=max(1,round((v1-v0)/(low?3.2:1.1)));for(let j=0;j<rows;j++){const a=v0+(v1-v0)*j/rows,c=v0+(v1-v0)*(j+1)/rows,left=v1-c,row=.86+.32*lot([j,seed,3]);let u=u0,i=0;while(u<u1-.02){const w=min(u1-u,(low?5:1.7)+(low?6:5.2)*lot([j*3.1,i,seed])),e=u1-u-w<.8?u1:u+w,m=(u+e)/2,v=(a+c)/2,q=lot([i,j,seed+1]),new_=!!mend&&m>mend[0]&&m<mend[1]&&v>mend[2]&&v<mend[3]
  let t=row*(.82+.38*q);t*=1-.50*(1-min(1,left/4.2))**1.3;t*=1-.30*max(0,1-j/2.2);const lime=left<6.4&&q>.72?.95*(1-left/6.4):0,h:P3=new_?[1.12*t,1.02*t,.94*t]:[t*(.96+.20*lot([i,j,9]))+lime*.8,t*(.94+.26*lot([i,j,11]))+lime*1.25,t*(.88+.30*lot([j,i,5]))+lime*1.2];washed(b,h,()=>f.sheet(new_?N:B,u,a,e,c));u=e;i++}}
}
// Teeth of brick along a wall, on a row of small corbel arches.
function crown(f:Face,u0:number,u1:number,v:number,low:boolean,s=1,out=.45){const B=brick(),D=dark(),n=max(2,round((u1-u0)/(1.5*s))),w=(u1-u0)/n;f.box(B,u0-.1,u1+.1,v,v+.7*s,-.6,out,'');f.box(granite(),u0-.15,u1+.15,v+.7*s,v+.86*s,-.65,out+.08,'');for(let i=0;i<n;i++){const u=u0+(i+.5)*w;if(i%2===0)f.box(B,u-w*.5,u+w*.5,v+.86*s,v+1.9*s,-.6,out,'b');if(!low){f.box(D,u-w*.32,u+w*.32,v-.75*s,v,0,.05,'k');f.box(B,u-w*.5,u-w*.32,v-.75*s,v,0,out*.8,'k');f.box(B,u+w*.32,u+w*.5,v-.75*s,v,0,out*.8,'k')}}}
// ---------------------------------------------------------------- galleries
const shape:Shape={eave:[9.9,-2.5],ridge:[13.2,-10.6],tail:[10.8,-19.2]}
function gallery(m:Making){
 const low=m.low,B=brick(),O=oak(),G=granite(),bays=m.side%2?11:8;return covered(m,{shape,tiles:copper(),lining:pine(),beam:O,trim:deep(),wall:B,stone:G,bays,seed:251,step:1.25,front:-3.1,
  post({b},x,top,z,i){const f=new Face(b,x,0,z);f.box(G,-.66,.66,0,2.15,-.62,.5,'b');f.box(B,-.5,.5,2.15,7.1,-.5,.42,'tb');f.box(light(),-.6,.6,6.7,7.1,-.6,.52,'');f.box(G,-.66,.66,7.1,7.3,-.66,.58,'');f.box(O,-.17,.17,7.3,top,-.17,.17,'tb');for(const s of [-1,1])if(i+s>=0&&i+s<=bays){b.bar(O,[x+s*.1,7.4,z],[x+s*2.2,top+.05,z],.2,.26);b.bar(O,[x+s*.12,8.6,z],[x+s*1.1,top+.05,z],.14,.18)}b.bar(O,[x,7.4,z],[x,top+.05,z-2.2],.2,.26);f.box(paint('timber',[0x1f4f96,0xe0b63c][i%2]),-.34,.34,3.5,5.4,.43,.52,'k');f.box(paint('timber',[0xe0b63c,0x1f4f96][i%2]),-.05,.05,3.5,5.4,.52,.54,'k')},
  back(k,inner,outer,half,top){const n=bays*2;arches(inner,B,{u0:-half,u1:half,n,v0:6.96,v1:top+.2,w:3.2,spring:8.1,rise:.9,deep:.9,glass:night(),trim:light(),low});inner.box(G,-half,half,6.96,7.3,0,.1,'k')
   outer.sheet(B,-half,top-1.6,half,top+.6);arches(outer,B,{u0:-half,u1:half,n,v0:0,v1:top-1.6,w:3.4,spring:5.6,deep:.9,glass:glass(),bars:oak(),trim:light(),low});for(let i=0;i<=n;i++)outer.box(B,-half+i*2*half/n-.5,-half+i*2*half/n+.5,0,top-1.2,0,.5,'kb');outer.box(G,-half,half,0,1,0,.55,'k');crown(outer,-half,half,top-.2,low,1);void k},
  dress({b},f,half){f.box(O,-half,half,9.36,9.72,-2.62,-2.5,'');f.valance(pine(),-half,half,9.4,-2.46,.7,.5,low);for(let i=0;i<bays;i++){const x=-half+(i+.5)*2*half/bays;b.pipe(paint('steel',0x1d2422),[[x,9.6,-3],[x,8.9,-3]],.03,4);b.turn(paint('sheet',0x2f4a40),x,-3,[[.42,8.55],[.1,8.95],[.05,9]],low?6:10);b.turn(paint('glass',0xffe6b0),x,-3,[[.02,8.3],[.16,8.4],[.18,8.55]],6)}
   // Round stair turrets under copper cones close both ends.
   for(const s of [-1,1]){const x=s*(half+2.1),z=-17.2,n=low?8:14;b.turn(G,x,z,[[2.75,0],[2.75,1.2],[2.55,1.3]],n);b.turn(B,x,z,[[2.5,1.2],[2.5,14.4]],n);b.turn(light(),x,z,[[2.52,11.4],[2.75,11.6],[2.75,11.9],[2.52,12]],n);b.turn(B,x,z,[[2.5,14.2],[2.95,14.6],[2.95,15.2]],n);b.turn(copper()[0],x,z,[[3.2,15.1],[3.1,15.4],[.9,20.4],[.12,22.6],[0,22.8]],n);b.turn(gold(),x,z,[[.1,22.5],[.32,23],[.05,23.4],[.03,25]],6);for(let i=0;i<6;i++){const a=i*PI/3+.4,q=new Face(b,x+2.46*sin(a),0,z+2.46*cos(a),a);q.box(light(),-.5,.5,12.1,14,0,.08,'k');q.box(night(),-.32,.32,12.3,13.8,.08,.12,'k');q.box(night(),-.18,.18,6+i%2*1.6,7.6+i%2*1.6,.02,.08,'k')}}}
 })
}

// ---------------------------------------------------------------- the towers
function tower(k:Work,x:number,z:number,w:number,h:number,low:boolean,clock:boolean){
 const {b}=k,B=brick(),D=dark(),L=light(),G=granite();b.slab(G,x,1.2,z,2*w+1.4,2.4,2*w+1.4,'b')
 for(let i=0;i<4;i++){
  const f=new Face(b,x+w*sin(i*PI/2),0,z+w*cos(i*PI/2),i*PI/2),W=w,s=h-13
  walled(f,-W,2.4,W,s,low,i*7+x);for(const e of [-1,1]){for(let j=0,n=low?3:9;j<n;j++){const a=2.4+(s+5.2)*j/n,c=2.4+(s+5.2)*(j+1)/n,t=(.86+.26*lot([j,i,e+x]))*(j===n-1?.74:j===0?.80:1);washed(b,[t,t*.99,t*.98],()=>f.box(B,e>0?W-1.5:-W,e>0?W:1.5-W,a,c,0,.5,'kb'))}for(let v=5;v<s;v+=low?9:3.1)f.box(G,e>0?W-1.6:-W-.05,e>0?W+.05:1.6-W,v,v+.42,0,.56,'k')}
  // Slits that climb with the stair, a tall blind arch around them.
  washed(b,x<0?[1.10,1.12,1.02]:[.90,.93,.98],()=>arches(new Face(b,...f.at(0,0,.02),f.yaw),B,{u0:-W+1.5,u1:W-1.5,n:1,v0:13,v1:s,w:2*W-4.6,spring:s-W-.6,deep:.55,glass:D,trim:L,low}));for(let v=15;v<s-6;v+=4.6)for(const e of [-1.1,1.1]){f.box(L,e-.5,e+.5,v-.2,v+2.5,-.5,-.38,'k');f.box(night(),e-.3,e+.3,v,v+2.3,-.38,-.34,'k')}
  // Belfry: three open arches on each side.
  f.box(L,-W-.1,W+.1,s,s+.7,0,.6,'k');arches(f,B,{u0:-W+1.5,u1:W-1.5,n:3,v0:s+.7,v1:s+7.6,w:1.75,spring:s+4.6,deep:.8,glass:night(),trim:L,low});for(let j=0;j<3;j++)f.box(oak(),-W+1.5+(j+.5)*(2*W-3)/3-.85,-W+1.5+(j+.5)*(2*W-3)/3+.85,s+1.6,s+1.8,-.5,-.3,'k')
  crown(f,-W-.3,W+.3,s+8.4,low,1.15,.8);if(clock&&i%2===0){f.box(L,-2.2,2.2,s-7.2,s-2.8,-.5,.1,'k');dial(k,new Face(b,...f.at(0,0,.12),f.yaw),0,s-5,1.95,low,gold(),'#1c2f55','#f2ecda')}
 }
 const y=h-2;b.turn(copper()[1],x,z,[[w*1.32,y-.4],[w*1.2,y+.4],[w*.5,y+4.6],[.3,y+7.4],[0,y+7.6]],4,[0,1,0],undefined,PI/4,PI/4+2*PI);b.turn(gold(),x,z,[[.2,y+7.2],[.7,y+8.1],[.1,y+8.9],[.06,y+12.4]],8);b.leaf(gold(),[x,y+10.8,z],[x+1.9,y+10.8,z],[x+1.9,y+12,z],[x,y+12,z])
}
function castle(k:Work,low:boolean){
 const {b}=k,B=brick(),G=granite(),L=light(),z=-82.2;for(const s of [-1,1])tower(k,s*29,-88,5,44,low,s<0)
 // The wall between and beside them, an open gallery of small arches along its top.
 for(const [u0,u1] of [[-62,-34],[-24,24],[34,62]]){const f=new Face(b,0,0,z),n=round((u1-u0)/3.1);walled(f,u0,0,u1,13.6,low,u0,u0===34?[41,49.5,3,9.4]:u0===-24?[7,12,8.6,12.2]:undefined);washed(b,[.84,.83,.84],()=>arches(f,B,{u0,u1,n,v0:13.6,v1:18,w:1.9,spring:15.9,deep:.8,glass:night(),trim:L,low}));f.box(G,u0,u1,13.3,13.6,0,.25,'k');crown(f,u0,u1,18,low,1.1);b.slab(B,(u0+u1)/2,9,z-3.4,u1-u0,18,5,'b');courses(b,copper(),[u0,18.2,z-.8],[u1,18.2,z-.8],[u1,21,z-3.6],[u0,21,z-3.6],1.3);courses(b,copper(),[u1,18.2,z-6.4],[u0,18.2,z-6.4],[u0,21,z-3.6],[u1,21,z-3.6],1.3)}
 // The board hangs from the wall in a frame of oak and iron.
 for(const s of [-1,1]){b.slab(oak(),s*8.9,18,z+.9,.5,11,.7);statue(b,G,s*11,18.9,z+1.4,3,low,s*.3,s)}b.slab(oak(),0,23.4,z+.7,19,.7,1);courses(b,copper(),[-10,23.6,z+2],[10,23.6,z+2],[10,25,z],[-10,25,z],1)
 // Two athletes of stone, larger than life, stand on the towers' feet and hold the rings of bronze.
 for(const s of [-1,1]){statue(b,G,s*29,13.6,-82.1,5.4,low,0,s);const f=new Face(b,s*29,0,-81.9);b.pipe(gold(),Array.from({length:(low?9:17)},(_,i)=>{const a=2*PI*i/(low?8:16);return f.at(1.6*cos(a),20.6+1.6*sin(a),.3)}),.14,5)}
}
// ---------------------------------------------------------------- the city
const at=(deg:number,d:number):[number,number]=>[-30+d*sin(deg*PI/180),66-d*cos(deg*PI/180)]
function city(root:T.Object3D,low:boolean){
 const g=group(root),b=new Body(),B=paint('brick',0x8a4c3c),C=copper()[0],A=gold(),n=low?8:14
 {const [x,z]=at(9.6,430);for(let i=0;i<5;i++)b.slab(B,x,9+i*16.4,z,15-i*.55,18,15-i*.55,'b');b.slab(paint('stone',0xc9b795),x,82.6,z,14.6,1.6,14.6);for(const p of [-5,-1.7,1.7,5])for(const s of [-1,1]){b.slab(paint('stone',0xc9b795),x+p,77,z+s*6.5,1.2,7,.6);b.slab(paint('stone',0xc9b795),x+s*6.5,77,z+p,.6,7,1.2)}b.slab(night(),x,79,z,11,8,11);for(const i of [-1,1])for(const j of [-1,1]){b.pipe(C,[[x+i*3.6,83,z+j*3.6],[x+i*3.2,97,z+j*3.2]],.7,5);b.slab(C,x+i*3.4,97.4,z+j*3.4,2.2,.8,2.2)}b.slab(C,x,91,z,8.6,.8,8.6);b.slab(C,x,98,z,9.4,1,9.4);b.turn(C,x,z,[[4.4,98.5],[3.6,101],[2,103],[1.6,106],[.3,109]],n);b.pipe(A,[[x,108,z],[x,114,z]],.3,5)
  // Three crowns on one mast.
  for(const s of [-1,0,1]){const X=x+s*2,y=s?112:115;b.turn(A,X,z,[[.7,y],[1.1,y+1.5],[.8,y+1.4]],8);for(let i=0;i<5;i++){const a=i*2*PI/5;b.bar(A,[X+.9*sin(a),y+1.2,z+.9*cos(a)],[X+1.1*sin(a),y+2.4,z+1.1*cos(a)],.35,.35)}}b.bar(A,[x-2.2,111.8,z],[x+2.2,111.8,z],.35,.35)
  b.slab(B,x+42,13,z,70,26,24,'b');courses(b,copper(),[x+6,26,z+13],[x+78,26,z+13],[x+78,33,z],[x+6,33,z],3);for(const u of [22,62]){b.slab(B,x+u,31,z+8,7,12,7);b.turn(C,x+u,z+8,[[4.6,37],[5.2,39],[4.4,42],[1.6,44],[1,47],[1.6,48],[.1,53]],n)}}
 {// The burial church: a spire of open iron on red brick.
  const [x,z]=at(17.4,400),I=paint('steel',0x39433f);b.slab(B,x,19,z,13,38,13,'b');b.slab(B,x+18,11,z,32,22,15,'b');for(let i=0;i<8;i++){const a=i*PI/4,q=(r:number,y:number):P3=>[x+r*sin(a),y,z+r*cos(a)];b.bar(I,q(6,38),q(.3,92),.7,.7,false);for(let j=0;j<6;j++){const r=6-5.7*j/6,R=6-5.7*(j+1)/6,e=a+PI/4;b.bar(I,q(r,38+j*9),[x+R*sin(e),47+j*9,z+R*cos(e)],.34,.34,false);b.bar(I,q(r,38+j*9),[x+r*sin(e),38+j*9,z+r*cos(e)],.4,.4,false)}}b.pipe(A,[[x,91,z],[x,97,z]],.3,5);ball(b,A,x,93,z,1,6)}
 {// A yellow church with a dome on the southern hill, and a needle of green copper.
  const [x,z]=at(28,420),Y=paint('render',0xe0b873),W=paint('stone',0xe9e0cb);b.slab(Y,x,21,z,30,42,26,'b');b.slab(W,x,42.6,z,32,1.6,28);b.turn(Y,x,z,[[10,43],[10,54]],16);b.turn(W,x,z,[[10.8,54],[11,55.4],[10,55.6]],16);b.turn(deep(),x,z,[[10.4,55.4],[9.8,59],[7.6,63.4],[4,66.4],[2.6,67]],16);b.turn(W,x,z,[[2.4,67],[2.4,72],[3,72.4]],8);b.turn(deep(),x,z,[[3,72.4],[2,75],[.2,79]],8);b.pipe(A,[[x,78,z],[x,83,z]],.25,5)
  const [X,Z]=at(22.6,380);b.slab(B,X,20,Z,10,40,10,'b');b.turn(C,X,Z,[[7,40],[5.4,44],[3.6,47],[3.4,53],[4,54],[2,60],[.9,72],[.12,90]],8);ball(b,A,X,88,Z,.9,6)}
 b.into(g);settle(g,{cast:false});aired(g,1.6,1.7);g.name='Spires of the old town'
}
const warm=['#c98a4e','#b9603f','#d9b06a','#a8503c','#e0c08a','#c4744e','#cf9a5c'],spread=(n:number)=>abs(sin(n*12.9898)*43758.5453)%1
const houses=Array.from({length:26},(_,i)=>{const [x,z]=at(1+i*1.45+.4*spread(i),232+46*spread(i+3)+(i%3)*22);return {...box(x,z,13+4*spread(i+9),14,24+9*spread(i+21),warm[i%7],0,2,i%3?'#5d8070':'#3b4542'),k:1}})
const quayside=Array.from({length:22},(_,i)=>({...box(-150+i*14.2,236+4*sin(i),13.6,14,20+7*spread(i+40),warm[(i*3)%7],0,i%4?2:1,i%3?'#4b5a52':'#8a4a38'),k:1}))
// Behind the gate a white ship with three masts lies along the quay of the old town.
function ship(root:T.Object3D,low:boolean){
 const b=new Body(),W=paint('steel',0xf4f1e8),O=paint('timber',0xb98a52),K=paint('steel',0x23282a),x0=8,z=196,L=40,n=low?10:22,hull=(t:number,v:number):[number,number]=>{const u=-1+2*t;return [u*L*(1+.1*v),5.4*(1-abs(u)**4)*(.75+.25*v)]};for(let i=0;i<n;i++)for(const s of [-1,1]){const q=(t:number,v:number):P3=>{const [u,w]=hull(t,v);return [x0+u,1+v*9+2.2*abs(2*t-1)**3*v,z+s*w]},a=i/n,c=(i+1)/n,p:P3[]=[q(a,0),q(c,0),q(c,1),q(a,1)];b.quad(W,...(s>0?p:[p[1],p[0],p[3],p[2]]) as [P3,P3,P3,P3]);b.bar(paint('steel',0x2f5f96),q(a,.86),q(c,.86),.12,.4,false)}
 b.slab(O,x0,10,z,2*L-6,.3,9);b.slab(W,x0-6,11.6,z,16,3,6,'b');b.bar(O,[x0+L+1,12.6,z],[x0+L+20,18,z],.6,.6)
 for(const [u,h] of [[-24,40],[0,47],[23,43]]){const x=x0+u;b.pipe(O,[[x,10,z],[x,10+h,z]],.5,6,.16);for(const [v,w] of [[.3,13],[.5,11],[.68,8.6],[.84,6.4]]){b.pipe(O,[[x,10+h*v,z-w*.3],[x,10+h*v,z+w*.3]],.2,5);b.bar(O,[x-w*.75,10+h*v,z+.3],[x+w*.75,10+h*v,z+.3],.34,.34);b.pipe(paint('canvas',0xf4efe2),[[x-w*.7,10+h*v+.5,z+.4],[x,10+h*v+.7,z+.5],[x+w*.7,10+h*v+.5,z+.4]],.42,5)}for(const s of [-1,1])for(const e of [-1,1]){b.bar(K,[x+e*7,10.4,z+s*5],[x,10+h*.56,z],.09,.09,false);b.bar(K,[x+e*3.4,10.4,z+s*5],[x,10+h*.82,z],.09,.09,false)}}
 for(const [a,c] of [[[-24,50],[-40,12]],[[-24,50],[0,40]],[[0,57],[23,40]],[[23,53],[60,18]],[[23,40],[48,15]]])b.bar(K,[x0+a[0],a[1],z],[x0+c[0],c[1],z],.1,.1,false)
 const S=paint('stone',0xd8c39a),X=-74,Z=290;b.slab(paint('render',0xb9764e),X,24,Z,16,48,16,'b');b.slab(S,X,48,Z,18,1.4,18);b.turn(copper()[0],X,Z,[[9.6,48.6],[8.4,52],[4.6,56],[4.2,63],[5,64],[2.4,68],[.8,82],[.1,92]],8);b.turn(gold(),X,Z,[[.1,91],[.9,93],[.1,95],[.05,98]],6);void column
 far(root,b,'White ship',1.1,1.2);ridge(root,{name:'Södermalm',h:40,z:600,low,wave:2.9,seed:57,cloth:['#6c7d4a','#7a8650','#8a8a5a','#5c6f42']})
}
function build(m:Making){
 const {k,end}=begin(m,()=>1,1201),low=m.low,land=group(m.sc);land.name='Stadium of 1912';castle(k,low);city(land,low);ship(land,low);const root=end();root.name='Towers and walls';void sash;return root
}
export const stockholm:Setting={
 roofs:{0:{build:gallery,way:'brick',open:shadeOf(shape),full:.78},1:{build:gallery,way:'brick',open:shadeOf(shape),full:.8},3:{build:gallery,way:'brick',open:shadeOf(shape),full:.78}},build,
 fair:{clear:[42,26,30,26]},
 land:{keep:(x,z,h)=>!(h>0&&abs(x)<74&&abs(z)<102)&&!(z<-60&&z>-104&&abs(x)<70)&&!(z>150&&z<330&&abs(x)<170&&(h>0||z<250))&&!(h>0&&z<-150&&z>-330&&x>-30&&x<190),built:[...houses,...quayside]}
}
