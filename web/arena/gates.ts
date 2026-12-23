// The dressed gate the horses come through, one for each place in the open:
// two piers, a beam with the name of the town, a flag line on either side.
// Form and finish come from the table, the paints from identity.ts. Each gate
// is clear 9 m wide and 5 m high, so no camera and no horse meets it.
import * as T from 'three'
import {group} from '../mesh'
import {lamp} from '../bulbs'
import {stops} from '../../content/circuit'
import {identity} from './identity'
import {Body,type P3} from './body'
import {P,Print} from './parts'
import {paint,settle,type Finish} from './surfaces'
import {paintBoard,sponsors} from './sponsors'

const {pow,abs,max,min}=Math
type Pier='clad'|'drum'|'wall'|'post'|'mast'
type Beam='board'|'arch'|'gable'|'banner'|'sail'
type Top='ball'|'lantern'|'cone'|'flat'
type Gate={pier:Pier,made:Finish,tint?:number,beam:Beam,top:Top}
const g=(pier:Pier,made:Finish,beam:Beam,top:Top,tint?:number):Gate=>({pier,made,beam,top,tint})
// In the order of `stops`. tint stands for a colour of its own instead of the first paint of the show.
const table:Record<number,Gate>={
 1:g('clad','timber','board','ball'),2:g('post','timber','gable','flat',0x6b4a30),3:g('wall','brick','arch','ball',0x8f4a38),4:g('drum','stone','arch','ball',0xd9c9a6),
 6:g('mast','steel','banner','cone',0xf0eeea),7:g('clad','stone','arch','lantern',0xd9c7a4),9:g('wall','brick','board','lantern',0x8a4432),10:g('clad','timber','gable','ball',0x24456b),
 11:g('drum','stone','arch','ball',0xe2d6bb),12:g('wall','stone','board','ball',0xd8caa8),13:g('clad','timber','sail','cone'),14:g('wall','brick','gable','flat',0x8f3b2e),
 15:g('wall','brick','arch','cone',0x7b4638),16:g('post','timber','gable','flat',0x8a6238),17:g('mast','steel','board','flat',0xef7d22),18:g('clad','timber','banner','cone'),
 19:g('drum','render','board','lantern',0xf4f1e8),20:g('drum','render','sail','ball',0xf2a7a0),21:g('mast','steel','board','lantern',0x2a2e33),22:g('clad','render','arch','ball',0xd8622f),
 23:g('drum','render','sail','ball',0xfaf8f0),24:g('drum','steel','gable','lantern',0xb4262a),25:g('post','timber','board','flat',0xb58a57),26:g('post','zinc','gable','flat',0xb9c0c2),
 27:g('wall','stone','board','flat',0xc98a5c),28:g('post','timber','sail','flat',0xf3eee2),29:g('wall','render','arch','ball',0xf5f1e6),30:g('wall','render','arch','flat',0xfaf7ee),31:g('mast','steel','arch','ball',0x1f7f95)}
export const gated=(site:number)=>!!table[site]
const W=5.3,H=5.05,L=2*W-1.1,hex=(c:number)=>'#'+new T.Color(c).getHexString()

