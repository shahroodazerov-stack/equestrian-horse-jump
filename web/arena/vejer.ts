// Vejer, on the last hills before the strait. A white village lies piled on
// its ridge at the end of the ring, walls and church tower on the crest. The
// stand is a cortijo: whitewashed arches under clay tiles, blue doors, a bell
// in its gable. On the right a long farmhouse with shades of reed. Mills turn
// in the wind on the next hill, and past them, very pale, stands Africa.
import * as T from 'three'
import {group} from '../mesh'
import type {Making} from '../tribunes'
import {stand as far} from './behind'
import {Body,type P3} from './body'
import {Face,courses,hip,turning} from './joinery'
import {lot,shutters as leaves,stack} from './lived'
import {arches,ball,covered,dice,sash,shadeOf,type Shape} from './masonry'
import {P,begin,type Work} from './parts'
import type {Setting} from './places'
import {aired,distant,ease,mound,range,ripple,strand} from './sward'
import {paint,settle} from './surfaces'

const {sin,cos,PI,abs,exp,hypot,max,min,round,floor}=Math
type M=T.Material
const lime=()=>paint('render',0xfcfaf3),shade_=()=>paint('render',0xf1ede1),clay=()=>[0xb86f48,0xc47e54,0xa9623f,0xbb7a55].map(c=>paint('brick',c)),blue=()=>paint('timber',0x2c5f96),ochre=()=>paint('render',0xcdb07c),dark=()=>paint('glass',0x2b3338),iron=()=>paint('steel',0x23292b),reed=()=>paint('fibre',0xc0a06c),beam=()=>paint('timber',0x6d4c33),bronze=()=>paint('zinc',0x8a7a4e),tapial=()=>paint('stone',0xcaa877)
const cam=(deg:number,d:number):[number,number]=>[-30+d*sin(deg*PI/180),66-d*cos(deg*PI/180)]
const spot=(p:P3):[number,number]=>[p[0],p[2]]

