// La Baule, a day at the sea. Sails in blue and white are stretched over the
// rows between the masts of a yacht. At the end of the ring the grand hotel,
// slate and white timber, villas with steep gables under the pines, and along
// the rail a street of striped bathing tents. Beyond the last tent the bay
// swings away in one long curve, white houses all along the sand.
import * as T from 'three'
import {shutters as leaves} from './lived'
import {group} from '../mesh'
import type {Making} from '../tribunes'
import {ridge as hills,stand as far} from './behind'
import {Body,along,type P3} from './body'
import {Face,courses,membrane,plan,towers,type Tier} from './joinery'
import {ball,mansard,pool,sash,swell,type Lift} from './masonry'
import {P,begin,flank,words,type Work} from './parts'
import type {Setting} from './places'
import {aired,distant,ease,mound,ripple,strand} from './sward'
import {paint,settle,shelter} from './surfaces'

const {sin,cos,PI,abs,hypot,max,min,round,floor,sqrt}=Math
type M=T.Material
const white=()=>paint('timber',0xfaf7ee),wall=()=>paint('render',0xfbf6e9),stone=()=>paint('stone',0xd9cdb4),slate=()=>[0x56616d,0x5f6b77,0x4d5863].map(c=>paint('stone',c)),clay=()=>[0xb5583c,0xc06546,0xa84f35].map(c=>paint('brick',c)),glass=()=>paint('glass',0x34444d),blue=()=>paint('canvas',0x1d5cac),sail=()=>paint('canvas',0xfdfaf0),spar=()=>paint('steel',0xf7f5ec)
const flat=(p:P3):[number,number]=>[p[0],p[2]]

