// The gates of the places: more than twenty makes, each built as it would be built
// there. Origin in the middle of the way, z=0 in the plane of the gate, +z out of the
// ring. Free for every one of them: 9.4 m between the piers and 5 m of height.
// A Face looks out of the gate or into the ring; what both sides show is drawn twice.
import * as T from 'three'
import {lamp} from '../bulbs'
import {Body,type P3} from './body'
import {Face,bracket,courses,gable,hip,membrane} from './joinery'
import {arches,ball,column,gold,steed,urn} from './masonry'
import {P,type Print} from './parts'
import {paint} from './surfaces'

const {sin,cos,PI,abs,round,max,min,hypot,floor}=Math
export type Kit={b:Body,print:Print,lamps:T.Object3D,low:boolean,site:number,city:string,main:number,second:number,accent:number,
 title:(f:Face,u0:number,u1:number,v0:number,v1:number,o:number,paper:number,ink:number,face?:string)=>void}
export type Make=(k:Kit)=>void
type M=T.Material
const X=4.7
const both=(b:Body,fn:(f:Face,s:number)=>void)=>{fn(new Face(b,0,0,0,0),1);fn(new Face(b,0,0,0,PI),-1)}
const sides=(fn:(s:number)=>void)=>{fn(-1);fn(1)}
// Stones laid in courses, each a little different: a pier w by d.
function stones(b:Body,ms:readonly M[],x:number,z:number,w:number,d:number,y0:number,y1:number,h:number,joint=.018,batter=0){
 const n=max(1,round((y1-y0)/h)),q=(y1-y0)/n
 b.slab(ms[0],x,(y0+y1)/2,z,w-.06-batter*2,y1-y0,d-.06-batter*2,'tb')
 for(let i=0;i<n;i++){const t=batter*(i+.5)/n*2,W=w-t,D=d-t,y=y0+i*q,a=(i%2?.38:.62)*W,m=(j:number)=>ms[(i*3+j*5+floor(abs(x)*7))%ms.length];for(const [u,l,j] of [[-W/2+a/2,a,0],[W/2-(W-a)/2,W-a,1]] as const)b.slab(m(j),x+u,y+q/2,z,l-joint,q-joint,D,'')}
}
const cap=(b:Body,m:M,x:number,z:number,y:number,w:number,d:number)=>{b.slab(m,x,y+.05,z,w+.16,.10,d+.16);b.slab(m,x,y+.15,z,w+.34,.10,d+.34);b.slab(m,x,y+.25,z,w+.22,.10,d+.22)}
const T_=(c:number)=>paint('timber',c),S_=(c:number)=>paint('steel',c),R_=(c:number)=>paint('render',c),K_=(c:number)=>paint('stone',c)

