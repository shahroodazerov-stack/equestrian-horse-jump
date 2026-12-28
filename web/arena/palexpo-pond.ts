// The pond in the ring of Geneva, which stays where it is from the first class to the last: a black basin of water,
// turf laid round it in mats with firs on them, some of them sprayed white, a cabin of boards, a timber bridge over
// the ditch that two fences of the Grand Prix stand on, and behind it the sand track between two log walls that the
// cross-country class goes along. Where it all lies is on the plans of the course builders; the ditch, the bridge and
// the firs are in every photo. The circles nobody can ride into are in content/small.ts.
import * as T from 'three'
import {group,rand} from '../mesh'
import {Body,type P3} from './body'
import {Craft} from './fences-craft'
import {Leaves} from './planters-leaves'
import {finish} from './planters'
import {spruce} from './planters-trees'
import type {Stage} from './real/stage'
import {paint,settle} from './surfaces'

const {PI,sin,cos,hypot,min}=Math
const heart=[-1.9,-7.6] as const
// The mats of turf: middle, half length and half width, and which way they lie, in degrees.
const mats:[x:number,z:number,a:number,b:number,turn:number][]=[[2.7,-13.7,2.3,1.75,-38],[-1.0,-14.3,1.9,1.5,0],[4.9,-7.9,1.5,1.35,0],[3.5,-3.4,1.75,1.4,40],[-1.9,-.5,2.1,1.5,8],[-7.8,-11.0,2.1,1.5,60],[-9.1,-7.7,2.2,1.25,82],[-8.7,-4.1,1.9,1.5,-60],[-2.0,-20.4,1.25,.9,20],[-9.5,-18.2,1.4,1.05,20]]
// Firs: x, z, how high, and white ones.
const firs:[number,number,number,boolean?][]=[[3.6,-14.6,2.5],[1.4,-13.2,2.1,true],[2.2,-14.9,1.7],[4.2,-13.1,1.5],[3.0,-12.3,1.25],[-.2,-14.9,1.9],[-1.8,-14.0,2.3,true],[-1.4,-15.2,1.4],[5.3,-8.4,2.2],[4.6,-7.2,1.5],[5.6,-7.4,1.2,true],[3.1,-3.9,2.7],[4.3,-3.0,1.8,true],[2.5,-2.7,1.6],[3.9,-4.2,1.3],
 [-2.9,-.4,2.4],[-1.3,-.9,1.9,true],[-.6,.1,1.5],[-2.1,.4,1.3],[-7.4,-11.7,2.2,true],[-8.3,-10.4,1.8],[-7.1,-10.2,1.3],[-9.3,-8.6,2.5],[-8.9,-7.2,1.6],[-9.6,-6.6,1.9,true],[-8.4,-4.6,2.1],[-9.2,-3.6,1.6],[-8.0,-3.4,1.3],[-1.6,-20.8,1.5],[-2.5,-20.1,1.2,true],[-9.9,-18.5,1.7],[-9.1,-17.8,1.3]]