// ---------------------------------------------------------------- the sails
// Eight cloths. Each hangs from two high corners and two low ones, so that it
// is drawn tight both ways; high and low change places from bay to bay.
const bay=14.4375,nose=-1.9,tail=-19.4,hi=(i:number)=>i%2?8.9:13.4,lo=(i:number)=>i%2?14.2:9.6
const cloth=(i:number,u:number,v:number,o=0):P3=>{const f=hi(i)+(hi(i+1)-hi(i))*u,b=lo(i)+(lo(i+1)-lo(i))*u,e=sin(PI*u),g=sin(PI*v);return [-57.75+(i+u)*bay+(1-2*u)*.45*g,f+(b-f)*v-.35*e*(1-g)+o,nose+(tail-nose)*v+(1-2*v)*(-1.5)*e*abs(1-2*v)]}
const shade=(half:number)=>shelter([10.4,nose],[1.6,-3.3],-18.3,half,(x,z)=>{const q=min(7.999,max(0,(x+57.75)/bay)),i=floor(q);return cloth(i,q-i,min(1,max(0,(z-nose)/(tail-nose))))[1]-.1})
function stand(m:Making){
 const half=57.75,low=m.low,{k,end}=begin(m,shade(half),1301),{b}=k,W=spar(),A=blue(),C=sail(),Z=P.zinc()
 for(let i=0;i<8;i++){const a=i%2?A:C,c=i%2?C:A,n=low?8:16,q=(u:number)=>{const s=floor(u*8);return s===0||s===7?c:a};membrane(b,(u)=>q(u),(u,v)=>cloth(i,u,v,.03),n,low?6:12,false,'v');membrane(b,(u)=>q(u),(u,v)=>cloth(i,1-u,v),n,low?6:12,false,'v')
  // A rope in the hem on every side, plates in the corners.
  for(const e of [[0,0,1,0],[1,0,1,1],[1,1,0,1],[0,1,0,0]])b.pipe(paint('fibre',0xe9e4d2),Array.from({length:low?6:12},(_,j)=>{const t=j/(low?5:11);return cloth(i,e[0]+(e[2]-e[0])*t,e[1]+(e[3]-e[1])*t)}),.06,low?3:5)
  for(const [u,v] of [[.03,.03],[.97,.03],[.97,.97],[.03,.97]]){const p=cloth(i,u,v,.05);b.slab(Z,...p,.6,.06,.6)}
  // Battens, and a number sewn on every second cloth.
  if(!low)for(const v of [.25,.5,.75])b.pipe(i%2?C:A,Array.from({length:9},(_,j)=>cloth(i,.14+.72*j/8,v,.07)),.035,3)}
 // Masts with spreaders and stays. Where the cloth is high the mast is tall.
 for(let i=0;i<=8;i++){const x=min(half-.05,max(-half+.05,-half+i*bay)),tall=i%2===0,H=tall?23:9.6,z=-2.4,B=tall?10.2:20.5;b.pipe(W,[[x,0,z-.4],[x,H,z+(tall?.9:0)]],.23,low?7:12,.12);b.turn(Z,x,z-.4,[[.42,0],[.42,.16],[.27,.2],[.27,.6]],low?7:12);const top:P3=[x,H,z+(tall?.9:0)],t2:P3=[x,B,-18.2];b.pipe(W,[[x,0,-17.7],t2],.2,low?6:10,.13)
  if(tall){for(const v of [16.2,19.6]){const l=v<18?1.7:1.2,y=z-.4+1.3*v/H;b.bar(W,[x-l,v,y],[x+l,v,y],.09,.07)}for(const s of [-1,1])b.pipe(Z,[top,[x+s*1.2,19.6,z+.7],[x+s*1.7,16.2,z+.5],[x+s*1.9,9,z],[x+s*.25,1,z-.3]],.018,3);b.pipe(Z,[top,[x,13.4,nose]],.03,3);b.pipe(Z,[top,[x,9.6,tail]],.03,3);b.leaf(i%4?A:paint('canvas',0xf2c33f),[x+.1,H-.1,top[2]],[x+.1,H-1.5,top[2]],[x+2.6,H-.9,top[2]+.25],[x+2.6,H-.75,top[2]+.25]);ball(b,paint('zinc',0xd8b04c),x,H+.1,top[2],.16,6)}else{b.pipe(Z,[t2,[x,14.2,tail]],.03,3);b.pipe(Z,[t2,[x,8.9,nose]],.03,3);b.leaf(C,[x+.1,B,-18.2],[x+.1,B-1.2,-18.2],[x+2.1,B-.7,-18.4],[x+2.1,B-.55,-18.4])}
  b.pipe(W,[[x,6.9,-17.5],[x,lo(i)-1.4,-13]],.09,5)}
 b.slab(P.concrete(),0,6.83,-16.75,2*half,.26,2.9,'',[1,0,0])
 // White boards with portholes behind the last row, a blue line under the cap.
 const f=new Face(b,0,0,-18.1),o=new Face(b,0,0,-18.45,PI),V=white();f.boards(V,-half,half,6.96,8.85,0,low?.5:.2);o.boards(V,-half,half,0,8.85,0,low?.6:.24);b.slab(paint('steel',0x2467a3),0,8.95,-18.27,2*half,.2,.62,'',[1,0,0]);const Q=low?10:18;for(let i=0;i<33;i++){const u=-half+(i+.5)*2*half/33,v=7.95,r=.42,p=(R:number,t:number,z:number)=>f.at(u+R*cos(t),v+R*sin(t),z);for(let j=0;j<Q;j++){const a=2*PI*j/Q,c=2*PI*(j+1)/Q;b.tri(glass(),f.at(u,v,.04),p(r,a,.04),p(r,c,.04));b.quad(paint('zinc',0xc9a357),p(r,a,.1),p(r+.1,a,.1),p(r+.1,c,.1),p(r,c,.1));b.quad(paint('zinc',0xc9a357),p(r+.1,a,.1),p(r+.1,a,.02),p(r+.1,c,.02),p(r+.1,c,.1))}}
 for(let i=0;i<14;i++)o.box(paint('timber',0x2f6d9b),-half+4+i*8.4-1.1,-half+4+i*8.4+1.1,.1,2.7,.03,.1,'k');for(const s of [-1,1])flank(b,s*half,s,[[-3.25,2],[-3.7,2],[-15.4,7.5],[-15.41,6.96]],-18.4,V)
 for(let i=0,c=low?14:54;i<c;i++)k.person((k.r()-.5)*2*(half-2),6.96,-15.8-1.4*k.r(),false)
 return end()
}