function pier(b:Body,q:Gate,x:number,low:boolean,main:T.Material,pale:T.Material,trim:T.Material){
 b.slab(P.concrete(),x,.09,0,1.42,.18,1.42,'b')
 if(q.pier==='clad'){
  b.slab(pale,x,.44,0,1.16,.52,1.16,'b');b.slab(trim,x,.73,0,1.22,.06,1.22);b.slab(main,x,2.9,0,1,4.3,1,'b',[0,1,0])
  // A frame around a sunk panel on each face.
  for(const [u,v,turn] of [[0,1,0],[0,-1,0],[1,0,1],[-1,0,1]] as const){const X=x+u*.512,Z=v*.512
   for(const t of [-1,1])b.slab(pale,X+(turn?0:t*.4),2.9,Z+(turn?t*.4:0),turn?.03:.07,3.9,turn?.07:.03,'',[0,1,0])
   for(const y of [.95,4.85])b.slab(pale,X,y,Z,turn?.03:.8,.07,turn?.8:.03)}
 }else if(q.pier==='drum'){
  const n=low?16:32,r=.47;b.turn(main,x,0,[[.66,.18],[.66,.34],[.6,.44],[.63,.52],[.55,.62],[r,.72],[r+.015,1.9],[r,3.2],[r-.05,4.55]],n);b.turn(trim,x,0,[[r-.04,4.55],[r+.02,4.6],[r-.03,4.66]],n);b.turn(main,x,0,[[r-.05,4.66],[r+.06,4.82],[r+.14,4.88],[r+.14,4.98]],n)
 }else if(q.pier==='wall'){
  b.slab(pale,x,.4,0,1.32,.44,1.14,'b');b.slab(main,x,2.78,0,1.2,4.32,1.02,'b')
  // Dressed stones at the corners, every other one longer.
  for(let i=0;i<10;i++)for(const u of [-1,1])for(const v of [-1,1]){const w=i%2?.34:.22;b.slab(pale,x+u*(.615-w/2),.84+i*.43,v*.44,w,.2,.17,'')}
  b.slab(pale,x,4.98,0,1.34,.12,1.16)
 }else if(q.pier==='post'){
  for(const u of [-.36,.36])for(const v of [-.36,.36])q.made==='zinc'?b.slab(main,x+u,2.6,v,.16,4.86,.16,'b',[0,1,0]):b.pipe(main,[[x+u,.18,v],[x+u*.96,5.03,v*.96]],.13,low?7:12,.11,true)
  for(const y of [.62,2.5,4.5])for(const v of [-.36,.36]){b.slab(main,x,y,v,1.02,.16,.1);b.slab(main,x+v,y+.16,0,.1,.16,1.02)}
  for(const v of [-.36,.36]){b.bar(main,[x-.36,.72,v],[x+.36,2.42,v],.07,.12);b.bar(main,[x+.36,2.62,v],[x-.36,4.42,v],.07,.12)}
  b.slab(pale,x,.36,0,1.1,.36,1.1,'b')
 }else{
  for(const u of [-.4,.4])for(const v of [-.4,.4]){b.pipe(main,[[x+u,.18,v],[x+u,5.03,v]],.045,low?6:10);b.slab(P.zinc(),x+u,.19,v,.2,.02,.2,'b')}
  const n=8,h=4.7/n;for(let i=0;i<n;i++)for(const [u0,v0,u1,v1] of [[-.4,-.4,.4,-.4],[.4,-.4,.4,.4],[.4,.4,-.4,.4],[-.4,.4,-.4,-.4]]){const y=.25+i*h,f=i%2;b.pipe(main,[[x+(f?u0:u1),y,f?v0:v1],[x+(f?u1:u0),y+h,f?v1:v0]],.02,5);b.pipe(main,[[x+u0,y,v0],[x+u1,y,v1]],.016,4)}
 }
}
function crown(b:Body,lamps:T.Object3D,q:Gate,x:number,y:number,low:boolean,main:T.Material,pale:T.Material,trim:T.Material){
 const n=low?10:20
 if(q.top==='ball')b.turn(trim,x,0,[[0,y],[.13,y+.02],[.08,y+.1],[.21,y+.22],[.27,y+.38],[.21,y+.54],[.09,y+.63],[0,y+.65]],n)
 else if(q.top==='cone'){b.turn(pale,x,0,[[0,y],[.52,y+.01],[.55,y+.06],[.03,y+1.25],[0,y+1.26]],n);b.turn(trim,x,0,[[0,y+1.22],[.07,y+1.28],[.07,y+1.36],[0,y+1.42]],8)}
 else if(q.top==='lantern'){b.slab(trim,x,y+.05,0,.5,.1,.5,'b');lamp(lamps,x,y+.36,0,.32,.5,.32);for(const u of [-.19,.19])for(const v of [-.19,.19])b.slab(P.dark(),x+u,y+.36,v,.035,.54,.035,'tb');b.turn(trim,x,0,[[.36,y+.62],[.34,y+.66],[.05,y+.92],[0,y+1.02]],4)}
 else b.slab(main,x,y+.05,0,1.2,.1,1.2,'b')
}
// The second paint where it can be read on the first, else cream or ink.
const bright=(c:number)=>{const q=new T.Color(c);return .2126*q.r+.7152*q.g+.0722*q.b+.05},ratio=(a:number,b:number)=>max(bright(a)/bright(b),bright(b)/bright(a))
const legible=(on:number,want:number)=>ratio(on,want)>4?want:ratio(on,0xfbf7ee)>3?0xfbf7ee:0x20242a
export function gateway(sc:T.Object3D,site:number,entry:number,low:boolean){
 const q=table[site],root=group(sc,entry,0,63.55),b=new Body(),lamps=group(root),print=new Print(1024,512),[body,second,gold]=identity(site).paint
 root.name='Show gate'
 const main=paint(q.made,q.tint??body),pale=q.pier==='wall'?paint('stone',0xe4dccb):paint(q.pier==='drum'?'stone':q.pier==='mast'?'steel':'render',second),trim=paint('steel',gold),face=paint('timber',body),frame=q.pier==='mast'?main:P.pale()
 const arc=q.beam==='arch'?1.05:0,rise=(x:number)=>arc*(1-pow(2*x/L,2)),N=q.beam==='arch'?low?8:18:1
 for(const s of [-1,1]){
  const x=s*W;pier(b,q,x,low,main,pale,trim)
  b.slab(trim,x,5.07,0,1.24,.07,1.2);b.slab(q.pier==='post'||q.pier==='mast'?face:pale,x,5.66,0,1.12,1.12,1.1);b.slab(trim,x,6.26,0,1.32,.09,1.3);b.slab(pale,x,6.35,0,1.16,.1,1.16)
  crown(b,lamps,q,x,6.4,low,main,pale,trim)
 }
 // The beam is a box of light steel between two boards. Those of an arch climb to the middle.
 const at=(i:number)=>-L/2+i*L/N
 for(let i=0;i<=8;i++){const x=-L/2+i*L/8,y=rise(x),x1=x+L/8,y1=rise(x1);for(const z of [-.36,.36])b.pipe(frame,[[x,H+.1+y,z],[x,H+1.08+y,z]],.022,5);b.pipe(frame,[[x,H+.1+y,-.36],[x,H+.1+y,.36]],.022,5)
  if(i<8){b.pipe(frame,[[x,H+.1+y,i%2?-.36:.36],[x1,H+.1+y1,i%2?.36:-.36]],.018,5);for(const h of [.1,1.08])for(const z of [-.36,.36])b.pipe(frame,[[x,H+h+y,z],[x1,H+h+y1,z]],.035,low?5:8)}}
 const title=print.face('title',1000,150,(c,w,h)=>{c.fillStyle=hex(body);c.fillRect(0,0,w,h);c.fillStyle=hex(legible(body,second));c.textAlign='center';c.textBaseline='middle';c.font=`700 ${h*.62}px "Barlow Condensed",sans-serif`;c.fillText(stops[site].city.toUpperCase().split('').join('\u200a\u2009'),w/2,h*.54,w*.6);c.fillStyle=hex(gold);for(const s of [-1,1])c.fillRect(w/2+s*w*.4-w*.07,h*.5-2,w*.14,4)})
 for(let i=0;i<N;i++){const x0=at(i),x1=at(i+1),y0=rise(x0),y1=rise(x1)
  if(q.beam!=='banner')for(const s of [-1,1]){b.bar(face,[x0,H+.6+y0,s*.44],[x1,H+.6+y1,s*.44],.05,1.1,N===1);for(const y of [.05,1.15])b.bar(trim,[x0-.01,H+y+y0,s*.45],[x1+.01,H+y+y1,s*.45],.1,.07,false)}
  else for(const s of [-1,1])b.bar(trim,[x0,H+1.12,s*.4],[x1,H+1.12,s*.4],.06,.06,false)
  b.bar(P.zinc(),[x0,H+1.2+y0,0],[x1,H+1.2+y1,0],1,.05,false)
  for(const s of [-1,1]){const [a,c]=s>0?[i,i+1]:[N-i-1,N-i],X=(j:number)=>max(-L/2+.12,min(L/2-.12,s*at(j))),A=X(a),C=X(c);print.quad([A,H+.18+rise(A),s*.47],[C,H+.18+rise(C),s*.47],[C,H+1.02+rise(C),s*.47],[A,H+1.02+rise(A),s*.47],title,[a/N,c/N])}}
 if(q.beam==='gable'){
  // A small roof on a timber truss over the name.
  const wood=q.made==='timber'?main:paint('timber',0x6b4a30),y=H+1.24,h=1.75,E=L/2+.35,cover=paint(q.made==='zinc'?'sheet':q.made==='steel'?'fibre':'timber',q.made==='zinc'?0xaab3b5:q.made==='steel'?0x3a4a44:new T.Color(second).getHSL({h:0,s:0,l:0}).l>.6?0x5a4a3c:second)
  for(const z of [-.5,.5]){b.bar(wood,[-E,y+.1,z],[E,y+.1,z],.12,.2);for(const s of [-1,1]){b.bar(wood,[s*E,y+.12,z],[0,y+h,z],.12,.2);b.bar(wood,[s*E*.45,y+.2,z],[0,y+h*.62,z],.09,.13)}b.bar(wood,[0,y+.1,z],[0,y+h,z],.12,.16)}
  for(const s of [-1,1]){b.bar(cover,[s*(E+.35),y-.02,0],[0,y+h+.2,0],1.9,.07);if(!low)for(let i=1;i<8;i++){const t=i/8;b.bar(cover,[s*(E+.35)*(1-t),y+.03+(h+.22)*t,-.97],[s*(E+.35)*(1-t),y+.03+(h+.22)*t,.97],.05,.05)}}
  b.bar(trim,[0,y+h+.27,-.98],[0,y+h+.27,.98],.12,.09)
 }
 if(q.beam==='sail'){
  // Two sheets of canvas drawn up to a mast on each pier, low in the middle.
  const cloth=paint('canvas',0xfaf8f1),K=low?8:16,F=(u:number,v:number):P3=>[u*W,H+1.55+2.5*pow(abs(u),1.7)-.35*v*v,v*(1.75-.95*pow(abs(u),1.3))]
  for(let i=0;i<K;i++)for(let j=0;j<4;j++){const p=(a:number,c:number)=>F(-1+2*a/K,-1+c/2),A=p(i,j),B=p(i+1,j),C=p(i+1,j+1),D=p(i,j+1),n=(a:number,c:number,s:number):P3=>{const u=-1+2*a/K,v=-1+c/2,e=.01,x=F(u+e,v),y=F(u-e,v),z=F(u,v+e),w=F(u,v-e),d1=[x[0]-y[0],x[1]-y[1],x[2]-y[2]],d2=[z[0]-w[0],z[1]-w[1],z[2]-w[2]],m=[d2[1]*d1[2]-d2[2]*d1[1],d2[2]*d1[0]-d2[0]*d1[2],d2[0]*d1[1]-d2[1]*d1[0]],k=Math.hypot(...m)||1;return [s*m[0]/k,s*m[1]/k,s*m[2]/k]},Z:P3=[1,0,0]
   b.tri(cloth,D,C,B,Z,n(i,j+1,1),n(i+1,j+1,1),n(i+1,j,1));b.tri(cloth,D,B,A,Z,n(i,j+1,1),n(i+1,j,1),n(i,j,1));b.tri(cloth,B,C,D,Z,n(i+1,j,-1),n(i+1,j+1,-1),n(i,j+1,-1));b.tri(cloth,A,B,D,Z,n(i,j,-1),n(i+1,j,-1),n(i,j+1,-1))}
  for(const s of [-1,1]){b.pipe(P.white(),[[s*W,6.4,0],[s*W,H+4.4,0]],.06,8,.04);for(const v of [-1,1])b.pipe(P.white(),Array.from({length:K+1},(_,i)=>F(-1+2*i/K,v)),.018,4)}
 }
 // The house that gives the prize, on each pier.
 for(const s of [-1,1])for(const t of [-1,1]){const k=sponsors[(site*5+(s>0?3:0))%sponsors.length],f=print.face('house'+s,200,200,(c,w,h)=>{c.fillStyle=k.paper;c.fillRect(0,0,w,h);c.save();c.translate(0,h*.3);paintBoard(c,{...k,line:undefined},w,h*.4);c.restore()}),x=s*W,z=t*.556;print.quad([x-t*.46,5.18,z],[x+t*.46,5.18,z],[x+t*.46,6.14,z],[x-t*.46,6.14,z],f)}
 for(let i=0;i<5;i++){const x=-3.4+i*1.7;lamp(lamps,x,H+.02+rise(x),0,.16,.04,.16)}
 for(const [x,z] of poles)foot(b,x,z,low)
 b.into(root);settle(root);print.into(root,'Gate title');return root
}
// Three poles on either side, each on a bolted plate. perimeter.ts adds the cloth.
export const poles:[number,number][]=[-1,1].flatMap(s=>[0,1,2].map(i=>[s*(7.2+i*1.9),-.25] as [number,number]))
export const poleHeight=7.6
function foot(b:Body,x:number,z:number,low:boolean){
 b.slab(P.concrete(),x,.06,z,.6,.12,.6,'b');b.slab(P.zinc(),x,.135,z,.3,.03,.3,'b');if(!low)for(const i of [-1,1])for(const j of [-1,1])b.pipe(P.zinc(),[[x+i*.11,.14,z+j*.11],[x+i*.11,.2,z+j*.11]],.014,6)
 b.pipe(P.white(),[[x,.14,z],[x,poleHeight,z]],.055,low?6:10,.032);b.turn(paint('steel',0xd6b467),x,z,[[0,poleHeight-.02],[.07,poleHeight+.03],[.07,poleHeight+.09],[0,poleHeight+.14]],8)
}