export function pond(s:Stage,b_:Body){
 void b_
 const {low}=s,b=new Body(),root=group(s.root),r=rand(1926),turf=paint('fibre',0x22361a),dark=paint('render',0x1b1d1e),log=paint('timber',0x8a6442),pale=paint('timber',0xd2ab74)
 root.name='Pond'
 const rim=(t:number)=>5.75+.28*sin(3*t+1)+.2*sin(5*t),n=low?28:64
 // ---- The basin: a lip of black sheet that the sand leans against, and water a hand below it
 const at=(t:number,k:number,y:number):P3=>[heart[0]+(rim(t)+k)*sin(t),y,heart[1]+(rim(t)+k)*cos(t)]
 for(let i=0;i<n;i++){const t=i*2*PI/n,u=(i+1)*2*PI/n;b.quad(dark,at(t,.16,.012),at(u,.16,.012),at(u,0,.07),at(t,0,.07));b.quad(dark,at(t,0,.07),at(u,0,.07),at(u,-.05,.02),at(t,-.05,.02))}
 // The turf: mats a few centimetres thick with a cut edge, never quite round.
 for(const [x,z,a,c,turn] of mats){
  const q=turn*PI/180,m=low?12:26,p=(i:number,k:number,y:number):P3=>{const t=i*2*PI/m,e=k*(1+.07*sin(3*t+x)+.05*sin(5*t+z)),u=a*e*cos(t),v=c*e*sin(t);return [x+u*cos(q)-v*sin(q),y,z+u*sin(q)+v*cos(q)]}
  for(let i=0;i<m;i++){b.tri(turf,[x,.13,z],p(i+1,1,.085),p(i,1,.085),[1,0,0]);b.quad(turf,p(i,1,.085),p(i+1,1,.085),p(i+1,1.06,.005),p(i,1.06,.005))}
 }
 // ---- The bridge: four planks high, with rails of round timber on both sides
 {const x0=4.7,x1=7.0,z=-5.05,w=.62,m=9,y=(t:number)=>.16+.62*sin(PI*min(1,.12+t*.76)),X=(t:number)=>x0+(x1-x0)*t
  for(let i=0;i<m;i++){const t=(i+.5)/m;b.slab(pale,X(t),y(t),z,(x1-x0)/m-.02,.05,2*w)}
  for(const e of [-1,1]){for(let i=0;i<m-1;i+=low?2:1){const t=(i+.5)/m,u=min(m-.5,i+(low?2.5:1.5))/m;for(const h of [.42,.72,.98])b.bar(pale,[X(t),y(t)+h,z+e*w],[X(u),y(u)+h,z+e*w],.05,.07,false);b.bar(pale,[X(t),y(t)-.16,z+e*w*.9],[X(u),y(u)-.16,z+e*w*.9],.09,.18,false)}
   for(const i of [0,2,4,6,8]){const t=(i+.5)/m;b.bar(pale,[X(t),0,z+e*w],[X(t),y(t)+1.06,z+e*w],.08,.08)}}
  b.turn(log,7.15,-6.35,[[.13,0],[.135,.6],[.12,1.18],[0,1.2]],low?7:11)}
 // ---- The cabin: a roof of boards down to the ground, snow sprayed along its edges, a door in green
 {const X=2.55,Z=-13.75,a=.62,c=cos(a),q=sin(a),p=(u:number,y:number,v:number):P3=>[X+u*c+v*q,.1+y,Z-u*q+v*c],W=.92,H=1.62,L=.95,snow=paint('render',0xe9ebec),k=low?3:8
  for(const e of [-1,1]){for(let i=0;i<k;i++){const t=i/k,u=(i+1)/k,o=.035*(i%2);b.leaf(pale,p(e*(W*(1-t)+o),H*t,-L),p(e*(W*(1-t)+o),H*t,L),p(e*(W*(1-u)+o),H*u-.012,L),p(e*(W*(1-u)+o),H*u-.012,-L))}for(const v of [-L,L])b.bar(snow,p(e*(W+.04),0,v),p(0,H+.05,v),.07,.06)}
  for(const v of [-L+.12,L-.12]){b.tri(log,p(-W+.1,0,v),p(W-.1,0,v),p(0,H-.12,v));b.tri(log,p(W-.1,0,v),p(-W+.1,0,v),p(0,H-.12,v))}
  b.leaf(paint('steel',0x1d4d33),p(-.2,0,L-.1),p(.2,0,L-.1),p(.2,.86,L-.1),p(-.2,.86,L-.1))
  // Small trees cut out of board, painted red.
  const red=paint('steel',0xc4161c);for(const [x,z,h] of [[1.5,-15.6,.72],[1.1,-15.1,.55],[4.6,-14.3,.62]] as const)for(const [y,w] of [[.05,.30],[.30,.23],[.55,.15]] as const){const A:P3=[x-w*h*1.4,.1+y*h,z],B:P3=[x+w*h*1.4,.1+y*h,z],C:P3=[x,.1+(y+.45)*h,z];b.tri(red,A,B,C);b.tri(red,B,A,C)}}
 // ---- The track of sand and its two walls of logs, one on top of the other
 {const P=[-.7,-20.3],Q=[-10.9,-17.4],p2=[.5,-15.6],q2=[-9.6,-12.7]
  const wall=(A:readonly number[],B:readonly number[],h:number)=>{const m=h>.6?4:3,d=h/m;for(let j=0;j<m;j++){const e=.12*(r()-.5);b.pipe(log,[[A[0]+e,.02+d*(j+.5),A[1]],[B[0]+e,.02+d*(j+.5),B[1]]],d*.52,low?5:8,d*.52,true)}const l=hypot(B[0]-A[0],B[1]-A[1]),k=Math.round(l/1.9);for(let i=0;i<=k;i++){const t=i/k;b.pipe(log,[[A[0]+(B[0]-A[0])*t,0,A[1]+(B[1]-A[1])*t+.14],[A[0]+(B[0]-A[0])*t,h+.10,A[1]+(B[1]-A[1])*t+.14]],.055,low?5:7,.055,true)}}
  const mix=(a:readonly number[],c:readonly number[],t:number)=>[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t]
  wall(mix(P,Q,.17),mix(P,Q,.80),.74);wall(mix(p2,q2,.30),mix(p2,q2,.74),.52)}
 // An oak trunk that lies in the water, and stones where the turf meets it.
 b.pipe(log,[[-3.6,.10,-3.2],[-1.1,.20,-3.9]],.2,low?6:10,.16,true)
 const stone=paint('stone',0x8d8a84);for(let i=0;i<(low?9:26);i++){const t=r()*6.28,k=.12+.5*r(),h=.12+.2*r(),[x,,z]=at(t,k,0);b.turn(stone,x,z,[[h*.9,0],[h,h*.4],[h*.7,h*.85],[0,h]],low?5:7)}
 b.into(root);settle(root,{cell:low?0:46})
 // ---- The water: black sheet under it, so that it gives back the lamps and little else
 const w=new T.CircleGeometry(1,n);{const p=w.getAttribute('position');for(let i=1;i<p.count;i++){const t=Math.atan2(p.getX(i),p.getY(i)),k=rim(t);p.setXY(i,sin(t)*k,cos(t)*k)}w.rotateX(-PI/2);const uv=w.getAttribute('uv');for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/3,p.getZ(i)/3);w.computeVertexNormals()}
 // (The circle was turned over with it: what was up the page is now away from the gate.)
 const water=new T.Mesh(w,new T.MeshStandardMaterial({color:0x1c1f1b,roughness:.035,metalness:0,envMapIntensity:2.2}));water.scale.z=-1;water.material.side=T.DoubleSide;water.position.set(heart[0],.045,heart[1]);water.name='Water of the pond';water.receiveShadow=true;root.add(water)
 // ---- What grows there
 const k=new Craft(low,8*13+1926),l=new Leaves(low,8*17+1926),g={k,l,r:l.r}
 const needle=new T.Color(.25,.29,.33),red=new T.Color(6.4,.02,.55),blade=new T.Color(.42,.50,.30)
 for(const [i,[x,z,h,snow]] of firs.entries()){if(low&&i%2)continue;spruce(g,x,.09,z,h*(.94+.12*r()),snow?'snow':i%6===3?red:needle,1.45)}
 // Blades along the cut edge of the mats, where nobody mows them.
 if(!low)for(const [i,[x,z,a,c,turn]] of mats.entries()){const q=turn*PI/180;for(let j=0;j<34;j++){const t=j*2*PI/34+i,e=.96+.07*sin(3*t+x)+.05*sin(5*t+z)-.05*r(),u=a*e*cos(t),v=c*e*sin(t);l.tuft('grass',x+u*cos(q)-v*sin(q),.07,z+u*sin(q)+v*cos(q),.20,.10+.07*r(),2,{tint:blade,ao:.8})}}
 // Low cushions under them: laurel, fern, ivy that hangs over the lip, a few cyclamen.
 for(const [i,[x,z,a,c,turn]] of mats.entries()){const q=turn*PI/180;for(let j=0;j<(low?3:9);j++){const t=j*2.4+i,e=.55+.35*r(),u=a*e*cos(t),v=c*e*sin(t);l.dome((['broad','fern','ivy','box','fern'] as const)[(j*3+i)%5],[x+u*cos(q)-v*sin(q),.15,z+u*sin(q)+v*cos(q)],[.27,.17,.27],low?5:12,.19,{shade:.62});if(!low&&(i+j)%4===0)for(let e=0;e<3;e++)l.card('cyclamen',x+u*cos(q)-v*sin(q)+.2*r()-.1,.14,z+u*sin(q)+v*cos(q)+.2*r()-.1,.26,.30,{yaw:r()*6.3,tint:new T.Color(j%2?1.1:.95,j%2?.98:.16,j%2?.98:.30),ao:.9})}}
 finish(root,8,k,l,low,false)
}
void PI