// ---------------------------------------------------------------- timber and slate
// White panels in a frame of painted timber, a cross of braces in every other one.
function framed(f:Face,u0:number,u1:number,v0:number,v1:number,m:M,low:boolean,top?:(u:number)=>number,gap=1.5){
 const n=max(1,round((u1-u0)/gap)),roof=(u:number)=>top?max(v0,min(v1,top(u))):v1,h=v1-v0,{b}=f,N=top?n*2:1,W=wall();for(let i=0;i<N;i++){const a=u0+(u1-u0)*i/N,c=u0+(u1-u0)*(i+1)/N;b.quad(W,f.at(a,v0),f.at(c,v0),f.at(c,roof(c)),f.at(a,roof(a)),f.way(1,0))}
 for(let i=0;i<=n;i++){const u=u0+(u1-u0)*i/n;if(roof(u)-v0>.3)f.box(m,u-.09,u+.09,v0,roof(u),0,.09,'ktb')}const c0=(u0+u1)/2,rows=max(1,round(h/1.7));for(let j=0;j<=rows;j++){const v=v0+j*h/rows;let a=u0,c=u1;if(top){if(top(c0)<v+.1)continue;if(top(u0)<v){let p=u0,g=c0;for(let q=0;q<12;q++){const t=(p+g)/2;if(top(t)>=v)g=t;else p=t}a=g;c=u1-(a-u0)}}if(c-a>.3)f.box(m,a,c,v-.09,v+.09,.01,.1,'k')}
 if(!low)for(let i=0;i<n;i++)for(let j=0;j<rows;j++){if((i*2+j)%3)continue;const a=u0+(u1-u0)*i/n+.09,c=u0+(u1-u0)*(i+1)/n-.09,y=v0+j*h/rows+.09,Y=v0+(j+1)*h/rows-.09;if(roof(a)<Y||roof(c)<Y)continue;b.bar(m,f.at(a,y,.05),f.at(c,Y,.05),.05,.13,false);if(j===0)b.bar(m,f.at(c,y,.05),f.at(a,Y,.05),.05,.13,false)}
}
// A gable under steep slates, its boards and a pendant in white.
function steep(f:Face,h:number,v:number,rise:number,deep:number,o:number,m:M,tiles:readonly M[],low:boolean,foot=deep){
 const {b}=f,s=rise/h,e=v-o*s*.7,st=low?1.4:.5;framed(f,-h,h,v,v+rise,m,low,u=>v+rise-abs(u)*s-.1);courses(b,tiles,f.at(-h-o,e,-foot),f.at(-h-o,e,o),f.at(0,v+rise,o),f.at(0,v+rise,-deep),st,white());courses(b,tiles,f.at(h+o,e,o),f.at(h+o,e,-foot),f.at(0,v+rise,-deep),f.at(0,v+rise,o),st,white());for(const q of [-1,1])b.bar(white(),f.at(q*(h+o),e-.1,o+.06),f.at(0,v+rise,o+.06),.09,.42);b.bar(m,f.at(-h*.42,v+rise*.60,o*.8),f.at(h*.42,v+rise*.60,o*.8),.12,.18);b.bar(m,f.at(0,v+rise*.52,o*.8),f.at(0,v+rise+.9,o*.8),.13,.13);b.bar(paint('zinc',0x8d979c),f.at(0,v+rise+.05,o),f.at(0,v+rise+.05,-deep),.2,.12)
}
// A round tower with a pointed hat.
function turret(b:Body,x:number,z:number,y0:number,r:number,h:number,hat:number,m:M,low:boolean,rows:number[]){
 const n=low?10:20;b.turn(wall(),x,z,[[r,y0],[r,y0+h]],n);b.turn(m,x,z,[[r+.05,y0+h-.4],[r+.12,y0+h-.2],[r+.05,y0+h]],n);for(const v of rows)for(let i=0;i<8;i++){const a=i*PI/4,f=new Face(b,x+r*.985*sin(a),0,z+r*.985*cos(a),a);sash(f,0,y0+v,r*.34,1.8,0,white(),glass(),low,1,3,.12)}const T0=slate();for(let j=0;j<(low?3:9);j++){const N=low?3:9,s=j/N,t=(j+1)/N,R=(q:number)=>(r+.55)*(1-q)**1.12+.04;b.turn(T0[j%3],x,z,[[R(s)+.05,y0+h+hat*s-.02],[R(s)+.05,y0+h+hat*s+.04],[R(t),y0+h+hat*t]],n)}b.turn(paint('zinc',0xb9a05c),x,z,[[.1,y0+h+hat-.4],[.26,y0+h+hat],[.05,y0+h+hat+.4],[.03,y0+h+hat+1.8]],6)
}
const balcony=(f:Face,m:M,u0:number,u1:number,v:number,o:number,low:boolean)=>{f.box(white(),u0,u1,v-.2,v,0,o);f.balustrade(m,u0+.05,u1-.05,v,o-.1,.95,low,.16,2.2);for(const u of [u0+.3,u1-.3])f.b.bar(m,f.at(u,v-1.3,0),f.at(u,v-.2,o-.2),.12,.16)}
// A villa by the sea. No two alike: side, colour of the timber, tiles or slates, with a turret or without.
export function villa(b:Body,x:number,y:number,z:number,yaw:number,s:number,i:number,low:boolean){
 const e=i%2?1:-1,f=new Face(b,x,y,z,yaw),m=paint('timber',[0x8c4632,0x3b6d95,0x4a6b52,0x9a5a34,0x5a5f78][i%5]),R=i%3?slate():clay(),w=7.2*s,d=10*s,h1=3.9*s,h2=7.4*s,st=low?1.4:.5,o=.8*s;f.box(stone(),-w-.3,w+.3,-3,.9,-d-.3,.3,'b');f.box(wall(),-w,w,.9,h1,-d,0,'bt')
 for(let q=0;q<4;q++){const W=q%2?d/2:w,D=q%2?w:q?d:0,g=q%2?f.turned(q===1?w:-w,0,-d/2,q*PI/2):q?f.turned(0,0,-d,PI):f;void D;framed(g,-W,W,h1,h2,m,low||q===2);for(let j=-1;j<2;j++){if(q===0&&j===e)continue;sash(g,j*W*.6,1.6*s,1.3*s,1.9*s,0,white(),glass(),low,2,3,.14);sash(g,j*W*.6,h1+.9*s,1.2*s,1.7*s,.08,white(),glass(),low,2,3,.12);leaves(g,j*W*.6,1.6*s,1.5*s,1.9*s,m,.08,!low)}}
 // The long roof, and the gable that comes forward on one side.
 const T1=h2+6.2*s,E=h2-.6*s;courses(b,R,f.at(-w-o,E,o),f.at(w+o,E,o),f.at(w+o,T1,-d/2),f.at(-w-o,T1,-d/2),st,white());courses(b,R,f.at(w+o,E,-d-o),f.at(-w-o,E,-d-o),f.at(-w-o,T1,-d/2),f.at(w+o,T1,-d/2),st,white());b.bar(paint('zinc',0x8d979c),f.at(-w-o,T1+.05,-d/2),f.at(w+o,T1+.05,-d/2),.22,.14)
 for(const q of [-1,1]){const g=f.turned(q*w,0,-d/2,q*PI/2);framed(g,-d/2,d/2,h2,T1,m,low,u=>T1-abs(u)*(T1-h2)/(d/2)-.1);b.bar(white(),g.at(-d/2-o,E-.1,o),g.at(0,T1,o),.09,.4);b.bar(white(),g.at(d/2+o,E-.1,o),g.at(0,T1,o),.09,.4)}
 {const g=new Face(b,...f.at(e*w*.52,0,1.5*s),yaw),H=3.1*s;g.box(wall(),-H,H,.0,h1,-2*s,0,'b');framed(g,-H,H,h1,h2+1.2*s,m,low);for(const q of [-1,1])framed(g.turned(q*H,0,-.75*s,q*PI/2),-.75*s,.75*s,h1,h2+1.2*s,m,true);sash(g,0,1.4*s,3.4*s,2.2*s,0,white(),glass(),low,4,3,.16);sash(g,0,h1+1.0*s,2.6*s,2.1*s,.09,white(),glass(),low,3,3,.14);steep(g,H,h2+1.2*s,5.4*s,6*s,.8*s,m,R,low);sash(g,0,h2+2.2*s,1.2*s,1.5*s,.1,white(),glass(),low,2,2,.12);balcony(g,m,-H,H,h1+.1,1.2*s,low)}
 f.box(m,-e*w*.35-.7*s,-e*w*.35+.7*s,.9,3.1*s,0,.12,'k');b.quad(blue(),f.at(-e*w*.35-1.4*s,3.2*s,1.4*s),f.at(-e*w*.35+1.4*s,3.2*s,1.4*s),f.at(-e*w*.35+1.4*s,3.8*s,.05),f.at(-e*w*.35-1.4*s,3.8*s,.05))
 if(i%2===0){const p=f.at(-e*(w+.2*s),0,-.6*s);turret(b,p[0],p[2],y-.5,1.9*s,h2+2.4*s,5*s,m,low,[2*s,h1+1.3*s])}for(const u of [-w*.6,w*.45]){const B=paint('brick',0xb5674c);f.box(B,u-.5*s,u+.5*s,T1-2*s,T1+1.6*s,-d/2-.9*s,-d/2+.2*s,'b');f.box(stone(),u-.62*s,u+.62*s,T1+1.5*s,T1+1.75*s,-d/2-1.05*s,-d/2+.35*s)}
}

