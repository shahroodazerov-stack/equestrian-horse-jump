// Rotterdam, a wood beside the water. Beeches stand over a wagon hood of orange
// sailcloth on dark ribs. Ahead a canal with reeds, a white drawbridge, brick
// houses with stepped gables; then the lake, old barges under brown sail, the
// mills in their row on the dyke, and in the pearl-grey haze the bridge with
// its one bent mast and the towers of the city.
import * as T from 'three'
import {lived,shutters as leaves,stack,downpipe,scaffold} from './lived'
import {group} from '../mesh'
import type {Making} from '../tribunes'
import {ridge as hills,stand as far} from './behind'
import {Body,along,type P3} from './body'
import {Face,courses,limb,membrane,plan,towers,turning,type Tier} from './joinery'
import {arches,ball,dice,pool,sash,swell,type Lift} from './masonry'
import {P,begin,flank,type Work} from './parts'
import type {Setting} from './places'
import {aired,mound,turfed} from './sward'
import {paint,settle,shelter} from './surfaces'

const {sin,cos,PI,abs,exp,hypot,max,min,round,floor}=Math
type M=T.Material
const tar=()=>paint('timber',0x3d2f26),oak=()=>paint('timber',0x8a6a4b),orange=()=>paint('canvas',0xec7a24),glow=()=>paint('canvas',0xf79a4a),white=()=>paint('timber',0xf5f3ea),stone=()=>paint('stone',0xddd5c1),glass=()=>paint('glass',0x303e46),green=()=>paint('timber',0x24493c),klinker=()=>paint('brick',0x8a5341),dark=()=>paint('steel',0x272d30),thatch=()=>[0x7a6850,0x6d5c46,0x857257].map(c=>paint('fibre',c)),pan=()=>[0xa8563a,0xb3624a,0x99502f].map(c=>paint('brick',c))
const cam=(deg:number,d:number):[number,number]=>[-30+d*sin(deg*PI/180),66-d*cos(deg*PI/180)]
const spot=(p:P3):[number,number]=>[p[0],p[2]]

// ---------------------------------------------------------------- the wagon hood
// A rib springs from the ground behind the rows, goes over them and stops in the air.
const rib=(t:number):[number,number]=>{const s=1-t,a=s*s*s,b=3*s*s*t,c=3*s*t*t,d=t*t*t;return [b*12.2+c*18.7+d*11.3,-(a*20.4+b*23+c*12+d*1.2)]}
const bay=8.25,cloth=(i:number,u:number,t:number,o=0):P3=>{const [y,z]=rib(t),[y1,z1]=rib(min(1,t+.01)),[y0,z0]=rib(max(0,t-.01)),l=hypot(y1-y0,z1-z0)||1,e=sin(PI*u),n=o-.95*e*sin(PI*min(1,.12+t*.86))**.6,lip=max(0,t-.8)/.2*1.7*e;return [-57.75+(i+u)*bay,y+(z1-z0)/l*n+(y0-y)/hypot(y-y0,z-z0||1)*lip*.4,z-(y1-y0)/l*n-lip]}
const under=(_x:number,z:number)=>{let a=.12,b=1;for(let i=0;i<14;i++){const m=(a+b)/2;if(rib(m)[1]<z)a=m;else b=m}return rib(a)[0]-.7}
const shade=(half:number)=>shelter([11.2,-1.6],[1.6,-3.3],-18.4,half,under)
function stand(m:Making){
 const half=57.75,low=m.low,{k,end}=begin(m,shade(half),1701),{b}=k,R=tar(),O=orange(),G=glow(),Z=P.zinc(),nt=low?9:20,nu=low?4:9
 for(let i=0;i<14;i++){const seam=(u:number)=>u<.08||u>.92?paint('canvas',0xf6efe0):O;membrane(b,seam,(u,v)=>cloth(i,1-u,.07+.93*v,.05),nu*(low?1:1.4)|0,nt,false,'v');membrane(b,(u)=>u<.08||u>.92?paint('canvas',0xf6efe0):G,(u,v)=>cloth(i,u,.07+.93*v,0),nu*(low?1:1.4)|0,nt,false,'v');b.pipe(paint('fibre',0xf2ead6),Array.from({length:nu+1},(_,j)=>cloth(i,j/nu,1,.03)),.075,low?4:6)
  // Laces hold the cloth to the ribs.
  if(!low)for(let j=2;j<18;j++)for(const u of [.012,.988]){const p=cloth(i,u,.1+j*.05,.1),q=cloth(i,u<.5?0:1,.1+j*.05+.015,.34);b.pipe(paint('fibre',0xe9e0c8),[p,q],.022,3)}}
 for(let i=0;i<=14;i++){const x=-half+i*bay,n=low?9:22,X=min(half-.2,max(-half+.2,x));limb(b,R,Array.from({length:n+1},(_,j)=>{const [y,z]=rib(j/n*1.045>1?1:j/n),e=j===n?.7:0;return [X,y-e*.42,z+e] as P3}),Array.from({length:n+1},(_,j)=>[.36,1.02-.62*j/n] as [number,number]),[1,0,0]);const [hy,hz]=rib(1);b.slab(Z,X,hy-.32,hz+.72,.42,.5,.1);b.slab(P.concrete(),X,.35,-20.5,1.1,.9,1.6,'b')
  // Two props meet the rib where it carries most, feet in steel shoes.
  if(i%2===0){const [py,pz]=rib(.80);for(const s of i===0?[1]:i===14?[-1]:[-1,1]){b.pipe(oak(),[[X+s*.35,.5,-2.7],[X+s*1.5,py*.55,-3.4],[X+s*.2,py-.5,pz]],.13,low?6:9,.1);b.turn(Z,X+s*.35,-2.7,[[.24,0],[.24,.1],[.15,.2],[.15,.75]],low?6:10)}b.slab(Z,X,py-.55,pz,.5,.4,.6)}
  b.slab(R,X,(5.06+under(0,-11.45))/2+.2,-11.45,.24,under(0,-11.45)-4.7,.24,'tb');
  // A lantern on every rib, a pennant on every other one.
  const [ly,lz]=rib(.93);b.pipe(dark(),[[X,ly-.4,lz],[X,ly-1.6,lz]],.025,4);b.turn(paint('glass',0xf7e7bf),X,lz,[[.1,ly-2.2],[.26,ly-2.1],[.28,ly-1.8],[.12,ly-1.6]],low?6:10);b.turn(dark(),X,lz,[[.34,ly-1.8],[.12,ly-1.5],[.03,ly-1.45]],low?6:10)}
 for(const t of [.3,.45,.6,.75,.9]){const [y,z]=rib(t);b.pipe(R,[[-half,y-.45,z],[half,y-.45,z]],.12,low?5:8)}
 // Boards of black tarred timber close the back; a row of small white windows.
 const f=new Face(b,0,0,-18.2);f.boards(R,-half,half,6.96,8.6,0,low?.6:.22);for(let i=0;i<28;i++){const u=-half+(i+.5)*half/14;if(i%3===2)continue;f.box(white(),u-.95,u+.95,7.3,8.4,.02,.09,'k');f.box(glass(),u-.85,u+.85,7.4,8.3,.09,.11,'k');for(const q of [-.28,.28])f.box(white(),u+q-.03,u+q+.03,7.4,8.3,.11,.14,'ktb')}
 b.slab(oak(),0,6.83,-16.75,2*half,.26,2.9,'',[1,0,0]);for(const s of [-1,1]){flank(b,s*half,s,[[-3.25,2],[-3.7,2],[-15.4,7.5],[-15.41,6.96]],-18.4,R);const n=low?6:14,g=.13;for(let j=0;j<n;j++){const t0=g+j*(.62-g)/n,t1=g+(j+1)*(.62-g)/n,[y0,z0]=rib(t0),[y1,z1]=rib(t1);b.leaf(clear_(),[s*half,min(7.6,y0-.4),max(z0,-18.2)],[s*half,min(7.6,y1-.4),max(z1,-18.2)],[s*half,y1-.5,z1],[s*half,y0-.4,z0],[0,1,0])}}
 for(let i=0,c=low?14:56;i<c;i++)k.person((k.r()-.5)*2*(half-2),6.96,-15.8-1.4*k.r(),false)
 return end()
}
const clear_=()=>paint('timber',0x4a3a2e)

