// The lawn of La Baule and its edge: boards before a clipped hedge, the bank of stone with grass ramps on the canal side
// with its weathered rails, the pond with its milky water between mounds of hydrangeas, the green kiosk with the clock
// from which the judges of the water look out, two old banks for the Derby, a cart full of flowers, yellow balls on stems.
import * as T from 'three'
import type {Course} from '../../content/courses'
import {basin,kiosk,pond} from './labaule-plan'
import {petals,hanging} from './labaule-boxes'
import {mums,type Ball} from './labaule-mums'
import {WIND} from './labaule-stand'
import type {P3} from './body'
import {Face,dial} from './joinery'
import {rand} from '../mesh'
import type {milkWater} from '../pond'
import type {Cloths} from './labaule-cloth'
import type {Work} from './parts'
import type {Flown} from './real/flag-cloth'
import {garden} from './real/hedge'
import type {Built} from './real/stage'
import {black} from './real/tiers'
import type {Kit} from './rome-timber'
import {ease,mound,turfed} from './sward'
import {paint} from './surfaces'

const {PI,atan2,ceil,cos,floor,hypot,max,min,round,sin,abs}=Math
type Q=readonly [number,number]
export type Things=NonNullable<Built['things']>
const lathe=()=>paint('timber',0x8d8571),drystone=()=>paint('stone',0xaea48f),rocks=[[1.04,.92,.75],[.96,.83,.66],[1.18,1.07,.90],[.90,.89,.86],[.74,.66,.57],[1.08,.89,.70]] as const
// Metres from the way of this course, and from its fences with their plants.
export const clearance=(c:Course)=>(x:number,z:number)=>{let m=99;for(const p of c.route)m=min(m,hypot(p[0]-x,-p[1]-z));for(const g of c.g)m=min(m,hypot(g.p[0]-x,-g.p[1]-z)-g.w/2-1.7);return m}
// Rough stones laid dry: each block has its own colour, joints of shadow between them. The outline is given in metres on a face.
function stones(f:Face,line:readonly Q[],o:number,low:boolean,r:()=>number,size=.34){
 const b=f.b,v0=min(...line.map(p=>p[1])),v1=max(...line.map(p=>p[1])),m=drystone(),cut=(v:number):[number,number]=>{let a=1e9,c=-1e9;for(let i=0;i<line.length;i++){const p=line[i],q=line[(i+1)%line.length];if(p[1]===q[1]){if(abs(p[1]-v)<1e-6){a=min(a,p[0],q[0]);c=max(c,p[0],q[0])}continue}const t=(v-p[1])/(q[1]-p[1]);if(t<0||t>1)continue;const u=p[0]+(q[0]-p[0])*t;a=min(a,u);c=max(c,u)}return [a,c]}
 b.hue=[.44,.42,.39];for(let i=1;i<line.length-1;i++)b.tri(m,f.at(...line[0],o),f.at(...line[i],o),f.at(...line[i+1],o));b.hue=undefined
 const rows:number[]=[v0];while(rows[rows.length-1]<v1-size*.3)rows.push(rows[rows.length-1]+size*(low?1.6:.36+.50*r()));rows[rows.length-1]=v1
 // A stone is never square: its corners are broken off, its face bulges a little and lies at its own depth, and the sun finds its
 // upper edge. No course runs level, and here and there two thin ones stand for one thick one.
 const bed=(j:number,u:number)=>j===0||j===rows.length-1?0:size*(.11*sin(u*2.3+j*1.9)+.08*sin(u*5.9+j*4.1)),one=(p:number,q:number,j:number,s0:number,s1:number)=>{
  const k=.66+.52*r(),d=o+.03+.05*r(),c_=rocks[floor(6*r()*r()**.3)],t=(e:number)=>(r()-.5)*2*e,H=(rows[j]-rows[j-1])*(s1-s0),V=(u:number,s:number)=>{const y0=rows[j-1]+bed(j-1,u),y1=rows[j]+bed(j,u);return y0+(y1-y0)*s}
  b.hue=[k*c_[0],k*c_[1],k*c_[2]];const x0=p+.007,x1=q-.007
  if(low){b.quad(m,f.at(x0,V(x0,s0)+.006,d),f.at(x1,V(x1,s0)+.006,d),f.at(x1,V(x1,s1)-.006,d-.016),f.at(x0,V(x0,s1)-.006,d-.016));return}
  const e=min(.030,H*.26,(q-p)*.2),B:Q[]=[[x0+t(.016),V(x0,s0)+.006+abs(t(H*.10))],[x1+t(.016),V(x1,s0)+.006+abs(t(H*.10))],[x1+t(.022),V(x1,s1)-.006-abs(t(H*.16))],[x0+t(.022),V(x0,s1)-.006-abs(t(H*.16))]],F=B.map(([x,y],i):Q=>[x+(i===0||i===3?1:-1)*e*(.6+.9*r()),y+(i<2?1:-1)*e*(.6+.9*r())]),lean=t(.014)
  b.quad(m,f.at(...F[0],d+lean),f.at(...F[1],d-lean),f.at(...F[2],d-lean-.008),f.at(...F[3],d+lean-.008));for(let i=0;i<4;i++){const n=(i+1)%4;b.quad(m,f.at(...B[i],d-.05),f.at(...B[n],d-.05),f.at(...F[n],d+(n===0||n===3?lean:-lean)-(n>1?.008:0)),f.at(...F[i],d+(i===0||i===3?lean:-lean)-(i>1?.008:0)))}}
 for(let j=1;j<rows.length;j++){const [l0,r0]=cut(rows[j-1]+.002),[l1,r1]=cut(rows[j]-.002),L=max(l0,l1),R=min(r0,r1);let u=L-.01-.2*r()
  while(u<R){const w=size*(low?2.2:1)*(.38+1.9*r()*r()+.5*r()),p=max(L,u),q=min(R,u+w-.010);u+=w;if(q-p<.05)continue
   if(!low&&q-p>size*.8&&r()<.30){const h=.36+.28*r();one(p,q,j,0,h);one(p,q,j,h,1)}else one(p,q,j,0,1)}}
 b.hue=undefined
}
// Boulders of grey granite set in a wall end: every stone keeps the ground nearest to its own middle, is worn round and bulges out of the joint.
function boulders(f:Face,line:readonly Q[],o:number,low:boolean,r:()=>number,size=.2){
 const b=f.b,m=paint('stone',0xb2afa7),u0=min(...line.map(p=>p[0])),u1=max(...line.map(p=>p[0])),v0=min(...line.map(p=>p[1])),v1=max(...line.map(p=>p[1])),at:Q[]=[]
 b.hue=[.40,.385,.355];for(let i=1;i<line.length-1;i++)b.tri(m,f.at(...line[0],o),f.at(...line[i],o),f.at(...line[i+1],o))
 for(let i=0;i<(low?90:700);i++){const p:Q=[u0+(u1-u0)*r(),v0+(v1-v0)*r()],w=size*(low?1.7:1)*(.62+.75*r()*r()+.25*max(0,1-(p[1]-v0)/.4));if(at.every(q=>hypot(q[0]-p[0],(q[1]-p[1])*1.25)>w))at.push(p)}
 for(const p of at){
  let poly:Q[]=[...line]
  for(const q of at){if(q===p||hypot(q[0]-p[0],q[1]-p[1])>size*5)continue;const n:Q=[q[0]-p[0],q[1]-p[1]],l=hypot(...n),d=(a:Q)=>((a[0]-p[0])*n[0]+(a[1]-p[1])*n[1])/l-l/2+.007,out:Q[]=[]
   for(let i=0;i<poly.length;i++){const a=poly[i],c=poly[(i+1)%poly.length],x=d(a),y=d(c);if(x<=0)out.push(a);if(x*y<0){const t=x/(x-y);out.push([a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t])}}poly=out}
  if(poly.length<3)continue
  const soft:Q[]=[];poly.forEach((a,i)=>{const n=poly[(i+1)%poly.length],k=.24+.08*r();soft.push([a[0]+(n[0]-a[0])*k,a[1]+(n[1]-a[1])*k],[a[0]+(n[0]-a[0])*(1-k),a[1]+(n[1]-a[1])*(1-k)])})
  const mid=soft.reduce<[number,number]>((a,q)=>[a[0]+q[0]/soft.length,a[1]+q[1]/soft.length],[0,0]),k=.66+.62*r(),c_=[[1,.985,.94],[.97,.98,.98],[1.04,.98,.88],[.92,.93,.90],[1.06,.96,.84]][floor(5*r()*r()**.5)],h=o+.020+.022*r(),lean=[(r()-.5)*.12,(r()-.5)*.12],ring=(s:number,d:number)=>soft.map(q=>f.at(mid[0]+(q[0]-mid[0])*s,mid[1]+(q[1]-mid[1])*s,d+(q[0]-mid[0])*lean[0]+(q[1]-mid[1])*lean[1]))
  b.hue=[k*c_[0],k*c_[1],k*c_[2]];const A=ring(1,o-.02),B=ring(.93,h),C=ring(.62,h+.014),top=f.at(mid[0],mid[1],h+.018)
  for(let i=0;i<A.length;i++){const j=(i+1)%A.length;b.quad(m,A[i],A[j],B[j],B[i]);if(low)b.tri(m,B[i],B[j],top);else{b.quad(m,B[i],B[j],C[j],C[i]);b.tri(m,C[i],C[j],top)}}
 }
 b.hue=undefined
}
export function*ring(k:Kit,work:Work,cloth:Cloths,site:number,root:T.Object3D,c:Course,low:boolean,milk:ReturnType<typeof milkWater>,flown:Flown[]):Generator<undefined,Things,undefined>{
 const {b,r,l,person}=k,things:Things=[],g=garden(site,low),near=clearance(c)
 // ---- the boards: cloth on frames of three metres and a half, a black batten behind, and the hedge
 const board=(p:Q,q:Q,what:string,u0:number,h=1.04)=>{
  const L=hypot(q[0]-p[0],q[1]-p[1]),n=ceil(L/3.5),d:Q=[(q[0]-p[0])/L,(q[1]-p[1])/L],out:Q=[-d[1],d[0]];let shift=.05*(r()-.5)
  for(let i=0;i<n;i++){const s=L*i/n,e=L*(i+1)/n,k0=shift,k1=shift=.08*(r()-.5),H=h+.02*(r()-.5),a:P3=[p[0]+d[0]*s-out[0]*k0,.03,p[1]+d[1]*s-out[1]*k0],z:P3=[p[0]+d[0]*e-out[0]*k1,.03,p[1]+d[1]*e-out[1]*k1],A:P3=[a[0]-out[0]*.05,H,a[2]-out[1]*.05],Z:P3=[z[0]-out[0]*.05,H,z[2]-out[1]*.05]
   cloth.quad(a,z,Z,A,what,u0+s);const back=paint('fibre',0x2a2f33);b.quad(back,z,a,A,Z);b.bar(back,[A[0]-out[0]*.02,H,A[2]-out[1]*.02],[Z[0]-out[0]*.02,H,Z[2]-out[1]*.02],.05,.05,false);b.pipe(back,[[a[0]-out[0]*.08,0,a[2]-out[1]*.08],[a[0]-out[0]*.1,H,a[2]-out[1]*.1]],.022,low?3:4)}
 }
 const E=38.35,F=-67.85,G=60.4
 board([-28.45,G],[-28.45,50.35],'west',26.4);board([-28.5,50.3],[-38.3,49.55],'west',26.4);board([-38.35,49.4],[-38.6,4.1],'north',7.33);board([-38.6,4],[-32.9,-5],'north',0);board([-32.9,-5],[-32.9,-32],'north',10.8)
 board([-32.6,F],[32.6,F],'far',0);board([32.7,F],[E,-62.2],'stand',12.15);board([E,-62.1],[E,G],'stand',12.15);board([E,G],[-22.1,G],'west',0)
 // The hedge: a metre high, laurel and privet mixed, shorn flat on top. On the north-east corner it stands alone.
 const row=(p:Q,q:Q,off:number,h=1.12,w=.75)=>{const L=hypot(q[0]-p[0],q[1]-p[1]),o:Q=[(q[1]-p[1])/L*off,-(q[0]-p[0])/L*off];g.hedge([p[0]+o[0],p[1]+o[1]],[q[0]+o[0],q[1]+o[1]],w,h,{piece:low?14:7,tint:0xd8e0b8})}
 row([-32.7,F],[32.6,F],.62);row([32.7,F],[E,-62.2],.62);row([E,-62.1],[E,53.6],.62);row([-33.1,-32.4],[-40.6,-48],.3,1.16,.85);row([-40.6,-48],[-44.4,-67.4],.3,1.16,.85);row([-44.4,-68.1],[-33,-68.1],.35,1.14,.8)
 yield
 // ---- the bank on the canal side, one of the jumps of the old Derby: a ramp of grass climbs along the boards to a block of
 // dry stone, three steps go down on the far side to a long terrace as high as the boards, and that ends in a ramp again
 {
  const f=new Face(b,-33.9,0,-15.4,PI/2),top=2.08,at=(u:number,v:number,o:number)=>f.at(u,v,o)
  stones(f,[[-2.4,.62],[2.75,.62],[2.45,1.12],[1.6,top-.03],[-.3,top],[-2.2,1.06]],0,low,r,.19);stones(f,[[-5.4,.5],[-2.3,.5],[-2.3,1.02]],0,low,r,.19)
  const S:readonly [number,number][]=[[-8.6,.0],[-1.3,top-.06],[1.35,top],[1.4,1.72],[1.85,1.72],[1.9,1.38],[2.4,1.38],[2.45,1.02],[10.2,.98],[13.6,.05]];for(let i=1;i<S.length-3;i++){const [u0,v0]=S[i],[u1,v1]=S[i+1],q=.9+.25*r();b.hue=[q,q,q*.95];b.quad(drystone(),at(u0,v0,-.04),at(u1,v1,-.04),at(u1,v1,-3.4),at(u0,v0,-3.4))}b.hue=undefined
  // Along the terrace a low wall stands a hand above the boards, and the baskets stand on it.
  stones(f,[[2.5,.7],[10.6,.7],[10.6,1.17],[2.5,1.2]],.02,low,r,.17);b.quad(drystone(),at(2.5,1.19,.05),at(10.6,1.16,.05),at(10.6,1.15,-.32),at(2.5,1.18,-.32))
  const rail=(line:readonly P3[],h=.62)=>{for(let i=0;i<line.length;i++){const p=line[i],q=line[i+1];b.hue=[.8+.4*r(),.8+.38*r(),.78+.36*r()];b.pipe(lathe(),[[p[0],p[1]-.25,p[2]],[p[0]+.03*(r()-.5),p[1]+h+.06,p[2]+.03*(r()-.5)]],.062,low?4:7);if(q)for(const y of [h,h*.52]){b.hue=[.8+.4*r(),.8+.38*r(),.78+.36*r()];b.pipe(lathe(),[[p[0],p[1]+y+.02*(r()-.5),p[2]],[q[0],q[1]+y+.02*(r()-.5),q[2]]],.052,low?4:7)}}b.hue=undefined}
  const up=(u:number)=>{for(let i=0;i<S.length-1;i++)if(u>=S[i][0]&&u<=S[i+1][0])return S[i][1]+(S[i+1][1]-S[i][1])*(u-S[i][0])/(S[i+1][0]-S[i][0]);return 0},run=(o:number,us:readonly number[])=>us.map(u=>at(u,up(u),o));rail(run(-.30,[-8.1,-5.7,-3.4,-1.15,1.25,2.75,5.1,7.6,10.1,13.2]));rail(run(-3.2,[-7.9,-5.4,-3.2,-1.05,1.2,2.8,5.4,7.9,10.2,13.0]))
  // The ramps are lawn. The front one falls away towards the boards, so that the edge of the wall runs slanting up to the top of the block.
  const sod=turfed('atlantic',{as:'labaule',wild:.34,long:.45,mown:0,bare:0x86704f}),hill=(x:number,z:number)=>{const u=-15.4-z,y=up(u),back=1-ease(-37.0,-39.4,x),front=u<-2.2?1-.93*ease(-35.4,-33.2,x):u<2?1-(.40*(-u-.3)/1.9)*ease(-35.4,-33.9,x):1;return (y+.03*sin(x*2.7+z*1.3)*min(1,y))*back*front-.03},wide=low?[8,24]:[18,56]
  mound(root,sod,{x0:-39.4,x1:-33.2,z0:-13.2,z1:-6.6,nx:wide[0],nz:wide[1],h:hill,name:'Ramp of the bank'});mound(root,sod,{x0:-39.4,x1:-33.86,z0:-15.4,z1:-13.2,nx:wide[0],nz:wide[0],h:hill,name:'Top of the bank'});mound(root,sod,{x0:-39.4,x1:-34.1,z0:-29.2,z1:-17.88,nx:wide[0],nz:wide[1],h:hill,name:'Terrace of the bank'})
  // Two of the crew have climbed up to see. Nobody else may.
  for(const [u,o] of [[3.9,-1.4],[4.7,-1.1]] as const){const p=at(u,up(u),o);person(p[0],p[1],p[2],false,PI/2+.3*(r()-.5))}
  // Baskets of petunias hang on the boards in front of it.
  for(let z=-18.4;z>-31.4;z-=1.55+.25*r())if(r()<.94)hanging(k,-33.55,1.26,z,.46,r()<.3?[petals.white,petals.white,petals.pink]:[petals.deep,petals.deep,petals.white,petals.deep],.52,1.6)
  // Plastic chairs in the shade beside it, boxes made of logs with grasses, and who had no wish to climb.
  const chair=paint('fibre',0xe7e2d2);for(let i=0;i<(low?9:26);i++){const x=-39.9-2.6*(i%3)*.5-.2*r(),z=3.4-9.8*((i*.618)%1),q=new Face(b,x,0,z,PI/2+.3*(r()-.5));q.box(chair,-.22,.22,.41,.45,-.22,.22);q.box(chair,-.22,.22,.45,.86,-.24,-.20);if(!low)for(const [s,t] of [[-1,-1],[1,-1],[1,1],[-1,1]])q.box(chair,s*.19-.02,s*.19+.02,0,.41,t*.19-.02,t*.19+.02,'tb');if(r()<.85)person(x,0,z,true,PI/2+.3*(r()-.5))}
  for(const [x,z] of [[-39.2,4.9],[-33.6,-3.2],[-34.2,-33.6]] as const){for(let i=0;i<4;i++)b.pipe(paint('timber',0xa5733f),[[x-.5,.1+.17*i,z],[x+.5,.1+.17*i,z]],.085,low?5:8,.085,true);l.tuft('feathergrass',x,.6,z,.9,.95,low?2:5);l.tuft('grape',x,.55,z,.5,.4,2);l.dome('geranium',[x,.62,z],[.42,.2,.3],low?3:7,.22,{from:-.1,bloom:true,tints:[petals.pink,petals.deep],shade:.6})}
 }
 yield
 // Nine white poles on the terrace with the colours of the town and of the show, and behind it all the high dark hedge of the canal.
 for(let i=0;i<9;i++){const z=-4.9-2.45*i+.3*(r()-.5),x=-37.5+.3*r(),y0=.75,H=6.3,lean=.12*(r()-.5),pole=paint('fibre',0xeeeeea);b.pipe(pole,[[x,y0-.4,z],[x,y0+H,z+lean]],.055,low?4:8,.032);b.turn(pole,x,z+lean,[[.05,y0+H],[.06,y0+H+.06],[0,y0+H+.1]],6)
  flown.push({at:[x+.04,y0+H-.1,z+lean],w:1.55,h:1.05,team:['plain','town','sea','show','sea','town','plain','show','town'][i],dir:WIND+.15*(r()-.5),force:.34+.08*r()})}
 // It runs behind the stems, laurel and privet, three metres above the lawn and shorn by hand, so no two metres of it are alike.
 g.bank(Array.from({length:14},(_,i)=>{const z=9.5-6*i;return [-50.2-.7*sin(z*.11)-(z<-40?(-40-z)*.10:0),z,-.1,1.7+.3*r(),3.15+.3*r()] as const}),{tint:0xaeb39c,loose:1.5})
 yield
 // ---- the pond: pale water a hand deep, a rim of flat stones, hydrangeas in blue and pink on both its long sides
 {
  const v=pond.map(p=>new T.Vector2(p[0],p[1])),fill=(m:T.Material,y:number,s=1)=>{const c0=[1.3,-14.6],P=v.map(p=>new T.Vector2(c0[0]+(p.x-c0[0])*s,c0[1]+(p.y-c0[1])*s));for(const t of T.ShapeUtils.triangulateShape(P,[])){const [a,e,d]=t.map(i=>[P[i].x,y,P[i].y] as P3),up=(e[0]-a[0])*(d[2]-a[2])-(e[2]-a[2])*(d[0]-a[0])<0;b.tri(m,a,up?e:d,up?d:e,[1,0,0])}}
  fill(paint('concrete',0x8c8068),.030,1.05)
  const water=new T.Mesh(new T.ShapeGeometry(new T.Shape(v.map(p=>new T.Vector2(p.x,-p.y)))).rotateX(-PI/2),milk.material);water.position.y=.050;water.name='Water of the pond';water.receiveShadow=true;root.add(water);if(!low)milk.reflect(water,[1.3,.42,-14.6],7.5)
  for(let i=0;i<pond.length;i++){const p=pond[i],q=pond[(i+1)%pond.length],L=hypot(q[0]-p[0],q[1]-p[1]),n=max(1,round(L/(low?1.2:.52))),yaw=atan2(-(q[1]-p[1]),q[0]-p[0]);for(let j=0;j<n;j++){const t=(j+.5)/n,k_=.72+.5*r(),f=new Face(b,p[0]+(q[0]-p[0])*t,0,p[1]+(q[1]-p[1])*t,yaw+.1*(r()-.5));b.hue=[k_,k_*.97,k_*.90];f.box(drystone(),-L/n/2+.015,L/n/2-.015,.0,.035+.025*r(),-.15,.15,'b')}}b.hue=undefined
  // A bed is an oval of heads that touch each other, flat on top and steep at its sides, where they hang down to the
  // grass and hardly a leaf shows. `mix` gives the colour from one end (0) to the other (1).
  const mound=(x:number,z:number,yaw:number,a:number,e:number,h:number,mix:(t:number,s:number)=>T.Color)=>{const gap=low?.42:.178,R=low?.23:.112,c_=cos(yaw),s_=sin(yaw),head=(U:number,V:number,y:number,n:P3,ao:number)=>{const tint=mix(.5+.5*U/a,V/e).clone().multiplyScalar(.78+.34*r()),X=x+U*c_+V*s_,Z=z-U*s_+V*c_,q=R*(.80+.40*r()),N:[number,number,number]=[n[0]*c_+n[2]*s_,n[1],-n[0]*s_+n[2]*c_];if(low)l.knob('hydrangeas',X,y,Z,q,N,{tint,ao});else l.mophead(X,y,Z,q,N,[tint],.35+.25*r(),{ao})}
   for(let u=-a;u<=a;u+=gap)for(let w=-e;w<=e;w+=gap){const U=u+(r()-.5)*gap*.7,V=w+(r()-.5)*gap*.7,q=(U/a)**2+(V/e)**2;if(q>.92)continue;if(!low&&r()<.20){for(let i=0;i<2;i++)l.card('broad',x+U*c_+V*s_+.05*(r()-.5),.10+h*(1-q**2.4*.55)*(1+.1*r()),z-U*s_+V*c_+.05*(r()-.5),.21,.23,{yaw:6.3*r(),pitch:-.55-.4*r(),sway:.1,ao:.85});continue}head(U,V,.10+h*(1-q**2.4*.55)*(.88+.24*r()),[U/a*q*.9,1,V/e*q*.9],.80+.20*(1-q))}
   const n=round(PI*(3*(a+e)-Math.sqrt((3*a+e)*(a+3*e)))/(gap*1.06));for(const t of low?[.4]:[.16,.52,.86])for(let i=0;i<n;i++){const o=(i+t+.5*r())*2*PI/n,f=1.02-.10*t+.06*(r()-.5);head(a*f*cos(o),e*f*sin(o),.05+h*.62*t+.04*r(),[cos(o)*1.1/Math.max(.6,a*.4),.45+.5*t,sin(o)*1.1],.55+.35*t);if(r()<.10&&!low)l.card('broad',x+(a*f+.05)*cos(o)*c_+(e*f+.05)*sin(o)*s_,.10+.2*r(),z-(a*f+.05)*cos(o)*s_+(e*f+.05)*sin(o)*c_,.22,.22,{yaw:6.3*r(),pitch:-.5,sway:.12,ao:.6})}
   // The leaves under them follow the oval as it lies. One round heap of them reached over its corners and stood loose on the lawn.
   for(const u of [-.62,-.31,0,.31,.62])l.dome('broad',[x+u*a*c_,.02,z-u*a*s_],[e*.84,h*.80,e*.84],low?3:9,.28,{from:-.05,shade:.42})}
  const {deep,white,yellow}=petals,lilac=new T.Color(.60,.48,.98),mauve=new T.Color(.74,.52,.92),rose=new T.Color(.86,.27,.52),any=(...q:T.Color[])=>q[floor(r()*q.length)]
  // The colours lie in blocks, planted pot by pot, with a crooked line where one meets the next.
  mound(-4.0,-14.4,PI/2+.06,3.1,1.05,.52,(t,s)=>{t+=.10*sin(s*5+1)+.05*(r()-.5);return s>.66&&t>.5?yellow:t>.60?any(lilac,lilac,mauve):any(rose,rose,rose,deep)});mound(6.2,-18.6,PI/2-.72,3.5,1.25,.58,(t,s)=>{t+=.08*sin(s*4)+.05*(r()-.5);return t<.42?white:t<.96?any(lilac,lilac,lilac,mauve):any(rose,deep)})
  mound(4.9,-7.2,.5,1.5,.62,.40,()=>any(white,white,white,yellow));things.push({x:1.9,z:-11.4,r:4.4,h:.4},{x:.9,z:-16.2,r:3.7,h:.4},{x:-1.3,z:-20.8,r:2.1,h:.4},{x:-4,z:-13,r:1.3,h:.9},{x:-4,z:-15.8,r:1.3,h:.9},{x:5.4,z:-19.5,r:1.4,h:1},{x:7,z:-17.6,r:1.4,h:1})
 }
 yield
 // ---- the kiosk: eight posts, yellow boards with a green cross below, a green tin roof and on top of it a clock with two faces
 {
  const [x,z]=kiosk,N=8,R=1.36,green=paint('timber',0x0f7a58),deep=paint('timber',0x0b5f45),yellow=paint('timber',0xe5b52c),roof=paint('steel',0x0a6a52),P=(i:number,q=R):Q=>[x+q*cos((i+.5)*PI/4),z+q*sin((i+.5)*PI/4)]
  b.turn(paint('timber',0x7f6a4c),x,z,[[R+.05,0],[R+.05,.12],[0,.13]],N)
  for(let i=0;i<N;i++){const p=P(i),q=P(i+1),f=new Face(b,(p[0]+q[0])/2,0,(p[1]+q[1])/2,atan2((p[0]+q[0])/2-x,(p[1]+q[1])/2-z)),w=hypot(q[0]-p[0],q[1]-p[1])/2;b.pipe(green,[[p[0],0,p[1]],[p[0],2.62,p[1]]],.055,low?4:6)
   if(i!==5){f.box(yellow,-w,w,.16,1.0,-.04,0,'');for(const s of [-1,1])b.bar(green,f.at(-s*w*.92,.2,.02),f.at(s*w*.92,.96,.02),.05,.075,false);f.box(green,-w,w,.95,1.05,-.05,.05,'');f.box(green,-w,w,.10,.2,-.05,.04,'');f.box(green,-.025,.025,.2,1.0,.0,.03,'ktb')}
   f.box(deep,-w,w,2.28,2.62,-.03,.03,'');const u0=.052;cloth.slice(f.at(-w*.9,2.32,.045),f.at(w*.9,2.32,.045),f.at(w*.9,2.58,.045),f.at(-w*.9,2.58,.045),'west',u0-.046,u0+.046)
   const e0=P(i,R+.36),e1=P(i+1,R+.36),A:P3=[x,3.52,z];b.tri(roof,[e1[0],2.56,e1[1]],[e0[0],2.56,e0[1]],A);b.tri(paint('timber',0x2d4f42),[e0[0],2.55,e0[1]],[e1[0],2.55,e1[1]],[x,3.45,z]);b.pipe(roof,[[e0[0],2.57,e0[1]],[x,3.54,z]],.028,low?3:5)}
  b.pipe(green,[[x,3.4,z],[x,3.72,z]],.06,8);const y=4.18;b.pipe(deep,[[x-.12,y,z],[x+.12,y,z]],.54,low?10:20,.54,true);for(const s of [-1,1])dial(work,new Face(b,x+s*.13,y,z,s*PI/2),0,0,.47,low,paint('steel',0x0b5f45),'#14342a')
  for(const [dx,dz,t] of [[-.55,-.35,.3],[.35,-.6,-.2],[.2,.45,-1.4]] as const)person(x+dx,.13,z+dz,false,PI/2+t);things.push({x,z,r:1.6,h:3})
 }
 // ---- the basin of the water jump, when this course does not use it: blue water behind a hedge of petunias, a white lath
 if(!c.g.some(q=>q.k===2)&&near(basin.x,basin.z)>4.4){
  const f=new Face(b,basin.x,0,basin.z,basin.yaw),{half:a,deep:e}=basin;b.quad(paint('glass',0x3f9ec4),f.at(-a,.045,e),f.at(a,.045,e),f.at(a,.045,-e),f.at(-a,.045,-e));for(const s of [-1,1]){f.box(paint('fibre',0xf0efea),s*(a+.06)-.06,s*(a+.06)+.06,0,.07,-e,e,'b');f.box(paint('fibre',0xf0efea),-a,a,0,.07,s*(e+.05)-.06,s*(e+.05)+.06,'b')}
  for(let i=0,n=low?5:11;i<n;i++){const p=[...f.at(-a+2*a*(i+.5)/n,.30,e+.52)] as [number,number,number],t=[petals.deep,petals.pink,petals.white,petals.deep][floor(4*r())];l.dome('geranium',[p[0],.18,p[2]],[.40,.3,.34],low?3:7,.24,{from:-.1,shade:.4});l.dome('petunias',p,[.42,.30,.36],low?4:10,.19,{from:-.1,bloom:true,tints:[t,t,petals.pink],shade:.62})}things.push({x:basin.x,z:basin.z,r:3.4,h:.4})}
 yield
 // ---- the two banks of the old Derby: ends of dry stone cut in a bow, stacks of tarred logs between them, box on top
 for(const [x,z,yaw,L] of [[-40.6,-53.4,PI/2+.2,3.4],[-29.3,-57.2,PI/2+.12,4.3]] as const){
  const f=new Face(b,x,0,z,yaw),W=1.42,H=1.34,bow:Q[]=[[-W,0],[W,0],...Array.from({length:low?5:9},(_,i,n=low?5:9):Q=>{const a=PI*(i+.6)/(n+.2);return [W*cos(a)*.985,.25+(H-.25)*sin(a)**.62]})]
  for(const s of [-1,1]){const e=f.turned(s*L/2,0,0,s*PI/2);boulders(e,bow,.0,low,r,.19);boulders(f.turned(s*(L/2-.42),0,0,-s*PI/2),bow,.0,true,r,.24);for(let i=1;i<bow.length;i++){const p=bow[i],q=bow[(i+1)%bow.length];if(q[1]===0&&p[1]===0)continue;for(const [a,c] of [[.015,-.13],[-.14,-.29],[-.30,-.42]] as const){const k=.62+.5*r(),g=paint('stone',0xb2afa7);b.hue=[k,k*.98,k*.93];b.quad(g,e.at(...p,a),e.at(...p,c),e.at(...q,c),e.at(...q,a));b.quad(g,e.at(...q,a),e.at(...q,c),e.at(...p,c),e.at(...p,a))}b.hue=undefined}}
  for(const s of [-1,1])for(let j=0;j<3;j++){const o=s*(W-.16-.13*j),y=.17+.29*j,q=.78+.44*r();b.hue=[q,q*(.93+.1*r()),q*(.88+.2*r())];b.pipe(paint('timber',0x7d5236),[f.at(-L/2+.3,y,o),f.at(L/2-.3,y,o)],.165,low?6:10)}b.hue=undefined
  const p=f.at(-L/2+.42,0,0),q=f.at(L/2-.42,0,0);g.hedge([p[0],p[2]],[q[0],q[2]],1.9,.72,{y:.66,piece:9,tint:0xc9d39a})
  // White frames of two poles beside it keep the horses straight.
  for(const s of [-1,1])for(let j=0;j<2;j++){const e=f.turned(s*(L/2+.35+j*3.7),0,0,0),w=paint('timber',0xecebe5);for(const u of [0,s*3.5]){for(const o of [-1,1])b.bar(w,e.at(u,0,o*.34),e.at(u,.62,o*.06),.06,.08)}for(const v of [.30,.60])b.bar(w,e.at(0,v,v<.5?.2:.07),e.at(s*3.5,v,v<.5?.2:.07),.05,.09);if(j===0&&x<-35)break}
  things.push({x,z,r:2.1,h:1.4})
 }
 yield
 // ---- what the florists carry in before the first horse: it never stands where this course goes
 const free=(x:number,z:number,m:number)=>near(x,z)>m&&!things.some(t=>hypot(t.x-x,t.z-z)<t.r+.8)
 {
  // The cart: a tub of green boards wider at the top, on two small wheels with a yellow tyre, more hydrangeas in it than it could ever pull,
  // and asparagus fern hanging down over the boards at every corner.
  const spot=([[-32.6,-49.9],[-31.4,-48.6],[-5.4,-4.2]] as const).find(p=>free(p[0],p[1],2.7))
  if(spot){const [x,z]=spot,f=new Face(b,x,0,z,1.15),green=(k:number)=>{b.hue=[k,k,k];return paint('timber',0x146238)},Y=paint('timber',0xd2a52a),rim=(v:number):[number,number]=>[.66+.24*v,.36+.22*v],y=(v:number)=>.66+.44*v
   const rows=low?1:4;for(let i=0;i<rows;i++){const v0=i/rows,v1=(i+1)/rows-.012,[a0,o0]=rim(v0),[a1,o1]=rim(v1),k=.82+.36*r(),A=[[-a0,o0],[a0,o0],[a0,-o0],[-a0,-o0]],B=[[-a1,o1],[a1,o1],[a1,-o1],[-a1,-o1]];for(let q=0;q<4;q++){const n=(q+1)%4;b.quad(green(k*(q%2?.92:1)),f.at(A[q][0],y(v0),A[q][1]),f.at(A[n][0],y(v0),A[n][1]),f.at(B[n][0],y(v1),B[n][1]),f.at(B[q][0],y(v1),B[q][1]))}}
   const [T_,S_]=rim(1);for(const s of [-1,1]){b.bar(green(1.05),f.at(-T_-.03,1.10,s*S_),f.at(T_+.03,1.10,s*S_),.05,.05);b.bar(green(1.05),f.at(s*T_,1.10,-S_),f.at(s*T_,1.10,S_),.05,.05);b.bar(green(.9),f.at(-.95,.62,s*.33),f.at(1.75,.60,s*.27),.06,.07)
    for(const u of [-.52,.10,.62])b.bar(green(.95),f.at(u,.64,s*(.37+.0)),f.at(u*1.2,1.10,s*(S_+.03)),.05,.04);b.bar(green(.9),f.at(.78,.62,s*.30),f.at(.80,.02,s*.31),.06,.06)}
   b.bar(green(.8),f.at(-.18,.42,-.52),f.at(-.18,.42,.52),.06,.06)
   for(const s of [-1,1]){const n=low?10:20,R=.41,q=(t:number,m:number,o=.50):P3=>f.at(-.18+m*cos(t),R+.01+m*sin(t),s*o);for(let i=0;i<n;i++){const a=i*2*PI/n,e=(i+1)*2*PI/n;b.bar(green(.75),q(a,R-.03),q(e,R-.03),.055,.06,false);b.bar(Y,q(a,R-.005,.535),q(e,R-.005,.535),.03,.02,false)}for(let i=0;i<(low?6:10);i++){const a=i*2*PI/(low?6:10);b.bar(green(.95),q(a,.06),q(a,R-.05),.034,.034,false)}b.pipe(Y,[q(0,0,.42),q(0,0,.56)],.065,low?6:9,.05,true)}
   b.hue=undefined
   const heap=(u:number,o:number)=>1.10+.30*max(0,1-(u/1.0)**2)*max(.1,1-(o/.72)**2),{blue,pink,white,violet}=petals,colour=(u:number,o:number)=>[violet,pink,white,pink,blue,violet][floor(3+1.7*sin(u*4.1+1)+1.6*sin(o*5.3+u*2)+.9*(r()-.5))%6]
   for(let i=0,n=low?16:64;i<n;i++){const a=i*2.39996,q=Math.sqrt((i+.5)/n),u=q*cos(a)*.98+.06*(r()-.5),o=q*sin(a)*.64+.06*(r()-.5),p=f.at(u,heap(u,o)+.05*r(),o);l.knob('hydrangeas',p[0],p[1],p[2],(low?.22:.125)*(.85+.4*r()),[(p[0]-x)*.9,1-.5*q,(p[2]-z)*.9],{tint:colour(u,o),ao:.78+.2*r()})}
   l.dome('geranium',[...f.at(0,1.04,0)],[.98,.26,.66],low?6:34,.24,{from:-.25,shade:.42})
   for(let i=0,n=low?8:46;i<n;i++){const s=r()<.5?-1:1,side=r()<.6,u=side?-T_+2*T_*r():s*(T_+.04),o=side?s*(S_+.05):-S_+2*S_*r(),h=.26+.34*r()*r()+.10*r(),p=f.at(u,1.12,o);l.card('sedge',p[0],p[1],p[2],h*.55,h,{yaw:6.3*r(),pitch:PI*(.86+.2*(r()-.5)),bend:-.10,ao:.62+.3*r(),sway:.5})}
   things.push({x,z,r:1.25,h:1.5})}
  // Yellow chrysanthemums shorn to balls on thin black stems, one high and one low, always in pairs.
  const balls:Ball[]=[];let pairs=0;for(const [x,z] of [[-30.0,-47.4],[-15.6,12.4],[21.5,-22.6],[-21.4,-45.4],[11.5,38.6],[24.6,15.4],[-9.6,-33.2],[27.4,-52.2],[-20.6,3.2],[7.2,-37.6],[1.5,24.6],[30.6,41.2],[-31.2,31]] as const){if(pairs>6)break;const a=6.3*((pairs*.618+.2)%1),q:Q[]=[[x,z],[x+1.25*cos(a),z+1.25*sin(a)]];if(!q.every(p=>free(p[0],p[1],2.1)))continue;pairs++
   q.forEach(([X,Z],i)=>{const y=i?.98:1.50,R=.38+.04*r();for(const s of [0,1,2])b.pipe(black(),[[X+.26*cos(s*2.1),.01,Z+.26*sin(s*2.1)],[X,.10,Z]],.014,3);b.pipe(black(),[[X,0,Z],[X,y,Z]],.017,low?3:5);balls.push([X,y,Z,R]);things.push({x:X,z:Z,r:.45,h:y+.4})})}
  if(balls.length)root.add(mums(balls,low,rand(1931)));
  // Tubs of upright pine boards, longer than a man's stride and as high as his knee, no two boards of one brown. In them stands what the town
  // gardeners bring in June: striped flax, a slim cypress, a golden one, hydrangeas, and grey and wine red leaves that hang over the edge.
  let tubs=0;for(const [x,z,yaw] of [[27.4,29.6,1.2],[33.6,31.4,1.4],[31.6,-6.4,1.75],[34.6,3.2,1.5],[33.4,-31,1.4],[35.4,-22.6,1.6],[-5.2,-26.2,.3],[9.6,-3.4,-.5],[13.2,-6.6,.4],[-29.6,15.2,1.7],[-34.8,20.4,1.5],[17.2,49.4,.1],[6.4,55.8,.1],[-13.4,-57.6,.2],[-3.2,-63.6,0],[31.8,12.2,1.5],[-26.4,-39.6,1.1],[-31.8,-44.2,1.2],[3.4,33.6,.7],[20.6,-62.8,-.1]] as const){if(tubs>(low?5:10)||!free(x,z,1.35))continue;const kind=tubs++%3
   const f=new Face(b,x,0,z,yaw),n=low?12:28,H=.45,P=(i:number,q=1):Q=>{const t=2*PI*i/n,c_=cos(t),s_=sin(t);return [.70*q*Math.sign(c_)*abs(c_)**.72,.36*q*Math.sign(s_)*abs(s_)**.85]},pine=paint('timber',0xb98144),soil=paint('render',0x3a2f24)
   for(let i=0;i<n;i++){const p=P(i),q=P(i+1),h=H+.018*(r()-.5),k_=.70+.55*r();b.hue=[k_,k_*(.94+.06*r()),k_*.88];b.leaf(pine,f.at(p[0],0,p[1]),f.at(q[0],0,q[1]),f.at(q[0],h,q[1]),f.at(p[0],h,p[1]),[0,1,0]);const u=P(i,.95),v=P(i+1,.95);if(!low)b.leaf(pine,f.at(p[0],h,p[1]),f.at(q[0],h,q[1]),f.at(v[0],h,v[1]),f.at(u[0],h,u[1]))}b.hue=undefined
   for(let i=1;i<n-1;i++){const o=P(0,.95),p=P(i,.95),q=P(i+1,.95);b.tri(soil,f.at(o[0],H-.05,o[1]),f.at(q[0],H-.05,q[1]),f.at(p[0],H-.05,p[1]))}
   const heads=(u0:number,u1:number,o:number,m:number,tints:readonly T.Color[])=>{for(let i=0;i<m;i++){const u=u0+(u1-u0)*(i+.5)/m,p=f.at(u+.05*(r()-.5),H+.13+.09*r(),o+.10*(r()-.5)),d=f.at(u*.5,0,o+1);l.knob('hydrangeas',p[0],p[1],p[2],.115+.03*r(),[(d[0]-x)*.5,1,(d[2]-z)*.5],{tint:tints[floor(r()*tints.length)].clone().multiplyScalar(.82+.3*r()),ao:.92})}const c_=[...f.at((u0+u1)/2,H+.02,o*.8)] as [number,number,number];l.dome('broad',c_,[abs(cos(yaw))*(u1-u0)*.5+.16,.20,abs(sin(yaw))*(u1-u0)*.5+.16],low?4:11,.24,{from:-.25,shade:.5})}
   const flax=(u:number,o:number,t:T.Color)=>{const p=f.at(u,H-.06,o);l.tuft('strap',p[0],p[1],p[2],.62,1.12,low?3:7,{tint:t,sway:.5});if(!low)l.tuft('strap',p[0],p[1],p[2],.95,.70,4,{tint:t.clone().multiplyScalar(.8),sway:.6})}
   const slim=(u:number,o:number,h:number,w:number,t:T.Color)=>{const p=f.at(u,H-.05,o);b.pipe(paint('timber',0x4a3a2c),[p,[p[0],p[1]+h*.8,p[2]]],.016,low?3:5);for(let i=0,m=low?14:58;i<m;i++){const q=(i+.5)/m,a=i*2.4+r(),R=w*(1-q)**.55*(.5+.6*r());l.card('cypress',p[0]+R*cos(a),p[1]+.06+h*q*.94,p[2]+R*sin(a),.20+.22*(1-q),.34+.16*(1-q),{yaw:PI/2-a,pitch:-.35*r(),sway:.35,tint:t.clone().multiplyScalar(.75+.4*r()),n:[cos(a),.45,sin(a)],ao:.55+.45*min(1,R/w*1.2)})}}
   const spill=(u:number,w:number,t:T.Color,name:'box'|'grape',size:number)=>{const c_=f.at(u,H+.10,.02);for(let i=0,m=low?16:90;i<m;i++){const a=i*2.4,q=((i+.5)/m)**.5,y=.30*(1-q*q)+.06*r(),p=f.at(u+w*q*cos(a),H+y-(q>.8?.10*r():0),.40*q*sin(a));l.card(name,p[0],p[1],p[2],size*(.8+.5*r()),size*(.8+.5*r()),{yaw:6.3*r(),pitch:-1.2+1.1*q+.5*(r()-.5),sway:.2,tint:t.clone().multiplyScalar(.7+.55*r()),n:[(p[0]-c_[0])*1.4,.9,(p[2]-c_[2])*1.4],ao:.6+.4*q})}}
   const gold_=new T.Color(1.15,1.2,.42),green_=new T.Color(.72,.92,.62),stripe=new T.Color(1.18,1.22,.86)
   if(kind===0){flax(.30,-.04,stripe);slim(-.42,-.06,.85,.17,gold_);heads(-.52,.56,.18,8,[petals.white,petals.white,petals.white,petals.deep])}
   else if(kind===1){slim(-.34,-.05,1.75,.21,green_);spill(.28,.44,new T.Color(1.0,1.06,1.05),'box',.15);spill(-.44,.26,new T.Color(.92,.30,.46),'grape',.17)}
   else{flax(-.38,0,stripe);spill(.18,.40,new T.Color(1.3,1.25,.5),'box',.15);heads(.10,.60,.16,4,[petals.pink,petals.violet])}
   things.push({x,z,r:.75,h:1.5})}
 }
 g.end(root)
 return things
}
