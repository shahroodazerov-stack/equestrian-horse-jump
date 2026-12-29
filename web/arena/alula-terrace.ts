// The terrace at AlFursan village, the only place to watch from: a deck of yellow pine as long as the ring, level with the head of the
// boards, and over it twenty-five cloths in three colours between black posts. From the front posts on it lies three steps higher. Behind it the hall, its front bent like a dune.
import {Color,type Mesh} from 'three'
import {group} from '../mesh'
import {glazing} from '../glazing'
import {deck,edge,front,hash,higher,kerb,planks,posts} from './alula-plan'
import type {Signs} from './alula-signs'
import {Body,type P3} from './body'
import {clear} from './parts'
import {Leaves} from './planters-leaves'
import {airy} from './real/airy'
import type {Stage} from './real/stage'
import {paint,settle} from './surfaces'

const {PI,sin,cos,max,min,round,floor,hypot,abs}=Math
const X0=edge+.12,Z0=-60.4,Z1=60
// Where the front of the hall stands at a place along the ring.
export const wall=(z:number)=>{for(let i=1;i<front.length;i++){const [x0,z0]=front[i-1],[x1,z1]=front[i];if(z<=z0&&z>=z1)return x0+(x1-x0)*(z0-z)/(z0-z1)}return z>front[0][1]?front[0][0]:front[front.length-1][0]}
const cloths={p:0xd3c4ab,b:0x8d7452,m:0x5a2526} as const
// What comes through each of them, as the photographs have it from below: honey, amber and brick.
const under:Record<keyof typeof cloths,[number,number,number]>={p:[.96,.74,.50],b:[1.12,1.0,.66],m:[2.1,2.2,1.8]}
// ---------------------------------------------------------------- the deck
function floorboards(b:Body,low:boolean){
 const pine=paint('timber',0xc79a58),dark=paint('render',0x2a1f14),w=low?4:.146,n=round((Z1-Z0)/w),gap=low?0:.0035
 // Boards of a hand's breadth, nailed down with a gap between them, each in three lengths, and every batch from another pack. Near the
 // ring the sun has bleached them. The grain of each runs its own way by a degree or so, for no two come from the same tree.
 for(let i=0;i<n;i++){const z0=Z0+(Z1-Z0)*i/n+gap,z1=Z0+(Z1-Z0)*(i+1)/n-gap,zm=(z0+z1)/2,back=wall(zm)+.1,row=floor(i/3)
  for(const [from,to,up] of [[X0,kerb,0],[kerb+.7,back,higher]] as const){const cuts=low?1:2;let x=from
   for(let j=0;j<cuts;j++){const x2=j===cuts-1?to:x+(to-from)*(.36+.28*hash(i%2+row*7,up*9)),k=(.84+.26*hash(row,j+2+up*9))*(.86+.28*hash(i*3,j+5+up*9)),g=(j||up?0:.16)*(.5+hash(row,8)*.5),y=deck+up+(low?0:.0025*(hash(i,j+9)-.5));b.hue=[k*(1+g*.2),k*(1+g*.7),k*(1+g*2)];b.quad(pine,[x,y,z1],[x2-(low?0:.004),y,z1],[x2-(low?0:.004),y,z0],[x,y,z0],[1,0,.05*(hash(i,j+3)-.5)]);x=x2}}}
 // The three steps: long planks, their edges worn pale.
 for(let i=0,m=low?6:26;i<m;i++){const z0=Z0+(Z1-Z0)*i/m,z1=Z0+(Z1-Z0)*(i+1)/m-(low?0:.006);for(let j=0;j<3;j++){const x=kerb+.35*j,y=deck+.15*j,k=.86+.26*hash(i,j+3);b.hue=[k*.92,k*.9,k*.86];b.quad(pine,[x,y,z0],[x,y,z1],[x,y+.15,z1],[x,y+.15,z0],[0,0,1]);if(j<2){b.hue=[k,k,k];b.quad(pine,[x,y+.15,z1],[x+.35,y+.15,z1],[x+.35,y+.15,z0],[x,y+.15,z0],[0,0,1])}}}
 b.hue=undefined
 if(!low)for(let z=Z0;z<Z1;z+=12){const e=min(Z1,z+12);b.quad(dark,[X0,deck-.022,e],[kerb,deck-.022,e],[kerb,deck-.022,z],[X0,deck-.022,z],[1,0,0]);b.quad(dark,[kerb+.7,deck+higher-.022,e],[wall(e),deck+higher-.022,e],[wall(z),deck+higher-.022,z],[kerb+.7,deck+higher-.022,z],[1,0,0])}
 // Its ends: joists behind boards, and steps down to the sand.
 for(const [z,e] of [[Z1,1],[Z0,-1]] as const){const x1=wall(z);for(let i=0;i<(low?1:8);i++){const m=low?1:8,y0=deck*i/m,y1=deck*(i+1)/m-.012,k=.8+.3*hash(i,z);b.hue=[k,k,k];e>0?b.quad(pine,[X0,y0,z],[x1,y0,z],[x1,y1,z],[X0,y1,z]):b.quad(pine,[x1,y0,z],[X0,y0,z],[X0,y1,z],[x1,y1,z])}b.hue=undefined;for(let j=0;j<3;j++){const x0=kerb+.35*j,y0=deck+.15*j,y1=y0+.15;e>0?b.quad(pine,[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]):b.quad(pine,[x1,y0,z],[x0,y0,z],[x0,y1,z],[x1,y1,z])}
  for(let i=0;i<9;i++)b.slab(pine,e>0?26.4:25.8,deck*(1-(i+1)/10)/2,z+e*(.17+.32*i),3.4,deck*(1-(i+1)/10),.33,'b')
  for(const dx of [-1.8,1.8]){const x=(e>0?26.4:25.8)+dx;b.pipe(paint('timber',0xb48848),[[x,deck+.95,z],[x,.95,z+e*3]],.035,low?4:7);for(const t of [0,.5,1])b.pipe(paint('timber',0xb48848),[[x,deck*(1-t),z+e*3*t],[x,deck*(1-t)+1,z+e*3*t]],.045,low?4:7)}}
}
// ---------------------------------------------------------------- the edge
function balustrade(s:Stage,b:Body,g:ReturnType<typeof group>){
 const {low}=s,round_=paint('timber',0xc08f4a),rope=paint('canvas',0xcdb68c),clamp=paint('steel',0x8c8f90),x=X0+.17,n=low?30:62
 for(let i=0;i<=n;i++){const z=Z0+.3+(Z1-Z0-.6)*i/n,k=.8+.35*hash(i,2);
  if(i%2===0||low){b.hue=[k,k,k];b.pipe(round_,[[x+.34,deck,z],[x+.34+.012*(hash(i,4)-.5),deck+1.16+.05*hash(i,1),z]],.062,low?5:8,.056,true);b.hue=undefined
   // Rope from post to post, wound once round each.
   if(!low&&i<n){const z2=Z0+.3+(Z1-Z0-.6)*(i+2)/n;for(const [y,d] of [[1.02,.13],[.62,.16]] as const)b.pipe(rope,[0,.25,.5,.75,1].map(t=>[x+.34,deck+y-d*4*t*(1-t)*(.6+.6*hash(i,y*9)),z+(z2-z)*t] as P3),.014,3)}}
  if(i<n){const z2=Z0+.3+(Z1-Z0-.6)*(i+1)/n,l=z2-z-.05;if(low&&i%1)continue;clear(g,x,deck+.56,(z+z2)/2,l,1.06,PI/2);if(!low)for(const q of [z+.35,z2-.35])b.slab(clamp,x,deck+.04,q,.035,.08,.05,'b')}}
}
// ---------------------------------------------------------------- posts and cloths
// How much a point of a sail gives in the wind: nothing at the four ropes, half at the hem, all of it in the middle. The place on the
// cloth is found again from the ground plan.
const yields=(f:(u:number,v:number)=>P3)=>(x:number,y:number,z:number)=>{
 let u=.5,v=.5;for(let k=0;k<7;k++){const p=f(u,v),e=.01,a=f(u+e,v),b=f(u,v+e),ax=(a[0]-p[0])/e,az=(a[2]-p[2])/e,bx=(b[0]-p[0])/e,bz=(b[2]-p[2])/e,d=ax*bz-az*bx;if(abs(d)<1e-6)return 0;const dx=x-p[0],dz=z-p[2];u=min(1.2,max(-.2,u+(dx*bz-dz*bx)/d));v=min(1.2,max(-.2,v+(ax*dz-az*dx)/d))}
 const p=f(u,v);if(u<-.03||u>1.03||v<-.03||v>1.03||hypot(p[0]-x,p[2]-z)>.12||abs(p[1]-y)>.12)return 0
 const a=max(0,4*u*(1-u)),b=max(0,4*v*(1-v));return min(1,.42*(a+b)*(1-.5*a*b)+.62*a*b)
}
function shade(b:Body,sails:Body,low:boolean,gives:((x:number,y:number,z:number)=>number)[]){
 const {all,hung}=posts(),steel=paint('steel',0x1d1c1c),wire=paint('zinc',0x8d8f8f)
 for(const p of all){const y=planks(p.x);b.pipe(steel,[[p.x,y,p.z],[p.x,deck+p.h,p.z]],.105,low?5:9,.105,true);if(!low){b.slab(steel,p.x,y+.012,p.z,.42,.024,.42,'b');b.slab(steel,p.x,deck+p.h-.10,p.z,.25,.05,.25,'')}}
 // Two wires over everything, from head to head along the front and across.
 if(!low)for(const p of all)for(const o of all)if(p!==o&&(abs(p.x-o.x)<1&&o.z<p.z&&!all.some(m=>abs(m.x-p.x)<1&&m.z<p.z&&m.z>o.z)||p.x<30&&o.x>30&&o.x<35&&abs(p.z-o.z)<1.5))b.pipe(wire,[0,.25,.5,.75,1].map(t=>[p.x+(o.x-p.x)*t,deck+p.h-.05+(o.h-p.h)*t-.012*4*t*(1-t)*hypot(p.x-o.x,p.z-o.z),p.z+(o.z-p.z)*t] as P3),.009,3)
 // Towards the ring both corners hang from the head of a post. Behind, every other one is let down, so the rain runs off and the low sun
 // stays out, and none of them hangs level.
 for(const [i,{k,at}] of hung.entries()){
  const own=hash(i,3),wide=abs(at[0].z-at[1].z),deep_=abs(at[3].x-at[0].x),drop=(j:number)=>j<2&&at[0].x<30?.10+.30*hash(i,j+5):j<2?.22+.5*hash(i,j+5)+((i+j)%2?.35:0):(i+j)%2?.5+.6*hash(i,j+7):.18+.3*hash(j,i)
  const C=at.map((p,j)=>{const y=deck+p.to.h-drop(j);return {tie:[p.to.x,min(deck+p.to.h-.08,y+.12),p.to.z] as P3,p:[p.x,y,p.z] as P3}}),P=C.map(c=>c.p)
  for(const c of C)b.pipe(wire,[c.tie,c.p],.012,3)
  // They are not pulled tight: a hem of fifteen metres hangs more than a metre deep, and the middle a little lower still.
  const n=low?4:9,m=paint('canvas',cloths[k]),lit=under[k],su=min(1.2,.066*wide)*(.85+.35*own),sv=min(.7,.050*deep_)*(.8+.5*hash(i,8)),belly=.04*min(wide,deep_)
  // u along the ring, v away from it. The hems are cut hollow.
  const f=(u:number,v:number):P3=>{const cu=.045*sin(PI*v)*(1-2*u),cv=.045*sin(PI*u)*(1-2*v),U=u+cu,V=v+cv,q=(a:number)=>P[0][a]*(1-U)*(1-V)+P[1][a]*U*(1-V)+P[2][a]*U*V+P[3][a]*(1-U)*V;return [q(0),q(1)-su*4*u*(1-u)-sv*4*v*(1-v)-belly*16*u*(1-u)*v*(1-v)+(low?0:.03*sin(u*9+own*20)*sin(v*7+own*9)),q(2)]}
  const nrm=(u:number,v:number):P3=>{const e=.02,a=f(min(1,u+e),v),c=f(max(0,u-e),v),d=f(u,min(1,v+e)),g=f(u,max(0,v-e)),p=[a[0]-c[0],a[1]-c[1],a[2]-c[2]],q=[d[0]-g[0],d[1]-g[1],d[2]-g[2]],r=[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]],l=hypot(...r)*(r[1]<0?-1:1);return [r[0]/l,r[1]/l,r[2]/l]}
  const neg=(v:P3):P3=>[-v[0],-v[1],-v[2]],lay:P3=[0,0,1]
  for(let i_=0;i_<n;i_++)for(let j=0;j<n;j++){const u0=i_/n,u1=(i_+1)/n,v0=j/n,v1=(j+1)/n,A=f(u0,v0),B=f(u1,v0),D=f(u1,v1),E=f(u0,v1),nA=nrm(u0,v0),nB=nrm(u1,v0),nD=nrm(u1,v1),nE=nrm(u0,v1),up=(B[2]-A[2])*(E[0]-A[0])-(B[0]-A[0])*(E[2]-A[2])>0
   // Over it the sun, under it what comes through the weave.
   const tri=(a:P3,c:P3,d:P3,na:P3,nc:P3,nd:P3)=>{sails.hue=undefined;sails.tri(m,a,c,d,lay,na,nc,nd);sails.hue=lit;sails.tri(m,a,d,c,lay,neg(na),neg(nd),neg(nc))}
   if(up){tri(A,B,D,nA,nB,nD);tri(A,D,E,nA,nD,nE)}else{tri(A,D,B,nA,nD,nB);tri(A,E,D,nA,nE,nD)}}
  sails.hue=undefined
  // A rope along the hem, and the seam of the two widths it is sewn from.
  if(!low)for(const h of [[[0,0],[1,0]],[[0,1],[1,1]],[[0,0],[0,1]],[[1,0],[1,1]]])sails.pipe(m,[0,.125,.25,.375,.5,.625,.75,.875,1].map(t=>f(h[0][0]+(h[1][0]-h[0][0])*t,h[0][1]+(h[1][1]-h[0][1])*t)),.022,3)
 gives.push(yields(f))
 }
 return all
}
// ---------------------------------------------------------------- what stands on it
const teal=[0x2c5f6b,0x3c7480,0x8a9a8c,0x28505e] as const
// A low chair of ash with two cushions, as they stand in rows along the edge.
function easy(b:Body,x:number,z:number,yaw:number,seed:number,low:boolean){
 const c=cos(yaw),n=sin(yaw),up=planks(x),at=(u:number,y:number,v:number):P3=>[x+u*c+v*n,up+y,z-u*n+v*c],ash=paint('timber',0xb98d58),pad=paint('canvas',0xe9e3d6),k=.9+.12*hash(seed,1)
 const block=(m:Parameters<Body['quad']>[0],u0:number,u1:number,y0:number,y1:number,v0:number,v1:number,lean=0)=>{const p=(u:number,y:number,v:number)=>at(u,y,v+lean*(y-y0)),[A,B,C,D]=[p(u0,y1,v1),p(u1,y1,v1),p(u1,y1,v0),p(u0,y1,v0)];b.quad(m,A,B,C,D);b.quad(m,p(u0,y0,v1),p(u1,y0,v1),B,A);b.quad(m,p(u1,y0,v0),p(u0,y0,v0),D,C);b.quad(m,p(u1,y0,v1),p(u1,y0,v0),C,B);b.quad(m,p(u0,y0,v0),p(u0,y0,v1),A,D)}
 b.hue=[k,k,k];block(pad,-.33,.33,.33,.47,-.30,.34);block(pad,-.33,.33,.45,.86,-.40,-.26,-.22);b.hue=undefined
 if(low)return
 for(const u of [-.37,.37]){b.bar(ash,at(u,0,.34),at(u,.60,.34),.045,.05,false);b.bar(ash,at(u,0,-.36),at(u,.84,-.48),.045,.05,false);b.bar(ash,at(u,.60,.40),at(u,.60,-.42),.07,.035)}b.bar(ash,at(-.37,.28,.33),at(.37,.28,.33),.04,.06,false);b.bar(ash,at(-.37,.82,-.47),at(.37,.82,-.47),.04,.05,false)
 if(hash(seed,3)>.25){const m=paint('canvas',teal[floor(hash(seed,4)*4)]),t=.2+.5*(hash(seed,5)-.5),w=.21,o=(a:number,v:number):P3=>at(w*cos(a+t),.67+w*sin(a+t),v-.22*(w*sin(a+t)));const q=[0,1,2,3].map(i=>PI/2*i+PI/4),F=q.map(a=>o(a,-.20)),mid=at(0,.68,-.11);for(let i=0;i<4;i++)b.tri(m,F[i],F[(i+1)%4],mid)}
}
// Dry grass in a box between the chairs.
function plume(b:Body,l:Leaves,x:number,z:number,seed:number,low:boolean,y0=planks(x)){
 b.slab(paint('timber',0x7a5a36),x,y0+.21,z,.5,.42,1.05,'b')
 // Pampas: soft heads on thin stalks that lean out to all sides, over a tuft of dry blades.
 for(let i=0,n=low?4:10;i<n;i++){const u=x+.30*(hash(i,seed)-.5),v=z+.86*(hash(seed,i)-.5),h=(.50+.42*hash(i*3,seed)),k=.86+.26*hash(i,9),a=hash(i,7)*6.28,p=.08+.34*hash(i,seed+2);l.card('plume',u,y0+.36,v,.26+.12*hash(i,4),h+.28,{yaw:a,pitch:p,bend:.12*h,sway:.6,tint:new Color(1.06*k,.92*k,.70*k)});if(i%2)l.tuft('plume',u,y0+.32,v,.30,.30+.22*hash(i,5),2,{sway:.4,tint:new Color(.80*k,.64*k,.42*k)})}
}
function furnish(s:Stage,b:Body,l:Leaves,q:Signs,posts_:{x:number,z:number}[]){
 const {low}=s,wood=paint('timber',0xa9743a),dark=paint('steel',0x1e1f21),free=(x:number,z:number,r=.55)=>posts_.every(p=>hypot(p.x-x,p.z-z)>r),yaw=-PI/2
 const sit=(x:number,z:number,turn:number,seed:number)=>s.guests.push({x:x-.02,y:planks(x)-.02,z,yaw:turn,size:.94+.1*hash(seed,2),width:.95,kind:floor(hash(seed,3)*8),shirt:floor(hash(seed,4)*3),phase:hash(seed,5)*6.28,lean:0,shade:.9,row:0,seated:true})
 const stand=(x:number,z:number,turn:number,seed:number)=>s.guests.push({x,y:planks(x),z,yaw:turn,size:.93+.13*hash(seed,2),width:.9+.15*hash(seed,6),kind:floor(hash(seed,3)*8),shirt:floor(hash(seed,4)*3),phase:hash(seed,5)*6.28,lean:0,shade:.62+.34*hash(seed,11),row:0})
 // Towards both ends: rows of chairs, two by two with a low table, boxes of grass between the rows.
 let k=0;for(const [z0,z1,rows] of [[57,26,4],[-41,-57,3]] as const)for(let r=0;r<rows;r++){const x=25.2+r*2.55;for(let z=z0;z>z1;z-=.86){k++;if(hash(floor(z/3.44),r)>.86||!free(x,z)||low&&k%3)continue;const w=yaw+.16*(hash(k,1)-.5);if((k+r)%5===4){b.slab(wood,x-.1,planks(x)+.2,z,.5,.4,.5,'b');continue}easy(b,x,z,w,k,low);if(hash(k,7)<(r?.40:.62))sit(x+.06,z,w,k)}if(r<rows-1)for(let z=z0-2;z>z1+1;z-=4.3)if(free(x+1.25,z+hash(r,z),.8)&&hash(z,r)>.2)plume(b,l,x+1.25,z+hash(r,z),r*31+z,low)}
 // The middle: knots of people at the edge, half turned to each other, with gaps between them, and high tables behind.
 let m=0;for(const [row,x,pitch] of [[0,23.15,.60],[1,23.85,.86],[2,24.7,1.5]] as const)for(let z=24.5;z>-39;z-=pitch*(.75+.6*hash(m,row))){m++;const full=row?.74:.92;if(hash(floor((z+100)/2.7),row)<(row?.18:.22)||hash(m,row+5)>full||abs(z+8+6*row)<1.1)continue;stand(x+.42*(hash(m,2)-.4),z,yaw+(hash(m,8)-.5)*(hash(m,12)<.35?2.6:.8),m*7+row)}
 for(let i=0;i<13;i++){const x=i%2?30.6+3.6*hash(i,1):26.2+1.7*hash(i,1),deck=planks(x),z=22-4.7*i+1.4*hash(i,3);if(!free(x,z,.9))continue;b.pipe(dark,[[x,deck,z],[x,deck+1.06,z]],.03,low?4:6);b.turn(wood,x,z,[[.36,deck+1.06],[.36,deck+1.1],[0,deck+1.1]],low?8:14);b.turn(dark,x,z,[[.24,deck],[.24,deck+.02],[0,deck+.03]],low?6:12);for(let j=0;j<2+floor(hash(i,5)*3);j++){const a=hash(i,6)*6.28+j*1.75;stand(x+.62*sin(a),z+.62*cos(a),a+PI,i*13+j)}}
 // On the day of a final they stand along the whole rail, before the chairs too, with a gap here and there.
 for(const [z0,z1] of [[57.5,24.8],[-39.4,-57.6]] as const){let i=0;for(let z=z0;z>z1;z-=.5+.38*hash(i,1)){i++;if(hash(floor(z/3.9),4)<.34)continue;stand(23.15+.28*hash(i,2),z,yaw+.6*(hash(i,3)-.5),i*17+5);if(hash(i,9)<.34)stand(23.85+.3*hash(i,6),z+.25,yaw+.9*(hash(i,8)-.5),i*19+3)}}
 // Where nobody stands, boxes of dry grass at the rail with a strip of red cloth round them.
 for(const [z0,z1] of [[57.5,24.8],[-39.4,-57.6]] as const)for(let z=z0-.9,i=0;z>z1;z-=1.12,i++)if(hash(floor(z/3.9),4)<.34&&hash(floor(z/3.9),9)<.80&&!low){plume(b,l,23.35,z,i*11+z,low);b.slab(paint('canvas',0x9d2a26),23.35,planks(23.35)+.17,z,.54,.30,1.10,'b')}
 // Two bars under the maroon cloths, with whoever serves; a lectern; black loudspeakers on their stands; boards that say whose lounge it is.
 for(const [x,z,l] of [[37.4,8,6],[37.2,-13.5,7.5],[36.2,41,5]] as const){const deck=planks(x);b.slab(wood,x,deck+.56,z,.65,1.12,l,'b');b.slab(paint('stone',0xdcd4c4),x,deck+1.14,z,.78,.05,l+.16,'');for(let i=0;i<3;i++){stand(x+1.1,z-l*.3+i*l*.3,yaw+.3*(hash(i,x)-.5),i*5+x);if(i<2)stand(x-1,z-l*.2+i*l*.5,PI/2+.5*(hash(i,z)-.5),i*7+z)}if(!low)for(let i=0;i<9;i++){const u=z-l*.4+l*.8*hash(i,z),h=.18+.14*hash(i,4);b.pipe(paint('glass',[0x5a7a4a,0x9fb3b0,0x6b3b22][i%3]),[[x+.1,deck+1.16,u],[x+.1,deck+1.16+h,u]],.035,5,.014)}}
 b.slab(paint('timber',0x6d2e22),23.3,deck+.56,33.4,.5,1.12,.62,'b')
 for(const z of [47.5,18.6,-24.4,-52.5]){b.slab(dark,24.05,deck+.82,z,.36,1.64,.32,'b');b.pipe(dark,[[24.05,deck,z],[24.05,deck+.03,z]],.3,8,.3,true)}
 for(const [x,z] of [[33.6,46.4],[34.6,28],[34.4,-46]] as const){const deck=planks(x);b.slab(dark,x,deck+1.35,z,.05,.72,1,'');for(const e of [-.42,.42])b.pipe(dark,[[x,deck,z+e],[x,deck+1,z+e]],.02,4);q.quad([x-.03,deck+1.01,z-.48],[x-.03,deck+1.01,z+.48],[x-.03,deck+1.69,z+.48],[x-.03,deck+1.69,z-.48],'lounge')}
 // Baskets of palm leaf that hang from the wires.
 for(let i=0;i<9;i++){const [x,z]=[[30.5,52],[33.4,44],[31,31],[32,14],[35,2],[31.4,-7],[34,-21],[31,-36],[33,-49]][i],y=deck+3.55+.5*hash(i,1);b.turn(paint('canvas',0xb7935a),x,z,[[.02,y+.46],[.10,y+.4],[.20,y+.16],[.24,y],[.22,y]],low?6:10);b.turn(paint('canvas',0x8f6e40),x,z,[[.22,y],[.18,y+.14],[.08,y+.36]],low?6:10);b.pipe(dark,[[x,y+.45,z],[x,y+1.9,z]],.008,3)}
}
// ---------------------------------------------------------------- the hall
function hall(b:Body,q:Signs,low:boolean){
 const buff=paint('render',0xcfb189),night=paint('render',0x17181a),glass=paint('glass',0x20282c),roof=paint('sheet',0xe6e5df),fascia=paint('timber',0xc99b52),z2=24.4,top=(z:number)=>z>z2?deck+2.15:deck+4.45
 for(let i=1;i<front.length;i++){const [xa,za]=front[i-1],[xb,zb]=front[i],l=hypot(xb-xa,zb-za),m=max(1,round(l/(low?9:3.6)));for(let j=0;j<m;j++){const t0=j/m,t1=(j+1)/m,A:[number,number]=[xa+(xb-xa)*t0,za+(zb-za)*t0],B:[number,number]=[xa+(xb-xa)*t1,za+(zb-za)*t1],zm=(A[1]+B[1])/2,h=top(zm),low_=zm>z2,v=(p:[number,number],y:number,o=0):P3=>[p[0]-o,y,p[1]]
  const r=hash(i*7+j,3),open=!low_&&r>.42;b.quad(open?night:buff,v(B,deck),v(A,deck),v(A,h),v(B,h),[0,1,0])
  if(open&&!low){const k=.6+.9*hash(j,i);b.hue=[k,k,k];b.quad(glass,v([B[0],B[1]+.08],deck+.08,.03),v([A[0],A[1]-.08],deck+.08,.03),v([A[0],A[1]-.08],h-1.1,.03),v([B[0],B[1]+.08],h-1.1,.03));b.hue=undefined;b.bar(paint('steel',0x232527),v(A,deck,.05),v(A,h,.05),.07,.09,false);b.bar(paint('steel',0x232527),v(B,h-1.05,.05),v(A,h-1.05,.05),.07,.08,false)}
  b.quad(fascia,v(B,h-.06,.34),v(A,h-.06,.34),v(A,h+.4,.34),v(B,h+.4,.34),[0,0,1]);b.quad(fascia,v(A,h-.06,.34),v(B,h-.06,.34),v(B,h-.06),v(A,h-.06),[0,0,1])
  // The roof climbs a little to its ridge and falls to the yard behind.
  const far=low_?88:92;for(const [x0,x1,y0,y1] of [[0,61,h+.4,h+1.35],[61,far,h+1.35,h-.4]] as const){const C=(p:[number,number],x:number,y:number):P3=>[x||p[0]-.34,y,p[1]];b.quad(roof,C(B,x0,y0),C(A,x0,y0),C(A,x1,y1),C(B,x1,y1),[1,0,0]);if(!low&&!x0)for(let s=1;s<4;s++){const P=[A[0]+(B[0]-A[0])*s/4,A[1]+(B[1]-A[1])*s/4] as [number,number];b.bar(roof,[P[0]-.34,y0+.02,P[1]],[x1,y1+.02,P[1]],.05,.05,false)}}
 }}
 // Its sides, and cooling boxes in a row behind the ridge.
 const z1=60,z0=-64.6;for(const [z,h,e] of [[z1,top(z1),1],[z0,top(z0),-1]] as const){const x0=wall(z),P=[[x0,0],[90,0],[90,h],[61,h+1.3],[x0,h+.35]] as const,V=P.map(([x,y])=>[x,y,z] as P3);for(let i=2;i<V.length;i++)e>0?b.tri(buff,V[0],V[i-1],V[i],[0,1,0]):b.tri(buff,V[0],V[i],V[i-1],[0,1,0])}
 b.quad(buff,[90,0,z1],[90,0,z0],[90,deck+3.9,z0],[90,deck+2,z1],[0,1,0]);if(!low)for(let i=0;i<16;i++)b.slab(paint('zinc',0x9da2a2),63.2+.4*hash(i,2),top(0)+1.7,18-4.9*i+1.6*hash(i,1),1,.8,1,'b')
 // On the black part of the front somebody has drawn the dunes again, in one line.
 for(const [a,c] of [[22.2,8.6],[-1.6,-15.2]] as const){const o=.09,h0=deck+.02,h1=top(a)-.5;q.quad([wall(c)-o,h0,c],[wall(a)-o,h0,a],[wall(a)-o,h1,a],[wall(c)-o,h1,c],'wave')}
 // The house at the far end of the terrace: clad in pine, white sheet on it, a mast with an aerial.
 const y=6.9,clad=paint('timber',0xab8658),lap=paint('timber',0x7f6240);b.quad(clad,[35.7,0,-63.2],[52.4,0,-63.2],[52.4,y,-63.2],[35.7,y,-63.2],[0,1,0]);b.quad(clad,[35.7,0,-84],[35.7,0,-63.2],[35.7,y,-63.2],[35.7,y,-84],[0,1,0]);b.quad(clad,[52.4,0,-84],[35.7,0,-84],[35.7,y,-84],[52.4,y,-84],[0,1,0]);b.quad(roof,[35.7,y,-63.2],[52.4,y,-63.2],[52.4,y,-84],[35.7,y,-84],[1,0,0])
 for(let i=0,n=low?0:26;i<n;i++){const h=.27*(i+1)-.02*hash(i,3);if(h<y)for(const [xa,za,xb,zb] of [[35.68,-63.18,52.4,-63.18],[35.68,-84,35.68,-63.18]] as const)b.bar(lap,[xa,h,za],[xb,h,zb],.030,.018)}b.slab(paint('render',0x1b1c1e),46.5,1.15,-63.16,2.1,2.3,.06,'b')
 for(const [xa,za,xb,zb] of [[35.7,-63.2,52.4,-63.2],[35.7,-84,35.7,-63.2]] as const)b.bar(paint('sheet',0xefeee9),[xa,y+.06,za],[xb,y+.06,zb],.12,.22)
}
export function terrace(s:Stage,q:Signs){
 const {low}=s,b=new Body(),panes=group(s.root),root=group(s.root);root.name='Terrace';floorboards(b,low);balustrade(s,b,panes);const sails=new Body(),gives:((x:number,y:number,z:number)=>number)[]=[],p=shade(b,sails,low,gives);const l=new Leaves(low,27,.5);furnish(s,b,l,q,p);hall(b,q,low);b.into(root);settle(root,{cell:64})
 const over=group(s.root);over.name='Sails';sails.into(over);settle(over);const cloth=over.children[0] as Mesh,move=airy(cloth,(x,y,z)=>gives.reduce((a,g)=>Math.max(a,g(x,y,z)),0),{reach:.24,wind:[.35,-1]})
 // Leaves have a skin of their own, so they come after the paint.
 if(l.tris){const m=l.build();m.name='Dry grass of the terrace';m.castShadow=false;s.sc.add(m)}
 glazing(s.sc,panes as Parameters<typeof glazing>[1],s.night,false,'Wind screens',true);s.root.remove(panes)
 return move
}