// ---------------------------------------------------------------- brick houses
// Narrow, because the tax was on the width. Each closes its roof in its own way.
function gevel(b:Body,x:number,z:number,yaw:number,w:number,floors:number,i:number,low:boolean){
 const f=new Face(b,x,.5,z,yaw),B=i===1?paint('render',0xe4ddcb):i===5?paint('render',0x4f4a44):paint('brick',[0x8f4f3b,0x6f4336,0xb5795a,0x7d5a48,0x9b5a40][i%5]),S=stone(),W=white(),D=paint('timber',[0x24493c,0x7a2a26,0x23405e][i%3]),R=pan(),h=w/2,g=3.9,s=3.1,H=g+floors*s,A=5.8+.3*(i%3),L=12;f.box(B,-h,h,-1,H,-L,0,'b');f.box(stone(),-h-.05,h+.05,-1,.7,-L,.1,'b')
 // The gable: steps, a neck between scrolls, a bell or a spout.
 const kind=i%4;if(kind===0||kind===2){const n=5;for(let e=0;e<n;e++){const q=h*(1-e/n)+.12;f.box(B,-q,q,H+e*A/n,H+(e+1)*A/n,-.5,.02,'b');for(const t of [-1,1])f.box(S,t*q-(t>0?h/n+.08:.08),t*q+(t>0?.08:h/n+.08),H+(e+1)*A/n,H+(e+1)*A/n+.17,-.6,.12)}f.box(B,-.55,.55,H+A,H+A+1.1,-.5,.02,'b');f.box(S,-.7,.7,H+A+1.1,H+A+1.3,-.6,.12)}
 else{const n=low?6:14,E=(t:number)=>kind===1?t<.12?h:h*(.46+.54*(1-min(1,(t-.12)/.42))**2.2):h*(1-.62*t**.8-.12*sin(PI*t));for(let e=0;e<n;e++){const t=e/n,q=(e+1)/n,a=E(t),c=E(q);b.quad(B,f.at(-a,H+t*A,.02),f.at(a,H+t*A,.02),f.at(c,H+q*A,.02),f.at(-c,H+q*A,.02),f.way(1,0));b.quad(B,f.at(a,H+t*A,-.5),f.at(-a,H+t*A,-.5),f.at(-c,H+q*A,-.5),f.at(c,H+q*A,-.5));for(const o of [-1,1])b.bar(S,f.at(o*a,H+t*A,-.2),f.at(o*c,H+q*A,-.2),.7,.22)}f.box(S,-E(1)-.2,E(1)+.2,H+A,H+A+.25,-.6,.2);b.tri(S,f.at(-E(1)-.1,H+A+.25,.1),f.at(E(1)+.1,H+A+.25,.1),f.at(0,H+A+1.3,.1));b.tri(S,f.at(E(1)+.1,H+A+.25,-.4),f.at(-E(1)-.1,H+A+.25,-.4),f.at(0,H+A+1.3,-.4))}
 const T0=H+A-.5;courses(b,R,f.at(-h-.1,H-.05,-L),f.at(-h-.1,H-.05,-.4),f.at(0,T0,-.4),f.at(0,T0,-L),low?1.6:.6);courses(b,R,f.at(h+.1,H-.05,-.4),f.at(h+.1,H-.05,-L),f.at(0,T0,-L),f.at(0,T0,-.4),low?1.6:.6)
 const n=w>7.4?3:2,win=(u:number,v:number,q:number,t:number,sh:boolean)=>{f.box(W,u-q/2-.12,u+q/2+.12,v-.12,v+t+.12,0,.06,'k');{const c=.55+1.1*spread(i*17+u*3.1+v);b.hue=[c,c,c*1.05]}f.box(glass(),u-q/2,u+q/2,v,v+t,.06,.08,'k');b.hue=undefined;lived(f,u,v,q,t,.08);if(!low){f.box(W,u-.035,u+.035,v,v+t,.08,.12,'ktb');for(let e=1;e<4;e++)f.box(W,u-q/2,u+q/2,v+e*t/4-.025,v+e*t/4+.025,.08,.12,'klr')}f.box(S,u-q/2-.2,u+q/2+.2,v+t+.12,v+t+.42,0,.08,'k');if(sh)leaves(f,u,v,q+.24,t,D,.06,!low)}
 for(let e=0;e<floors;e++){for(let a=0;a<n;a++)win(-h+(a+.5)*w/n,g+e*s+.45,1.15,2.1,(i+e)%2===0&&n<3);if(e)f.box(S,-h,h,g+e*s-.15,g+e*s+.02,0,.06,'k')}f.box(S,-h,h,g-.2,g+.1,0,.14,'k');win(0,H+.8,1.2,1.9,true);for(let a=1;a<n;a++)win(-h+(a+.5)*w/n,.9,1.3,2.6,false);const u=-h+w/n/2;f.box(S,u-.85,u+.85,0,3.5,0,.14,'k');f.box(D,u-.58,u+.58,.2,2.6,.14,.2,'k');f.box(glass(),u-.58,u+.58,2.7,3.3,.14,.17,'k');for(let e=0;e<3;e++)f.box(S,u-1,u+1,-.5,.2-.2*e,.1,.6+.35*e,'k');b.bar(tar(),f.at(0,H+A*.66,0),f.at(0,H+A*.66,1.3),.22,.26);stack(f,(i%2?1:-1)*h*.45,T0-2.4,-L*(.35+.3*spread(i)),1.1,3.6+spread(i+4),.8,B,1+i%3);if(!low)downpipe(f,(i%2?1:-1)*(h-.16),-.4,H-.2,.02)
}
// ---------------------------------------------------------------- mills
// Eight sides of thatch over a brick foot, a stage to reach the sails from, a cap that follows the wind.
function mill(root:T.Object3D,b:Body,x:number,y:number,z:number,yaw:number,s:number,i:number,low:boolean,air:number,bare=false){
 const T0=thatch(),W=white(),G=green(),t=PI/8+yaw,ring=(m:M,rows:number[][])=>b.turn(m,x,z,rows.map(([r,v])=>[r*s,y+v*s]),8,[0,1,0],undefined,t,t+2*PI);ring(paint('brick',0x8f4f3b),[[5.6,-3],[5.3,6]]);ring(W,[[5.5,5.8],[5.5,6.3],[4.9,6.4]]);const N=low?4:9,R=(v:number)=>4.95-2.35*((v-6.3)/14.2)**.72;for(let j=0;j<N;j++){const a=6.3+14.2*j/N,c=6.3+14.2*(j+1)/N;ring(T0[j%3],[[R(a)+.12,a],[R(c),c]]);ring(T0[(j+1)%3],[[R(a),a],[R(a)+.12,a]])}ring(W,[[2.7,20.3],[2.95,20.5],[2.95,20.9],[2.6,21]])
 // The stage, its struts and rail.
 ring(oak(),[[4.9,6.3],[8.2,6.3],[8.2,6.55],[4.8,6.55]]);const q=(a:number,r:number,v:number):P3=>[x+r*s*sin(a),y+v*s,z+r*s*cos(a)];for(let j=0;j<16;j++){const a=t+j*PI/8,c=a+PI/8,r=(e:number)=>8.05/cos(((e-t)%(PI/4)+PI/4)%(PI/4)-PI/8)*cos(PI/8);b.bar(W,q(a,r(a),6.5),q(a,r(a),7.7),.12*s,.12*s,false);b.bar(W,q(a,r(a),7.65),q(c,r(c),7.65),.12*s,.14*s,false);b.bar(W,q(a,r(a),7.1),q(c,r(c),7.1),.07*s,.08*s,false);if(j%2===0)b.bar(tar(),q(a,5.2,3.6),q(a,7.8,6.3),.22*s,.22*s,false)}
 const f=new Face(b,x,y,z,yaw);for(const [v,w] of [[9.5,.55],[13.4,.5],[17,.42]]){f.box(W,(-w-.14)*s,(w+.14)*s,v*s,(v+1.5)*s,(R(v)*.9)*s,(R(v)*.97+.16)*s,'k');f.box(glass(),-w*s,w*s,(v+.14)*s,(v+1.36)*s,(R(v)*.97+.16)*s,(R(v)*.97+.2)*s,'k')}f.box(W,-1.2*s,1.2*s,0,3.4*s,5*s,5.3*s,'k');f.box(G,-.95*s,.95*s,0,3.1*s,5.3*s,5.36*s,'k')
 // The cap is an upturned boat.
 const n=low?5:10,m=low?4:8,C=(u:number,v:number):P3=>{const o=-3.5+7*u,w=2.85*(1-abs(2*u-1.1)**3*.55),h=2.6+1.5*(1-u)**.6*0+1.0*u;return f.at(w*s*cos(PI*v),(20.8+h*sin(PI*v)**.75)*s,o*s)};for(let a=0;a<n;a++)for(let c=0;c<m;c++){b.quad(T0[(a+c)%2],C(a/n,c/m),C(a/n,(c+1)/m),C((a+1)/n,(c+1)/m),C((a+1)/n,c/m))}for(const u of [0,1])for(let c=0;c<m;c++){const p=C(u,c/m),r=C(u,(c+1)/m),o=f.at(0,20.8*s,(u?3.5:-3.5)*s);u?b.tri(G,o,p,r):b.tri(G,o,r,p)}f.box(W,-2.2*s,2.2*s,20.7*s,21.2*s,3.45*s,3.75*s,'');f.box(paint('timber',0xb5372c),-.7*s,.7*s,21.6*s,22.6*s,3.5*s,3.8*s,'k');b.bar(tar(),f.at(0,22.2*s,2*s),f.at(0,22.4*s,5.2*s),.6*s,.6*s);for(const e of [-1,1]){b.bar(W,f.at(e*2.6*s,21.4*s,-3*s),f.at(e*.6*s,8*s,-8.4*s),.2*s,.24*s,false)}b.bar(W,f.at(0,23.4*s,-3.4*s),f.at(0,7.6*s,-8.6*s),.2*s,.24*s,false)
 // One has its sails on the ground: the axle came out in spring, and the thatcher is still up there.
 if(bare){scaffold(new Face(b,...f.at(0,0,2.9*s),yaw),-4.6*s,4.6*s,21*s,2.2*s,0xc9c2ae);scaffold(new Face(b,...f.at(3.2*s,0,0),yaw+PI/2),-2.6*s,2.6*s,16*s,2.4*s,0xc9c2ae);for(const e of [-1,1])b.bar(tar(),f.at(-15*s,1.1*s,(7+e)*s),f.at(-2*s,1.4*s,(7.6-e)*s),.34*s,.3*s);return}
 // Four sails of lath, cloth reefed on two of them.
 const v=new Body(),K=tar();for(let e=0;e<4;e++){const a=e*PI/2,d=(u:number,o:number,w=0):P3=>[(cos(a)*u-sin(a)*o)*s,(sin(a)*u+cos(a)*o)*s,w*s];v.bar(K,d(0,0),d(13.4,0),.34*s,.3*s);for(let j=0;j<(low?6:15);j++){const u=2.6+j*(low?2:.76);v.bar(K,d(u,-.45,.05),d(u,1.95,.22),.09*s,.07*s)}for(const o of [.7,1.35,1.92])v.bar(K,d(2.6,o,.12),d(13.3,o,.12),.07*s,.07*s);v.bar(W,d(2.4,-.5,.04),d(13.4,-.5,.04),.24*s,.05*s);if((e+i)%2===0){const c=paint('canvas',i%2?0xb5563a:0xe9dfc6);v.leaf(c,d(2.6,.05,.26),d(i%2?13.2:9.5,.05,.26),d(i%2?13.2:9.5,1.9,.32),d(2.6,1.9,.32))}}ball(v,paint('steel',0xd0402e),0,0,.35*s,.55*s,8);const g=turning(root,v,f.at(0,22.4*s,5.3*s),yaw,-(.42+.06*sin(i*2)),'Sails of a mill',o=>settle(o,{cast:false}));g.children.forEach(o=>{o.rotation.z=0});if(air)aired(g,air,1)
}
// ---------------------------------------------------------------- water
// Reed stands where the bank is soft: blades that bend, brown plumes.
function rushes(b:Body,n:number,at:(r:()=>number)=>[number,number],y:number,seed:number){
 const r=dice(seed),G=[0x6f8a45,0x86995a,0x5d7a3c,0xa8a468].map(c=>paint('canvas',c)),B=paint('canvas',0x8a6448);for(let i=0;i<n;i++){const [x,z]=at(r),a=6.28*r(),h=1.5+1.1*r(),l=.25+.35*r(),w=.035+.02*r(),c=cos(a),s=sin(a),m=G[floor(r()*4)],p:P3=[x,y,z],q:P3=[x+c*l*.35,y+h*.62,z+s*l*.35],e:P3=[x+c*l,y+h,z+s*l],o=(v:P3,k:number):P3=>[v[0]-s*w*k,v[1],v[2]+c*w*k];b.leaf(m,o(p,-1),o(p,1),o(q,.8),o(q,-.8),[0,1,0]);b.tri(m,o(q,-.8),o(q,.8),e,[0,1,0]);b.tri(m,o(q,.8),o(q,-.8),e,[0,1,0]);if(i%6===0){const t:P3=[x+c*.1,y+h+.35,z+s*.1];b.pipe(B,[[x,y+h*.5,z],t],.02,3);b.pipe(B,[[t[0],t[1]-.1,t[2]],[t[0]+.06*c,t[1]+.3,t[2]+.06*s]],.07,4,.02)}}
}
// A flat-bottomed barge: round bows, a leeboard on each side, one tall brown sail.
function barge(b:Body,x:number,z:number,yaw:number,s:number,i:number,low:boolean,y=0){
 const f=new Face(b,x,y-.2,z,yaw),n=low?6:12,H=paint('steel',[0x2b3a35,0x23303c,0x3a2c26][i%3]),Y=paint('timber',0xc99b4f),C=[[0x9a4f33,0x8c452c],[0xb0683e,0xa45e37],[0xe7dcc0,0xdccfae]][i%3].map(c=>paint('canvas',c)),W=(t:number)=>2.3*(1-abs(2*t-1)**4)**.7+.05,U=(t:number)=>-9.5+19*t,h=(t:number)=>1.5+1.1*abs(2*t-1)**2.4;for(let e=0;e<n;e++){const t=e/n,q=(e+1)/n;for(const o of [-1,1])for(const [a,c,m] of [[0,.82,H],[.82,1,Y]] as [number,number,M][]){const p=(k:number,v:number)=>f.at(U(k)*s,v*h(k)*s,o*W(k)*s);o>0?b.quad(m,p(t,a),p(q,a),p(q,c),p(t,c)):b.quad(m,p(q,a),p(t,a),p(t,c),p(q,c))}b.quad(oak(),f.at(U(t)*s,h(t)*.85*s,W(t)*s),f.at(U(q)*s,h(q)*.85*s,W(q)*s),f.at(U(q)*s,h(q)*.85*s,-W(q)*s),f.at(U(t)*s,h(t)*.85*s,-W(t)*s))}
 f.box(oak(),-7*s,-2*s,1.3*s,2.4*s,-1.3*s,1.3*s,'b');for(const o of [-1,1])b.leaf(Y,f.at(-1.4*s,.2*s,o*2.45*s),f.at(.8*s,.1*s,o*2.45*s),f.at(.2*s,2*s,o*2.4*s),f.at(-.8*s,2*s,o*2.4*s));b.pipe(Y,[f.at(2*s,1,0),f.at(1.8*s,18*s,0)],.2*s,6,.1*s);const N=low?3:7,A=[[-8,3,1],[1.7,2.8,.1],[1.7,15.6,.1],[-4.4,18.6,.7]],at=(u:number,v:number)=>{const q=(k:number)=>(A[0][k]*(1-u)+A[1][k]*u)*(1-v)+(A[3][k]*(1-u)+A[2][k]*u)*v;return f.at(q(0)*s,q(1)*s,(q(2)+1.2*sin(PI*u)*sin(PI*(.2+.7*v)))*s)};for(let u=0;u<N;u++)for(let v=0;v<N;v++)b.leaf(C[u%2],at(u/N,v/N),at((u+1)/N,v/N),at((u+1)/N,(v+1)/N),at(u/N,(v+1)/N),[0,1,0]);b.leaf(C[0],f.at(9.6*s,2.8*s,0),f.at(2.4*s,2.9*s,.7*s),f.at(2*s,15*s,.05),f.at(1.96*s,15.2*s,0));b.leaf(orange(),f.at(1.8*s,17.6*s,0),f.at(-.9*s,17.5*s,.3*s),f.at(-.9*s,18.1*s,.3*s),f.at(1.8*s,18.2*s,0))
}
// The drawbridge: white balance beams that a child can move with a chain.
function bridge(b:Body,x:number,z:number,low:boolean){
 const W=white(),f=new Face(b,x,.4,z,.12);f.box(oak(),-2.6,2.6,.9,1.2,-9,9);for(const s of [-1,1]){f.box(klinker(),-3.6,3.6,-1.4,1.1,s*9.6-2,s*9.6+2,'b');for(const o of [-9,-4.5,0,4.5,9])f.box(W,s*2.6-.08,s*2.6+.08,1.2,2.4,o-.08,o+.08,'b');f.box(W,s*2.6-.09,s*2.6+.09,2.3,2.45,-9.6,9.6);b.bar(W,f.at(s*2.6,1.3,-9),f.at(s*2.6,2.3,-4.5),.08,.1,false);b.bar(W,f.at(s*2.6,1.3,4.5),f.at(s*2.6,2.3,9),.08,.1,false)
  // Gate of two posts, the beams over it, chains to the end of the leaf.
  f.box(W,s*2.7-.24,s*2.7+.24,.9,9.4,-5.6,-5.1,'b');b.bar(W,f.at(s*2.5,10.4,-14.6),f.at(s*2.3,9.2,5.4),.34,.5);b.pipe(dark(),[f.at(s*2.3,9.1,5.2),f.at(s*2.5,1.2,5.0)],.05,4);b.bar(W,f.at(s*2.7,4.8,-5.35),f.at(s*2.7,9.2,-8.6),.16,.18,false)}f.box(W,-3.1,3.1,8.7,9.3,-5.7,-5);f.box(W,-2.7,2.7,9.8,11.2,-14.9,-13.4);f.box(W,-2.5,2.5,9.6,10,.2,.6);b.tri(W,f.at(-2.8,9.3,-5),f.at(2.8,9.3,-5),f.at(0,10.3,-5));f.box(dark(),-2.7,2.7,8.8,9.0,-5,-4.94,'k')
 void low
}
const dykeA=cam(8,235),dykeB=cam(25,600)
const reach:Lift=[165,820,27],tide=swell(reach)
const dyke=(x:number,z:number)=>{const dx=dykeB[0]-dykeA[0],dz=dykeB[1]-dykeA[1],l=hypot(dx,dz),t=((x-dykeA[0])*dx+(z-dykeA[1])*dz)/l,o=abs((x-dykeA[0])*dz-(z-dykeA[1])*dx)/l,e=max(0,-60-t,t-l-60);return 5.2*max(0,1-max(0,o-5)/13)*exp(-((e/24)**2))-.6+tide(x,z)}
// The bridge over the river: one mast of white steel that leans back and is bent at the waist, a fan of cables.
function crossing(root:T.Object3D){
 const b=new Body(),W=paint('steel',0xf3f5f5),C=paint('steel',0xdde2e4),A=cam(23,790),B=cam(47,700),L=hypot(B[0]-A[0],B[1]-A[1]),at=(t:number,y:number,o=0):P3=>[A[0]+(B[0]-A[0])*t-(B[1]-A[1])/L*o,y,A[1]+(B[1]-A[1])*t+(B[0]-A[0])/L*o],deck=(t:number)=>14+7*sin(PI*min(1,max(0,t)))
 for(let i=0;i<24;i++)b.bar(W,at(i/24,deck(i/24)),at((i+1)/24,deck((i+1)/24)),13,3,false);for(const t of [.08,.2,.78,.9])b.bar(C,at(t,-3),at(t,deck(t)),5,8,false);const base=.34,waist=at(base-.028,66),top=at(base+.012,152);for(const o of [-11,11])limb(b,W,[at(base+.012,-3,o),at(base-.01,34,o*.6),waist],[[7,8],[6.4,7],[6.4,7]],[0,0,1]);limb(b,W,[at(base-.026,60),at(base-.012,96),top],[[8,8.4],[6.2,6.4],[2.6,3]],[0,0,1]);b.bar(W,waist,at(.17,deck(.17)),4,4.6);for(let i=0;i<16;i++){const h=.5+.5*i/15;const p=along(at(base-.026,62),top,h);for(const o of [-5,5])b.bar(C,p,at(base+.09+i*.034,deck(.5)+1,o),.5,.5,false)}for(let i=0;i<4;i++)b.bar(C,along(waist,top,.6+.12*i),at(.175-.006*i,deck(.17)+1),.9,.9,false)
 far(root,b,'Bridge with the bent mast',1.7,1.3)
}
function city():Tier[]{const l:Tier[]=[],T_=(a:number,d:number,w:number,q:number,h:number,glass:number,wall:number,way:0|1|2|3,t=.3)=>l.push({p:plan(...cam(a,d),w,q,4,t),b:-3,h,glass,wall,way});for(const [a,w,q,h,g,c,y] of [[17.5,15,13,88,0x6d8794,0xb9a48c,3],[19.6,12,12,126,0x5f7c8c,0xdcdfe0,2],[21.4,17,12,98,0x8198a2,0x9a6a52,3],[23.8,13,13,150,0x5c7888,0xe6e8e8,2],[26,20,13,112,0x7c949e,0xc9ccca,1],[28.4,12,12,165,0x4f6c7c,0xf0f1ef,2],[30.2,16,14,134,0x6f8a97,0xa9b0b2,0],[32.2,13,12,176,0x64808f,0xdfe3e4,2],[35,22,12,120,0x7d929b,0x8d6a58,3],[37.2,14,14,158,0x56727f,0xe9ebea,0],[40,18,13,104,0x809aa5,0xc3beb2,1],[43,13,13,138,0x5f7b8a,0xd5d9da,2],[46,17,13,92,0x7a929d,0xa87a62,3]] as [number,number,number,number,number,number,0|1|2|3][]){T_(a,1010+40*sin(a*3),w,q,h,g,c,y);if(y!==1)T_(a,1010+40*sin(a*3),w*.55,q*.55,h+9,g,c,2)}
 // Three towers in one, shifted against each other, on the quay.
 for(const [a,h,o] of [[33.4,140,0],[34,150,6],[34.6,132,-5]]){T_(a,820,9,11,h*.56,0x6b8796,0xdde2e3,2,.1);T_(a+o*.02,820,9,11,h,0x6b8796,0xe6eaea,2,.1)}
 for(let i=0;i<40;i++){const a=12+42*((i*.618)%1);T_(a,880+60*sin(i),14+8*sin(i*2)**2,10,24+20*abs(sin(i*1.7)),0x74878c,[0x9a6650,0xc4b8a2,0x87584a,0xd3d0c6][i%4],3)}return l}
