// The pond in the ring of Geneva, which stays where it is from the first class to the last: a black basin of water,
// turf laid round it in mats with firs on them, some of them sprayed white, a cabin of boards, a timber bridge over
// the ditch that two fences of the Grand Prix stand on, and behind it the sand track between two log walls that the
// cross-country class goes along. Where it all lies is on the plans of the course builders; the ditch, the bridge and
// the firs are in every photo. The circles nobody can ride into are in content/small.ts.
import * as T from 'three'
import {group,rand} from '../mesh'
import {Body,type P3} from './body'
import {Craft,M} from './fences-craft'
import {Leaves} from './planters-leaves'
import {finish} from './planters'
import {limb,shrub,spruce} from './planters-trees'
import type {Stage} from './real/stage'
import {turfBlades,turfPaint} from './laid-turf'
import {cabin} from './palexpo-cabin'
import {paint,settle} from './surfaces'

const {PI,sin,cos,hypot,min,max}=Math,twig=M('bark',0x5d5048,{wear:.1})
const heart=[-1.9,-7.6] as const
// The mats of turf: middle, half length and half width, and which way they lie, in degrees.
const mats:[x:number,z:number,a:number,b:number,turn:number][]=[[2.7,-13.7,2.3,1.75,-38],[-1.0,-14.3,1.9,1.5,0],[4.9,-7.9,1.5,1.35,0],[3.5,-3.4,1.75,1.4,40],[-1.9,-.5,2.1,1.5,8],[-7.8,-11.0,2.1,1.5,60],[-9.1,-7.7,2.2,1.25,82],[-8.7,-4.1,1.9,1.5,-60],[-2.0,-20.4,1.25,.9,20],[-9.5,-18.2,1.4,1.05,20]]
// Firs, as they stand on the photographs of December 2024 (0024, 0059, 0063, 0085): hardly one is taller than a rider on foot,
// most reach to the hip, they stand in thickets, and every third has been sprayed. x, z, how high, and what: w sprayed, r dyed.
const firs:[number,number,number,('w'|'r')?][]=[
 // Beside the cabin and along the log.
 [4.0,-14.4,1.5,'w'],[1.3,-13.0,1.75,'w'],[1.3,-12.2,.95],[.6,-13.7,1.2],[4.5,-13.5,.8],[.2,-12.9,.9],[1.2,-15.0,1.0],
 [-.4,-15.1,1.45,'w'],[-1.5,-15.0,.95],[-2.2,-14.6,1.25],[.0,-14.4,1.35],
 // On both sides of the bridge.
 [5.5,-8.6,1.25],[4.5,-8.5,.9],[5.9,-7.5,1.0],[4.6,-7.1,.7],[3.2,-3.2,1.3],[4.4,-2.9,1.55,'w'],[3.4,-2.3,1.2,'w'],[2.6,-3.0,.95],[4.2,-3.9,.8],[2.3,-1.9,.75],
 // Towards the gate.
 [-3.0,-.2,1.5,'w'],[-1.9,-.6,1.15],[-1.0,-.1,1.6,'w'],[-.5,-.9,.85],[-2.4,.5,.9],[-1.6,.6,1.0],[-3.4,-.9,.8],[-.2,.3,.7],
 // Behind it, where they stand closest.
 [-7.5,-12.2,1.55,'w'],[-8.2,-11.2,1.3],[-7.2,-11.0,1.0],[-8.5,-10.3,1.7,'w'],[-8.0,-9.6,1.05],[-9.2,-9.1,1.15,'r'],[-8.7,-8.4,.85],[-9.5,-7.9,1.6,'w'],[-9.0,-7.0,1.15],[-9.4,-6.2,1.2],[-8.6,-5.4,.95],[-9.2,-4.6,1.65,'w'],[-8.3,-4.2,1.25],[-8.9,-3.4,1.0],[-7.9,-3.1,1.4,'w'],[-7.6,-2.3,.8],
 // Two that are dyed the red of the show, and those at the ends of the log walls.
 [4.75,-7.35,1.0,'r'],[-1.6,-20.7,1.3,'w'],[-2.4,-20.2,.95],[-9.9,-18.5,1.45],[-9.1,-17.8,1.1,'w']]