// ---------------------------------------------------------------- the grand hotel
function hotel(k:Work,x:number,z:number,yaw:number,low:boolean){
 const {b}=k,f=new Face(b,x,.4,z,yaw),W=wall(),S=stone(),m=paint('timber',0x4c6d88),R=slate(),L=38,D=17,fl=3.7,b0=4.8,H=b0+4*fl,st=low?1.6:.6;f.box(S,-L-2,L+2,-2,.6,-D-1,6.4,'b');f.box(S,-L,L,.6,b0,-D,0,'bt');f.box(W,-L,L,b0,H,-D,0,'bt');for(const v of [b0,b0+3*fl,H-.2])f.box(S,-L-.25,L+.25,v-.2,v+.25,-D-.25,.3)
 const bays=[-28,0,28],near=(u:number)=>bays.some(c=>abs(u-c)<6.6);for(let i=0;i<21;i++){const u=-L+(i+.5)*2*L/21;if(near(u))continue;for(let j=0;j<4;j++){sash(f,u,b0+j*fl+.75,1.5,2.35,0,S,glass(),low,2,3,.16);if(!low)leaves(f,u,b0+j*fl+.75,1.74,2.35,m,.08)}f.box(glass(),u-1.3,u+1.3,1.2,3.9,.02,.08,'k')}
 mansard(f,{u0:-L-.6,u1:L+.6,o0:-D-.6,o1:.6,v:H,up:5.4,set:2.6,rise:4.4,tiles:R,trim:paint('zinc',0x8d979c),step:st});for(let i=0;i<13;i++){const u=-L+3+i*(2*L-6)/12;if(near(u))continue;const g=new Face(b,...f.at(u,H+.7,-.7),yaw);g.box(W,-1.1,1.1,0,2.8,-2.2,.1,'b');sash(g,0,.5,1.1,1.8,.1,white(),glass(),low,2,2,.12);courses(b,R,g.at(-1.5,2.6,-2.6),g.at(-1.5,2.6,.5),g.at(0,4.3,.5),g.at(0,4.3,-2.6),.6);courses(b,R,g.at(1.5,2.6,.5),g.at(1.5,2.6,-2.6),g.at(0,4.3,-2.6),g.at(0,4.3,.5),.6);b.tri(W,g.at(-1.2,2.8,.12),g.at(1.2,2.8,.12),g.at(0,4.1,.12))}
 // Three fronts come forward: stone below, white balconies, timber and a steep gable on top.
 for(const c of bays){const w=c?5.8:7.4,o=c?2.2:3,g=new Face(b,...f.at(c,0,o),yaw),t=c?H+.6:H+3.4;g.box(S,-w,w,-1,b0,-o,0,'b');g.box(W,-w,w,b0,b0+3*fl,-o-1,0,'b');for(const q of [-1,1])framed(g.turned(q*w,0,-1.4,q*PI/2),-1.4,1.4,b0+3*fl,t,m,true);g.box(W,-w,w,b0+3*fl,t,-o-2,-.02,'b');framed(g,-w,w,b0+3*fl,t,m,low);const N=c?3:4;for(let j=0;j<(c?4:5);j++){const v=b0+j*fl+.7;if(v+2.3>t)continue;for(let i=0;i<N;i++){const u=(i-(N-1)/2)*(2*w/N);sash(g,u,v,1.7,2.45,j>2?.1:0,S,glass(),low,2,3,.16)}if(j<4)balcony(g,j>2?m:white(),-w+.4,w-.4,v-.55,1.35,low)}
  g.box(S,-w-.2,w+.2,b0-.3,b0+.2,-o,.3);steep(g,w,t,c?9.4:11.4,12,1.1,m,R,low);sash(g,0,t+1.4,1.9,2.4,.1,white(),glass(),low,3,3,.16);if(!c)for(const s of [-1,1])sash(g,s*3.6,t+1.0,1.2,1.7,.1,white(),glass(),low,2,3,.14)}
 for(const s of [-1,1]){const p=f.at(s*(L-.5),0,-.4);turret(b,p[0],p[2],.2,3.6,H+2.6,11,m,low,[b0+.6,b0+fl+.6,b0+2*fl+.6,b0+3*fl+.6])}{const p=f.at(0,0,-9);turret(b,p[0],p[2],H+8,2.5,4,7,m,low,[1.2]);b.leaf(blue(),[p[0],H+19.4,p[2]],[p[0]+4.4,H+19.2,p[2]+.4],[p[0]+4.4,H+21.6,p[2]+.4],[p[0],H+21.8,p[2]]);b.pipe(spar(),[[p[0],H+17,p[2]],[p[0],H+22,p[2]]],.08,4)}
 for(const u of [-17,17]){f.box(paint('brick',0xb5674c),u-1.3,u+1.3,H+6,H+13.4,-9.4,-7.6,'b');f.box(S,u-1.5,u+1.5,H+13,H+13.5,-9.6,-7.4)}
 // Awnings over the terrace, blue on white, tables under them.
 const n=low?40:104;for(let i=0;i<n;i++){const a=-L+1+i*(2*L-2)/n,c=a+(2*L-2)/n;b.leaf(i%2?blue():sail(),f.at(a,3.5,5.4),f.at(c,3.5,5.4),f.at(c,4.5,i>n*.40&&i<n*.60?3.1:.4),f.at(a,4.5,i>n*.40&&i<n*.60?3.1:.4),f.way(0,.3,1));b.leaf(i%2?blue():sail(),f.at(a,3.05,5.42),f.at(c,3.05,5.42),f.at(c,3.5,5.42),f.at(a,3.5,5.42))}f.balustrade(white(),-L-1.6,-4,.6,6.2,1,low,.2,3);f.balustrade(white(),4,L+1.6,.6,6.2,1,low,.2,3)
 const pic=k.print.face('hotel',760,96,words('GRAND  HÔTEL','#fbf6e9','#23527c','700',.92)),g=new Face(b,...f.at(0,0,3),yaw),v=b0-1.0;g.box(wall(),-5.6,5.6,v-.75,v+.75,0,.2,'k');k.print.quad(g.at(-5.4,v-.66,.23),g.at(5.4,v-.66,.23),g.at(5.4,v+.66,.23),g.at(-5.4,v+.66,.23),pic)
 for(let i=0,c=low?12:56;i<c;i++)k.person(...f.at(-L+2*L*k.r(),.6,1.4+4*k.r()),false,yaw+(k.r()-.5)*3)
}