// Behind the gate the great church of the city: a blunt tower of three storeys, never finished with a spire.
function laurens(root:T.Object3D,low:boolean){
 const b=new Body(),f=new Face(b,14,2,196,PI+.1),B=paint('stone',0xa59479),S=paint('stone',0xc9bca0),D=paint('render',0x3f3a33),R=[0x565d64,0x5f676e,0x4e555c].map(c=>paint('stone',c)),w=9.4;for(const [v0,v1,q] of [[0,20,w],[20,40,w-.7],[40,58,w-1.4]]){f.box(B,-q,q,v0,v1,-2*w+(w-q),-(w-q),'b');f.box(S,-q-.5,q+.5,v1-.7,v1+.3,-2*w+(w-q)-.5,-(w-q)+.5);for(let s=0;s<4;s++){const o=q,g=new Face(b,...f.at(0,0,-w),f.yaw+s*PI/2);for(const u of [-q,q])g.box(S,u-.9,u+.9,v0,v1-.7,o-.6,o+.7,'b');arches(new Face(b,...g.at(0,v0+2,o+.42),g.yaw),B,{u0:-q+.9,u1:q-.9,n:3,v0:0,v1:v1-v0-3.4,w:3.2,spring:(v1-v0)*.62,rise:1.5,deep:.42,trim:S,glass:v0?D:undefined,low})}}f.box(S,-w+.6,w-.6,58,60,-2*w+2,-2+.4,'b');for(const u of [-7,7])for(const o of [-16.6,-2.2]){const p=f.at(u,0,o);b.turn(S,p[0],p[2],[[1,58],[1,63],[.1,67]],6)}
 // The long nave with its slate roof runs away to the left, a small spire on the crossing.
 const g=new Face(b,...f.at(-w,0,-w),f.yaw);for(const [u0,u1,h,d,r] of [[-64,.4,17,7.4,12],[-64,.4,10,14,0]]){g.box(B,u0,u1,0,h,-d,d,'b');if(r)for(const s of [-1,1])courses(b,R,...(s>0?[g.at(u0,h,d+.6),g.at(u1,h,d+.6),g.at(u1,h+r,0),g.at(u0,h+r,0)]:[g.at(u1,h,-d-.6),g.at(u0,h,-d-.6),g.at(u0,h+r,0),g.at(u1,h+r,0)]) as [P3,P3,P3,P3],low?2.4:1)}for(let i=0;i<8;i++){const u=-60+i*7.6;g.box(D,u-1.6,u+1.6,2.6,8.4,14,14.1,'k');g.box(D,u-1.3,u+1.3,11.6,16,7.4,7.5,'k');g.box(S,u+3.1,u+4.5,0,10.6,14,15.4,'b')}for(const s of [-1,1])b.quad(R[0],...(s>0?[g.at(-64,10,14.4),g.at(.4,10,14.4),g.at(.4,13.4,7.4),g.at(-64,13.4,7.4)]:[g.at(.4,10,-14.4),g.at(-64,10,-14.4),g.at(-64,13.4,-7.4),g.at(.4,13.4,-7.4)]) as [P3,P3,P3,P3]);{const x=new Face(b,...g.at(-44,0,0),f.yaw);x.box(B,-7,7,0,17,-19,19,'b');b.tri(B,x.at(-7,17,19),x.at(7,17,19),x.at(0,29,19));courses(b,R,x.at(-7.5,16.6,-19),x.at(-7.5,16.6,19.4),x.at(0,29,19.4),x.at(0,29,-19),1.2);courses(b,R,x.at(7.5,16.6,19.4),x.at(7.5,16.6,-19),x.at(0,29,-19),x.at(0,29,19.4),1.2);x.box(D,-2.6,2.6,4,15,19,19.1,'k');const p=x.at(0,0,0);b.turn(paint('sheet',0x7fa294),p[0],p[2],[[2.2,28],[2.2,34],[2.6,34.3],[1.6,37],[.3,46],[.05,49]],8)}
 far(root,b,'The great church',1.4,1.1);for(let i=0;i<6;i++)gevel(b,64+i*8.4,150+2*sin(i),PI,7.6,3+i%2,i+1,low);const e=group(root);b.into(e);settle(e,{cast:false});e.name='Houses behind the gate';hills(root,{name:'Trees of the polder',h:24,z:480,k:4,murk:2.2,low,wave:1.4,seed:23,cloth:['#5d7a3f','#6b8748','#53703a']})
}
function shore(k:Work,low:boolean){
 const {b,r}=k,K=klinker(),S=stone();// Quays of brick with a cap of stone, iron rings, steps down to the water.
 for(const z of [-71,-87.4]){b.slab(K,-4,.0,z,124,1.5,.7,'b',[1,0,0]);b.slab(S,-4,.82,z,124,.2,.95,'',[1,0,0])}b.slab(paint('brick',0x9c7260),-18,.45,-90.6,96,.5,5.8,'b',[1,0,0]);for(let i=0;i<14;i++){const x=-62+i*8;b.turn(dark(),x,-88.4,[[.16,.7],[.12,1.4],[.06,1.6],[.05,4.6]],low?5:8);b.turn(paint('glass',0xf4e8c8),x,-88.4,[[.14,4.6],[.28,5.1],[.22,5.4]],6);b.turn(dark(),x,-88.4,[[.32,5.35],[.1,5.7],[0,5.9]],6)}
 rushes(b,low?260:1500,q=>[-56+104*q()**.9,-72.2-1.5*q()],.1,31);// Reeds in three clumps only: between them the lake comes to the foot of the bank.
 rushes(b,low?220:1300,q=>{const t=q(),c=[[-63,7],[-17,4],[41,20]][t<.3?0:t<.42?1:2];return [62.7+1.4*q()+1.2*sin(t*40),c[0]+c[1]*(q()+q()-1)]},-.35,47)
 // Skiffs in the canal, bicycles on the bridge side, a long jetty in the lake.
 for(const [x,c] of [[-44,0x24493c],[-27,0xf3f0e4],[-9,0xc8562c],[33,0x23405e]] as [number,number][]){const f=new Face(b,x,.1,-80+2*sin(x),.12*sin(x)),m=paint('timber',c);b.quad(m,f.at(-3,0,.7),f.at(3,0,.7),f.at(3.2,.8,1),f.at(-3.2,.8,1));b.quad(m,f.at(3,0,-.7),f.at(-3,0,-.7),f.at(-3.2,.8,-1),f.at(3.2,.8,-1));b.tri(m,f.at(3,0,.7),f.at(4.4,.9,0),f.at(3.2,.8,1));b.tri(m,f.at(3,0,-.7),f.at(3.2,.8,-1),f.at(4.4,.9,0));b.quad(oak(),f.at(-3.2,.5,.9),f.at(3.6,.5,.7),f.at(3.6,.5,-.7),f.at(-3.2,.5,-.9));b.leaf(m,f.at(-3.2,.8,1),f.at(-3.2,.8,-1),f.at(-3,0,-.7),f.at(-3,0,.7));for(const u of [-1.4,.8])f.box(oak(),u-.15,u+.15,.62,.7,-.9,.9)}
 for(let i=0,n=low?14:52;i<n;i++)b.slab(oak(),64+i*42/n,.75,6,42/n-.06,.09,2.6,'b',[0,0,1]);for(let i=0;i<8;i++)for(const s of [-1,1])b.turn(tar(),65+i*5.6,6+s*1.35,[[.15,-1],[.15,1.9],[.03,2.05]],low?5:8)
 for(let i=0,c=low?12:52;i<c;i++){const s=r()<.6;k.person(s?-54+96*r():52+8*r(),.1+(s?.0:0),s?-66.6-2.6*r():-54+108*r(),false,s?(r()-.5):-PI/2+(r()-.5)*2)}
}
function build(m:Making){
 const {k,end}=begin(m,()=>1,1711),low=m.low,land=group(m.sc);land.name='Kralingen';shore(k,low)
 pool(land,{x0:-62,x1:58,z0:-87.1,z1:-71.3,y:.08,colour:0x2c3f3a,name:'Canal'});const lake=group(land);pool(lake,{x0:63,x1:760,z0:-760,z1:140,y:.02,colour:0x34586a,name:'The lake',lift:reach,gleam:[48.5,4.6,1.25]});pool(lake,{x0:-200,x1:63,z0:-760,z1:-118,y:.02,colour:0x34586a,name:'The lake behind the houses',lift:reach});aired(lake,5,1)
 const h=new Body();let x=-64;[7.2,6.6,8.0,6.8,7.6,6.4,8.2,7,7.4].forEach((w,i)=>{gevel(h,x+w/2,-94-.6*(i%2),0,w,[3,4,3,4,2,3,4,3,4][i],i,low);if(i===6)scaffold(new Face(h,x+w/2,.5,-94,0),-w/2+.2,w/2-.2,15.2,.75,0xb9cbb4);x+=w+.03});bridge(h,14,-79,low);const e=group(land);h.into(e);settle(e);e.name='Canal houses and drawbridge'
 const q=new Body();for(const [t,i,z,w] of [[.17,1,1.42,0],[.80,3,1.5,1]] as const){const X=dykeA[0]+(dykeB[0]-dykeA[0])*t,Z=dykeA[1]+(dykeB[1]-dykeA[1])*t;mill(land,q,X,4.2+tide(X,Z),Z,-.35+.05*i-.09*sin(i*2.6),z,i,low,1.0,!w)}far(land,q,'Mills on the dyke',1.0,1);const g=new Body();mill(land,g,82,.4,-84,-.6,1.12,7,low,0);const o=group(land);g.into(o);settle(o);o.name='Mill by the lake';mound(land,turfed('maas',{wild:.6,mown:0}),{x0:-40,x1:300,z0:-560,z1:-120,nx:low?50:110,nz:low?60:140,h:dyke,name:'Dyke'})
 mound(land,turfed('maas',{wild:.5}),{x0:66,x1:98,z0:-100,z1:-68,nx:20,nz:20,h:(x,z)=>1.0*max(0,1-(hypot(x-82,z+84)/15)**3)-.35,name:'Mill island'})
 const s=new Body();// One close by, one far out, the rest on their way home. Open water between them.
 ([[45.2,262,-.3,1.2,0],[55.8,470,-1.25,1.1,2],[32.6,430,-.8,1.2,1],[41.2,600,-.15,1.15,1]] as number[][]).forEach(([a,d,y,z,i])=>{const [X,Z]=cam(a,d);barge(s,X,Z,y,z,i,low,tide(X,Z))});for(let i=0;i<20;i++){const [X,Z]=cam(9+i*2.35+1.6*sin(i*4.1),330+330*abs(sin(i*2.7))),v=8+3*sin(i),y0=tide(X,Z);s.bar(P.white(),[X-2.2,y0+.2,Z],[X+2.4,y0+.2,Z],1.3,.8);s.leaf(paint('canvas',i%6===2?0xec7a24:0xf8f6ee),[X+.3,y0+.9,Z],[X-2.4,y0+1,Z+.6],[X-1.2,y0+v*.62,Z+.4],[X+.5,y0+v,Z]);s.leaf(paint('canvas',0xf8f6ee),[X+2.4,y0+.6,Z],[X+.5,y0+1,Z+.4],[X+.6,y0+v*.7,Z+.1],[X+.55,y0+v*.76,Z])}far(land,s,'Sails on the lake',.8,1)
 {const g=group(land);g.position.y=tide(...cam(36,740));crossing(g)}towers(land,city(),{murk:2.6,k:1.6,name:'City in the haze'});laurens(land,low);const root=end();root.name='Canal';return root
}
const spread=(i:number)=>{const s=sin(i*127.1+21)*43758.5453;return s-floor(s)}
const beech=(x:number,z:number,h:number,i:number,w=.86)=>({kind:'olive' as const,x,z,h,w:h*w,yaw:i*2.3,tint:.86+.26*spread(i)})
export const rotterdam:Setting={
 roofs:{1:{build:stand,way:'planks',open:shade,full:.86}},build,
 fair:{open:[false,false,true,false],clear:[70,34,30,640],halls:2,shops:2,lorries:4,cars:14,rows:[],cameras:[[51.8,68.5,0]]},
 land:{keep:(x,z,h)=>!(z<-60&&x>-220)&&!(x>46&&z<140)&&!(h&&z<60&&x>-160)&&!(z>90&&z<240&&abs(x-14)<100),mark:()=>undefined,
  plants:[...Array.from({length:20},(_,i)=>beech(-79-10*(i%2)-4*spread(i+3),-62+i*6.6,22+6*spread(i),i)),...Array.from({length:8},(_,i)=>beech(-72-14*(i%2),-74-i*6,20+6*spread(i+40),i+20)),...[[6,-101,11],[52,-93,13],[60,-88,12]].map(([x,z,h],i)=>beech(x,z,h,i+40)),...[[-47.5,-89.6,10.5],[-26,-90,8.6],[-13.4,-89.4,11.4]].map(([x,z,h],i)=>beech(x,z,h,i+60,.62)),...[[70,40,12],[74,58,14]].map(([x,z,h],i)=>beech(x,z,h,i+50))]}
}