// Pierced screens with light inside. Doha.
const screens:Make=k=>{const {b,low}=k,st=K_(0xe6d6b6),br=paint('zinc',0xb98a45),dark=S_(0x6b4a2a)
 const star=(f:Face,u:number,v:number,r:number,o:number)=>{for(const t of [0,PI/4]){const p=[0,1,2,3].map(i=>[u+r*cos(t+i*PI/2),v+r*sin(t+i*PI/2)]);for(let i=0;i<4;i++){const a=p[i],c=p[(i+1)%4];b.bar(br,f.at(a[0],a[1],o),f.at(c[0],c[1],o),.03,.05,false)}}}
 sides(s=>{const x=s*(X+.75);b.slab(st,x,.22,0,1.9,.44,1.7,'b');b.slab(st,x,.50,0,1.66,.12,1.46);lamp(k.lamps,x,3.6,0,1.06,5.7,.86)
  for(const u of [-.68,.68])for(const v of [-.56,.56])b.slab(st,x+u,3.6,v,.16,6.1,.16,'tb',[0,1,0])
  for(let i=0;i<4;i++){const f=new Face(b,x,0,0,i*PI/2),o=i%2?.70:.60,h=i%2?.48:.60;for(let j=0;j<6;j++){const y=1.05+j*1.02;star(f,0,y,h*.86,o);star(f,0,y,h*.44,o+.01);if(!low)for(const q of [-1,1])for(const e of [-1,1])b.bar(br,f.at(q*h*.86,y+e*.51,o),f.at(q*h*.30,y+e*.30,o),.025,.04,false);f.box(br,-h,h,y+.49,y+.53,o-.03,o+.02)}f.box(dark,-h,h,.56,.62,o-.03,o+.02)}
  for(const [w,y,h] of [[1.72,6.72,.16],[1.96,6.90,.18],[2.24,7.10,.20]])b.slab(st,x,y,0,w,h,w-.2)
  b.turn(br,x,0,[[.0,7.2],[.40,7.21],[.46,7.45],[.40,7.75],[.20,8.0],[.05,8.18],[.03,8.5],[0,8.55]],low?10:20)})
 // The lintel steps out from the piers like the vault of an old doorway.
 for(const [w,y] of [[2*X-.1,5.86],[2*X+.2,6.28],[2*X+.4,6.72]] as const)b.slab(st,0,y,0,w,.34,.7+.2*(y-5.8))
 for(let i=0;i<3;i++)sides(s=>b.slab(st,s*(X-.18-.24*i),5.60-.0*i+.05*i,0,.30,.36-.09*i,1.0,''))
 both(b,(f)=>{const n=low?9:15;for(let i=0;i<n;i++)star(f,(i-(n-1)/2)*(2*X-.6)/n,6.28,.17,.47);k.title(f,-3.3,3.3,5.66,6.06,.38,0xe6d6b6,0x7a1838,'600')})
}
// Two piers of travertine and old brick, nothing between them but sky. Rome.
const oldPiers:Make=k=>{const {b,low}=k,ms=[0xd8c6a4,0xcdb994,0xe0d2b4,0xc9b288].map(K_),br=paint('brick',0xa5684a)
 sides(s=>{const x=s*(X+.95);b.slab(ms[1],x,.25,0,2.2,.5,2.0,'b');b.slab(ms[2],x,.58,0,2.04,.16,1.84);stones(b,ms,x,0,1.8,1.6,.66,5.5,.44);b.slab(br,x,2.9,.0,1.22,3.2,1.64,'tb');b.slab(ms[2],x,4.58,0,1.40,.16,1.70);b.slab(ms[2],x,1.24,0,1.40,.16,1.70);cap(b,ms[2],x,0,5.5,1.8,1.6);b.slab(ms[0],x,5.98,0,1.2,.36,1.1);urn(b,ms[2],x,6.16,0,1.25,low)
  // A low wall runs on, its end in a scroll.
  stones(b,ms,s*(X+3.1),.1,2.5,.7,0,1.5,.38);b.slab(ms[2],s*(X+3.1),1.58,.1,2.7,.16,.92);b.turn(ms[2],s*(X+4.1),.1,[[.30,1.66],[.34,1.72],[.18,1.80],[.34,2.0],[.40,2.24],[.28,2.5],[0,2.6]],low?10:18)
  both(b,f=>k.title(f,x*(f.yaw?-1:1)-.56,x*(f.yaw?-1:1)+.56,3.0,3.42,.825,0xe6d8ba,0x6a2f28,'600'))})
}
// Ribs of light over the ramp from the stables. Geneva.
const lightTunnel:Make=k=>{const {b,low}=k,ink=S_(0x20262c),red=S_(k.main),wh=S_(0xf4f1ea),n=6
 for(let i=0;i<n;i++){const z=-.2+i*2.05,g=i*.05,y=6.1+g,x=X+.42;for(const s of [-1,1]){b.slab(i%2?wh:red,s*(x+.28),y/2,z,.56,y,.62,'b',[0,1,0]);b.slab(ink,s*(x-.02),y/2,z,.06,y,.40);lamp(k.lamps,s*(x-.06),y/2-.1,z,.05,y-.5,.16);b.bar(i%2?wh:red,[s*(x+.28),y-.05,z],[s*(x-.75),y+.62,z],.62,.56)}
  b.slab(i%2?wh:red,0,y+.62,z,2*x-1.4,.56,.62);lamp(k.lamps,0,y+.30,z,2*x-1.7,.06,.16)
  if(i<n-1)for(const s of [-1,1]){b.slab(ink,s*(x+.40),1.5,z+1.02,.10,3.0,1.44);for(const h of [.9,1.9,2.9])b.slab(h===1.9?red:wh,s*(x+.33),h,z+1.02,.05,.10,1.44)}}
 // The ramp: a dark mat with a line of light on either hand.
 for(const s of [-1,1]){b.slab(ink,s*3.05,.05,5.0,.22,.10,11,'b');lamp(k.lamps,s*3.05,.112,5.0,.07,.02,10.8)}
 both(b,f=>{f.box(ink,-3.5,3.5,6.95,8.05,-.3,.42);k.title(f,-3.35,3.35,7.05,7.95,f.yaw?.44:.44,0x20262c,0xfbfaf6,'700')});for(const s of [-1,1])b.slab(red,s*3.65,7.5,0,.3,1.3,1.0)
}
// Three logs bound together on each side, two across, a routed sign on chains. Calgary.
const logs:Make=k=>{const {b,low}=k,w=[0x9a6d43,0xa87a4c,0x8b6038].map(T_),n=low?8:14,iron=S_(0x26231f),st=K_(0x9d978b)
 sides(s=>{const x=s*(X+.75);for(let i=0;i<3;i++){const a=i*2*PI/3+.5,u=.36*cos(a),v=.36*sin(a);b.pipe(w[i],[[x+u,.2,v],[x+u*.97,3.5,v],[x+u*.94,7.0+i*.3,v]],.33,n,.28,true)}for(const y of [1.0,3.1,5.0])b.turn(iron,x,0,[[.74,y-.07],[.76,y-.06],[.76,y+.06],[.74,y+.07]],n)
  for(let i=0;i<9;i++){const a=i*.698,r=.95;b.turn(st,x+r*cos(a),r*sin(a),[[.30,0],[.32,.12],[.24,.30+.06*(i%3)],[0,.38+.06*(i%3)]],6)}
  b.pipe(w[1],[[x-s*.1,4.0,0],[x-s*1.75,6.15,0]],.15,n,.13,true)})
 for(const [y,z,r] of [[6.45,-.30,.27],[6.45,.30,.25],[6.98,0,.24]])b.pipe(w[0],[[-X-2.0,y,z],[0,y+.05,z],[X+2.0,y,z]],r,n,r*.92,true)
 for(const s of [-1,1])for(const e of [-1,1])b.pipe(iron,[[s*2.6,6.3,e*.12],[s*2.6,6.02,e*.12]],.03,5)
 b.slab(w[2],0,5.58,0,6.4,.98,.16,'',[1,0,0]);for(const s of [-1,1])b.slab(iron,s*2.6,5.58,0,.12,1.04,.20);both(b,f=>k.title(f,-2.45,2.45,5.18,5.98,.085,0x7a5230,0xf6ecd2,'700'))
}
// A timber gate with braces and a roof of dark tiles, white walls beside it. Tokyo.
const tileCap:Make=k=>{const {b,low}=k,w=T_(0x8a6240),lt=T_(0xb58a5a),tile=[0x4b5054,0x43484c,0x54595c].map(c=>paint('stone',c)),wall=R_(0xf3efe5),st=K_(0x9a968c),g=paint('zinc',0xb98f4a)
 sides(s=>{const x=s*(X+.3);b.slab(st,x,.14,0,.86,.28,.86,'b');b.slab(w,x,3.0,0,.46,5.5,.40,'b',[0,1,0]);b.slab(st,x,.14,1.7,.6,.28,.6,'b');b.slab(w,x,2.4,1.7,.30,4.3,.30,'b',[0,1,0]);for(const y of [1.3,3.6])b.slab(lt,x,y,.85,.16,.22,1.9);for(const y of [.5,5.2])b.slab(g,x,y,0,.49,.16,.43)
  // The wall that goes on, with its own cap.
  const u=s*(X+2.35);b.slab(st,u,.22,0,3.6,.44,.66,'b');b.slab(wall,u,1.30,0,3.6,1.76,.44,'');for(let i=0;i<4;i++)b.slab(w,u-1.7+i*1.13,1.3,.0,.12,1.76,.50);for(const e of [-1,1])courses(b,tile,e>0?[u-1.9,2.12,.58]:[u+1.9,2.12,-.58],e>0?[u+1.9,2.12,.58]:[u-1.9,2.12,-.58],e>0?[u+1.9,2.50,0]:[u-1.9,2.50,0],e>0?[u-1.9,2.50,0]:[u+1.9,2.50,0],.2);b.pipe(tile[1],[[u-1.95,2.54,0],[u+1.95,2.54,0]],.085,low?6:10,.085,true)})
 b.slab(w,0,5.32,0,2*X+2.6,.50,.44,'',[1,0,0]);b.slab(lt,0,5.86,0,2*X+1.8,.16,1.5);for(let i=0;i<(low?14:30);i++){const x=(i/(low?13:29)-.5)*(2*X+2.8);for(const e of [-1,1])b.bar(lt,[x,6.42,0],[x,5.93,e*1.35],.08,.10)}
 const E=X+1.75,R=7.15,y0=6.0,z0=1.65,at=(u:number,v:number,e:number):P3=>[u*E*e,y0+(R-y0)*(.55*v+.45*v*v)+.22*abs(u)**4*(1-v),e*z0*(1-v)]
 for(const e of [-1,1]){const n=low?10:22,m=low?3:6;for(let i=0;i<n;i++)for(let j=0;j<m;j++)b.quad(tile[(i*2+j)%3],at(-1+2*i/n,j/m,e),at(-1+2*(i+1)/n,j/m,e),at(-1+2*(i+1)/n,(j+1)/m,e),at(-1+2*i/n,(j+1)/m,e),[0,0,1]);if(!low)for(let i=0;i<=n*2;i++)b.pipe(tile[i%3],[at(-1+i/n,0,e),at(-1+i/n,.5,e),at(-1+i/n,1,e)].map(([x,y,z])=>[x,y+.03,z] as P3),.05,5,.05,true);b.quad(lt,at(1,0,e),at(-1,0,e),[-E*e,5.96,0],[E*e,5.96,0],[1,0,0])}
 b.slab(tile[1],0,R+.12,0,2*E-.5,.30,.26);b.pipe(tile[0],[[-E+.2,R+.32,0],[E-.2,R+.32,0]],.10,low?6:10,.10,true);sides(s=>{b.pipe(tile[1],[[s*(E-.35),R+.25,0],[s*(E-.05),R+.45,0],[s*(E+.02),R+.82,0]],.13,8,.05,true)});sides(s=>b.leaf(lt,[s*(E-.1),5.96,s*1.3],[s*(E-.1),5.96,-s*1.3],[s*(E-.1),R,0],[s*(E-.1),R,0]))
 both(b,f=>{f.box(w,-1.05,1.05,5.12,5.74,.24,.30,'k');k.title(f,-.97,.97,5.18,5.68,.31,0xf3efe5,0x23201c,'600')})
}
// Stone piers with crowns, and a gilded grille that stands open. Versailles.
const grille:Make=k=>{const {b,low}=k,ms=[0xe6dabf,0xded0b0,0xece2c9].map(K_),g=gold(),ir=S_(0x1c2f52),n=low?12:24
 sides(s=>{const x=s*(X+.75);b.slab(ms[1],x,.3,0,1.75,.6,1.55,'b');stones(b,ms,x,0,1.4,1.25,.6,5.3,.52);both(b,f=>{const u=x*(f.yaw?-1:1);f.box(ms[2],u-.44,u+.44,1.5,4.6,.60,.68,'k');k.title(f,u-.38,u+.38,3.9,4.12,.69,0xece2c9,0x9a7424,'600')});cap(b,ms[2],x,0,5.3,1.4,1.25);b.slab(ms[0],x,5.85,0,1.0,.5,.9);
  ball(b,g,x,6.55,0,.42,low?10:18);b.turn(g,x,0,[[.5,6.1],[.3,6.16],[.18,6.2]],n);for(let i=0;i<8;i++){const a=i*PI/4;b.bar(g,[x+.36*cos(a),6.55+.36*sin(a),0],[x+.80*cos(a),6.55+.80*sin(a),0],.05,.07)}
  // The leaf turned back against the avenue, 3.9 m of spears.
  const y=(z:number)=>3.5+.9*sin(PI/2*z/4);for(const h of [.25,1.2,1.42])b.bar(ir,[s*X,h,.7],[s*X,h,4.7],.06,.06);const c=low?14:27;for(let i=0;i<=c;i++){const z=.7+4*i/c,H=y(4-(z-.7));b.pipe(ir,[[s*X,.12,z],[s*X,H,z]],i%9?.022:.045,5);b.turn(g,s*X,z,[[.045,H],[.06,H+.06],[.0,H+.26]],5);if(i<c&&!low)b.pipe(g,Array.from({length:7},(_,j)=>{const a=j*PI/3;return [s*X,1.31+.075*sin(a),z+2/c+.075*cos(a)] as P3}),.011,4)}
  for(const e of [0,1]){b.pipe(g,Array.from({length:low?9:17},(_,j)=>{const a=j*PI*2/(low?8:16);return [s*X,2.5+.42*sin(a),2.7+.42*cos(a)*(e?.55:1)] as P3}),.025,5)}})
 // Over the way an arch of scrolls with the sun of the king.
 const A=(t:number,r=0):P3=>[-X*cos(PI*t)*(1-r*.02),5.15+1.45*sin(PI*t)+r,0],N=low?12:28;for(const r of [0,.42]){for(let i=0;i<N;i++)b.bar(r?g:ir,A(i/N,r),A((i+1)/N,r),.07,.07,false)}for(let i=1;i<N;i++){const p=A(i/N,.21);if(i%2)b.pipe(g,Array.from({length:7},(_,j)=>{const a=j*PI/3;return [p[0]+.15*cos(a),p[1]+.15*sin(a),0] as P3}),.016,4);else b.bar(ir,A(i/N,0),A(i/N,.42),.03,.03,false)}
 ball(b,g,0,7.55,0,.36,low?10:18);for(let i=0;i<16;i++){const a=i*PI/8,r=i%2?.62:.88;b.bar(g,[.3*cos(a),7.55+.3*sin(a),0],[r*cos(a),7.55+r*sin(a),0],.06,.09)}
}
// White posts and two five-bar gates hooked back, hedges beside. Hickstead.
const country:Make=k=>{const {b,low}=k,w=T_(0xf6f4ec),st=K_(0xb8b0a0)
 sides(s=>{const x=s*(X+.22);b.slab(w,x,1.6,0,.42,3.2,.42,'b',[0,1,0]);b.slab(w,x,3.25,0,.60,.10,.60);b.slab(w,x,3.35,0,.46,.10,.46);ball(b,w,x,3.66,0,.24,low?8:16);b.slab(st,x,.12,0,.62,.24,.62,'b')
  // Hung to the post and hooked back along the lane.
  const z0=.35,z1=4.35,gx=s*(X+.05);for(let i=0;i<5;i++)b.slab(w,gx,.32+i*[0,.23,.25,.28,.31][i]+0*i,(z0+z1)/2,.045,.10,z1-z0);b.slab(w,gx,.85,z0,.09,1.5,.10);b.slab(w,gx,.82,z1,.08,1.36,.09);b.bar(w,[gx+s*.04,.34,z0],[gx+s*.04,1.5,z1-.9],.03,.09);b.bar(w,[gx+s*.04,1.9,z0],[gx+s*.04,1.5,z0+1.3],.05,.09)
  // A painted board on the hedge bank.
  const u=s*(X+2.6);for(const e of [-1,1])b.slab(w,u+e*1.05,1.75,-.95,.12,3.5,.12,'b',[0,1,0]);b.slab(T_(k.second),u,2.95,-.95,1.98,.84,.07);for(const y of [2.50,3.40])b.slab(w,u,y,-.95,2.1,.07,.13);b.slab(T_(0x9a7a5a),u,3.62,-.95,2.6,.06,.62)
  both(b,f=>k.title(f,(f.yaw?-u:u)-.93,(f.yaw?-u:u)+.93,2.60,3.30,(f.yaw?.95:-.95)+.042,k.second,0xf7f6ee,'600'))})
}
// Rolled steel, plates and rivets, two water tanks as lamps. New York.
const rivets:Make=k=>{const {b,low}=k,st=S_(0x3b4650),rd=S_(0x7a4433),lt=S_(0x55626d),wood=T_(0x8a5f3c),zinc=P.zinc(),rv=(x:number,y:number,z:number,s:number)=>{if(!low)b.slab(lt,x,y,z,s,s,s)}
 sides(s=>{const x=s*(X+.6);b.slab(P.concrete(),x,.25,0,1.7,.5,1.5,'b');for(const u of [-.42,.42]){b.slab(st,x+u,3.4,-.42,.05,6.0,.24);b.slab(st,x+u,3.4,.42,.05,6.0,.24);for(const v of [-.53,.53])b.slab(st,x+u,3.4,v,.26,6.0,.03,'',[0,1,0]);if(!low)for(let i=0;i<14;i++)for(const v of [-.56,.56])for(const e of [-.08,.08])rv(x+u+e,.75+i*.42,v,.035)}
  for(let i=0;i<6;i++){const y=.7+i*.95;for(const v of [-.53,.53]){b.bar(lt,[x-.4,y,v],[x+.4,y+.92,v],.02,.09);b.bar(lt,[x+.4,y,v],[x-.4,y+.92,v],.02,.09)}for(const u of [-.42,.42]){b.bar(lt,[x+u,y,-.4],[x+u,y+.92,.4],.02,.09)}}
  for(const v of [-.55,.55]){b.quad(st,...(v>0?1:0)?[[x-.6,.5,v],[x+.6,.5,v],[x+.42,1.2,v],[x-.42,1.2,v]] as [P3,P3,P3,P3]:[[x+.6,.5,v],[x-.6,.5,v],[x-.42,1.2,v],[x+.42,1.2,v]] as [P3,P3,P3,P3])}
  b.slab(st,x,6.46,0,1.5,.12,1.4);for(const u of [-.45,.45])for(const v of [-.45,.45])b.pipe(st,[[x+u,6.5,v],[x+u*.9,7.3,v*.9]],.05,6);b.turn(wood,x,0,[[0,7.3],[.62,7.3],[.60,8.5],[.0,8.5]],low?10:22);for(const y of [7.45,7.8,8.15,8.4])b.turn(st,x,0,[[.625,y-.02],[.635,y],[.625,y+.02]],low?10:22);b.turn(zinc,x,0,[[.72,8.48],[.70,8.54],[.05,9.05],[0,9.1]],low?10:22)
  b.bar(st,[x-s*.4,4.1,0],[x-s*1.75,5.35,0],.30,.12);b.pipe(P.dark(),[[x-s*.55,3.4,-.6],[x-s*.55,3.7,-.95],[x-s*.55,3.45,-1.1]],.03,6);b.turn(rd,x-s*.55,-1.1,[[.28,3.12],[.24,3.22],[.10,3.36],[.06,3.46]],low?8:16);lamp(k.lamps,x-s*.55,3.14,-1.1,.2,.05,.2)})
 // A plate girder with its stiffeners.
 b.slab(st,0,5.95,0,2*X+2.1,1.1,.10,'',[1,0,0]);for(const y of [5.36,6.54])b.slab(st,0,y,0,2*X+2.4,.07,.62);both(b,f=>{const n=9;for(let i=0;i<=n;i++){const u=-X-.7+i*(2*X+1.4)/n;if(abs(u)>3.4||low)f.box(lt,u-.03,u+.03,5.40,6.50,.05,.28,'k')}f.box(rd,-3.25,3.25,5.50,6.42,.06,.14,'k');k.title(f,-3.15,3.15,5.56,6.36,.145,0x7a4433,0xf2eadc,'700');if(!low)for(let i=0;i<44;i++)for(const y of [5.405,6.49])rv((f.yaw?-1:1)*(-X-1+i*.25),y-.0,(f.yaw?-1:1)*.27,.04)})
}
// Thick walls in loud colours with a stepped and scrolled crown. Mexico.
const painted_:Make=k=>{const {b,low}=k,pink=R_(0xd9487a),or=R_(0xe8862f),ye=R_(0xf0bf3c),wh=R_(0xf7efdc),bl=R_(0x2c62a8),clay=paint('brick',0xb5532f)
 sides(s=>{const x=s*(X+1.25);b.slab(bl,x,.5,0,2.5,1.0,1.2,'b');b.slab(wh,x,1.04,0,2.56,.08,1.26);b.slab(or,x,3.4,0,2.44,4.8,1.12,'b');b.slab(wh,x,5.85,0,2.7,.14,1.36);
  // A niche with a jar, painted round with a pale band.
  both(b,f=>{const u=x*(f.yaw?-1:1);f.box(ye,u-.62,u+.62,1.9,4.3,.56,.60,'k');f.box(R_(0x8a2f52),u-.44,u+.44,2.05,4.1,.60,.61,'k')});b.turn(clay,x,-.78,[[.12,2.1],[.26,2.35],[.28,2.6],[.14,2.95],[.18,3.05]],low?8:16)
  const y=5.92;b.slab(pink,x+s*.25,y+.35,0,1.9,.7,.95,'b');b.slab(pink,x+s*.05,y+.95,0,1.2,.5,.9);b.slab(wh,x+s*.05,y+1.24,0,1.36,.1,1.06);ball(b,ye,x+s*.05,y+1.55,0,.28,low?8:14)
  b.slab(or,s*(X+4.1),1.15,.1,3.2,2.3,.45,'b');b.slab(clay,s*(X+4.1),2.36,.1,3.3,.12,.62)})
 b.slab(pink,0,5.95,0,2*X+.2,1.5,.92,'b');b.slab(wh,0,5.22,0,2*X+.1,.10,1.0)
 // The crown over the name, drawn in one curve with a bell in it.
 both(b,f=>{const n=low?10:26,h=(t:number)=>6.7+1.75*max(0,1-(t*1.55)**2)**.6+.28*max(0,cos(t*PI*1.5))*0,l=f.way(1,0);for(let i=0;i<n;i++){const a=-1+2*i/n,c=-1+2*(i+1)/n,u=a*3.6,v=c*3.6,ha=h(a),hc=h(c);if(max(ha,hc)<6.705)continue;b.quad(pink,f.at(u,6.68,.38),f.at(v,6.68,.38),f.at(v,hc,.38),f.at(u,ha,.38),l);b.quad(wh,f.at(u,ha-.09,.44),f.at(v,hc-.09,.44),f.at(v,hc+.09,.44),f.at(u,ha+.09,.44),l);b.quad(wh,f.at(u,ha+.09,.44),f.at(v,hc+.09,.44),f.at(v,hc+.09,-.44),f.at(u,ha+.09,-.44),l)}
  f.box(ye,-.52,.52,6.95,8.0,.385,.42,'k');f.box(R_(0x5a2038),-.38,.38,7.02,7.88,.42,.425,'k');k.title(f,-3.5,3.5,5.5,6.45,.475,0xd9487a,0xfbf3dc,'700')});b.turn(gold(),0,.50,[[.26,7.12],[.24,7.22],[.17,7.5],[.10,7.66],[0,7.7]],low?8:16);b.turn(gold(),0,-.50,[[.26,7.12],[.24,7.22],[.17,7.5],[.10,7.66],[0,7.7]],low?8:16)
}
// Earth rammed in layers, crow-steps on top, palm trunks across. AlUla.
const rammed:Make=k=>{const {b,low}=k,ms=[0xc98a58,0xb87a4a,0xd69a68,0xa96c40,0xcf9360].map(R_),palm=T_(0x7a5a3c),reed=T_(0xb59a68)
 const mass=(x:number,z:number,w:number,d:number,h:number,q:number)=>{const n=round(h/.38);for(let i=0;i<n;i++){const t=1-.16*i/n,o=.012*((i*7)%3);b.slab(ms[(i*3+q)%5],x,(i+.5)*h/n,z,w*t+o,h/n,d*t+o,i?'b':'b')}}
 sides(s=>{const x=s*(X+1.3);mass(x,0,2.6,2.2,6.3,0);for(let i=0;i<4;i++)for(const e of [-1,1])b.slab(ms[2],x+e*(.25+.26*i)-.0,6.3+(.95-i*.26)/2,0,.27,.95-i*.26,1.75);mass(s*(X+4.0),.15,3.0,.9,2.4,2);mass(s*(X+6.4),.15,2.0,.8,1.6,1)
  both(b,f=>{const u=x*(f.yaw?-1:1);f.box(ms[3],u-.55,u+.55,1.5,3.9,.93,1.0,'k');k.title(f,u-.42,u+.42,2.9,3.2,1.01,0xa96c40,0xf2dcb4,'600')});b.turn(paint('zinc',0x8a5236),x-s*.1,-1.45,[[.05,1.0],[.10,1.05],[.34,1.25],[.40,1.4],[.36,1.4],[.0,1.3]],low?8:16);for(let i=0;i<3;i++){const a=i*2.1;b.pipe(paint('zinc',0x6a4028),[[x-s*.1+.35*cos(a),0,-1.45+.35*sin(a)],[x-s*.1+.08*cos(a),1.1,-1.45+.08*sin(a)]],.03,5)}})
 for(const z of [-.5,.5])b.pipe(palm,[[-X-1.6,5.62,z],[0,5.70,z],[X+1.6,5.58,z]],.24,low?7:12,.20,true);const n=low?16:34;for(let i=0;i<n;i++){const x=-X+.1+(i+.5)*(2*X-.2)/n;b.bar(reed,[x,5.96,-1.35+.12*((i*.618)%1)],[x+.05,5.98+.05*((i*.37)%1),1.35-.12*((i*.37)%1)],.20,.05)}
}
// The gate of a red street: four columns, brackets, three curved roofs. Shanghai.
const pailou:Make=k=>{const {b,low}=k,red=S_(0xb0282a),blue=S_(0x2f6a72),g=gold(),tile=[0x3c4a48,0x35423f,0x43514d].map(c=>paint('stone',c)),st=K_(0xc9c2b2),n=low?8:16
 const roof=(x0:number,x1:number,y:number,h:number,z0:number)=>{const c=(x0+x1)/2,w=(x1-x0)/2,at=(u:number,v:number,e:number):P3=>[c+u*w*e*(1-.10*v),y+h*(.35*v+.65*v*v)+.55*abs(u)**3.2*(1-v),e*z0*(1-v)*(1+.12*abs(u)**4)],N=low?8:18,m=low?3:5;for(const e of [-1,1]){for(let i=0;i<N;i++)for(let j=0;j<m;j++)b.quad(tile[(i+j)%3],at(-1+2*i/N,j/m,e),at(-1+2*(i+1)/N,j/m,e),at(-1+2*(i+1)/N,(j+1)/m,e),at(-1+2*i/N,(j+1)/m,e),[0,0,1]);for(let i=0;i<=(low?N:N*2);i++){const u=-1+2*i/(low?N:N*2);b.pipe(tile[i%3],[at(u,0,e),at(u,.5,e),at(u,1,e)].map(([x,y,z])=>[x,y+.03,z] as P3),.045,5,.045,true)}for(let i=0;i<N;i++)b.bar(g,at(-1+2*i/N,0,e),at(-1+2*(i+1)/N,0,e),.05,.09,false);b.quad(red,at(1,0,e),at(-1,0,e),[c-w*e*.8,y-.05,0],[c+w*e*.8,y-.05,0])}
  b.slab(tile[1],c,y+h+.12,0,2*w*.9,.28,.2);for(const s of [-1,1])b.pipe(g,[[c+s*w*.84,y+h+.15,0],[c+s*w*.96,y+h+.35,0],[c+s*w*.92,y+h+.75,0]],.10,7,.04,true)
  // Rows of brackets under the eaves.
  const q=round(w*2/.55);for(let i=0;i<=q;i++){const x=c-w*.8+i*w*1.6/q;for(let j=0;j<3;j++)b.slab(j%2?blue:g,x,y-.52+j*.17,0,.16+.10*j,.12,.5+.42*j)}}
 sides(s=>{for(const x of [s*(X+.35),s*(X+3.4)]){b.slab(st,x,.45,0,1.0,.9,1.5,'b');b.slab(st,x,.95,0,.8,.12,1.2);b.turn(red,x,0,[[.36,1.0],[.34,1.2],[.33,6.0]],n);b.turn(g,x,0,[[.38,1.0],[.38,1.14]],n);for(const e of [-1,1])b.turn(st,x,e*.68,[[.30,.9],[.34,1.1],[.30,1.35],[.12,1.45],[0,1.46]],low?8:14)}
  const c=s*(X+1.88);b.slab(blue,c,4.05,0,3.0,.5,.34);b.slab(g,c,4.34,0,3.0,.07,.38);b.slab(red,c,4.62,0,3.0,.5,.30);roof(c-2.15,c+2.15,5.45,.95,1.35)})
 b.slab(blue,0,5.38,0,2*X+.8,.52,.38);b.slab(g,0,5.68,0,2*X+.8,.07,.42);b.slab(red,0,6.22,0,2*X+.7,1.0,.30);both(b,f=>{f.box(g,-1.85,1.85,5.80,6.66,.16,.22,'k');k.title(f,-1.75,1.75,5.86,6.60,.225,0x1f2b34,0xe9c668,'700');for(const s of [-1,1])for(let i=0;i<3;i++)f.box(i%2?blue:g,s*(2.6+i*.75)-.28,s*(2.6+i*.75)+.28,5.95,6.5,.15,.18,'k')});roof(-X-1.2,X+1.2,7.35,1.25,1.65)
}
// Two green columns a side, a lattice arch and a fan of glass. Dublin, Paris.
const ironFan=(c:number,glass:boolean,brick?:number):Make=>k=>{const {b,low}=k,ir=S_(c),lt=S_(new T.Color(c).lerp(new T.Color(0xf4f1e4),.35).getHex()),g=gold(),st=K_(0xcfc8b8),n=low?8:14,foot=brick===undefined?1.08:1.5
 sides(s=>{for(const u of [.32,1.32])for(const v of [-.42,.42]){const x=s*(X+u);if(brick!==undefined)b.slab(paint('brick',brick),x,.72,v,.72,1.44,.62,'b');else b.slab(st,x,.5,v,.66,1.0,.6,'b');b.slab(st,x,brick!==undefined?1.5:1.05,v,.80,.14,.7);b.turn(ir,x,v,[[.22,foot],[.24,foot+.12],[.15,foot+.25],[.13,2.2],[.115,4.5],[.17,4.6],[.13,4.66],[.24,4.95],[.24,5.02]],n)}
  b.slab(ir,s*(X+.82),5.12,0,1.55,.2,1.3);b.slab(lt,s*(X+.82),5.3,0,1.7,.16,1.44);if(!low)for(const v of [-.42,.42])for(let i=0;i<4;i++)b.pipe(g,Array.from({length:7},(_,j)=>{const a=j*PI/3;return [s*(X+.82)+.17*cos(a),2.6+i*.5+.17*sin(a),v] as P3}),.014,4)
  b.turn(ir,s*(X+.82),0,[[.30,5.38],[.12,5.5],[.10,5.8],[.26,6.0],[.28,6.2],[.12,6.45],[.04,6.8],[0,6.85]],n)})
 const N=low?14:30,A=(t:number,r:number,z:number):P3=>[-(X+.4+r)*cos(PI*t),5.2+(1.9+r)*sin(PI*t),z];for(const z of [-.42,.42]){for(const r of [0,.55])for(let i=0;i<N;i++)b.bar(ir,A(i/N,r,z),A((i+1)/N,r,z),.07,.09,false);for(let i=0;i<N;i++)b.bar(lt,A(i/N,i%2?0:.55,z),A((i+1)/N,i%2?.55:0,z),.03,.05,false)}for(let i=0;i<=N;i+=2)b.bar(ir,A(i/N,.27,-.42),A(i/N,.27,.42),.05,.05,false)
 // The fan stands on a beam that carries the name.
 b.slab(ir,0,5.28,0,2*X+.8,.42,.30);const rays=low?7:13,G=paint('glass',0xa9c4c2);for(let i=0;i<=rays;i++){const t=i/rays,a=PI*t,p:P3=[-.9*cos(a),5.5+.55*sin(a),0];b.bar(ir,p,A(t,0,0),.05,.07,false);if(glass&&i<rays){const c_=PI*(i+1)/rays,q:P3=[-.9*cos(c_),5.5+.55*sin(c_),0];if(i%2===0)b.leaf(G,q,p,A(t,-.05,0),A((i+1)/rays,-.05,0))}}for(let i=0;i<N;i++)b.bar(ir,[-.9*cos(PI*i/N),5.5+.55*sin(PI*i/N),0],[-.9*cos(PI*(i+1)/N),5.5+.55*sin(PI*(i+1)/N),0],.06,.08,false)
 both(b,f=>{f.box(ir,-3.0,3.0,5.10,5.72,.15,.24,'k');k.title(f,-2.9,2.9,5.15,5.67,.245,c,0xf6efd8,'600')})
}
// Columns in pairs, an entablature, a pediment. London, and with a horse over it Chantilly.
const porch=(brick:boolean,horse:boolean):Make=>k=>{const {b,low}=k,st=K_(horse?0xdccba8:0xe9e4d6),lt=K_(horse?0xe8dabb:0xf3efe4),br=paint('brick',0x8d4a36),sl=paint('stone',0x5a626a)
 sides(s=>{const x=s*(X+1.0);b.slab(st,x,.3,0,2.2,.6,1.9,'b');if(brick)b.slab(br,x,2.9,.25,1.5,4.6,.7,'b');else stones(b,[st,lt],x,.25,1.5,.7,.6,5.2,.46);for(const u of [-.52,.52])column(b,lt,x+u,.6,-.52,4.6,.24,low);for(const u of [-.52,.52])column(b,lt,x+u,.6,.86,4.6,.24,low)
  if(!horse){b.slab(P.dark(),x,7.35,0,.08,.08,.08);b.slab(lt,x,6.9,0,.9,.7,.9,'b');urn(b,lt,x,7.25,0,.75,low)}else b.slab(st,x,6.62,.05,1.0,.62,1.6,'b'),b.slab(lt,x,6.94,.05,1.16,.10,1.76),steed(b,lt,x,6.98,0,s>0?PI/2:-PI/2,.62,low,{calm:true})})
 b.slab(lt,0,5.42,0.16,2*X+4.2,.36,1.9);b.slab(st,0,5.86,.16,2*X+4.0,.54,1.76);b.slab(lt,0,6.22,.16,2*X+4.5,.20,2.24)
 both(b,f=>{const o=f.yaw?.72:1.04;k.title(f,-3.0,3.0,5.64,6.09,o+.01,horse?0xdccba8:0xe9e4d6,k.main,'600');if(!low)for(let i=0;i<40;i++){const u=-X-1.9+i*(2*X+3.8)/39;f.box(lt,u-.05,u+.05,6.0,6.12,o,o+.16,'k')}
  // Its gable, with a wreath of gilded lead.
  const y=6.32,w=X-.1,h=1.35;b.tri(st,f.at(-w,y,o-.1),f.at(w,y,o-.1),f.at(0,y+h,o-.1));for(const s of [-1,1])b.bar(lt,f.at(s*(w+.3),y+.06,o),f.at(0,y+h+.12,o),.4,.2);const n=low?10:20;b.pipe(gold(),Array.from({length:n+1},(_,i)=>f.at(.42*cos(2*PI*i/n),y+.52+.34*sin(2*PI*i/n),o-.04)),.05,5)})
 for(const s of [-1,1])courses(b,sl,s>0?[X+.25,6.34,1.1]:[-X-.25,6.34,-.8],s>0?[X+.25,6.34,-.8]:[-X-.25,6.34,1.1],s>0?[0,7.75,-.8]:[0,7.75,1.1],s>0?[0,7.75,1.1]:[0,7.75,-.8],.4)
}
// Two brick towers with copper caps and a timber walk between. Stockholm.
const castle:Make=k=>{const {b,low}=k,br=paint('brick',0x7b4638),st=K_(0xb9ae9c),cu=paint('zinc',0x6fa58c),w=T_(0x5a4030),yel=T_(k.second),bl=T_(k.main),n=low?8:16
 sides(s=>{const x=s*(X+1.05);b.turn(st,x,0,[[1.12,0],[1.12,.5],[1.05,.6]],n);b.turn(br,x,0,[[1.04,.6],[1.02,6.6]],n);b.turn(st,x,0,[[1.03,3.3],[1.10,3.36],[1.03,3.44]],n);for(let i=0;i<10;i++){const a=i*PI/5;b.slab(br,x+1.05*cos(a),6.85,1.05*sin(a),.36,.55,.36)}b.turn(br,x,0,[[1.03,6.3],[1.22,6.55],[1.22,6.62]],n);b.turn(cu,x,0,[[1.0,6.7],[1.12,6.95],[.85,7.6],[.4,8.6],[.08,9.4],[0,9.42]],n);ball(b,gold(),x,9.52,0,.13,8)
  for(const f of [new Face(b,x,0,0,0),new Face(b,x,0,0,PI)]){f.box(st,-.30,.30,1.6,2.9,.94,1.08,'k');f.box(P.dark(),-.2,.2,1.7,2.8,1.08,1.09,'k');for(const e of [-1,1])f.box(e>0?bl:yel,e*.42-.12,e*.42+.12,1.66,2.84,1.0,1.10,'k')}})
 b.slab(w,0,5.24,0,2*X+.6,.30,1.7,'',[1,0,0]);for(const z of [-.72,.72])b.slab(w,0,6.35,z,2*X+.6,.16,.14);for(let i=0;i<=8;i++){const x=-X+i*X/4;for(const z of [-.72,.72])b.slab(w,x,5.9,z,.12,1.1,.12);for(const z of [-.85,.85])bracket(b,w,[x,4.99+.1,z],[x+.01,5.1,z],.02,3)}
 both(b,f=>{f.box(bl,-X+.1,X-.1,5.42,6.22,.66,.74,'k');k.title(f,-3.6,3.6,5.48,6.16,.745,k.main,k.second,'700')});for(const e of [-1,1])courses(b,[0x7a3f30,0x6d3628].map(c=>paint('brick',c)),e>0?[-X-.1,6.42,1.05]:[X+.1,6.42,-1.05],e>0?[X+.1,6.42,1.05]:[-X-.1,6.42,-1.05],e>0?[X+.1,7.2,0]:[-X-.1,7.2,0],e>0?[-X-.1,7.2,0]:[X+.1,7.2,0],.3,w)
}
// A deep gable of larch with carved boards, shingles, bells under the beam. St. Gallen.
const chalet:Make=k=>{const {b,low}=k,w=T_(0xa9794a),dk=T_(0x7d5532),red=T_(k.main),wh=T_(0xf3ead6),sh=[0x8d7458,0x7f684e,0x9a8064].map(T_),st=K_(0x9a958a),br=gold()
 sides(s=>{const x=s*(X+.7);stones(b,[st,K_(0x8b867b),K_(0xaaa498)],x,0,1.5,1.5,0,1.5,.36);for(const u of [-.42,.42])for(const v of [-.42,.42])b.slab(w,x+u,3.5,v,.26,4.1,.26,'b',[0,1,0]);for(const v of [-.42,.42]){b.bar(w,[x-.42,1.7,v],[x+.42,3.4,v],.12,.16);b.bar(w,[x+.42,1.7,v],[x-.42,3.4,v],.12,.16);b.slab(w,x,3.5,v,1.1,.2,.16)}for(const v of [-.42,.42])b.bar(w,[x-s*.4,4.0,v],[x-s*1.5,5.3,v],.18,.2)})
 b.slab(dk,0,5.42,0,2*X+3.0,.34,1.3,'',[1,0,0]);both(b,f=>{f.box(red,-X-.9,X+.9,5.62,6.36,.55,.62,'k');k.title(f,-3.3,3.3,5.68,6.30,.63,k.main,0xf3ead6,'700');gable(f,{u0:-X-1.3,u1:X+1.3,v:6.4,rise:2.25,deep:.05,over:.62,tiles:sh,trim:wh,wall:w,step:.26});f.valance(wh,-X-1.2,X+1.2,6.52,.68,.34,.26,low)
  const m=low?8:14;b.pipe(red,Array.from({length:m+1},(_,i)=>f.at(.46*cos(2*PI*i/m),7.35+.46*sin(2*PI*i/m),.08)),.06,5);f.box(wh,-.09,.09,7.07,7.63,.05,.12,'k');f.box(wh,-.28,.28,7.26,7.44,.05,.12,'k')})
 for(let i=0;i<5;i++){const x=(i-2)*1.7,s=.16+.05*(2-abs(i-2));b.turn(br,x,-.95,[[s,5.30-s*1.5],[s*.95,5.32-s*1.3],[s*.72,5.38-s*.5],[s*.4,5.40],[0,5.42]],low?8:14);b.slab(dk,x,5.42,-.8,.08,.12,.5)}
}
// Two brick gables of a warehouse with a hoist, a girder between. Hamburg.
const warehouse:Make=k=>{const {b,low}=k,br=paint('brick',0x8a4432),dk=paint('brick',0x6a3226),st=K_(0xd9cfbc),gr=T_(0x2f4f3a),cu=paint('zinc',0x6fa58c)
 sides(s=>{const x=s*(X+1.15);b.slab(st,x,.25,0,2.4,.5,1.7,'b');b.slab(br,x,3.3,0,2.2,5.6,1.5,'b');for(const y of [2.3,4.4,6.05])b.slab(st,x,y,0,2.3,.12,1.6);both(b,f=>{const u=x*(f.yaw?-1:1),o=.75;for(let i=0;i<5;i++){const w=1.1-i*.22;f.box(i%2?dk:br,u-w,u+w,6.1+i*.42,6.52+i*.42,-.02,o-.1,'k');for(const e of [-1,1])f.box(st,u+e*w-.13,u+e*w+.13,6.50+i*.42,6.58+i*.42,-.02,o-.06,'k')}
   f.box(gr,u-.46,u+.46,2.55,4.25,o,o+.06,'k');for(const e of [-1,1])f.box(st,u+e*.5-.05,u+e*.5+.05,2.5,4.3,o,o+.09,'k');for(const y of [2.95,3.85])f.box(P.dark(),u-.44,u+.44,y-.03,y+.03,o+.06,o+.09,'k');f.box(P.dark(),u-.26,u+.26,4.75,5.7,o,o+.03,'k');f.box(st,u-.32,u+.32,4.68,4.76,o,o+.1,'k');f.box(P.dark(),u-.03,u+.03,4.76,5.7,o+.03,o+.05,'k')
   b.bar(gr,f.at(u,7.2,o-.2),f.at(u,7.2,o+.9),.16,.22);b.pipe(P.dark(),[f.at(u,7.1,o+.75),f.at(u,6.5,o+.75)],.018,4);b.pipe(P.dark(),[f.at(u,6.5,o+.75),f.at(u+.1,6.4,o+.75),f.at(u,6.3,o+.75),f.at(u-.08,6.38,o+.75)],.03,5)});b.slab(cu,x,8.24,0,.6,.12,1.2)})
 b.slab(gr,0,5.75,0,2*X+.2,1.05,.18,'',[1,0,0]);for(const y of [5.2,6.3])b.slab(gr,0,y,0,2*X+.2,.12,.6);both(b,f=>{for(let i=0;i<=10;i++){const u=-X+.1+i*(2*X-.2)/10;if(abs(u)>3.3)f.box(gr,u-.03,u+.03,5.26,6.24,.09,.26,'k')}k.title(f,-3.1,3.1,5.32,6.18,.10,0x2f4f3a,0xf1eadb,'700')})
}
// Two masts with their yard, a sail furled on it, shrouds and signal flags. Monaco.
const yard:Make=k=>{const {b,low}=k,w=T_(0x8c4a26),wh=S_(0xf6f4ee),br=gold(),sail=paint('canvas',0xfaf6ea),red=paint('canvas',k.main),n=low?8:14
 sides(s=>{const x=s*(X+.35);b.slab(T_(0xc9a06a),x,.18,0,1.9,.36,1.9,'b');b.turn(br,x,0,[[.34,.36],[.36,.5],[.26,.62]],n);b.pipe(w,[[x,.3,0],[x,6.2,0]],.20,n,.15);b.pipe(wh,[[x,6.0,0],[x,9.6,0]],.13,n,.05);ball(b,br,x,9.65,0,.12,8);b.slab(wh,x,6.05,0,.9,.10,.9);
  for(const e of [-1,1]){b.pipe(P.zinc(),[[x+s*1.9,.3,e*.8],[x,6.1,0]],.018,4);b.pipe(P.zinc(),[[x+s*2.4,.3,e*.8],[x,6.1,0]],.018,4)}for(let i=1;i<(low?5:11);i++){const t=i/11;b.pipe(P.dark(),[[x+s*1.9*(1-t),.3+5.8*t,.8*(1-t)],[x+s*2.4*(1-t),.3+5.8*t,.8*(1-t)]],.014,4)}
  b.slab(T_(0xc9a06a),x+s*2.15,.22,0,.8,.44,2.0,'b');b.pipe(br,[[x,1.3,-.3],[x-.12,1.3,-.34],[x+.12,1.3,-.34]],.03,5)})
 b.pipe(w,[[-X-1.6,6.35,0],[0,6.42,0],[X+1.6,6.35,0]],.14,n,.14,true);const N=low?12:26;for(let i=0;i<N;i++){const a=-X+.4+i*(2*X-.8)/N,c=a+(2*X-.8)/N,r=(t:number)=>.24+.05*sin(t*3.1)+.03*sin(t*7);b.pipe(sail,[[a,6.72,0],[(a+c)/2,6.74,0],[c,6.72,0]],r(a),low?6:10,r(c));}for(let i=0;i<7;i++){const x=(i-3)*1.35;b.pipe(P.pale(),Array.from({length:7},(_,j)=>{const a=j*PI/3;return [x,6.70+.33*cos(a),.33*sin(a)] as P3}),.02,4)}
 b.slab(T_(k.main),0,5.55,0,6.2,.84,.12,'',[1,0,0]);for(const s of [-1,1]){b.pipe(P.dark(),[[s*2.7,5.95,0],[s*2.7,6.3,0]],.025,5);b.slab(br,s*3.1,5.55,0,.08,.9,.16)}both(b,f=>k.title(f,-2.95,2.95,5.18,5.92,.065,k.main,0xf8f4ec,'600'))
 for(const s of [-1,1])for(let i=0;i<8;i++){const t=(i+.5)/8,x=s*(X+.35)*(1-t),y=9.3-1.7*t-.5*sin(PI*t),c=[red,sail,paint('canvas',0x2c4f8a),paint('canvas',0xe9b53a)][i%4];b.leaf(c,[x-.18,y-.42,0],[x+.18,y-.42,0],[x+.18,y,0],[x-.18,y,0]);if(i<7){const q=(i+1.5)/8;b.pipe(P.dark(),[[x,y,0],[s*(X+.35)*(1-q),9.3-1.7*q-.5*sin(PI*q),0]],.01,3)}}
}
// Striped bathing tents to the left and right, an arch of white boards. La Baule.
const tents:Make=k=>{const {b,low}=k,wh=T_(0xfaf7ee),bl=paint('canvas',k.main),li=paint('canvas',0xfaf6ea),w=T_(0xc9b592),n=low?8:16
 sides(s=>{const x=s*(X+1.35),R=1.25;b.turn(w,x,0,[[1.45,0],[1.45,.2],[0,.22]],n);for(let i=0;i<n;i++){const m=i%2?bl:li,a=2*PI*i/n,c=2*PI*(i+1)/n;b.turn(m,x,0,[[R*.98,.22],[R,1.2],[R*.96,3.3]],1,[0,1,0],undefined,a,c);b.turn(m,x,0,[[R+.18,3.24],[R*.62,4.0],[R*.24,4.9],[.03,5.9]],1,[0,1,0],undefined,a,c);b.turn(i%2?li:bl,x,0,[[R+.16,2.92+.1*(i%2)],[R+.18,3.26]],1,[0,1,0],undefined,a,c)}b.pipe(wh,[[x,5.7,0],[x,7.6,0]],.04,6);ball(b,gold(),x,7.65,0,.09,8);b.leaf(bl,[x,6.9,0],[x+1.2,7.2,.1],[x+1.2,7.25,.1],[x,7.5,0]);b.slab(P.dark(),x-s*.0,1.4,-R*.985,.9,2.3,.05)
  b.slab(wh,s*(X+.12),2.7,0,.24,5.4,.5,'b',[0,1,0]);for(let i=0;i<5;i++)b.slab(T_(k.main),s*(X+.12),.7+i*1.1,0,.26,.30,.52)})
 const N=low?12:24,A=(t:number,r:number):[number,number]=>[-(X+.2)*cos(PI*t),5.15+1.15*sin(PI*t)+r];both(b,f=>{for(let i=0;i<N;i++){const [a,y]=A(i/N,0),[c,z]=A((i+1)/N,0);b.quad(wh,f.at(a,y,.2),f.at(c,z,.2),f.at(c,z+1,.2),f.at(a,y+1,.2),f.way(1,0));b.bar(T_(k.main),f.at(a,y+1.02,.2),f.at(c,z+1.02,.2),.1,.1,false);b.bar(T_(k.main),f.at(a,y,.2),f.at(c,z,.2),.1,.1,false)}k.title(f,-2.0,2.0,6.35,7.1,.215,0xfaf7ee,k.main,'700')});for(let i=0;i<N;i++){const [a,y]=A(i/N,1),[c,z]=A((i+1)/N,1);b.quad(wh,[a,y,.2],[c,z,.2],[c,z,-.2],[a,y,-.2])}
}
// Chestnut poles and a roof of cane, vines and lamps. Saint-Tropez.
const cane:Make=k=>{const {b,low}=k,w=T_(0xb9a37e),reed=[0xc9b283,0xbda574,0xd4c094].map(T_),n=low?6:10
 sides(s=>{for(const u of [.25,1.75])for(const z of [-1.1,1.1])b.pipe(w,[[s*(X+u),0,z],[s*(X+u+.03),2.8,z],[s*(X+u),5.5,z]],.12,n,.10,true);for(const u of [.25,1.75])b.bar(w,[s*(X+u),3.9,-1.1],[s*(X+u),4.9,-.1],.09,.09)
  b.slab(R_(0xf6f1e4),s*(X+1.0),.55,0,1.9,1.1,2.6,'b');b.slab(paint('brick',0xc9794c),s*(X+1.0),1.13,0,2.05,.07,2.75)})
 for(const z of [-1.1,1.1])b.pipe(w,[[-X-2.3,5.45,z],[0,5.52,z],[X+2.3,5.45,z]],.11,n,.10,true);for(let i=0;i<=(low?10:20);i++){const x=-X-2.1+i*(2*X+4.2)/(low?10:20);b.pipe(w,[[x,5.62,-1.7],[x,5.62,1.7]],.055,5,.05,true)}const m=low?26:80;for(let i=0;i<m;i++){const z=-1.62+3.24*i/m,o=.12*((i*.618)%1);b.pipe(reed[i%3],[[-X-2.35+o,5.70,z],[X+2.25+o,5.70,z]],.03,4,.028)}
 b.slab(w,0,5.30,-1.24,5.4,.62,.06,'',[1,0,0]);b.slab(w,0,5.30,1.24,5.4,.62,.06,'',[1,0,0]);both(b,f=>k.title(f,-2.6,2.6,5.03,5.57,1.275,0xe9dcc0,0x1f74a8,'600'))
}
// A steel arch with its hangers between two pairs of stone pylons. Sydney.
const harbour:Make=k=>{const {b,low}=k,st=S_(0x5f7f8d),lt=S_(0x7a98a4),sa=[0xc2a47a,0xb89a70,0xccb088].map(K_),N=low?10:20,A=(t:number,r:number,z:number):P3=>[-(X+.1)*cos(PI*t)-0,5.2+(1.75+r*.7)*sin(PI*t)**.9+r*.5,z]
 sides(s=>{const x=s*(X+.85);stones(b,sa,x,0,1.6,1.7,0,6.7,.5,.018,.10);cap(b,sa[2],x,0,6.7,1.3,1.4);b.slab(sa[0],x,7.4,0,1.0,.7,1.1);both(b,f=>{const u=x*(f.yaw?-1:1);f.box(P.dark(),u-.14,u+.14,4.4,5.8,.70,.80,'k');f.box(P.dark(),u-.14,u+.14,2.2,3.4,.74,.82,'k')})})
 for(const z of [-.5,.5]){for(const r of [0,1])for(let i=0;i<N;i++)b.bar(st,A(i/N,r,z),A((i+1)/N,r,z),.12,.12,false);for(let i=0;i<=N;i++){b.bar(lt,A(i/N,0,z),A(i/N,1,z),.06,.06,false);if(i<N)b.bar(lt,A(i/N,i<N/2?1:0,z),A((i+1)/N,i<N/2?0:1,z),.05,.05,false);const p=A(i/N,0,z);if(p[1]>5.6)b.bar(lt,p,[p[0],5.3,z],.03,.03,false)}}for(let i=0;i<=N;i+=2)for(const r of [0,1])b.bar(lt,A(i/N,r,-.5),A(i/N,r,.5),.06,.06,false)
 b.slab(st,0,5.24,0,2*X+.3,.34,1.3,'',[1,0,0]);both(b,f=>{f.box(T_(k.second),-2.7,2.7,5.10,5.72,.65,.70,'k');k.title(f,-2.6,2.6,5.15,5.67,.705,0xe9c347,0x20262a,'700')})
}
// The lifting bridge of a canal, white with blue. Rotterdam.
const lifting:Make=k=>{const {b,low}=k,wh=T_(0xfbfaf4),bl=T_(k.main),or=T_(k.accent),br=paint('brick',0x8f4f3c),st=K_(0xc9c4b6)
 sides(s=>{const x=s*(X+.35);b.slab(br,s*(X+1.3),.6,0,2.4,1.2,2.4,'b');b.slab(st,s*(X+1.3),1.26,0,2.6,.14,2.6);b.slab(wh,x,3.9,0,.42,5.6,.46,'b',[0,1,0]);b.bar(wh,[x+s*.1,1.4,1.0],[x,4.2,.1],.22,.24);b.bar(wh,[x+s*1.9,1.4,0],[x+s*.1,4.8,0],.20,.22)
  // The balance beam over it, with a chain and a weight.
  b.bar(wh,[x,7.55,2.9],[x,6.35,-3.1],.26,.34);b.slab(bl,x,7.62,2.75,.6,.55,.8);b.pipe(P.dark(),[[x,6.35,-3.0],[x,5.2,-3.0]],.025,5);b.turn(P.dark(),x,-3.0,[[.05,5.05],[.09,5.12],[.05,5.2]],6);for(const y of [2.0,3.2,4.4])b.slab(bl,x,y,0,.45,.12,.49)})
 b.slab(wh,0,6.75,0,2*X+1.5,.40,.42,'',[1,0,0]);b.slab(wh,0,5.30,0,2*X+.9,.34,.40,'',[1,0,0]);for(const s of [-1,1]){b.bar(wh,[s*(X+.2),5.4,0],[s*2.4,6.6,0],.16,.2)}b.slab(bl,0,6.02,0,5.6,.92,.16,'',[1,0,0]);both(b,f=>{k.title(f,-2.65,2.65,5.64,6.40,.085,k.main,0xfbfaf4,'700');f.box(or,-2.8,2.8,6.50,6.56,.0,.14,'k')});b.slab(or,0,7.0,0,2*X+1.6,.10,.5)
}
// Striped posts like a beacon, nets, floats, a boat's keel for a beam. Falsterbo.
const beacon:Make=k=>{const {b,low}=k,wh=S_(0xf8f5ec),red=S_(k.main),dr=T_(0xb7ae9e),dk=P.dark(),n=low?10:22
 sides(s=>{const x=s*(X+.95);b.turn(K_(0xa8a49a),x,0,[[1.25,0],[1.2,.5],[1.05,.6]],n);for(let i=0;i<5;i++){const a=.95-.09*i,c=a-.09,y=.6+i*1.12;b.turn(i%2?wh:red,x,0,[[a,y],[c,y+1.12]],n)}b.turn(dk,x,0,[[.5,6.2],[.72,6.3],[.72,6.4],[.5,6.42]],n);for(let i=0;i<8;i++){const a=i*PI/4;b.pipe(dk,[[x+.68*cos(a),6.4,.68*sin(a)],[x+.68*cos(a),6.9,.68*sin(a)]],.018,4);b.pipe(dk,[[x+.36*cos(a),6.4,.36*sin(a)],[x+.36*cos(a),7.3,.36*sin(a)]],.02,4)}lamp(k.lamps,x,6.86,0,.44,.8,.44);b.turn(red,x,0,[[.52,7.28],[.48,7.36],[.10,7.85],[.06,8.1],[0,8.12]],n);for(const y of [6.9])b.turn(dk,x,0,[[.67,y],[.70,y+.02],[.67,y+.04]],n)})
 // The keel and ribs of a boat turned over the way.
 const K=(t:number):P3=>[-(X+.4)*cos(PI*t),5.35+1.0*sin(PI*t),0],N=low?10:18;for(let i=0;i<N;i++)b.bar(dr,K(i/N),K((i+1)/N),.34,.30,false);for(let i=2;i<N-1;i++){const p=K(i/N);for(const e of [-1,1])b.pipe(dr,[p,[p[0],p[1]-.16,e*.6],[p[0],p[1]-.62>5.05?p[1]-.62:5.05,e*.85]],.05,5,.04)}for(const e of [-1,1])for(const d of [.2,.5])for(let i=2;i<N-2;i++){const p=K(i/N),q=K((i+1)/N);b.bar(e*d>0?red:wh,[p[0],max(5.1,p[1]-d),e*(.6+d*.45)],[q[0],max(5.1,q[1]-d),e*(.6+d*.45)],.04,.22,false)}
 both(b,f=>{f.box(wh,-2.3,2.3,6.62,7.34,-.02,.10,'');k.title(f,-2.2,2.2,6.68,7.28,.105,0xfaf8f0,k.main,'700')});for(const s of [-1,1])b.slab(dr,s*1.7,6.5,0,.12,.4,.12)
}
// White towers under clay tiles and an arch between. Wellington.
const mission:Make=k=>{const {b,low}=k,wh=R_(0xf6f2e8),tr=K_(0xe2d6bb),ti=[0xb9653c,0xa85832,0xc67448].map(c=>paint('brick',c)),gr=T_(k.second)
 sides(s=>{const x=s*(X+1.15);b.slab(tr,x,.3,0,2.4,.6,2.2,'b');b.slab(wh,x,3.4,0,2.15,5.7,1.95,'b');b.slab(tr,x,6.3,0,2.4,.2,2.2);both(b,f=>{const u=x*(f.yaw?-1:1),o=.975;f.box(gr,u-.36,u+.36,1.9,3.9,o,o+.05,'k');for(const e of [-1,1])f.box(tr,u+e*.46-.09,u+e*.46+.09,1.7,4.0,o,o+.10,'k');f.box(tr,u-.62,u+.62,4.0,4.2,o,o+.14,'k');f.box(tr,u-.62,u+.62,1.62,1.78,o,o+.18,'k');});hip(new Face(b,x,0,0,0),{u0:-1.35,u1:1.35,o0:-1.25,o1:1.25,v:6.45,rise:1.35,tiles:ti,trim:gr,step:.24});b.turn(tr,x,0,[[.16,7.7],[.10,7.85],[.24,8.05],[.26,8.2],[.14,8.4],[0,8.5]],low?8:14)})
 // Three small arches with bells of light over the way.
 both(b,f=>arches(new Face(b,...f.at(0,0,.42),f.yaw),wh,{u0:-X-.1,u1:X+.1,n:5,v0:5.72,v1:7.05,w:1.05,spring:6.22,deep:.42,low}));b.slab(wh,0,5.38,0,2*X+.2,.70,.86);b.slab(tr,0,5.76,0,2*X+.2,.09,1.0);b.slab(tr,0,7.08,0,2*X+.2,.12,1.06);for(const e of [-1,1])courses(b,ti,e>0?[-X-.1,7.14,.7]:[X+.1,7.14,-.7],e>0?[X+.1,7.14,.7]:[-X-.1,7.14,-.7],e>0?[X+.1,7.55,0]:[-X-.1,7.55,0],e>0?[-X-.1,7.55,0]:[X+.1,7.55,0],.2)
 both(b,f=>k.title(f,-3.4,3.4,5.12,5.66,.435,0xf6f2e8,k.second,'600'))
}
// Whitewash, a band of ochre, a bell in the gable. Vejer.
const belfry:Make=k=>{const {b,low}=k,wh=R_(0xfcfaf3),oc=R_(0xd9a040),bl=T_(0x2a63a3),ti=[0xb9653c,0xa85832].map(c=>paint('brick',c)),ir=P.dark()
 sides(s=>{const x=s*(X+1.5);b.slab(wh,x,2.95,0,3.0,5.9,1.0,'b');b.slab(oc,x,.45,0,3.04,.9,1.04,'b');both(b,f=>{const u=x*(f.yaw?-1:1);f.box(bl,u-.42,u+.42,2.6,3.9,.50,.54,'k');for(const e of [-1,1])for(let i=0;i<5;i++)f.box(ir,u-.4+i*.2-.012,u-.4+i*.2+.012,2.55,4.0,.66,.684,e>0?'':'k');for(const y of [2.55,3.98])f.box(ir,u-.46,u+.46,y,y+.03,.52,.69,'k');f.box(oc,u-.62,u-.50,2.45,4.1,.50,.53,'k');f.box(oc,u+.50,u+.62,2.45,4.1,.50,.53,'k');for(let i=0;i<4;i++){const [px,,pz]=f.at(u-1.1+i*.74,0,.70),y=i%3?1.6:4.6;b.turn(ti[0],px,pz,[[.08,y],[.12,y+.2],[.13,y+.22]],low?6:10);b.turn(paint('timber',i%2?0xb8303a:0x4a6e36),px,pz,[[.10,y+.2],[.2,y+.34],[.14,y+.5],[0,y+.56]],low?6:9)}})
  courses(b,ti,[x-1.6,5.92,.68],[x+1.6,5.92,.68],[x+1.6,6.22,0],[x-1.6,6.22,0],.18);courses(b,ti,[x+1.6,5.92,-.68],[x-1.6,5.92,-.68],[x-1.6,6.22,0],[x+1.6,6.22,0],.18)
  b.slab(wh,s*(X+4.6),1.3,.1,3.4,2.6,.5,'b');b.slab(oc,s*(X+4.6),.35,.1,3.44,.7,.54,'b')})
 b.slab(wh,0,5.72,0,2*X+.1,1.3,.96);b.slab(oc,0,6.42,0,2*X+.1,.12,1.1)
 // The gable that carries the bell.
 for(const s of [-1,1]){b.slab(wh,s*.95,7.2,0,.7,1.5,.8,'b');b.slab(wh,s*1.75,6.8,0,.9,.7,.8,'b');ball(b,oc,s*1.75,7.4,0,.22,low?8:14)}b.slab(wh,0,8.15,0,2.6,.45,.8);b.slab(oc,0,8.42,0,2.8,.1,.95);both(b,f=>{b.tri(wh,f.at(-1.25,8.45,.38),f.at(1.25,8.45,.38),f.at(0,9.25,.38))});b.quad(wh,[1.25,8.45,.38],[1.25,8.45,-.38],[0,9.25,-.38],[0,9.25,.38]);b.quad(wh,[-1.25,8.45,-.38],[-1.25,8.45,.38],[0,9.25,.38],[0,9.25,-.38]);b.pipe(ir,[[0,9.2,0],[0,9.95,0]],.025,5);b.pipe(ir,[[-.2,9.7,0],[.2,9.7,0]],.02,5)
 b.turn(gold(),0,0,[[.42,6.72],[.38,6.85],[.27,7.3],[.16,7.55],[0,7.6]],low?10:18);b.bar(T_(0x5a3f2a),[-.62,7.68,0],[.62,7.68,0],.16,.16);both(b,f=>k.title(f,-3.6,3.6,5.32,6.18,.485,0xfcfaf3,0x2a63a3,'600'))
}
// Piers sheathed in painted tiles under white mouldings. Cascais.
const tiles_:Make=k=>{const {b,low}=k,wh=K_(0xf6f1e4),pal=R_(0xf7f3e8),ti=[0xb9653c,0xc67448].map(c=>paint('brick',c))
 const tile=(f:Face,u0:number,u1:number,v0:number,v1:number,o:number)=>{const q=k.print.face('azulejo',256,512,(c,w,h)=>{c.fillStyle='#f4f2ea';c.fillRect(0,0,w,h);const n=8,s=w/n;c.lineWidth=2;for(let j=0;j<h/s;j++)for(let i=0;i<n;i++){const x=(i+.5)*s,y=(j+.5)*s,edge=i===0||i===n-1||j===0||j===h/s-1;c.strokeStyle=c.fillStyle=edge?'#1f4a94':'#2f66b4';if(edge){c.fillRect(i*s+2,j*s+2,s-4,s-4);c.fillStyle='#e9b84a';c.beginPath();c.arc(x,y,s*.22,0,7);c.fill()}else{c.beginPath();for(let a=0;a<4;a++){c.moveTo(x,y);c.quadraticCurveTo(x+s*.45*cos(a*PI/2+.5),y+s*.45*sin(a*PI/2+.5),x+s*.5*cos(a*PI/2+PI/4),y+s*.5*sin(a*PI/2+PI/4));c.quadraticCurveTo(x+s*.45*cos(a*PI/2+1.05),y+s*.45*sin(a*PI/2+1.05),x,y)}c.fill();c.beginPath();c.arc(x,y,s*.12,0,7);c.fillStyle='#e9b84a';c.fill()}}c.strokeStyle='rgba(120,130,150,.45)';c.lineWidth=1;for(let i=0;i<=n;i++){c.beginPath();c.moveTo(i*s,0);c.lineTo(i*s,h);c.stroke()}for(let j=0;j<=h/s;j++){c.beginPath();c.moveTo(0,j*s);c.lineTo(w,j*s);c.stroke()}});k.print.quad(f.at(u0,v0,o),f.at(u1,v0,o),f.at(u1,v1,o),f.at(u0,v1,o),q)}
 sides(s=>{const x=s*(X+.95);b.slab(wh,x,.35,0,2.0,.7,1.8,'b');b.slab(pal,x,3.05,0,1.7,4.8,1.5,'b');for(const u of [-.78,.78])for(const v of [-.68,.68])b.slab(wh,x+u,3.05,v,.24,4.8,.24,'tb',[0,1,0]);for(let i=0;i<4;i++){const f=new Face(b,x,0,0,i*PI/2);tile(f,-(i%2?.56:.64),i%2?.56:.64,.95,3.6,i%2?.862:.762);f.box(wh,-(i%2?.6:.68),i%2?.6:.68,3.66,3.8,i%2?.85:.75,i%2?.95:.85,'k')}cap(b,wh,x,0,5.42,1.7,1.5);urn(b,wh,x,5.72,0,1.15,low)
  b.slab(pal,s*(X+3.5),1.05,.1,3.2,2.1,.5,'b');b.slab(wh,s*(X+3.5),2.16,.1,3.4,.14,.72);both(b,f=>tile(f,s*(f.yaw?-1:1)*(X+3.5)-1.45,s*(f.yaw?-1:1)*(X+3.5)+1.45,.5,1.85,f.yaw?.165:.365))})
 // A flat arch of white iron with the name on tiles.
 const N=low?10:22,A=(t:number,r:number):P3=>[-(X+.1)*cos(PI*t),5.25+.9*sin(PI*t)+r,0];for(const r of [0,.5])for(let i=0;i<N;i++)b.bar(P.dark(),A(i/N,r),A((i+1)/N,r),.06,.06,false);for(let i=0;i<=N;i++)b.bar(P.dark(),A(i/N,0),A(i/N,.5),.03,.03,false);b.slab(wh,0,6.35,0,4.4,1.0,.16);both(b,f=>k.title(f,-2.08,2.08,5.95,6.75,.085,0xf4f2ea,0x1f4a94,'700'))
}
// Columns clad in broken tile, a wave of mosaic across. Barcelona.
const mosaic:Make=k=>{const {b,low}=k,st=K_(0xcdb68e),cols=[0x1f7f95,0xe9b53a,0xf3efe4,0xc9432f,0x3f8f5a,0x2f5fa8].map(c=>paint('glass',c)),n=low?10:20,tess=(m:readonly M[],at:(u:number,v:number)=>P3,nu:number,nv:number,q:number)=>{for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const h=abs(sin(i*12.9+j*78.2+q)*43758.5)%1;b.quad(m[h<.42?0:h<.62?2:h<.76?1:h<.86?4:h<.94?5:3],at(i/nu,j/nv),at((i+1)/nu,j/nv),at((i+1)/nu,(j+1)/nv),at(i/nu,(j+1)/nv))}}
 sides(s=>{const x=s*(X+.85);b.turn(st,x,0,[[1.0,0],[1.0,.35],[.8,.5]],n);tess(cols,(u,v)=>{const a=2*PI*u,y=.5+5.0*v,r=.62+.10*sin(v*9)+.05*sin(a*3+v*5);return [x+r*sin(a),y,r*cos(a)]},n,low?10:24,s);b.turn(st,x,0,[[.66,5.5],[.95,5.8],[.95,5.92],[.5,6.0]],n);tess([cols[2],cols[1],cols[2],cols[3],cols[2],cols[0]],(u,v)=>{const a=2*PI*u,r=.72*sin(PI*(.12+.88*(1-v)))**.8;return [x+r*sin(a),6.0+1.7*v,r*cos(a)]},n,low?6:12,3+s);b.pipe(gold(),[[x,7.6,0],[x,8.4,0]],.035,6);for(const a of [0,PI/2])b.bar(gold(),[x-.22*cos(a),8.15,-.22*sin(a)],[x+.22*cos(a),8.15,.22*sin(a)],.06,.06)})
 const Y=(u:number)=>5.55+.32*sin((u-.5)*4*PI+PI/2)+.25,W=X+.5;both(b,f=>{tess(cols,(u,v)=>f.at((u-.5)*2*W,max(5.05,Y(u)-.52)+v*(Y(f.yaw?1-u:u)+.62-max(5.05,Y(u)-.52)),.36+.10*sin(PI*v)),low?26:58,low?3:7,f.yaw);k.title(f,-1.75,1.75,5.45,6.15,.52,0xf3efe4,0x1f5f78,'700');f.box(cols[2],-1.85,1.85,5.38,6.22,.40,.51,'k')});for(let i=0;i<(low?26:58);i++){const N=low?26:58,a=i/N,c=(i+1)/N;b.quad(cols[i%4?0:1],[(a-.5)*2*W,Y(a)+.62,.36],[(c-.5)*2*W,Y(c)+.62,.36],[(c-.5)*2*W,Y(c)+.62,-.36],[(a-.5)*2*W,Y(a)+.62,-.36]);b.quad(cols[2],[(a-.5)*2*W,max(5.05,Y(a)-.52),-.36],[(c-.5)*2*W,max(5.05,Y(c)-.52),-.36],[(c-.5)*2*W,max(5.05,Y(c)-.52),.36],[(a-.5)*2*W,max(5.05,Y(a)-.52),.36])}
}
// Fins and rounded corners in the colours of ice cream, tubes of light. Miami.
const deco:Make=k=>{const {b,low}=k,pk=R_(k.main),mi=R_(k.second),wh=R_(0xfbf7ee),n=low?8:18
 sides(s=>{const x=s*(X+1.0);b.turn(wh,x,0,[[1.1,0],[1.1,.4]],n);b.turn(pk,x,0,[[.95,.4],[.95,5.4]],n);for(const y of [1.6,3.2,4.8])b.turn(wh,x,0,[[.96,y-.09],[1.06,y-.07],[1.06,y+.07],[.96,y+.09]],n);b.turn(mi,x,0,[[1.15,5.4],[1.15,5.65],[.8,5.7],[.8,6.3]],n);b.turn(wh,x,0,[[.95,6.3],[.95,6.45],[.0,6.5]],n);
  for(const [u,h] of [[0,9.0],[.32,8.2],[-.32,8.2],[.6,7.5],[-.6,7.5]]){b.slab(u?mi:pk,x+u,(5.6+h)/2,0,.16,h-5.6,1.3-abs(u)*.7);lamp(k.lamps,x+u,(6.6+h)/2,-(.66-abs(u)*.35),.05,h-6.8,.04)}})
 b.slab(wh,0,5.62,0,2*X+.4,.94,.7);for(const y of [5.16,6.12])b.slab(mi,0,y,0,2*X+.4,.12,1.1);b.slab(pk,0,6.32,0,5.0,.28,.9);b.slab(wh,0,6.55,0,3.4,.2,.8);both(b,f=>{k.title(f,-3.6,3.6,5.26,5.98,.36,0xfbf7ee,0xd9607a,'700')});for(const z of [-.58,.58])for(const y of [5.16,6.12])lamp(k.lamps,0,y,z,2*X-.2,.04,.04)
}
// Two shells of white concrete that meet over the way like a wave. Rio.
const wave:Make=k=>{const {b,low}=k,wh=paint('concrete',0xf1eee6),un=R_(0xf7f4ec),dk=K_(0x24282a),gr=T_(k.accent)
 sides(s=>{const x=s*(X+1.4);b.turn(dk,x,0,[[1.0,0],[1.0,.22],[.7,.25]],low?10:20);b.turn(wh,x,0,[[.62,.2],[.34,1.4],[.30,3.0],[.55,4.6],[1.0,5.4]],low?10:20)
  const P_=(u:number,v:number):P3=>{const q=s*(X+4.2-(X+4.2)*u),h=5.35+1.9*sin(PI*min(1,u*1.0))**1.4*.75+.5*u,w=2.3*(1-.25*u);return [q,h+.16*(v-.5)**2*4,(v-.5)*w*2]};membrane(b,un,(u,v)=>s>0?P_(1-u,1-v):P_(u,1-v),low?10:22,4,true);membrane(b,wh,(u,v)=>{const p=s>0?P_(1-u,1-v):P_(u,1-v);return [p[0],p[1]+.16,p[2]]},low?10:22,4,true)
  for(const v of [0,1])for(let i=0;i<(low?10:22);i++){const N=low?10:22,p=P_(i/N,v),q=P_((i+1)/N,v);b.bar(wh,[p[0],p[1]+.08,p[2]],[q[0],q[1]+.08,q[2]],.08,.22,false)}})
 both(b,f=>{f.box(gr,-2.5,2.5,5.08,5.78,1.0,1.10,'');k.title(f,-2.42,2.42,5.14,5.72,1.105,k.accent,0xfaf8f0,'700');for(const s of [-1,1])b.bar(P.pale(),f.at(s*2.2,5.75,1.05),f.at(s*2.2,6.6,1.05),.04,.04)})
}
// Two marble columns that carry nothing but a beam and three palm leaves of stone. Athens.
const propylon:Make=k=>{const {b,low}=k,st=paint('stone',0xf1ede2),sh=paint('stone',0xe2dccb),bl=S_(k.main),g=gold()
 sides(s=>{const x=s*(X+.95);for(let i=0;i<3;i++)b.slab(i%2?sh:st,x,.10+i*.2,0,2.3-.24*i,.2,2.0-.24*i,'b');for(const u of [-.0]){column(b,st,x+u,.6,0,4.75,.42,low)}if(!low)for(let i=0;i<20;i++){const a=i*PI/10;b.bar(sh,[x+.425*cos(a),1.15,.425*sin(a)],[x+.355*cos(a),4.75,.355*sin(a)],.035,.03,false)}})
 b.slab(st,0,5.55,0,2*X+3.2,.40,1.1);b.slab(st,0,6.02,0,2*X+3.1,.54,1.0);both(b,f=>{for(let i=0;i<14;i++){const u=-X-1.4+i*(2*X+2.8)/13;if(abs(u)<3.2)continue;for(const e of [-.12,0,.12])f.box(bl,u+e-.045,u+e+.045,5.78,6.27,.5,.56,'k')}k.title(f,-3.0,3.0,5.80,6.24,.505,0xf1ede2,k.main,'600')});b.slab(sh,0,6.38,0,2*X+3.6,.18,1.5)
 for(const x of [-X-1.4,0,X+1.4]){for(let i=-3;i<=3;i++)b.bar(x?st:g,[x,6.5,0],[x+.16*i*(1.4-.05*i*i),6.5+.95-.07*i*i,0],.09,.12);b.slab(st,x,6.52,0,.6,.1,.4)}
}
// Paris is built in palais-gate.ts, by the craftsmen of the fences.
export const makes:Record<number,Make>={0:propylon,2:logs,3:ironFan(0x1b5a3f,true,0x8f4a38),4:oldPiers,5:()=>{},6:yard,7:screens,8:lightTunnel,9:porch(true,false),10:country,11:grille,12:porch(false,true),13:tents,14:warehouse,15:castle,16:chalet,17:lifting,18:beacon,19:mission,20:deco,21:rivets,22:painted_,23:wave,24:pailou,25:tileCap,26:harbour,27:rammed,28:cane,29:tiles_,30:belfry,31:mosaic}
// Flags beside the gate: where each stands and how high. Some places want none.
const three=(z=-.25,h=7.6):[number,number,number][]=>[-1,1].flatMap(s=>[0,1,2].map(i=>[s*(8.2+i*1.9),z,h] as [number,number,number])),pair=(x:number,h=8.4,z=.4):[number,number,number][]=>[[-x,z,h],[x,z,h]]
const flown:Record<number,[number,number,number][]>={0:three(),1:[-1,1].flatMap(s=>[0,1,2].map(i=>[s*(7.2+i*1.9),-.25,7.6] as [number,number,number])),2:pair(8.3,9),3:pair(8.2),4:[],5:[],6:[],7:pair(8.4,10),8:[],9:pair(8.6,9.5),10:pair(9.4,8),11:pair(8.4,10),12:three(.2,8.4),13:[],14:pair(8.6,9),15:pair(8.4,10),16:three(.4,8.2),17:three(.4,8),18:pair(8.2,9),19:three(.4,9),20:pair(8.6,9),21:pair(8.4,11),22:[],23:pair(10.6,9),24:[],25:[],26:three(.2,8.6),27:pair(12.6,8.5),28:pair(8.6,8),29:pair(10.4,9),30:pair(12.2,8.5),31:[-1,1].flatMap(s=>[0,1,2,3,4].map(i=>[s*(7.6+i*1.7),.3,8.8] as [number,number,number]))}
export const flags=(site:number)=>flown[site]??[]