// ---------------------------------------------------------------- parts of a white house
function pot(b:Body,x:number,y:number,z:number,s:number,i:number,low:boolean){
 b.turn(paint('brick',i%3?0xb5613f:0x2f6da8),x,z,[[.13*s,y],[.2*s,y+.3*s],[.23*s,y+.31*s],[.23*s,y+.37*s],[.16*s,y+.37*s]],low?5:9);const c=[0xc92f3a,0xd9455f,0xc92f3a,0xe2708a][i%4],n=low?2:6;for(let j=0;j<n;j++){const a=j*2.4+i,r=.17*s*(j?1:0);ball(b,paint('canvas',j%3===1?0x4f7a3c:c),x+r*cos(a),y+(.5+.09*sin(j*3+i))*s,z+r*sin(a),.13*s,low?4:6)}
}
// A bell hangs in its opening from a yoke of oak.
function bell(b:Body,p:P3,s:number,low:boolean){b.turn(bronze(),p[0],p[2],[[.62*s,p[1]-1.15*s],[.58*s,p[1]-1.05*s],[.4*s,p[1]-.75*s],[.34*s,p[1]-.3*s],[.2*s,p[1]-.08*s],[0,p[1]]],low?7:14);ball(b,iron(),p[0],p[1]-1.2*s,p[2],.12*s,5);b.slab(beam(),p[0],p[1]+.12*s,p[2],1.5*s,.3*s,.22*s)}
// The bell gable: three openings, one above them, shoulders in curves.
function gableOf(f:Face,w:number,v:number,s:number,low:boolean){
 const {b}=f,L=lime(),O=ochre();f.box(L,-w,w,v,v+1.2*s,-.9*s,0,'b');f.box(O,-w-.2,w+.2,v+1.2*s,v+1.5*s,-1.1*s,.2);const g=new Face(b,...f.at(0,v+1.5*s,0),f.yaw),back=new Face(b,...f.at(0,v+1.5*s,-.9*s),f.yaw+PI),h=4.0*s;for(const e of [g,back])arches(e,L,{u0:-w,u1:w,n:3,v0:0,v1:h,w:w*.42,spring:2.0*s,deep:.45*s,trim:e===g?O:undefined,low});for(const q of [-1,1])f.box(L,q*w-(q>0?.02:0),q*w+(q>0?0:.02),v+1.5*s,v+1.5*s+h,-.9*s,0,'kftb');f.box(L,-w,w,v+1.5*s+h-.02,v+1.5*s+h,-.9*s,0,'kf')
 f.box(O,-w-.2,w+.2,v+1.5*s+h,v+1.8*s+h,-1.1*s,.2);for(let i=0;i<3;i++)bell(b,f.at((i-1)*w*2/3,v+1.5*s+2.0*s+w*.17,-.45*s),.78*s,low)
 const t=v+1.8*s+h,u=w*.42,k=new Face(b,...f.at(0,t,0),f.yaw),kb=new Face(b,...f.at(0,t,-.9*s),f.yaw+PI);for(const e of [k,kb])arches(e,L,{u0:-u,u1:u,n:1,v0:0,v1:2.9*s,w:u*.95,spring:1.5*s,deep:.45*s,low});for(const q of [-1,1])f.box(L,q*u-.02,q*u+.02,t,t+2.9*s,-.9*s,0,'kftb');bell(b,f.at(0,t+1.5*s+u*.2,-.45*s),.6*s,low)
 // Curved shoulders and a pediment with a ball on each corner.
 const n=low?4:9;for(const q of [-1,1]){for(let i=0;i<n;i++){const a=i/n,c=(i+1)/n,y=(e:number)=>2.6*s*(1-e)**2.2,U=(e:number)=>q*(u+(w-u)*e);const A=f.at(U(a),t,0),B=f.at(U(c),t,0),C=f.at(U(c),t+y(c),0),D=f.at(U(a),t+y(a),0);if(y(c)>.02){b.leaf(L,A,B,C,D)}else b.tri(L,...(q>0?[A,B,D]:[B,A,D]) as [P3,P3,P3]);b.bar(O,f.at(U(a),t+y(a)+.05,-.4*s),f.at(U(c),t+y(c)+.05,-.4*s),1.1*s,.16)}const p=f.at(q*(w-.3),0,-.45*s);b.turn(L,p[0],p[2],[[.3*s,f.y+t],[.3*s,f.y+t+.7*s],[.12*s,f.y+t+.8*s]],low?5:8);ball(b,O,p[0],f.y+t+1.1*s,p[2],.32*s,low?6:10)}
 f.box(O,-u-.25,u+.25,t+2.9*s,t+3.15*s,-1.1*s,.2);b.tri(L,f.at(-u-.1,t+3.15*s,0),f.at(u+.1,t+3.15*s,0),f.at(0,t+4.7*s,0));b.tri(L,f.at(u+.1,t+3.15*s,-.9*s),f.at(-u-.1,t+3.15*s,-.9*s),f.at(0,t+4.7*s,-.9*s));for(const q of [-1,1])b.bar(O,f.at(q*(u+.3),t+3.15*s,-.45*s),f.at(0,t+4.8*s,-.45*s),1.2*s,.2)
 const p=f.at(0,0,-.45*s),y=f.y+t+4.8*s;b.pipe(iron(),[[p[0],y,p[2]],[p[0],y+2.2*s,p[2]]],.05*s,5);b.bar(iron(),f.at(-.9*s,t+6.3*s,-.45*s),f.at(.9*s,t+6.3*s,-.45*s),.05*s,.07*s);b.tri(iron(),f.at(.9*s,t+6.55*s,-.45*s),f.at(.9*s,t+6.05*s,-.45*s),f.at(1.4*s,t+6.3*s,-.45*s))
}
// Clay tiles laid as gutters and covers: ribs that run down the slope.
function ribs(b:Body,a:P3,c:P3,d:P3,e:P3,gap:number,low:boolean){const n=round(hypot(c[0]-a[0],c[2]-a[2])/gap),T0=clay(),L=(p:P3,q:P3,t:number):P3=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t+.05,p[2]+(q[2]-p[2])*t];for(let i=0;i<=n;i++)b.pipe(T0[(i*7)%4],[L(a,c,i/n),L(e,d,i/n)],.095,low?3:5)}
// A square tower that looks out over the plain: open arches under a low hip.
function mirador(b:Body,x:number,z:number,yaw:number,w:number,h:number,low:boolean){
 const f=new Face(b,x,0,z,yaw),L=lime(),O=ochre();f.box(L,-w,w,0,h,-2*w,0,'b');f.box(O,-w-.06,w+.06,0,1.1,-2*w-.06,.06,'bt');f.box(O,-w-.25,w+.25,h-.15,h+.2,-2*w-.25,.25);for(let s=0;s<4;s++){const g=f.turned(s===1?w:s===3?-w:0,0,s===0?0:s===2?-2*w:-w,s*PI/2);sash(g,0,h*.56,1.2,2.1,0,O,dark(),low,2,3,.16);if(!low)leaves(g,0,h*.56,1.4,2.1,blue(),.07);const e=new Face(b,...g.at(0,h+.2,0),g.yaw);arches(e,L,{u0:-w,u1:w,n:2,v0:0,v1:3.6,w:w*.66,spring:1.9,deep:.4,trim:O,low})}
 f.box(shade_(),-w+.3,w-.3,h+.21,h+.24,-2*w+.3,-.3,'b');f.box(O,-w-.35,w+.35,h+3.8,h+4.1,-2*w-.35,.35);hip(f,{u0:-w-.6,u1:w+.6,o0:-2*w-.6,o1:.6,v:h+4.1,rise:w*.72,tiles:clay(),trim:L,step:low?1.2:.4});ball(b,O,...f.at(0,h+4.3+w*.72,-w),.3,8)
}