// ---------------------------------------------------------------- the beach
const tints=[0x2467a3,0xd8453a,0x2467a3,0xf0b93a,0x2467a3,0x3f9a78,0x2467a3,0xe77a4c]
// Four walls of canvas in stripes, a peaked roof with a scalloped hem, one flap tied back.
function tent(b:Body,x:number,z:number,yaw:number,i:number,low:boolean,s:number){
 const f=new Face(b,x,.12,z,yaw),A=paint('canvas',tints[i%8]),C=sail(),w=1.25*s,h=2.35*s,H=3.7*s,n=low?6:10;for(let q=0;q<4;q++){const g=new Face(b,f.x,f.y,f.z,yaw+q*PI/2);for(let j=0;j<n;j++){const a=-w+j*2*w/n,c=a+2*w/n,m=j%2?A:C;if(q||abs((a+c)/2)>w*.42)b.leaf(m,g.at(a,0,w),g.at(c,0,w),g.at(c*1.0,h,w),g.at(a,h,w),[0,1,0]);const k=1.16;b.quad(m,g.at(a*k,h-.08*s,w*k),g.at(c*k,h-.08*s,w*k),g.at(c*.06,H,w*.06),g.at(a*.06,H,w*.06),[0,1,0]);b.leaf(m,g.at(a*k,h-.36*s,w*k+.02),g.at(c*k,h-.36*s,w*k+.02),g.at(c*k,h-.06*s,w*k),g.at(a*k,h-.06*s,w*k));b.tri(m,g.at(a*k,h-.36*s,w*k+.02),g.at((a+c)/2*k,h-.52*s,w*k+.02),g.at(c*k,h-.36*s,w*k+.02));b.tri(m,g.at(c*k,h-.36*s,w*k+.02),g.at((a+c)/2*k,h-.52*s,w*k+.02),g.at(a*k,h-.36*s,w*k+.02))}}
 f.box(paint('render',0x4b5560),-w*.5,w*.5,.02,h-.1,w*.35,w*.36,'k');b.leaf(C,f.at(-w*.42,0,w+.02),f.at(-w*.16,h*.35,w+.34*s),f.at(-w*.05,h,w+.02),f.at(-w*.42,h,w+.02));ball(b,paint('timber',0xf2c33f),x,H+.16*s,z,.13*s,6);f.box(paint('timber',0xb99d74),-w,w,-.1,.06,w,w+.8*s,'b')
}
function chair(b:Body,x:number,z:number,yaw:number,i:number){const f=new Face(b,x,.1,z,yaw),W=paint('timber',0xc9a26c);for(const s of [-.32,.32]){b.bar(W,f.at(s,0,.5),f.at(s,1.05,-.45),.05,.05);b.bar(W,f.at(s,0,-.4),f.at(s,.62,.35),.05,.05)}const c=paint('canvas',tints[i%8]),q=(t:number)=>f.at(0,.35+.65*(1-t)-.18*sin(PI*t),-.42+.85*t);for(let j=0;j<4;j++){const a=q(j/4),e=q((j+1)/4),d=f.way(.3,0);b.leaf(j%2?c:sail(),[e[0]-d[0],e[1],e[2]-d[2]],[e[0]+d[0],e[1],e[2]+d[2]],[a[0]+d[0],a[1],a[2]+d[2]],[a[0]-d[0],a[1],a[2]-d[2]])}}
const sands=(x:number,z:number)=>{const a=ease(48.6,53,x)*ease(74,60,z),c=ease(-62.5,-66,z)*ease(-74,-66,x),e=max(a,c)*ease(168,140,x)*ease(-123,-114,z);return e<.03?-.4:(.12+.5*ease(62,100,x)+.35*(ripple(x*.13,z*.13)-.3))*e-.02}
function beach(k:Work,low:boolean){
 const {b,r}=k,D=paint('timber',0xc0a680);// Two pitches are not let this week, some families took the large one.
 for(let i=0;i<19;i++)if(i!==5&&i!==13)tent(b,56.6+.5*sin(i*3),-56+i*5.7+.6*sin(i*4.7),-PI/2+.1*sin(i*2),(i*5+(i>>2))%8,low,1.44+.2*sin(i*2.7));for(const [i,x] of [24.6,29.8,34.1,58.9,63.6].entries())tent(b,x,-68.2-.7*sin(i*3),.09*sin(i*2)-.06*i,(i*3+2)%8,low,1.38+.17*sin(i*3.1))
 // The walk of planks between rail and tents, sand in its joints.
 for(let i=0,n=low?40:120;i<n;i++)b.slab(D,51.4,.07,-59+i*118/n,2.6,.1,118/n-.09,'b',[1,0,0]);for(let i=0;i<(low?8:26);i++)chair(b,61.5+5*r(),-54+100*r(),-PI/2+(r()-.5)*2,i)
 // Wind breaks and kites, a guard's chair, the green flag.
 for(let i=0;i<(low?4:9);i++){const x=63+9*r(),z=-52+i*11.4,c=paint('canvas',tints[(i*3)%8]);for(let j=0;j<5;j++){const a=z-3+j*1.4;b.leaf(j%2?c:sail(),[x+.3*sin(j),.1,a],[x+.3*sin(j+1),.1,a+1.4],[x+.3*sin(j+1),1.35,a+1.4],[x+.3*sin(j),1.35,a],[0,1,0]);b.pipe(D,[[x+.3*sin(j),0,a],[x+.3*sin(j),1.5,a]],.03,4)}}
 for(let i=0,c=low?20:92;i<c;i++){const s=i%3;k.person(s?51.2+(r()-.5)*2:60+13*r(),s?.12:.3,-56+108*r(),!s&&r()<.4,-PI/2+(r()-.5)*(s?1:5))}for(let i=0,c=low?8:34;i<c;i++)k.person(-52+116*r(),.1,-64.6-1.6*r(),false,(r()-.5)*.8)
}
// The bay: one line of sand that swings round to the far point, houses along it.
const edge=(z:number)=>{const s=(-95-z)/1000;return 168+820*s-1090*s*s}
const cam=(deg:number,d:number):[number,number]=>[-30+d*sin(deg*PI/180),66-d*cos(deg*PI/180)]
const tide:Lift=[180,1080,37],swellAt=swell(tide)
function bay_(root:T.Object3D,low:boolean){
 const sea=group(root);pool(sea,{x0:-700,x1:900,z0:-1500,z1:-124,y:.02,colour:0x235c74,name:'The bay itself',lift:tide});aired(sea,5,1)
 mound(root,distant(strand({sand:0xf3e3bd,sand2:0xe7d1a2,grass:0x3f5336,grass2:0x59673f,cover:.18,high:.06}),1.5,1.4),{x0:-420,x1:900,z0:-1260,z1:-96,nx:low?70:170,nz:low?60:140,h:(x,z)=>{const e=(x-edge(z))*.8,t=(x-edge(z))/90;return swellAt(x,z)+(e<-6?-3:-1.6)+(e<-6?0:4.4*ease(-6,34,e))+(9*ripple(x*.012,z*.012)+15)*ease(1,3.4,t)},name:'Shore of the bay'}).castShadow=false
 const l:Tier[]=[],r=(i:number)=>{const s=sin(i*127.1+3)*43758.5453;return s-floor(s)};for(let i=0,s=0;s<1.02;i++){s+=(r(i+50)<.16?.034:.006+.011*r(i+7))*(.8+.9*s);const kind=r(i+77),z=-130-1050*s,x=edge(z)+40+44*r(i+21),big=kind>.80,w=kind<.45?5.5+3*r(i+3):big?13+7*r(i+3):8+5*r(i+3),h=kind<.45?6.5+3.5*r(i+9):big?19+8*r(i+9):12+5*r(i+9),t=.3+.5*(r(i+5)-.5);const y0=swellAt(x,z);l.push({p:plan(x,z,w*.8,w,4,t),b:y0-1,h:y0+h,glass:0x7f9aa6,wall:[0xefe8d8,0xe2d3b6,0xf3efe4,0xd9c4a4,0xe8d9cf,0xcfc7b8][floor(r(i+13)*6)],way:(i%2?1:3) as 1|3,storey:3.3,bay:2.4},{p:plan(x,z,w*.9,w*1.1,4,t),q:plan(x,z,w*.3,w*.6,4,t),b:y0+h,h:y0+h+5+3*r(i+5),glass:0,wall:r(i+17)<.66?[0x59626b,0x6a6f73][i%2]:[0xa65f49,0x96543f][i%2],way:4})}towers(root,l,{murk:1.6,k:1.7,name:'Houses on the bay'})
 // The regatta is out, and the fishing boats come home.
 const b=new Body();for(let i=0;i<26;i++){const [x,z]=cam(17+i*1.65+1.2*sin(i*7),215+330*r(i+31)),h=14+4*r(i),A=paint('canvas',[0xffffff,0xfdf8ea,0xffffff,0x2467a3,0xffffff,0xd8453a,0xfdf8ea,0xf0b93a][i%8]),q=sin(i*2)*.8;const y=swellAt(x,z);b.bar(paint('steel',i%4?0xf6f3ea:0x23527c),[x-3.4,y-.3,z],[x+3.8,y-.3,z+q],1.7,.9);b.pipe(P.zinc(),[[x+.6,y-.6,z],[x+.9,y+h,z]],.09,4);b.leaf(A,[x+.5,y+.9,z],[x-3.7,y+1.1,z+.9],[x-1.8,y+h*.62,z+.6],[x+.8,y+h-.3,z]);b.leaf(i%5===3?sail():A,[x+3.8,y+.5,z+q],[x+.9,y+1,z+.7],[x+1.0,y+h*.7,z+.2],[x+.95,y+h*.76,z])}far(root,b,'Regatta',1.2,1)
}
// Behind the gate: villas on the old dune, a slate spire, the wood of pines that holds the sand.
function dunes(root:T.Object3D,low:boolean){
 const b=new Body();for(let i=0;i<6;i++)villa(b,-62+i*31,7+1.5*sin(i*2),168+9*abs(sin(i*2.2)),PI+.22*sin(i*1.7),1.65,i+1,low);const S=stone(),x=-14,z=236;b.slab(S,x,16,z,11,46,11,'b');for(const v of [24,38])b.slab(paint('stone',0xc4b697),x,v,z,12,1,12);for(let i=0;i<4;i++){const f=new Face(b,x,0,z,i*PI/2);for(const u of [-2,2])f.box(paint('render',0x3a3f45),u-1,u+1,27,36,5.4,5.6,'k');b.turn(S,x+(i%2?5:-5),z+(i>1?5:-5),[[1.1,38],[1,43],[0,48]],5)}b.turn(paint('stone',0x56616d),x,z,[[6,39],[.15,68]],8);b.slab(S,x,8,z+22,15,20,34,'b');far(root,b,'Villas on the dune',1.2,1.2)
 const g=new Body();void g;hills(root,{name:'Wood of pines',h:44,z:430,k:4,murk:1.7,low,wave:5.1,seed:71,cloth:['#5b7046','#6b7d4c','#4f653d','#7f8553']})
}
function build(m:Making){
 const {k,end}=begin(m,()=>1,1311),{b}=k,low=m.low,land=group(m.sc);land.name='The bay';hotel(k,-16,-90,.3,low);beach(k,low);bay_(land,low);dunes(land,low)
 mound(land,strand({sand:0xf0dcb2,sand2:0xe2c893,grass:0x7f9152,grass2:0xa9a868,cover:.16,rib:16}),{x0:-76,x1:170,z0:-124,z1:76,nx:low?62:124,nz:low?44:88,h:sands,name:'Beach'})
 const h=new Body();for(const [x,z,yaw,s,i] of [[116,-86,-.62,1.25,0],[90,-46,-1.05,1.3,1],[95,-12,-1.35,1.25,2],[94,22,-1.6,1.3,3],[-74,-84,.35,1.2,4]] as number[][])villa(h,x,.5,z,yaw,s,i,low);const v=group(land);h.into(v);settle(v);v.name='Villas'
 // A sea wall with a rail to the bay, lamps with two arms.
 b.slab(stone(),70,.5,-118,190,1.1,.8,'b',[1,0,0]);for(let i=0;i<9;i++){const x=30+i*12;b.turn(P.white(),x,-115.6,[[.24,.3],[.2,1],[.09,1.2],[.07,6.2],[.12,6.3]],low?6:10);for(const s of [-1,1]){b.pipe(P.white(),[[x,6,-115.6],[x+s*.6,6.4,-115.6],[x+s*.95,6.1,-115.6]],.04,5);b.turn(paint('glass',0xf4efe0),x+s*.95,-115.6,[[.05,5.5],[.24,5.7],[.26,5.95],[.05,6.15]],low?6:10)}}
 const root=end();root.name='Grand hotel and tents';return root
}
const pine=(x:number,z:number,h:number,i:number,w=.62)=>({kind:'pine' as const,x,z,h,w:h*w,yaw:i*2.1,tint:.85+.2*sin(i*3)**2}),afar=(i:number)=>{const z=-138-330*(i/19)**1.2-9*sin(i*5),x=edge(z)+27+12*sin(i*7);return {...pine(x,z,15+5*sin(i*3),i+60),up:swellAt(x,z)+1.5}}
export const labaule:Setting={
 roofs:{1:{build:stand,way:'white',open:shade,full:.84}},build,
 fair:{open:[false,false,true,false],clear:[70,34,30,60],halls:3,shops:2,lorries:4,cars:16,rows:[],cameras:[[51.8,68.5,0]]},
 land:{quay:-118.4,keep:(x,z)=>!(z<-60)&&!(x>46&&x<190&&z<90)&&!(x<-44&&x>-84&&abs(z)<70)&&!(z>70&&z<250&&abs(x)<130),
  plants:[...[[-62,-76,15],[-58,-90,17],[30,-104,16],[84,-66,17],[78,-28,17],[104,-32,19],[82,4,16],[106,4,18],[80,38,17],[104,40,19],[92,52,17],[108,-60,18],[118,-78,17],[-84,-70,17],[-92,-92,18],[126,-20,19],[122,22,18]].map(([x,z,h],i)=>pine(x,z,h,i)),...Array.from({length:19},(_,i)=>afar(i)),...[-70,-48,-22,8,36,64,84].map((x,i)=>pine(x,140+8*sin(i*2),17+3*sin(i),i+30))]}
}
