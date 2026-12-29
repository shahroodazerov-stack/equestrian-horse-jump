// The gate end of the International Arena at Wellington: the green board with its clock on a bridge over the
// lane, two terraces behind a cream wall with their peaked tents, clipped ficus and hydrangeas before them,
// and the pair of round gazebos that stand in the ring all winter.
import {lamp} from '../bulbs'
import {dial,Face} from './joinery'
import type {P3} from './body'
import {bush,palms} from './ring-props'
import {deck,steps} from './real/bleacher'
import {boarded,tied} from './real/boarded'
import {paddock} from './real/boards'
import {lot,type garden,type Growth} from './real/garden'
import {lining,railing} from './real/pavilion'
import {sanded} from './real/soil'
import type {room} from './real/salon'
import {sheet,type At,type Works} from './real/works'
import {paint} from './surfaces'
import {drawn,flag} from '../flags'

const {sin,cos,PI,max,min,abs,round}=Math
export const green=()=>paint('fibre',0x146f5c),black=()=>paint('steel',0x1b1d1e),cream=0xd8ccb0
export const lane={x:5.5,half:2.55}
type Garden=ReturnType<typeof garden>
// The board: a hump over the middle carries the clock, a round head on two hollow flanks that stands on the straight board with a step of a
// hand. Measured on pictures of December 2025, in heights of the board: 3.2 wide, .82 high, the clock .45 above the straight edge.
const flank=[[.80,1.60],[.98,1.08],[1.22,.77],[1.55,.53],[1.95,.37],[2.4,.255],[3.0,.17],[3.85,.12]] as const
const hump=(u:number)=>{const a=abs(u);if(a>=3.85)return 0;if(a<.80)return 1.03+Math.sqrt(.98*.98-a*a);let i=1;while(a>flank[i][0])i++;const [p,q]=[flank[i-1],flank[i]],t=(a-p[0])/(q[0]-p[0]);return p[1]+(q[1]-p[1])*t}
export function board(k:Works){
 const {b,low}=k,f=new Face(b,4,0,72.1,PI),G=green(),half=9.4,v0=3.95,v1=6.35,top=(u:number)=>v1+hump(u),D=2.6,back=-.4-D-.5
 const cuts=[...new Set([-half,...flank.map(q=>-q[0]),...(low?[-.45,0,.45]:[-.7,-.58,-.44,-.3,-.15,0,.15,.3,.44,.58,.7]),...flank.map(q=>q[0]),half])].sort((a,b)=>a-b),n=cuts.length-1
 // Two boards, one to the ring and one to the stables, and between them the way across.
 for(const O of [0,back+.24]){
 for(const [o,s] of [[O,1],[O-.24,-1]])for(let i=0;i<n;i++){const u0=cuts[i],u1=cuts[i+1],q:[P3,P3,P3,P3]=[f.at(u0,v0,o),f.at(u1,v0,o),f.at(u1,top(u1-1e-4),o),f.at(u0,top(u0+1e-4),o)];s>0?b.quad(G,...q,f.way(1,0)):b.quad(G,q[1],q[0],q[3],q[2],f.way(1,0))}
 for(let i=0;i<n;i++){const u0=cuts[i],u1=cuts[i+1];b.quad(paint('fibre',0x2b7a68),f.at(u0,top(u0+1e-4),O),f.at(u1,top(u1-1e-4),O),f.at(u1,top(u1-1e-4),O-.24),f.at(u0,top(u0+1e-4),O-.24))}
 for(const s of [-1,1]){f.box(G,s*half-.01,s*half+.01,v0,v1,O-.24,O);f.box(G,s*3.85-.01,s*3.85+.01,v1,v1+.12,O-.24,O)}f.box(black(),-half,half,v0-.03,v0,O-.24,O,'t')
 }
 // Sheets of two and a half metres, screwed on: the joints are what one sees from the ring.
 if(!low)for(let u=-half+2.35;u<half-1;u+=2.35)f.box(paint('fibre',0x0f5848),u-.006,u+.006,v0+.02,min(top(u),v1)-.02,.0,.003,'k')
 const name=k.print.face('wellington',1600,300,(c,w,h)=>{c.fillStyle='#146f5c';c.fillRect(0,0,w,h);c.fillStyle='#f4f6f1';c.textAlign='center';c.textBaseline='middle';c.font='520 128px "Archivo Variable",Archivo,sans-serif';c.letterSpacing='-1px';c.wordSpacing='34px';c.fillText('Wellington International',w/2,h*.54,w*.97)}),a=6.05,h=2.0
 k.print.quad(f.at(-a,v0+.14,.006),f.at(a,v0+.14,.006),f.at(a,v0+.14+h,.006),f.at(-a,v0+.14+h,.006),name)
 // Who keeps the time stands at both ends, in yellow, and beyond that a globe of the flags that ride here.
 const time=k.print.face('timekeeper',360,150,(c,w,h)=>{c.fillStyle='#146f5c';c.fillRect(0,0,w,h);c.fillStyle='#e9c93e';c.textAlign='center';c.textBaseline='middle';c.font='italic 600 62px "Lora Variable",Lora,Georgia,serif';c.fillText('Loxley',w/2,h*.34);c.font='600 30px "Archivo Variable",Archivo,sans-serif';c.letterSpacing='9px';c.fillText('& WEIR',w/2+4,h*.74)});for(const u of [-7.75,7.75])k.print.quad(f.at(u-1.02,v0+.62,.006),f.at(u+1.02,v0+.62,.006),f.at(u+1.02,v0+1.47,.006),f.at(u-1.02,v0+1.47,.006),time)
 for(const s of [-1,1])globe(k,f,s*(half+.55),v0+1.35,.35,.80,s)
 dial(k,f,0,v1+1.05,.76,low,paint('zinc',0xc9a55a),'#1d2a26','#f6f4ec');
 // Whoever comes from the stables reads the name and the hour as well.
 const w=new Face(b,4,0,72.1-back,0);dial(k,w,0,v1+1.05,.76,low,paint('zinc',0xc9a55a),'#1d2a26','#f6f4ec');k.print.quad(w.at(-a,v0+.14,.006),w.at(a,v0+.14,.006),w.at(a,v0+.14+h,.006),w.at(-a,v0+.14+h,.006),name)
 // Behind it a truss bridge for whoever crosses from one terrace to the other, black, with lamps under it.
 const T=black(),y0=4.86;for(const o of [-.4,-.4-D]){f.box(T,-half,half,y0,y0+.16,o-.08,o+.08);f.box(T,-half,half,y0+.95,y0+1.05,o-.05,o+.05);for(let i=0,m=low?8:16;i<m;i++){const u0=-half+2*half*i/m,u1=-half+2*half*(i+1)/m;b.bar(T,f.at(i%2?u0:u1,y0+.12,o),f.at(i%2?u1:u0,y0+1,o),.05,.05,false)}}
 for(let i=0,m=low?9:24;i<=m;i++){const u=-half+2*half*i/m;f.box(T,u-.04,u+.04,y0+.02,y0+.14,-.4-D,-.4)}
 f.box(paint('timber',0x4a4640),-half,half,y0+.16,y0+.21,-.4-D,-.4,'');railing(k,new Face(b,...f.at(0,0,-.4-D),0),-half,half,y0+.21,0,0x1b1d1e,1.1)
 for(const u of [-1.8,2.6])f.box(paint('glass',0xf4f0df),u-.6,u+.6,y0-.07,y0-.02,-1.9,-1.72)
 if(k.stage.night)for(const u of [-1.8,2.6]){const q=f.at(u,y0-.09,-1.81);lamp(k.stage.root,q[0],q[1],q[2],1.16,.03,.14)}
 // Its legs are walls of the same green on both sides of the lane.
 for(const s of [-1,1]){const u=-1.5-s*3.2;f.box(paint('render',0x1c4b3c),u-.22,u+.22,0,y0,-.4-D-.9,.2,'b')}
 k.shades.push((X,Y,Z)=>{const u=4-X,o=72.1-Z;return abs(u)<half&&o<-.3&&o>-3.3&&Y<y0+.1?.30+.4*max(0,(y0-Y)/y0-.5):undefined})
}
// Flags of all nations sewn into a ball. It is as high as the board and stands before its end.
function globe(k:Works,f:Face,u:number,v:number,o:number,r:number,turn:number){
 const list=['USA','CAN','GBR','IRL','FRA','GER','NED','BEL','SUI','SWE','BRA','ARG','MEX','COL','ESP','ITA','AUS','JPN','NOR','DEN'].filter(drawn),n=k.low?10:20,rows=k.low?5:11,at=(i:number,j:number):P3=>{const a=2*PI*i/n+turn,e=-PI/2+PI*j/rows;return f.at(u+r*cos(e)*sin(a),v+r*sin(e),o+r*cos(e)*cos(a))}
 for(let j=0;j<rows;j++)for(let i=0;i<n;i++){const t=list[(i*7+j*5+(turn>0?3:0))%list.length];const q=k.print.face('globe'+t,120,80,(c,w,h)=>{/* Small flags sewn on dark cloth, a finger apart. */c.fillStyle='#23282b';c.fillRect(0,0,w,h);c.translate(w*.07,h*.09);c.scale(w*.86/60,h*.82/40);flag(c,t)}),[u0,v0,u1,v1]=q,m=(u0+u1)/2;if(!j)k.print.poly([at(i,0),at(i+1,1),at(i,1)],[[m,v0],[u1,v1],[u0,v1]]);else if(j===rows-1)k.print.poly([at(i,j),at(i+1,j),at(i,rows)],[[u0,v0],[u1,v0],[m,v1]]);else k.print.quad(at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1),q)}
 k.b.pipe(paint('steel',0x3a3d3e),[f.at(u,v-r-.5,o),f.at(u,v-r+.03,o)],.05,6)
}
// The two terraces. Everybody who rides early or late stands there and looks on.
export function terraces(k:Works,g:Garden,o:ReturnType<typeof room>,seats:At[],night=false){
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
 for(const u of [-8.8,-8.2,-7.7,-6.4,-5.9,-5.2,4.6,5.3,5.8,7.1,7.6,8.2,8.9])if((night||lot(u,7)<.5)&&(!low||r()<.5))k.person(4+u,5.07,72.75+.5*r(),false,PI+.5*(r()-.5))
 steps(k,new Face(b,2.2,0,67.4,PI/2),0,1.5,H,0);steps(k,new Face(b,8.8,0,67.4,-PI/2),0,1.5,H,0)
 // Over each of them lies one long flat roof of white canvas on thin posts, and the last eight metres before the lane reach further out and
 // hang a hand lower. Water stands in it after rain, so it falls a little to the front, and every bay sags between its tubes.
 const sail=(x0:number,x1:number,z0:number,y0:number)=>{
  const top=paint('canvas',0xf0efea),under=lining(),A=paint('zinc',0xe9ebea),z1=72.0,y1=y0+.42,m=Math.max(2,round((x1-x0)/3.3)),n=low?1:5,dip=(t:number,v:number)=>.07*sin(PI*((t*m)%1))*sin(PI*min(1,v*1.15)),at=(t:number,v:number):P3=>[x0+(x1-x0)*t,y0+(y1-y0)*v-dip(Math.min(t,.99999),v),z0+(z1-z0)*v],N=m*n,V=low?2:4
  for(let i=0;i<N;i++)for(let j=0;j<V;j++){const a=at(i/N,j/V),c=at((i+1)/N,j/V),d=at((i+1)/N,(j+1)/V),e=at(i/N,(j+1)/V);b.quad(top,a,e,d,c);const l=(p:P3):P3=>[p[0],p[1]-.03,p[2]];b.quad(under,l(a),l(c),l(d),l(e))}
  // The edge: a tube in a pocket of the cloth, and a hand and a half of cloth below it that has been cleaned more often than the roof.
  const hem=.44;for(let i=0;i<m;i++){const u0=x0+(x1-x0)*i/m+.012,u1=x0+(x1-x0)*(i+1)/m-.012,q=.02*(lot(i,x0,3)-.5);b.quad(top,[u0,y0-hem+q,z0],[u0,y0+.03,z0],[u1,y0+.03,z0],[u1,y0-hem-q,z0]);b.quad(under,[u1,y0-hem-q,z0+.02],[u1,y0+.03,z0+.02],[u0,y0+.03,z0+.02],[u0,y0-hem+q,z0+.02])}
  for(const [x,e] of [[x0,-1],[x1,1]] as const){const q:[P3,P3,P3,P3]=[[x,y0-hem,z0],[x,y1-hem,z1],[x,y1+.03,z1],[x,y0+.03,z0]];e>0?b.quad(top,q[1],q[0],q[3],q[2]):b.quad(top,...q)}
  b.pipe(A,[[x0,y0,z0+.03],[x1,y0,z0+.03]],.045,low?4:6);for(let i=0;i<=m;i+=1){const x=x0+(x1-x0)*i/m;b.pipe(A,[[x,y0-.05,z0+.05],[x,y1-.05,z1-.05]],.035,low?3:5);if(i%2===0||i===m)b.pipe(paint('steel',0xf0f1ef),[[x+(i?i===m?-.12:0:.12),0,z0+.10],[x+(i?i===m?-.12:0:.12),y0-.02,z0+.10]],.055,low?5:9)}
  k.shades.push((X,Y,Z,ny)=>X>x0&&X<x1&&Z>z0+.02&&Z<z1&&Y<y0+.05?ny>.02&&Y>y0-.1?undefined:min(.9,.26+.46*Math.exp(-(Z-z0)/2.6)):undefined)
 }
 sail(-36.4,-6.4,61.5,4.02);sail(-6.4,1.8,60.9,3.80);sail(9.2,17.4,60.9,3.80);sail(17.4,43.4,61.5,4.02)
 // At their backs a wall of plaster the colour of sand, with black cloth where it is open to the kitchens. Between the wall
 // and the people at the rail stand rows of black folding chairs, half of them empty until the second round.
 const tan=paint('render',0xcbb188),dim=paint('timber',0xe9e0cb);for(const [x0,x1,open,n] of [[-35.4,-5.6,[[1.9,10.6],[14.6,26.7]],2],[10.0,42.4,[[3.1,13.0],[17.2,28.6]],3]] as const){
  const c=(x0+x1)/2,w=(x1-x0)/2,f=new Face(b,c,H,71.5,PI),cuts=[-w,...open.flatMap(([a,e])=>[a-w,e-w]),w];for(let i=0;i<cuts.length;i+=2){f.box(tan,cuts[i],cuts[i+1],0,2.5,-.18,-.025,'b');boarded(f,'render',0xcbb188,cuts[i],cuts[i+1],0,2.5,{low,wide:1.22,high:2.5,cap:0xb9b6aa,foot:0x4b4236,strip:0xbfa67f});f.box(dim,cuts[i],cuts[i+1],.92,1.0,0,.03,'kb')
   // Pictures of winters gone by, in black frames, two or three to a piece of wall, and a lamp over each.
   if(!low)for(let u=cuts[i]+.85,j=0;u<cuts[i+1]-.6;u+=1.35,j++){const w=.42+.12*lot(j,i,x0),h=j%2?.30:.38,v=1.62+.05*(lot(j,i,x0+3)-.5);f.box(black(),u-w,u+w,v-h,v+h,0,.035,'k');f.box(paint('fibre',0xe9e6de),u-w+.03,u+w-.03,v-h+.03,v+h-.03,.035,.037,'k');f.box(paint('fibre',[0x6f8f6d,0x8a7a63,0x73899b,0x9a8a76][Math.floor(4*lot(j,i,x0+7))]),u-w+.12,u+w-.12,v-h+.11,v+h-.11,.037,.039,'k');b.pipe(black(),[f.at(u,v+h+.03,.01),f.at(u,v+h+.12,.10),f.at(u,v+h+.09,.17)],.012,4)}}
  for(const [i,[a,e]] of open.entries()){f.box(tan,a-w,e-w,2.12,2.5,-.18,0,'b');o.drape(new Face(b,...f.at(0,0,-.2),PI),a-w,e-w,2.12,-.5,0x17181a);if(i%2)o.bar(f,a-w+.3,e-w-.4,-.4,{staff:2,guests:4});else{o.tv(f,(a+e)/2-w,1.75,.5,1.5);o.leafy(...f.at(a-w-.5,0,.5),1.05)}}
  for(let r=0;r<n;r++)for(let i=0,m=low?18:44;i<m;i++){const x=x0+1+(x1-x0-2)*i/m;if(lot(Math.floor(i/6),r,x0)<.30)continue;const p:At=[x,H,65.0+.95*r+.08*lot(i,r),PI+.16*(lot(i,r,3)-.5)];seats.push(p);if(lot(i,r,8)<(low?.25:.5))k.person(x,H,p[2],true,PI,'loge')}}
 // The sides of the tent are drawn together for the day and tied to the posts, clear ones and white ones, some on the left of the post and some on the right.
 for(const [x0,x1,z,n] of [[-36.4,-6.4,61.6,9],[17.4,43.4,61.6,8]] as const)for(let i=0;i<=n;i+=2){const x=x0+(x1-x0)*i/n+(i?i===n?-.12:0:.12),e=lot(i,x0,5)<.5?-1:1;if(lot(i,x0,6)<.22)continue;tied(new Face(b,x,H,z+.34,PI),paint('canvas',i%4?0xf1efe8:0xd9dcda),e*.16,.02,2.72,0,{low,wide:.40+.12*lot(i,x0,8),lean:e*.3,tie:.44+.1*lot(i,x0,9)})}
 // The wall for photographs at the end of the left one: white, with small marks in rows.
 const wall=new Face(b,-3.4,H,69.4,PI-.5),marks=k.print.face('photo wall',256,192,(c,w,h)=>{c.fillStyle='#f1f0eb';c.fillRect(0,0,w,h);for(let j=0;j<6;j++)for(let i=0;i<8;i++){const x=(i+.5+(j%2)*.5)*w/8,y=(j+.5)*h/6;c.fillStyle=(i+j)%3?'#2a5b49':'#8d9592';if((i+j)%2){c.beginPath();c.arc(x,y,5,0,7);c.fill()}else c.fillRect(x-9,y-2.5,18,5)}});wall.box(paint('steel',0x2a2c2d),-1.7,1.7,0,2.45,-.08,-.01,'b');k.print.quad(wall.at(-1.66,.05,0),wall.at(1.66,.05,0),wall.at(1.66,2.41,0),wall.at(-1.66,2.41,0),marks)
 for(const x of [1.3,9.7])lattice(k,x,H+1.06,62.9,.46)
}
// Balls of white rings, welded together where they touch. One stands on a post at each side of the lane.
function lattice(k:Works,x:number,y:number,z:number,r:number){
 const {b,low}=k,W=paint('zinc',0xe4e6e6),q=(1+Math.sqrt(5))/2,n=low?6:12;b.pipe(paint('steel',0x222425),[[x,y-r-1.0,z],[x,y-r,z]],.04,6)
 for(let i=0;i<32;i++){const v=i<12?[[0,1,q],[0,-1,q],[0,1,-q],[0,-1,-q],[1,q,0],[-1,q,0],[1,-q,0],[-1,-q,0],[q,0,1],[-q,0,1],[q,0,-1],[-q,0,-1]][i]:[...[1,-1].flatMap(a=>[1,-1].flatMap(c=>[1,-1].map(d=>[a,c,d]))),...[1,-1].flatMap(a=>[1,-1].flatMap(c=>[[0,a/q,c*q],[a/q,c*q,0],[c*q,0,a/q]]))][i-12]
  const l=Math.hypot(v[0],v[1],v[2]),d=v.map(e=>e/l),u=abs(d[1])>.9?[1,0,0]:[d[2]/Math.hypot(d[0],d[2]),0,-d[0]/Math.hypot(d[0],d[2])],w=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]],s=i<12?.30:.34,h=Math.sqrt(1-s*s)
  b.pipe(W,Array.from({length:n+1},(_,j):P3=>{const a=j/n*2*PI,e=s*cos(a),t=s*sin(a);return [x+r*(d[0]*h+u[0]*e+w[0]*t),y+r*(d[1]*h+u[1]*e+w[1]*t),z+r*(d[2]*h+u[2]*e+w[2]*t)]}),.016,low?3:5)}
}
// Beyond the schooling ring: the old bandstand with two roofs of black shingle one over the other, and round the ring
// poles with four lamps each.
export function beyond(k:Works,night=false){
 const {b,low}=k,S=paint('brick',0x2e2d2e),P=paint('timber',0x3b2c22),x=3.4,z=108,tier=(w:number,d:number,y0:number,y1:number,t:number)=>{const A=(s:number,e:number,q:number,y:number):P3=>[x+s*w*q,y,z+e*d*q],n=low?1:5;for(let i=0;i<n;i++){const q0=1-(1-t)*i/n,q1=1-(1-t)*(i+1)/n,a=y0+(y1-y0)*(i/n)**1.12,c=y0+(y1-y0)*((i+1)/n)**1.12;for(const [s,e,s2,e2] of [[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]] as const){b.quad(S,A(s2,e2,q0,a+.05),A(s,e,q0,a+.05),A(s,e,q1,c),A(s2,e2,q1,c));b.quad(S,A(s,e,q0,a),A(s,e,q0,a+.05),A(s2,e2,q0,a+.05),A(s2,e2,q0,a))}}}
 tier(9.2,5.4,3.05,4.9,.50);b.slab(P,x,5.25,z,8.6,.9,5,'');tier(5.2,3.2,5.6,7.3,.06);b.slab(P,x,.2,z,16.4,.4,9.4,'b');for(let i=0;i<=6;i++)for(const e of [-1,1])b.slab(P,x-8+16*i/6,1.7,z+e*4.5,.2,2.8,.2,'');for(const e of [-1,1])railing(k,new Face(b,x,0,z+e*4.6,e>0?0:PI),-8,8,.4,0,0x1f1d1c,1.0)
 k.shades.push((X,Y,Z,ny)=>abs(X-x)<8.6&&abs(Z-z)<5&&Y<3.2&&Y>.05?ny>.5?.34:.45:undefined)
 const Z=paint('zinc',0x8c9193),D=paint('steel',0x24282a);for(const [X,Q,h] of [[15.6,93,9.4],[-6.4,92.4,9.4],[38,103,9.8],[-29,104,9.6]] as const){b.pipe(Z,[[X,0,Q],[X,h,Q]],.09,low?5:8);b.slab(Z,X,h-.1,Q,2.6,.08,.08,'');for(const u of [-1.2,-.42,.42,1.2]){b.slab(D,X+u,h+.18,Q-.12,.44,.36,.30,'');night?lamp(k.stage.root,X+u,h+.17,Q-.285,.34,.26,.02):low||b.slab(paint('glass',0xdfe4e6),X+u,h+.17,Q-.29,.36,.28,.02,'')}}
}
const bush6=(i:number)=>(g:Parameters<ReturnType<typeof palms>>[0])=>{bush(g,[0,.08,0],[.42,.26,.24],'trail',i%2?'hydrangeas':'petunias',g.d[i%g.d.length],26,.12,.11,1.1)}
// Round, white, with a roof of grey shingles, eight posts and a white box round its foot. What grows
// round it stands in real/pots.ts.
export function gazebo(k:Works,x:number,z:number,turn:number){
 const {b,low}=k,W=paint('timber',0xcfccc2),n=8,R=2.05,P=(r:number,i:number,v:number):P3=>[x+r*sin(turn+i*2*PI/n),v,z+r*cos(turn+i*2*PI/n)]
 b.turn(paint('timber',0xbdbaae),x,z,[[R+.18,0],[R+.18,.34],[R+.24,.36],[R+.24,.42],[R+.12,.42]],n,[1,0,0],undefined,turn,turn+2*PI)
 // Its floor is trodden and full of sand, and darker than the rail that is painted every autumn.
 b.turn(paint('timber',0x85807a),x,z,[[R+.12,.421],[0,.421]],n,[1,0,0],undefined,turn,turn+2*PI)
 for(let i=0;i<n;i++){
  b.pipe(W,[P(R,i,.4),P(R,i,2.62)],.052,low?5:8);if(!low){b.turn(W,P(R,i,0)[0],P(R,i,0)[2],[[.10,.42],[.10,.56],[.055,.60]],8);b.bar(W,P(R,i,2.3),P(R*.86,i,2.62),.03,.05)}
  // A low rail with crossed laths, open on one side.
  if(i!==5){b.bar(W,P(R,i,1.12),P(R,i+1,1.12),.05,.06,false);b.bar(W,P(R,i,.58),P(R,i+1,.58),.04,.05,false);if(!low)for(let j=0;j<4;j++){const t=(q:number):P3=>{const a=P(R,i,0),c=P(R,i+1,0);return [a[0]+(c[0]-a[0])*q,0,a[2]+(c[2]-a[2])*q]},a=t(j/4),c=t((j+1)/4);b.bar(W,[a[0],.6,a[2]],[c[0],1.1,c[2]],.018,.03,false);b.bar(W,[a[0],1.1,a[2]],[c[0],.6,c[2]],.018,.03,false)}}
  b.bar(W,P(R,i,2.62),P(R,i+1,2.62),.07,.16,false)
 }
 // Shingles of asphalt with rounded ends: twenty courses of a hand's breadth, no two of the same grey.
 const shingle=paint('precast',0x67686b),rows=low?3:20;for(let i=0;i<n;i++)for(let j=0;j<rows;j++){const t0=j/rows,t1=(j+1)/rows,r=(t:number)=>(R+.48)*(1-t)+.12*t,v=(t:number)=>2.58+1.42*t**.93,lip=low?.035:.016,m=low?1:max(1,round(r(t0)*.78/.24)),at=(q:number,u:number,h:number):P3=>{const a=P(q,i,h),c=P(q,i+1,h);return [a[0]+(c[0]-a[0])*u,h,a[2]+(c[2]-a[2])*u]},lay:P3=[cos(turn+(i+.5)*2*PI/n),0,-sin(turn+(i+.5)*2*PI/n)]
  for(let e=0;e<m;e++){const o=j%2&&m>1?.5/m:0,u0=max(0,(e-(o?.5:0))/m),u1=min(1,(e+1-(o?.5:0))/m+(e===m-1&&o?1/m:0)),q=low?1:.84+.27*lot(i*97+j*13+e,j,turn),drop=low?0:.012*lot(e,i*31+j,2);b.hue=[q,q*.995,q*.985]
   b.quad(shingle,at(r(t0)+drop,u0,v(t0)+lip-drop*.8),at(r(t0)+drop,u1,v(t0)+lip-drop*.8),at(r(t1),u1,v(t1)),at(r(t1),u0,v(t1)),lay);b.hue=[.45,.45,.45];b.quad(shingle,at(r(t0),u0,v(t0)),at(r(t0),u1,v(t0)),at(r(t0)+drop,u1,v(t0)+lip-drop*.8),at(r(t0)+drop,u0,v(t0)+lip-drop*.8));b.hue=undefined}
  // Boards and felt under them, so that no sky shows through a joint, and the ceiling.
  if(!low){b.hue=[.4,.4,.4];b.quad(shingle,P(r(t0)-.02,i,v(t0)-.006),P(r(t0)-.02,i+1,v(t0)-.006),P(r(t1)-.02,i+1,v(t1)-.006),P(r(t1)-.02,i,v(t1)-.006),lay);b.hue=undefined}
  if(!j){b.quad(W,P(r(0),i+1,2.56),P(r(0),i,2.56),P(.1,i,2.72),P(.1,i+1,2.72));b.tri(W,P(.1,i+1,2.72),P(.1,i,2.72),P(0,i,2.72))}}
 b.turn(paint('zinc',0x8b8f90),x,z,[[.16,3.98],[.12,4.06],[.05,4.12],[.09,4.24],[0,4.42]],low?6:10)
 k.shades.push((X,Y,Z,ny)=>Math.hypot(X-x,Z-z)<R+.3&&Y<2.7&&Y>.4?ny<-.1?.28:.45:undefined)
}
// A pot like a pineapple, as high as a table and half as high again: scales of brown resin in rows, each with a point, dark between them.
export function pineapple(k:Works,x:number,z:number,h:number,seed:number){
 const {b,low}=k,m=paint('fibre',0x85572f),R=.225,r=(t:number)=>R*(.84+.20*t+.05*sin(t*PI)),rows=11,n=11,at=(i:number,t:number,o:number):P3=>{const a=(i+seed)*2*PI/n,q=r(t)+o;return [x+q*sin(a),h*t,z+q*cos(a)]}
 b.turn(paint('fibre',0x4a2f1a),x,z,[[r(0),0],[r(.5)-.004,h*.5],[r(1)-.004,h],[r(1)-.05,h],[r(1)-.06,h-.09],[0,h-.09]],low?8:n*2)
 if(low)return
 for(let j=0;j<rows;j++)for(let i=0;i<n;i++){const u=i+(j%2)*.5,t=(j+.5)/rows,s=.62/rows*1.5,q=.84+.3*lot(i,j,seed),p=at(u,t,.026),a=at(u-.46,t,.002),c=at(u,min(1,t+s),.002),d=at(u+.46,t,.002),e=at(u,max(0,t-s),.002);b.hue=[q,q*(.97+.05*lot(j,i,seed)),q*.95];b.tri(m,a,e,p);b.tri(m,e,d,p);b.tri(m,d,c,p);b.tri(m,c,a,p);b.hue=undefined}
}
// The lane: sand between two black fences, out under the bridge to the schooling ring.
export function way(k:Works,sand:number){
 const {b}=k,l=lane.x-lane.half,r=lane.x+lane.half;sheet(k.stage,sanded({colour:sand,ridden:.85,damp:.3}),[[l-.4,59.9],[r+.4,59.9],[r+.4,80],[l-.4,80]],.014,'Lane')
 for(const x of [l,r])for(const [a,c] of [[60.3,71.6],[75.4,83]] as const)paddock(k,[x,a],[x,c],{h:1.28})
 // Two leaves of the gate stand open against the fence.
 for(const s of [-1,1]){const x=lane.x+s*lane.half,m=paint('timber',0xf0efe8);for(let i=0;i<4;i++)b.bar(m,[x-s*.16,.24+i*.3,60.5],[x-s*.22,.24+i*.3,63.1],.035,.09,true);for(const z of [60.5,61.8,63.1])b.bar(m,[x-s*(.16+.06*(z-60.5)/2.6),.1,z],[x-s*(.16+.06*(z-60.5)/2.6),1.28,z],.05,.09)}
}