// ---------------------------------------------------------------- the stand
const shape:Shape={eave:[9.3,-1.5],ridge:[14.2,-11],tail:[9.4,-19.8]},span=5.25
function stand(m:Making){
 const low=m.low,L=lime(),O=ochre(),W=beam();return covered(m,{shape,tiles:clay(),lining:paint('timber',0xd9c39c),beam:W,trim:L,wall:L,stone:paint('stone',0xc9a780),bays:11,seed:3001,step:.42,front:-3.05,post:()=>{},
  back(k,inner,outer,half,top){inner.sheet(L,-half,6.96,half,top+.3);outer.sheet(L,-half,0,half,top+.3);outer.box(O,-half,half,0,1.1,0,.06,'k');for(let i=0;i<22;i++){const c=-half+(i+.5)*half/11;if(i%2)inner.box(blue(),c-.7,c+.7,6.96,9.1,0,.08,'k');else for(let j=0;j<3;j++)pot(k.b,inner.at(c-.7+j*.7,0,.16)[0],7.9,inner.at(0,0,.18)[2],.8,i+j,true);outer.window(k,c,2,1.3,2,{frame:blue(),bars:[2,3]})}},
  dress(k,_f,half){
   // An arcade as on the square of a white town, lime laid on by the bucket for three hundred years.
   const {b}=k,f=new Face(b,0,0,-2.45),g=new Face(b,0,0,-3.15,PI),v1=9.25;arches(f,L,{u0:-half,u1:half,n:22,v0:0,v1,w:span-.95,spring:5.6,rise:1.06,deep:.7,low});arches(g,L,{u0:-half,u1:half,n:22,v0:0,v1,w:span-.95,spring:5.6,rise:1.06,deep:.02,low});f.box(L,-half,half,v1-.35,v1-.1,0,.16,'k');f.box(O,-half,half,v1-.1,v1+.06,0,.24,'k')
   for(let i=0;i<=22;i++){const u=-half+i*span,a=max(-half,u-.475),c=min(half,u+.475);b.slab(O,(a+c)/2,.6,-2.8,c-a+.1,1.2,.82,'b');b.slab(L,(a+c)/2,5.5,-2.8,c-a+.22,.2,.94);if(i>0&&i<22&&!low){for(const y of [3.0,3.9])pot(b,u,y,-2.2,.95,i+floor(y),false);b.pipe(iron(),[[u-.22,3.02,-2.2],[u,2.98,-2.0],[u+.22,3.02,-2.2]],.018,4);b.pipe(iron(),[[u-.22,3.92,-2.2],[u,3.88,-2.0],[u+.22,3.92,-2.2]],.018,4)}
    // Iron lanterns on brackets at every other pier.
    if(i%2===1){b.pipe(iron(),[[u,7.4,-2.4],[u,7.6,-1.9],[u,7.45,-1.6]],.035,5);b.turn(paint('glass',0xf0dfae),u,-1.6,[[.1,6.6],[.2,7.1],[.08,7.3]],6);b.turn(iron(),u,-1.6,[[.24,7.1],[.1,7.35],[.02,7.5]],6)}}
   const A=(s:number,p:[number,number]):P3=>[s*(half+1.1),p[0]+.02,p[1]];ribs(b,A(-1,shape.eave),A(1,shape.eave),A(1,shape.ridge),A(-1,shape.ridge),low?1.6:.5,low);b.pipe(clay()[1],[A(-1,shape.ridge),A(1,shape.ridge)],.24,low?5:8);for(let i=0,n=low?0:Math.floor(2*half/.7);i<n;i++)b.slab(L,-half+i*.7,shape.ridge[0]+.1,shape.ridge[1],.1,.16,.62)
   gableOf(new Face(b,0,0,-1.9),5.6,8.9,1.12,low);for(const q of [-1,1])gableOf(new Face(b,q*31.5,0,-1.9),2.9,8.9,.62,low);mirador(b,half+4.4,-5.5,0,3.9,15,low);mirador(b,-half-4.2,-7.5,0,3.3,11,low)
  }})
}

// ---------------------------------------------------------------- the farmhouse on the right
function farm(k:Work,low:boolean){
 const {b,r}=k,L=lime(),O=ochre(),R=clay(),f=new Face(b,61,.05,0,-PI/2),u0=-57,u1=50,D=10,E=5.4,st=low?1.3:.42;f.box(L,u0,u1,-.5,E,-D,0,'bt');f.box(O,u0-.05,u1+.05,-.5,1.0,-D-.05,.06,'bt');courses(b,R,f.at(u0-.5,E-.2,.7),f.at(u1+.5,E-.2,.7),f.at(u1+.5,E+3.4,-D/2),f.at(u0-.5,E+3.4,-D/2),st,L);courses(b,R,f.at(u1+.5,E-.2,-D-.7),f.at(u0-.5,E-.2,-D-.7),f.at(u0-.5,E+3.4,-D/2),f.at(u1+.5,E+3.4,-D/2),st*2,L);ribs(b,f.at(u0-.5,E-.17,.7),f.at(u1+.5,E-.17,.7),f.at(u1+.5,E+3.43,-D/2),f.at(u0-.5,E+3.43,-D/2),low?1.6:.52,low);b.pipe(R[1],[f.at(u0-.5,E+3.45,-D/2),f.at(u1+.5,E+3.45,-D/2)],.22,6)
 for(const q of [0,1]){const u=q?u1:u0,a=f.at(u,E,0),c=f.at(u,E,-D),t=f.at(u,E+3.3,-D/2);b.tri(L,...(q?[a,c,t]:[c,a,t]) as [P3,P3,P3])}
 for(let i=0;i<21;i++){const u=u0+3+i*5.1;if(abs(u+8)<5)continue;if(i%3===1){f.box(L,u-1.05,u+1.05,0,3.3,0,.12,'k');f.box(blue(),u-.8,u+.8,0,3.0,.12,.18,'k');for(const q of [-.4,.4])f.box(paint('timber',0x244f7d),u+q-.3,u+q+.3,.3,2.7,.18,.21,'k')}else{sash(f,u,1.5,1.1,1.6,0,L,dark(),low,2,3,.14);if(!low){for(let j=0;j<6;j++)f.box(iron(),u-.55+j*.22-.018,u-.55+j*.22+.018,1.35,3.25,.3,.34,'tb');for(const v of [1.35,2.3,3.22])f.box(iron(),u-.6,u+.6,v-.02,v+.02,.14,.35,'')}for(let j=0;j<3;j++){const p=f.at(u-.4+j*.4,0,.3);pot(b,p[0],1.42,p[2],.7,i+j,low)}}if(i%4===3){stack(f,u+2.5+.8*sin(i*5),E+1.5,-D*.35,1.0+.2*sin(i),2.9+.7*sin(i*3),.9,L,i%3,R[0])}}
 // The door to the yard, tall enough for a cart, its bell over it.
 {const g=new Face(b,...f.at(-8,0,.6),f.yaw);arches(g,L,{u0:-5,u1:5,n:1,v0:0,v1:8.2,w:4.6,spring:3.6,deep:1.2,trim:O,low});g.box(L,-5,5,0,8.2,-1.6,-1.2,'k');g.box(blue(),-2.3,2.3,0,3.6,-1.2,-1.1,'k');for(let i=-3;i<=3;i++)g.box(paint('timber',0x244f7d),i*.62-.04,i*.62+.04,0,5.6,-1.1,-1.04,'kb');for(const q of [-1,1])g.box(L,q*5-.02,q*5+.02,0,8.2,-1.6,0,'kftb');g.box(O,-5.2,5.2,8.2,8.5,-1.8,.2);gableOf(new Face(b,...g.at(0,0,-.2),g.yaw),4.2,8.4,.8,low)}
 mirador(b,...spot(f.at(u0-3.8,0,1)) as [number,number],-PI/2,3.6,12.5,low)
 // Shades of reed on whitewashed pillars, tables under them.
 for(const [a,c] of [[-54,-30],[-28,-15],[1,24],[27,48]]){const n=max(2,round((c-a)/4.4)),w=(c-a)/n;for(let i=0;i<=n;i++){const p=f.at(a+i*w,0,6.4);b.turn(L,p[0],p[2],[[.36,0],[.3,.5],[.27,3.0],[.36,3.1],[.36,3.25]],low?7:12);b.turn(O,p[0],p[2],[[.4,0],[.37,.55],[.3,.56]],low?7:12);b.bar(beam(),f.at(a+i*w,3.35,6.8),f.at(a+i*w,3.75,0),.16,.2)}b.bar(beam(),f.at(a-.4,3.52,6.4),f.at(c+.4,3.52,6.4),.18,.22);b.bar(beam(),f.at(a-.4,3.68,3.2),f.at(c+.4,3.68,3.2),.14,.16);const N=round((c-a+1)/(low?.5:.13));for(let i=0;i<N;i++){const u=a-.5+(i+.5)*(c-a+1)/N,l=.5*r();b.bar(reed(),f.at(u,3.50+.05*r(),7.0+l),f.at(u+.1*(r()-.5),3.90+.05*r(),-.1),low?.4:.085,.05,false)}
  for(let i=0;i<n;i++){const u=a+(i+.5)*w,p=f.at(u,0,3.4);b.turn(paint('timber',0xe8e2d0),p[0],p[2],[[.05,.05],[.05,.74],[.55,.75],[.55,.79],[0,.8]],low?6:12);for(let j=0;j<3;j++){const e=j*2.1+i,q=f.at(u+1.0*cos(e),.05,3.4+1.0*sin(e));b.slab(blue(),q[0],.46,q[2],.42,.05,.42);k.person(q[0],.05,q[2],true,e)}}}
 // A low white wall along the rail, pots on it.
 for(const [a,c] of [[-54,-15],[1,48]]){f.box(L,a,c,-.1,.95,8.6,9.0,'b');f.box(R[1],a-.1,c+.1,.95,1.05,8.5,9.1,'');for(let i=0,n=low?8:Math.floor((c-a)/1.8);i<n;i++){const p=f.at(a+.9+i*(c-a-1)/n,0,8.8);pot(b,p[0],1.05,p[2],1.25,i,low)}}
 for(let i=0,c=low?14:64;i<c;i++)k.person(52.8+6*r(),.05,-54+100*r(),false,-PI/2+(r()-.5)*2)
}