// What fills the gaps under them: x, z, how high, and which are bushes of box.
const under:[number,number,number,1?][]=[
 [3.5,-14.9,.55],[2.2,-15.1,.5],[.9,-14.3,.55],[-.9,-14.1,.5,1],[-1.7,-13.9,.62],[4.9,-12.8,.42],[3.9,-15.0,.5],
 [5.1,-7.9,.6],[5.6,-9.3,.45],[3.7,-2.9,.55],[4.9,-3.4,.5],[2.9,-3.9,.6],[2.9,-2.35,.42,1],
 [-2.6,-.9,.5],[-1.4,.2,.55],[-.9,.7,.45,1],[-3.3,.4,.5],
 [-7.8,-11.8,.6],[-8.9,-11.9,.5],[-8.0,-10.4,.6],[-9.1,-10.1,.5,1],[-8.6,-9.2,.5],[-9.9,-8.9,.5],[-9.1,-7.6,.6],[-8.5,-6.7,.5,1],[-9.0,-5.5,.55],[-9.8,-5.3,.45],[-8.7,-4.8,.5],[-8.4,-2.6,.55],[-9.6,-3.8,.45,1]]
// Whatever the nursery had left over is pushed in between them, root ball against root ball: from ten paces a thicket is one dark
// mass with white tips in it. The mat it stands on, how many, and how far from its middle they begin.
const thickets:[mat:number,n:number,from:number][]=[[0,12,.25],[1,11,.15],[2,9,.25],[3,12,.20],[4,13,.20],[5,13,.10],[6,14,.10],[7,13,.12],[8,4,.3],[9,6,.3]]
// The firs at the two gates: x, z, how high, and whether they are sprayed white.
export const gateFirs=[[18.35,59.35,1.9,1],[17.55,59.5,1.15,1],[19.25,59.72,3.1,0],[26.35,59.35,2.2,1],[27.02,58.7,1.45,1],[26.95,59.6,3.3,0],[-20.25,59.55,2.0,1],[-21.15,59.0,1.3,1],[-19.75,59.75,2.9,0],[-27.0,53.05,1.8,1],[-26.35,54.0,1.2,1]] as const
export function pond(s:Stage,b_:Body,lamps:{rows:readonly number[],high:number}){
 void b_
 const {low}=s,b=new Body(),root=group(s.root),r=rand(1926),turf=turfPaint(0x263a1f),dark=paint('render',0x1b1d1e),log=paint('timber',0x8a6442),pale=paint('timber',0xd2ab74)
 root.name='Pond'
 // The shore wanders: out to the bridge and the ditch, in where the thickets stand, and in again under the log.
 const near=(t:number,a:number,w:number)=>{const d=Math.atan2(sin(t-a),cos(t-a))/w;return Math.exp(-d*d)},rim=(t:number)=>4.95+.24*sin(3*t+1)+.17*sin(5*t)+.72*near(t,1.25,.42)+.45*near(t,4.1,.5)-.30*near(t,3.35,.35),n=low?32:88
 // ---- The basin: a lip of black sheet that the sand leans against, and water a hand below it
 const at=(t:number,k:number,y:number):P3=>[heart[0]+(rim(t)+k)*sin(t),y,heart[1]+(rim(t)+k)*cos(t)]
 for(let i=0;i<n;i++){const t=i*2*PI/n,u=(i+1)*2*PI/n;b.quad(dark,at(t,.16,.012),at(u,.16,.012),at(u,0,.07),at(t,0,.07));b.quad(dark,at(t,0,.07),at(u,0,.07),at(u,-.05,.02),at(t,-.05,.02))}
 // The turf: mats a few centimetres thick, trodden down at the edge until they run out on the sand, never quite round.
 for(const [x,z,a,c,turn] of mats){
  const q=turn*PI/180,m=low?12:26,p=(i:number,k:number,y:number):P3=>{const t=i*2*PI/m,e=k*(1+.07*sin(3*t+x)+.05*sin(5*t+z)),u=a*e*cos(t),v=c*e*sin(t);return [x+u*cos(q)-v*sin(q),y,z+u*sin(q)+v*cos(q)]}
  for(let i=0;i<m;i++){b.tri(turf,[x,.092,z],p(i+1,.90,.085),p(i,.90,.085),[1,0,0]);for(const [k,y,k1,y1] of [[.90,.085,.97,.060],[.97,.060,1.012,.018],[1.012,.018,1.026,.002]] as const)b.quad(turf,p(i,k,y),p(i+1,k,y),p(i+1,k1,y1),p(i,k1,y1),[1,0,0])}
 }
 // Between them a strip of it runs round the water, but not where the bridge stands and not under the sheet.
 const strip=(t:number)=>1-near(t,1.25,.22)*1.3,edge=(t:number)=>rim(t)+.10+max(0,(6.12+.10*sin(7*t)-rim(t)-.10)*min(1,strip(t)*1.2))
 for(let i=0;i<n;i++){const t=i*2*PI/n,u=(i+1)*2*PI/n;if(strip(t)<.12||strip(u)<.12)continue;const o=(q:number,k:number,y:number)=>at(q,edge(q)-rim(q)+k,y);b.quad(turf,at(t,.06,.085),o(t,0,.045),o(u,0,.045),at(u,.06,.085),[1,0,0]);b.quad(turf,o(t,0,.045),o(t,.05,.002),o(u,.05,.002),o(u,0,.045),[1,0,0])}
 // The sheet the water lies on is turquoise, and at the back somebody has pulled it up over the edge and left it in folds.
 {const fold=Array.from({length:224},(_,i)=>{const j=i>>1,q=i&1;return Math.max(0,Math.min(1,.46+.30*sin(j*(q?.31:.23)+1.7*sin(j*.071+q)+q*2)+.16*sin(j*(q?.83:.67)+2.1)+.10*(r()-.5)))}),sheet=paint('canvas',0x2c8388),a=3.75,c=5.35,m=low?14:110,p=(i:number,j:number):P3=>{const t=a+(c-a)*i/m,e=sin(PI*i/m)**.4,f=fold[i*2],g_=fold[i*2+1];return at(t,[-.30,-.06,.05+.12*f,.24+.18*g_][j]*e,[.03,.08+.06*f,.20+.16*f+.06*g_,.10-.02*f][j]*e+.012)};for(let i=0;i<m;i++)for(let j=0;j<3;j++){const q=.93+.14*(((i*7+j*3)%5)/4);b.hue=[q,q,q];b.leaf(sheet,p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j),[1,0,0])}b.hue=undefined}
 // ---- The bridge: a low arch of planks laid close, a curved board along each side, and rails of planed timber that follow the arch
 {const x0=4.55,x1=7.1,z=-5.05,w=.62,m=low?9:17,y=(t:number)=>.13+.40*sin(PI*(.05+.90*t)),X=(t:number)=>x0+(x1-x0)*t,S=low?5:12
  for(let i=0;i<m;i++){const q=.86+.22*r();b.hue=[q,q*(.97+.03*r()),q*.96];b.bar(pale,[X(i/m)+.004,y(i/m),z],[X((i+1)/m)-.004,y((i+1)/m),z],2*w+.05*(r()-.5),.045)}b.hue=undefined
  for(const e of [-1,1]){for(let i=0;i<S;i++){const t=i/S,u=(i+1)/S;b.bar(pale,[X(t),y(t)-.13,z+e*w*.96],[X(u),y(u)-.13,z+e*w*.96],.045,.24,false);for(const [h,k] of [[.30,.07],[.54,.07],[.78,.07],[1.0,.09]] as const)b.bar(pale,[X(t),y(t)+h,z+e*(w+.05)],[X(u),y(u)+h,z+e*(w+.05)],.035,k,false)}
   for(let i=0;i<6;i++){const t=i/5,q=.90+.16*r();b.hue=[q,q,q*.97];b.bar(pale,[X(t),max(0,y(t)-.30),z+e*w],[X(t),y(t)+1.10,z+e*w],.075,.075)}b.hue=undefined}
  b.turn(log,7.15,-6.35,[[.13,0],[.135,.6],[.12,1.18],[0,1.2]],low?7:11)}
 // ---- The cabin, on its mat between the log and the bridge
 cabin(b,2.55,-13.75,.62,low,r)
 // ---- The track of sand and its two walls of logs, one on top of the other
 {const P=[-.7,-20.3],Q=[-10.9,-17.4],p2=[.5,-15.6],q2=[-9.6,-12.7]
  const wall=(A:readonly number[],B:readonly number[],h:number)=>{const m=h>.6?4:3,d=h/m;for(let j=0;j<m;j++){const e=.12*(r()-.5);b.pipe(log,[[A[0]+e,.02+d*(j+.5),A[1]],[B[0]+e,.02+d*(j+.5),B[1]]],d*.52,low?5:8,d*.52,true)}const l=hypot(B[0]-A[0],B[1]-A[1]),k=Math.round(l/1.9);for(let i=0;i<=k;i++){const t=i/k;b.pipe(log,[[A[0]+(B[0]-A[0])*t,0,A[1]+(B[1]-A[1])*t+.14],[A[0]+(B[0]-A[0])*t,h+.10,A[1]+(B[1]-A[1])*t+.14]],.055,low?5:7,.055,true)}}
  const mix=(a:readonly number[],c:readonly number[],t:number)=>[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t]
  wall(mix(P,Q,.17),mix(P,Q,.80),.74);wall(mix(p2,q2,.30),mix(p2,q2,.74),.52)}
 // The trunk that the cross-country horses jump into the water: half a metre thick, on a box of dark boards, and a low jetty of the same.
 {const A:P3=[-4.75,.86,-12.55],B:P3=[-1.95,.94,-13.15],bark=paint('timber',0xa0774a),board=paint('timber',0x3a2a1f),dx=B[0]-A[0],dz=B[2]-A[2],l=hypot(dx,dz),k=low?4:15;b.pipe(bark,[A,[(A[0]+B[0])/2,.91,(A[2]+B[2])/2+.02],B],.27,low?7:14,.24,true)
  for(const e of [-1,1])for(let i=0;i<k;i++){const t=.06+.88*(i+.5)/k,h=.60+.05*sin(i*2.3),X=A[0]+dx*t-dz/l*e*.30,Z=A[2]+dz*t+dx/l*e*.30;b.hue=[.8+.4*r(),.8+.4*r(),.8+.4*r()];b.bar(board,[X,0,Z],[X,h,Z],.88*l/k-.012,.035);b.hue=undefined}
  for(const t of [.05,.95])b.bar(board,[A[0]+dx*t,.0,A[2]+dz*t],[A[0]+dx*t,.66,A[2]+dz*t],.16,.56);b.slab(board,-6.4,.13,-10.6,.95,.20,.7);for(let i=0;i<4;i++)b.slab(board,-6.4,.245,-10.86+.18*i,1.0,.03,.15)}
 // Stones between the turf and the lip, few of them, split and not turned.
 const stone=paint('stone',0x77746e);for(let i=0;i<(low?3:7);i++){const t=1.75+(i<4?1.5*r():3.2+2.6*r()),h=.07+.13*r()**2,[x,,z]=at(t,.02+.22*r(),0),e=low?5:7,w=r()*6.3,ring=(k:number,y:number,o:number)=>Array.from({length:e},(_,j):P3=>{const a=w+j*2*PI/e,q=k*h*(1.15+.5*sin(a*2+w)+.22*sin(j*5.1+i));return [x+q*cos(a),y*h+o*h*sin(j*3.7+i),z+q*sin(a)]}),A=ring(1.25,.0,0),B=ring(1.1,.62,.14),C=ring(.55,1.02,.10),top:P3=[x+.1*h,h*1.12,z];{const g_=.7+.5*r();b.hue=[g_,g_*(.97+.03*r()),g_*(.90+.08*r())]}for(let j=0;j<e;j++){const q=(j+1)%e;b.quad(stone,A[q],A[j],B[j],B[q]);b.quad(stone,B[q],B[j],C[j],C[q]);b.tri(stone,C[q],C[j],top)}b.hue=undefined}
 b.into(root);settle(root,{cell:low?0:46})
 // ---- The water: black sheet under it, so that it gives back the lamps and little else
 const w=new T.CircleGeometry(1,n);{const p=w.getAttribute('position');for(let i=1;i<p.count;i++){const t=Math.atan2(p.getX(i),p.getY(i)),k=rim(t);p.setXY(i,sin(t)*k,cos(t)*k)}w.rotateX(-PI/2);const uv=w.getAttribute('uv');for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/3,p.getZ(i)/3);w.computeVertexNormals()}
 // (The circle was turned over with it: what was up the page is now away from the gate.)
 const water=new T.Mesh(w,new T.MeshStandardMaterial({color:0x2c2f42,roughness:.09,metalness:0,envMapIntensity:low?1.9:.7}));water.scale.z=-1;water.material.side=T.DoubleSide;water.position.set(heart[0],.045,heart[1]);water.name='Water of the pond';water.receiveShadow=true;root.add(water);const now={value:0};if(!low)mirrored(water.material,lamps,now)
 // ---- What grows there
 // Nothing stands with its root ball on the sand.
 const laid=(x:number,z:number)=>{const t=Math.atan2(x-heart[0],z-heart[1]),d=hypot(x-heart[0],z-heart[1]);if(d>rim(t)+.15&&d<edge(t)-.12)return true;return mats.some(([mx,mz,a,c,turn])=>{const q=turn*PI/180,u=(x-mx)*cos(q)+(z-mz)*sin(q),v=(z-mz)*cos(q)-(x-mx)*sin(q),e=Math.atan2(v/c,u/a);return hypot(u/a,v/c)<.90*(1+.07*sin(3*e+mx)+.05*sin(5*e+mz))})}
 const k=new Craft(low,8*13+1926),l=new Leaves(low,8*17+1926),g={k,l,r:l.r}
 const red=new T.Color(15,1.7,.8),fir=(k:number):[number,number,number]=>[.48*k,.70*k,(.98-.08*k)*(.85+.3*r())]
 for(const [i,[x,z,h,what]] of firs.entries()){if(low&&i%3===1||!laid(x,z))continue;const c=.9+.25*r();spruce(g,x,.085,z,h*(.92+.16*r()),what==='w'?'flocked':what==='r'?red:fir(c),what==='w'?.80:.60,what==='w'?1.52:1.61)}
 // At both gates firs from the same nursery, half of them sprayed white, low junipers at their feet (0055, 0010).
 for(const [i,[x,z,h,white]] of gateFirs.entries()){if(low&&i%2)continue;const c=.9+.25*r();spruce(g,x,.03,z,h,white?'snow':fir(c*1.75),white?.64:.50,white?1.60:1.68);if(!low)for(let j=0;j<2;j++){const a=j*2.1+i;spruce(g,x+.42*cos(a),.03,z-.14-.30*Math.abs(sin(a)),.34+.20*r(),j===1&&white?'snow':fir(c*1.6),.30,1.9)}}
 // Between the firs hardly any turf shows: dwarf pines, low junipers and bushes of box from the same nursery fill the thickets up to the knee.
 if(!low)for(const [x,z,h,box] of under){if(!laid(x,z))continue;const c=.85+.3*r();if(box)shrub(g,[x,.085,z],h*(.9+.2*r()),h*(.60+.22*r()),{kind:'privet',tint:new T.Color(.62*c,.70*c,.52),size:.42,slim:.7,full:.62,stems:2});else spruce(g,x,.085,z,h*(.9+.35*r()),fir(c*.95),.38+.08*r(),2.0+.4*r())}
 if(!low)for(const [m,n,from] of thickets){const [x,z,a,c,turn]=mats[m],q=turn*PI/180;for(let i=0;i<n;i++){
  const t=i*2.39996+m,e=from+(.86-from)*Math.sqrt((i+.5)/n),u=a*e*cos(t),v=c*e*sin(t),X=x+u*cos(q)-v*sin(q)+.2*(r()-.5),Z=z+u*sin(q)+v*cos(q)+.2*(r()-.5);if(hypot(X-heart[0],Z-heart[1])<rim(Math.atan2(X-heart[0],Z-heart[1]))+.10||hypot(X-2.55,Z+13.75)<1.3||hypot(X-3.15,Z+12.9)<.95||firs.some(f=>hypot(f[0]-X,f[1]-Z)<.27)||!laid(X,Z))continue
  const h=(.55+.75*r()**1.4)*(1.12-.35*e),k_=.82+.3*r(),white=r()<.17;spruce(g,X,.085,Z,h,white?'flocked':fir(k_*.95),.325+.075*r(),1.95+.45*r())}}
 // What stands up out of the turf: blades all over it, more of them and longer ones along the cut edge.
 if(!low){
  const spots:[number,number,number,number][]=[]
  for(const [x,z,a,c,turn] of mats){const q=turn*PI/180,C=cos(q),S=sin(q);for(let i=0,m=Math.round(a*c*PI*430);i<m;i++){
   const t=r()*2*PI,rim_=i%4===0,e=rim_?.93+.075*r():Math.sqrt(r())*.96,k=e*(1+.07*sin(3*t+x)+.05*sin(5*t+z)),u=a*k*cos(t),v=c*k*sin(t),X=x+u*C-v*S,Z=z+u*S+v*C,d=hypot(X-heart[0],Z-heart[1]);if(d<rim(Math.atan2(X-heart[0],Z-heart[1]))+.08)continue
   spots.push([X,Z,e<.93?.088:.085-.043*min(1,(e-.93)/.07),rim_?1:0])}}
  for(let i=0;i<11500;i++){const t=r()*2*PI,w=strip(t)<.12?0:edge(t)-rim(t)-.06;if(w<=0||r()>w/1.15)continue;const rim_=i%4===0,e=rim_?(r()<.7?1-.05*r():.03*r()):r(),[X,,Z]=at(t,.06+w*e,0);spots.push([X,Z,.085-.04*e,rim_?1:0])}
  root.add(turfBlades(0x263a1f,spots,1926))
 }
 // White poinsettias in twos and threes at the foot of the firs, dry grass, a bush that has lost its leaves.
 for(const [i,[x,z,a,c,turn]] of mats.entries()){const q=turn*PI/180;for(let j=0;j<(low?1:3);j++){if((i*3+j)%4===1)continue;const t=j*2.1+i*1.7,u=a*.74*cos(t),v=c*.72*sin(t),X=x+u*cos(q)-v*sin(q),Z=z+u*sin(q)+v*cos(q);for(let e=0;e<(low?2:7);e++)l.card('cyclamen',X+.34*(r()-.5),.09,Z+.34*(r()-.5),.24,.24+.07*r(),{yaw:r()*6.3,tint:new T.Color(1.12,1.08,.86),ao:.9})}
  if(!low&&i%3===0)for(let e=0;e<5;e++)l.tuft('feathergrass',x+.8*a*(r()-.5),.08,z+.8*c*(r()-.5),.42,.55+.3*r(),3,{tint:new T.Color(.72,.68,.56),ao:.8})}
 if(!low)for(const [x,z,h] of [[.9,-12.9,1.15],[-7.9,-11.9,1.3],[3.0,-2.4,1.0]] as const)for(let e=0;e<16;e++){const a=e*2.4,q=.25+.55*r(),P:[number,number,number]=[x+.05*sin(a),.08,z+.05*cos(a)],Q:[number,number,number]=[x+q*.55*h*sin(a),.08+h*(.55+.4*r()),z+q*.55*h*cos(a)];limb(k,twig,[P,[(P[0]+Q[0])/2+.04*(r()-.5),P[1]+(Q[1]-P[1])*.55,(P[2]+Q[2])/2+.04*(r()-.5)],Q],.007,.002,3)}
 finish(root,8,k,l,low,false)
 return (seconds:number)=>{now.value=seconds}
}
// What stands round it is seen in it once more, upside down (0024, 0059): the white firs plainest, the green ones as dark
// gaps between them, the trunk as a pale bar. A cone for each tree is all the ripples leave of it, so there is no second
// picture of the hall to be drawn.
function mirrored(m:T.MeshStandardMaterial,lamps:{rows:readonly number[],high:number},now:{value:number}){
 const list=firs.filter(f=>f[2]>.88),n=list.length,v=(x:number)=>x.toFixed(3)
 m.onBeforeCompile=s=>{
  s.uniforms.pondNow=now
  s.vertexShader='varying vec3 pondAt;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n pondAt=(modelMatrix*vec4(transformed,1.)).xyz;')
  s.fragmentShader=`varying vec3 pondAt;uniform float pondNow;
   const vec4 pondFirs[${n}]=vec4[${n}](${list.map(([x,z,h,k])=>`vec4(${v(x)},${v(z)},${v(h)},${k==='w'?1:k==='r'?2:0}.)`).join()});
   float pondHash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
   float pondNoise(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(pondHash(i),pondHash(i+vec2(1.,0.)),f.x),mix(pondHash(i+vec2(0.,1.)),pondHash(i+1.),f.x),f.y);}
  `+s.fragmentShader.replace('#include <opaque_fragment>',`
   {vec3 look_=normalize(pondAt-cameraPosition);// The air of the hall and a pump under the jetty keep it moving a little: two sets of ripples that cross.
    float go_=pondNow*.42;vec2 ripple_=.55*vec2(pondNoise(pondAt.xz*vec2(5.,9.)+go_*vec2(1.3,2.1)),pondNoise(pondAt.zx*vec2(6.,8.)+7.-go_*vec2(1.7,1.1)))+.45*vec2(pondNoise(pondAt.xz*vec2(8.,4.)-go_*vec2(2.,.7)+3.),pondNoise(pondAt.zx*vec2(4.,10.)+go_*vec2(.8,2.4)+11.))-.5;
    vec3 up_=normalize(vec3(ripple_.x*.062,1.,ripple_.y*.062)),d_=reflect(look_,up_);float flat_=length(d_.xz),first_=1e3,there_=0.;vec3 seen_=vec3(0.);
    vec2 way_=d_.xz/max(flat_,1e-4);float rise_=d_.y/max(flat_,1e-4);
    // First which tree it is, by its cone alone, then what it looks like there.
    vec4 fir_=vec4(0.);float side_=0.,rag_=.80+.40*pondNoise(pondAt.xz*vec2(7.,5.)+3.+go_*vec2(1.1,1.9));
    for(int i=0;i<${n};i++){vec4 f_=pondFirs[i];vec2 to_=f_.xy-pondAt.xz;float t_=dot(to_,way_),k_=(t_*rise_-.04)/f_.z,s_=abs(to_.x*way_.y-to_.y*way_.x);
     if(t_>.1&&t_<first_&&s_<f_.z*.33*(1.02-k_)*rag_){first_=t_;fir_=f_;side_=s_;}}
    if(first_<1e3){float y_=first_*rise_-.04,k_=y_/fir_.z,r_=fir_.z*.33*(1.02-k_)*rag_;
     there_=smoothstep(r_,r_*.60,side_)*(.35+.65*smoothstep(.30,.62,pondNoise(vec2(side_*5.+go_,first_*7.)+go_*.8)))*(1.-.45*k_);seen_=(fir_.w>1.5?vec3(.15,.05,.025):fir_.w>.5?vec3(.46,.50,.52):vec3(.030,.052,.022))*(.55+.9*pondNoise(vec2(side_*26.,y_*30.)+fir_.xy*5.))*(.45+.6*k_);}
    // The trunk lies over the far edge.
    {vec2 a_=vec2(-4.75,-12.55),b_=vec2(-1.95,-13.15),e_=b_-a_,q_=pondAt.xz-a_;float w_=way_.x*e_.y-way_.y*e_.x,t_=(-q_.x*e_.y+q_.y*e_.x)/w_,u_=(-q_.x*way_.y+q_.y*way_.x)/w_;
     if(t_>0.&&t_<first_&&u_>.0&&u_<1.){float y_=t_*rise_;if(y_<1.16){seen_=y_>.62?vec3(.26,.17,.095)*(.6+.5*smoothstep(.62,1.1,y_)):vec3(.012,.009,.007);there_=1.;first_=t_;}}}
    // Over it hang the bells in their rows: small hard points that the ripples pull apart.
    float bell_=0.;{float climb_=max(d_.y,.02),r_=(${v(lamps.high)}-pondAt.y)/climb_;vec2 hit_=pondAt.xz+d_.xz*r_;
     ${lamps.rows.map(x=>`{float z_=(hit_.y+37.6)/4.35+${v(Math.sin(x*3.1)*.5)},i_=floor(z_+.5),h_=pondHash(vec2(i_,${v(x)}));vec2 o_=vec2(hit_.x-(${v(x)})-.3*(h_-.5),(z_-i_)*4.35-.7*(fract(h_*7.)-.5));bell_+=(.35+h_*h_)*exp(-dot(o_,o_)*14.);}`).join('\n     ')}}
    bell_*=1.-there_;
    float glance_=.04+.96*pow(1.-clamp(dot(-look_,up_),0.,1.),5.);
    vec3 fall_=reflectedLight.directDiffuse/max(diffuseColor.rgb,vec3(1e-3))+.35*reflectedLight.indirectDiffuse/max(diffuseColor.rgb,vec3(1e-3));
    outgoingLight=mix(outgoingLight,reflectedLight.directDiffuse*.6+seen_*fall_*glance_*1.25,there_)+vec3(.93,.96,1.)*bell_*glance_*22.;}
   #include <opaque_fragment>`)
 }
 m.customProgramCacheKey=()=>'pond of Geneva'
}