// ---------------------------------------------------------------- the village
const mid=cam(8.5,395),cx=mid[0],cz=mid[1],tall=86
const hill=(x:number,z:number)=>{const u=(x-cx)/(x<cx?138:168),w=(z-cz)/(z>cz?118:90),top=exp(-(abs(u)**2.7)),n=ripple(x*.02+3,z*.02)-.5,q=ripple(x*.07,z*.07)-.5;return tall*top*(1-min(1,abs(w))**1.55)*(1+.12*n*(1-top*.7))+(9*n+3*q)*ease(1.3,.5,hypot(u,w)*.8)-3}
const land_=(x:number,z:number)=>{const near=ease(-62,-74,z),n=ripple(x*.013+7,z*.013),q=ripple(x*.05,z*.05),r=ease(74,140,x)*ease(110,20,z)*13+ease(-78,-150,x)*12*ease(120,0,z),roll=(3.2*n+1.1*q)*near*ease(-60,-130,z)+r*(.6+.8*n);return max(roll*ease(-430,-250,z)-.35+.45*near,hill(x,z))-.12}
function village(root:T.Object3D,low:boolean){
 const b=new Body(),r=dice(4021),L=[0xf1ede2,0xe9e2d0,0xf3eee0,0xe2d9c6].map(c=>paint('render',c)),R=clay(),D=dark();type H={x:number,z:number}
 const list:H[]=[];for(let j=0;j<13;j++){const w=.02+j*.064,z=cz+118*w;const wide=130*(1-.24*w)*(j>9?.72:1);for(let x=cx-wide+(j%2)*5;x<cx+wide*1.15;x+=9.6+3*r())if(j<9||sin(x*.045+j)>.1)list.push({x:x+2*r(),z:z+5*(r()-.5)})}
 for(const [i,{x,z}] of list.entries()){
  // The lanes run across the slope, so every house turns its long wall to the late sun
  // on the right and keeps its short one in the cool. One in seven was built against the rule.
  const y=hill(x,z),odd=r()<.2,w=(odd?4.2:5.2)+3.0*r(),d=3.3+1.5*r(),h=5.2+3.3*floor(2.3*r())*.9+1.4*r(),yaw=(odd?-.1:.98)+.8*(r()-.5)-(x-cx)*.0012,m=L[i%4],f=new Face(b,x,y-5,z,yaw),H=h+5,lee=f.turned(-w,0,-d,-PI/2),k=i%13===5?[.93,.76,.52] as P3:i%17===4?[.86,.70,.62] as P3:(t=>(i%3===1?[t*.95,t*.98,t*1.03]:[t,t*.975,t*.93]) as P3)(.74+.26*r());b.hue=k;f.box(m,-w,w,-7,H,-2*d,0,'bk');b.hue=undefined
  for(let e=0;e<2;e++)for(let a=0;a<(low?1:2);a++)if(r()<.6){const v=6+e*3.2+.4*r(),u=(a-.5)*d+.8*(r()-.5);if(v+1.7<H){lee.box(D,u-.45,u+.45,v,v+1.25,0,.07,'k');if(r()<.3)lee.box(paint('timber',0x2c5f96),u-.95,u-.5,v,v+1.25,.02,.1,'k')}}
  // Small windows, no two in line; a door in blue or brown in every third house.
  const n=low?1:2+floor(2*r());for(let a=0;a<n;a++)for(let e=0;e<2;e++){if(r()<.2)continue;const u=-w+(a+.5)*2*w/n+.6*(r()-.5),v=6.2+e*3.1;if(v+1.8>H)continue;f.box(D,u-.48,u+.48,v,v+1.35,0,.06,'k');if(!low&&r()<.5)f.box(iron(),u-.75,u+.75,v-.1,v+.75,.06,.5,'kt')}if(i%3===0)f.box(paint('timber',i%2?0x2c5f96:0x6b4a33),-.6+w*.3,.6+w*.3,4.8,7.1,0,.08,'k')
  const kind=r();if(kind<.6){const t=H,e=1.8+.7*r();courses(b,R,f.at(-w-.3,t-.1,.35),f.at(w+.3,t-.1,.35),f.at(w+.3,t+e,-d),f.at(-w-.3,t+e,-d),low?2:.9);courses(b,R,f.at(w+.3,t-.1,-2*d-.3),f.at(-w-.3,t-.1,-2*d-.3),f.at(-w-.3,t+e,-d),f.at(w+.3,t+e,-d),2);for(const s of [-1,1])b.tri(m,...(s>0?[f.at(w,t,0),f.at(w,t,-2*d),f.at(w,t+e-.1,-d)]:[f.at(-w,t,-2*d),f.at(-w,t,0),f.at(-w,t+e-.1,-d)]) as [P3,P3,P3])}
  else{for(const [a,c,o0,o1] of [[-w,w,-.3,0],[-w,w,-2*d,-2*d+.3],[-w,-w+.3,-2*d,0],[w-.3,w,-2*d,0]])f.box(m,a,c,H,H+1,o0,o1,'b');if(kind<.82)f.box(m,-w*.2,w*.75,H,H+2.7,-2*d+.4,-d*.9,'b');else if(!low&&kind<.9)for(let q=0;q<4;q++)b.leaf(paint('canvas',[0xf7f4ea,0xd8453a,0xf0c65a,0x3f7fb4][q]),f.at(-w+1+q*1.7,H+.9,-d),f.at(-w+2.3+q*1.7,H+.9,-d),f.at(-w+2.3+q*1.7,H+2.1,-d),f.at(-w+1+q*1.7,H+2.1,-d))}
  if(i%4===0){const p=f.at(w*.55,0,-d*1.2);b.slab(m,p[0],f.y+H+1.6,p[2],.9,3.2,.9,'b')}
  // Grey runs under the eaves, a foot of blue or ochre, a dark doorway, and something that grows at every second one.
  if(!low)for(let q=0;q<3;q++)if(lot([i,q,1])<.7){const u=-w+2*w*lot([i,q,2]),l=1.2+2.6*lot([i,q,3]);f.box(paint('render',0xb9b2a2),u,u+.22+.3*lot([i,q,4]),H-l,H-.05,0,.03,'k')}
  if(lot([i,5,1])<.42)f.box(paint('render',i%2?0x5f83a8:0xc99a4c),-w,w,2,5.7,0,.05,'k');f.box(D,-w*.45,-w*.45+1.5,4.6,7.3,0,.07,'k')
  if(lot([i,6,1])<.34){const c=[0x2f5f8a,0xb5502f,0x3f6b4a,0xc98f3a][i%4],u=-w*.45-.4,A=paint('canvas',c);b.leaf(A,f.at(u,7.0,1.7),f.at(u+2.4,7.0,1.7),f.at(u+2.4,7.9,.05),f.at(u,7.9,.05),f.way(0,0,1))}
  if(lot([i,7,1])<.55){const p=f.at(w*.75,0,.9),s=1.0+1.3*lot([i,7,2]);if(i%5===2)b.turn(paint('render',0x2c3a24),p[0],p[2],[[.2,f.y+4.6],[1.0*s*.6,f.y+6],[.7*s*.6,f.y+9+s],[0,f.y+12+2*s]],low?5:8);else for(let q=0;q<(low?1:4);q++){const o=f.at(w*.75-.8*q*s*.5,0,.35);ball(b,paint('render',i%3?0x4a5a30:0xb02f68),o[0],f.y+5.2+.9*q*s,o[2],.62*s*(1.1-.15*q),low?5:7)}}
 }
 // One street that the eye can follow: up from the gate in four turns, cobbled, with a white kerb and lamps.
 {const way:[number,number][]=[[cx-34,cz+112],[cx-8,cz+92],[cx+26,cz+80],[cx+38,cz+66],[cx+8,cz+54],[cx-22,cz+44],[cx-26,cz+34],[cx+2,cz+24],[cx+14,cz+14]],S=[0xa8977c,0x94856c,0xb3a285].map(c=>paint('stone',c)),K=lime();for(let i=1;i<way.length;i++){const [ax,az]=way[i-1],[ex,ez]=way[i],l=hypot(ex-ax,ez-az),n=max(2,round(l/(low?6:2.2))),nx=-(ez-az)/l*2.6,nz=(ex-ax)/l*2.6,P=(t:number,s:number):P3=>{const x=ax+(ex-ax)*t+nx*s,z=az+(ez-az)*t+nz*s;return [x,max(hill(x,z),hill(x-nx*s,z-nz*s))+.55,z]};for(let j=0;j<n;j++){b.leaf(S[(i+j)%3],P(j/n,-1),P(j/n,1),P((j+1)/n,1),P((j+1)/n,-1),[1,0,0]);for(const s of [-1,1])b.bar(K,P(j/n,s),P((j+.96)/n,s),.35,1.1)}if(!low)b.pipe(iron(),[P(.5,1),[P(.5,1)[0],P(.5,1)[1]+4.6,P(.5,1)[2]]],.09,5)}}
 // On the crest: the church, white with a tower of ochre stone, and the old Moorish wall with its towers.
 const W=lime(),O=ochre(),S=tapial(),y=tall-6,g=new Face(b,cx+22,y,cz+2,.62);g.box(W,-13,13,-14,17,-40,0,'b');for(let i=0;i<4;i++){g.box(W,13,15.4,-12,13,-37+i*10,-34+i*10,'bl');g.box(W,-15.4,-13,-12,13,-37+i*10,-34+i*10,'br')}courses(b,R,g.at(-14,17,1),g.at(-14,17,-41),g.at(0,23.5,-41),g.at(0,23.5,1),1.4);courses(b,R,g.at(14,17,-41),g.at(14,17,1),g.at(0,23.5,1),g.at(0,23.5,-41),1.4);b.tri(W,g.at(-13.4,17,.2),g.at(13.4,17,.2),g.at(0,23.8,.2));g.box(D,-1.8,1.8,0,6,0,.2,'k');g.box(O,-2.6,2.6,6,6.6,0,.6,'k');b.turn(D,...spot(g.at(0,0,.25)),[[.01,y+13],[1.9,y+13.01]],4)
 {const q=new Face(b,...g.at(-19,0,1),g.yaw),t=(v0:number,v1:number,w:number,m:M)=>q.box(m,-w,w,v0,v1,-5-w,-5+w,'b');t(-14,24,5.6,W);t(24,25,6.3,O);t(25,35,5,W);t(35,36,5.8,O);t(36,42,3.6,W);t(42,42.8,4.3,O);for(let s=0;s<4;s++){const e=new Face(b,...q.at(0,0,-5),q.yaw+s*PI/2);for(const u of [-1.9,1.9]){e.box(D,u-1.05,u+1.05,27,32,5,5.08,'k');const n=6;for(let j=0;j<n;j++)b.tri(D,e.at(u,32,5.08),e.at(u+1.05*cos(PI*j/n),32+1.05*sin(PI*j/n),5.08),e.at(u+1.05*cos(PI*(j+1)/n),32+1.05*sin(PI*(j+1)/n),5.08))}for(const u of [-4.7,4.7])e.box(O,u-.4,u+.4,25,35,4.7,5.15,'k');e.box(D,-1,1,37,40.6,3.6,3.68,'k');e.box(O,-5.6,-4.8,0,24,5.2,5.7,'k');e.box(O,4.8,5.6,0,24,5.2,5.7,'k')}const p=q.at(0,0,-5);b.turn(paint('steel',0x2f6a8c),p[0],p[2],[[4.6,y+42.8],[1.4,y+47.5],[.3,y+50]],4,[0,1,0],undefined,PI/4+q.yaw,PI/4+q.yaw+2*PI);b.bar(iron(),[p[0],y+49.5,p[2]],[p[0],y+53.5,p[2]],.3,.3);b.bar(iron(),[p[0]-1,y+52.2,p[2]],[p[0]+1,y+52.2,p[2]],.3,.3)}
 const wall=(x0:number,x1:number,z0:number,z1:number,h:number)=>{const n=max(2,round(hypot(x1-x0,z1-z0)/2.6));for(let i=0;i<n;i++){const t=(i+.5)/n,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t,a=Math.atan2(-(z1-z0),x1-x0),f=new Face(b,x,hill(x,z)-4,z,a),w=hypot(x1-x0,z1-z0)/n/2+.02;f.box(S,-w,w,0,h+4,-1.2,1.2,'b');if(i%2)f.box(S,-w*.8,w*.8,h+4,h+5.6,.3,1.2,'b')}},turret=(x:number,z:number,w:number,h:number)=>{const f=new Face(b,x,hill(x,z)-5,z,-.1);f.box(S,-w,w,0,h+5,-w,w,'b');f.box(paint('stone',0xb8935f),-w-.2,w+.2,h+3.4,h+3.9,-w-.2,w+.2);for(let i=0;i<4;i++)for(const o of [-1,1]){const u=-w+w*(i+.5)/2;f.box(S,u-w*.17,u+w*.17,h+5,h+6.8,o>0?w-.8:-w,o>0?w:-w+.8,'b');f.box(S,o>0?w-.8:-w,o>0?w:-w+.8,h+5,h+6.8,u-w*.17,u+w*.17,'b')}f.box(D,-.4,.4,h-1,h+1.4,w,w+.06,'k')}
 wall(cx-104,cx-34,cz+22,cz+12,11);turret(cx-104,cz+22,5,16);turret(cx-68,cz+17,4.4,15);turret(cx-34,cz+12,6.4,24);wall(cx+64,cx+128,cz+16,cz+26,10);turret(cx+64,cz+16,5,17);turret(cx+98,cz+21,4.2,14);turret(cx+128,cz+26,5,15)
 far(root,b,'White village',.62,1);root.traverse(o=>{if(o instanceof T.Mesh&&o.parent?.name==='White village')(o.material as T.MeshStandardMaterial).emissive.set(0x1d1f26)})
}
// ---------------------------------------------------------------- wind
function mill(b:Body,x:number,y:number,z:number,s:number,low:boolean){const n=low?10:20;b.turn(lime(),x,z,[[4.4*s,y-3],[4.2*s,y+.3*s],[3.6*s,y+8*s],[3.7*s,y+8.3*s]],n);b.turn(paint('fibre',0x7d6242),x,z,[[4.1*s,y+8.1*s],[3.2*s,y+10*s],[1.2*s,y+12.2*s],[.1,y+13*s]],n);const f=new Face(b,x,y,z,PI);f.box(blue(),-.8*s,.8*s,0,2.6*s,4.0*s,4.25*s,'k');for(const v of [4.4,6.6])f.box(dark(),-.4*s,.4*s,v*s,(v+.9)*s,3.7*s,4.0*s,'k')}
function sails(s:number,low:boolean){const b=new Body(),W=paint('timber',0x7a5b3f),C=paint('canvas',0xf4eede);for(let i=0;i<4;i++){const a=i*PI/2+.3,d:P3=[cos(a),sin(a),0],e:P3=[-sin(a),cos(a),0],at=(u:number,v:number):P3=>[(d[0]*u+e[0]*v)*s,(d[1]*u+e[1]*v)*s,.1*s];b.bar(W,at(0,0),at(8.4,0),.22*s,.22*s);b.leaf(C,at(1.6,.1),at(8.2,.1),at(8.2,1.7),at(1.6,1.7));for(let j=0;j<(low?3:9);j++)b.bar(W,at(1.6+j*.82,-.1),at(1.6+j*.82,1.8),.07*s,.07*s);b.bar(W,at(1.6,1.75),at(8.2,1.75),.07*s,.07*s)}return b}
function wind(root:T.Object3D,low:boolean){
 const b=new Body(),W=paint('steel',0xf6f6f2),put=(g:T.Object3D)=>settle(g,{cast:false});for(let i=0;i<9;i++){const [x,z]=cam(24.5+i*3.2+.7*sin(i*4),690+60*(i%3)+40*sin(i*2.6)),y=38+13*sin(i*1.9),h=74;b.turn(W,x,z,[[1.9,y-20],[1,y+h]],low?6:10);b.slab(W,x,y+h+.8,z+.6,2.2,2.3,6.4);const q=new Body();for(let j=0;j<3;j++){const a=j*2.0944+i;q.pipe(W,[[0,0,0],[4*cos(a),4*sin(a),0],[30*cos(a),30*sin(a),0]],1.05,5,.3)}ball(q,W,0,0,.4,1.4,6);const g=turning(root,q,[x,y+h+.8,z+4.4],0,.7+.1*sin(i),'Wind turbine',put);aired(g,1.6,1.4)}
 far(root,b,'Towers in the wind',1.6,1.4)
 const m=new Body();mill(m,cx-172,hill(cx-172,cz+40)+3,cz+40,1.5,low);far(root,m,'Old mill',1.3,1.2);const y=hill(cx-172,cz+40)+3;aired(turning(root,sails(1.5,low),[cx-172,y+10.5*1.5,cz+40+5.6*1.5],0,.35,'Sails of the old mill',put),1.3,1.2)
 // Behind the gate three more mills on a dune with pines, a wall of white between them.
 const q=new Body();for(const [x,z,s] of [[-34,196,1.75],[8,206,2.0],[50,194,1.7]]){mill(q,x,14,z,s,low);const g=turning(root,sails(s,low),[x,14+10.4*s,z-5.4*s],PI,.3+.05*s,'Sails behind the gate',put);void g}const f=new Face(q,8,10,188,PI);f.box(lime(),-70,70,-14,5.4,-1,0,'b');f.box(clay()[1],-70.4,70.4,5.4,5.8,-1.4,.4,'');for(let i=0;i<9;i++){f.box(i%2?blue():dark(),-60+i*15-1.2,-60+i*15+1.2,.4,3.4,0,.1,'k');f.box(ochre(),-60+i*15-1.6,-60+i*15+1.6,3.4,3.8,0,.2,'k')}far(root,q,'Mills behind the gate',1.1,1.05)
}
function build(m:Making){
 const {k,end}=begin(m,()=>1,3011),low=m.low,land=group(m.sc);land.name='White village on the ridge';farm(k,low)
 // A white wall along the far rail with a gate of its own, pots, a trough.
 const {b,r}=k,f=new Face(b,4,.05,-67.4),L=lime();for(const [a,c] of [[-46,-9],[-1,40]]){f.box(L,a,c,-.2,2.3,-.6,0,'b');f.box(clay()[0],a-.1,c+.1,2.3,2.44,-.8,.2,'');for(let i=0,n=low?7:Math.floor((c-a)/2.1);i<n;i++){const p=f.at(a+1+i*(c-a-2)/n,0,.18);pot(b,p[0],1.35+.4*(i%2),p[2],1.2,i,low)}}{const g=new Face(b,...f.at(-5,0,.2),0);arches(g,L,{u0:-4,u1:4,n:1,v0:0,v1:6,w:4.4,spring:2.9,deep:1,trim:ochre(),low});arches(new Face(b,...g.at(0,0,-1),PI),L,{u0:-4,u1:4,n:1,v0:0,v1:6,w:4.4,spring:2.9,deep:.02,low});for(const q of [-1,1])g.box(L,q*4-.02,q*4+.02,0,6,-1,0,'kftb');gableOf(new Face(b,...g.at(0,0,0),0),3.4,5.9,.62,low)}
 // White wants something dark before it: bougainvillea over the wall, cypresses behind, an awning of blue cloth at the gate.
 for(const [x,w,h,c] of [[-42,3.4,2.6,0xb02f68],[-29,2.2,1.9,0x46582e],[-17,3.0,2.9,0xa52a5f],[9,2.6,2.4,0x46582e],[19,3.8,3.1,0xb83a70],[34,2.4,2.2,0x3d4f2b]] as const)for(let i=0,n=low?46:170;i<n;i++){const u=(lot([i,x,1])-.5)*2,q=1-u*u*.8,v=lot([i,x,2])**.7,y=.45+h*q*v,z=-67.05+.55*lot([i,x,5])*(1.2-v),s=(low?.34:.17)+.15*lot([i,x,3]),t=.62+.62*lot([i,x,4]),a=PI*lot([i,x,6]),t2=1.3*(lot([i,x,7])-.5),X=4+x+w*u,ca=cos(a)*s,sa=sin(a)*s;b.hue=[t,t,t];b.leaf(paint('render',lot([i,x,8])<.22+.3*(1-v)?0x4a5a30:c),[X-ca,y-sa,z-s*t2],[X+sa,y-ca,z+s*t2*.6],[X+ca,y+sa,z+s*t2],[X-sa,y+ca,z-s*t2*.6]);b.hue=undefined}
 for(const [x,h] of [[-37,9],[-34.6,11.5],[-12,10],[14,8.5],[16.2,12],[30,10]] as const)b.turn(paint('render',0x2b3823),4+x,-70.6,[[.2,0],[.85,1.2],[1.0,h*.35],[.62,h*.72],[0,h]],low?6:11)
 {const A=[paint('canvas',0x2f5f8a),paint('canvas',0xece4d0)],f0=new Face(b,-1,0,-67);for(let i=0;i<8;i++)b.leaf(A[i%2],f0.at(-3.6+.9*i,3.0-.12*sin(i),3.0),f0.at(-2.7+.9*i,3.0-.12*sin(i+1),3.0),f0.at(-2.7+.9*i,4.3,.25),f0.at(-3.6+.9*i,4.3,.25),f0.way(0,0,1));for(const u of [-3.6,3.6])b.pipe(paint('timber',0x6b4a33),[f0.at(u,0,3),f0.at(u,3.05,3)],.07,6)}
 for(let i=0,c=low?10:50;i<c;i++)k.person(-44+88*r(),.05,-65.4+.9*r(),false,(r()-.5)*.8)
 mound(land,distant(strand({sand:0xb98455,sand2:0xc9a062,grass:0x6d7440,grass2:0xb79f58,cover:.5,rib:3}),1,1.1),{x0:-420,x1:460,z0:-470,z1:120,nx:low?90:230,nz:low?60:150,h:(x,z)=>abs(x)<68&&z>-64||x>-90&&x<70&&z>-64?-3:land_(x,z),name:'Dry hills'})
 village(land,low);wind(land,low)
 range(land,{from:[-1000,-900],to:[1200,-820],deep:240,foot:-6,murk:1.6,k:3.4,low,name:'Hills of the campo',size:low?[1024,128]:[2048,256],h:(u,v)=>(34+44*(.5+.5*sin(u*9+1))*(.6+.4*sin(u*23))+16*ease(.55,.8,u))*(1-(1-v)**1.7),paint(c,W,H){const q=dice(91);c.fillStyle='#b8a261';c.fillRect(0,0,W,H);for(let i=0;i<300;i++){c.globalAlpha=.6;c.fillStyle=['#c9b06a','#a88f50','#b98a58','#8f8a4c','#d3bd7c'][floor(q()*5)];const x=q()*W,y=q()*H;c.beginPath();c.ellipse(x,y,20+60*q(),6+16*q(),.2,0,7);c.fill()}c.globalAlpha=1;for(let i=0;i<3600;i++){c.fillStyle=['#4d5a30','#5c6838','#3f4c2a'][floor(q()*3)];c.beginPath();c.arc(q()*W,q()*H,1+2.4*q(),0,7);c.fill()}}})
 // Africa: one long blue wall with a tooth in it, over a strip of sea that shines.
 range(land,{from:[100,-1190],to:[1420,-900],deep:160,foot:-4,murk:2.6,k:6.2,low,name:'Africa',size:low?[512,64]:[1024,128],h:(u,v)=>(26+150*exp(-(abs((u-.36)/.12)**1.7))+110*exp(-(abs((u-.6)/.16)**2))+90*exp(-(abs((u-.85)/.12)**2))+16*sin(u*41)+8*sin(u*97))*max(0,(v-.12)/.88)**.8*ease(0,.08,u),paint(c,W,H){c.fillStyle='#6d7488';c.fillRect(0,0,W,H);for(let i=0;i<700;i++){c.fillStyle=i%2?'#7b8194':'#5f667c';c.fillRect((i*197)%W,(i*83)%H,3,14)}c.fillStyle='#cfe2ee';c.fillRect(0,H*.86,W,H*.14)}})
 const root=end();root.name='Farmhouse';return root
}
const spread=(i:number)=>{const s=sin(i*127.1+5)*43758.5453;return s-floor(s)}
const oak=(x:number,z:number,h:number,i:number)=>({kind:'olive' as const,x,z,h,w:h*1.15,yaw:i*2.3,tint:.74+.2*spread(i),up:max(0,land_(x,z))})
export const vejer:Setting={
 roofs:{1:{build:stand,way:'stone',open:shadeOf(shape),full:.88}},build,
 fair:{open:[false,false,true,false],clear:[70,34,30,60],halls:2,shops:2,lorries:6,cars:20,rows:[],cameras:[[51.8,68.5,0]]},
 land:{keep:(x,z,h)=>!(z<-60&&z>-480&&x>-430&&x<470)&&!(x>46&&x<110&&z<70)&&!(h&&z<120&&x>46)&&!(h>9&&x<-90)&&!(z>90&&z<250&&abs(x)<96),mark:()=>undefined,
  plants:[...Array.from({length:70},(_,i)=>{const a=-24+64*spread(i),d=165+140*spread(i+50),[x,z]=cam(a,d);return oak(x,z,7+4*spread(i+90),i)}),...[[-66,-82],[-80,-70],[50,-78],[72,-84],[84,-60],[88,-22],[86,14],[90,44],[-30,-86],[24,-92]].map(([x,z],i)=>oak(x,z,10+4*spread(i+7),i+60)),...[[78,-40],[79,2],[-14,-76]].map(([x,z],i)=>({kind:'palm' as const,x,z,h:13+3*i,w:5,yaw:i*2,tint:1})),...[-58,-46,70,82].map((x,i)=>({kind:'pine' as const,x,z:182+6*i,h:15,w:10,yaw:i,tint:.95}))]}
}
