// St. Gallen, a meadow under the Alps. The green slope begins right behind the
// far rail: cows, a hay hut with stones on its roof, dark firs. Over it stands
// the Alpstein, close and sharp, snow in every gully. Stands and inns are of
// carved timber with geraniums at the windows; in the valley the two towers of
// the abbey. Behind the gate the railway crosses the gorge on its viaduct.
import * as T from 'three'
import type {Building} from '../estate'
import {group} from '../mesh'
import type {Making} from '../tribunes'
import {ridge as hills,stand as far} from './behind'
import {Body,along,type P3} from './body'
import {Face,bracket,courses} from './joinery'
import {arches,ball,beneath,covered,sash,shadeOf,type Shape} from './masonry'
import {P,begin,type Work} from './parts'
import type {Setting} from './places'
import {aired,ease,massif,mound,ripple,summit,turfed,wilds} from './sward'
import {paint,settle,structure} from './surfaces'

const {sin,cos,PI,abs,hypot,max,min,round,floor,exp,pow,sqrt}=Math
type M=T.Material
const larch=()=>paint('timber',0x9c6238),brown=()=>paint('timber',0x744627),deep=()=>paint('timber',0x4f3120),cream=()=>paint('timber',0xf4ecd8),lime=()=>paint('render',0xf5efe0),stone=()=>paint('stone',0xaaa79c),shingle=()=>[0x8f8170,0x9d8f7c,0x81745f,0xa59987].map(c=>paint('timber',c)),glass=()=>paint('glass',0x34434b),geranium=()=>paint('canvas',0xd8262f),leaf_=()=>paint('canvas',0x3d6b2f)
const spread=(i:number)=>{const s=sin(i*127.1+5.3)*43758.5453;return s-floor(s)}

// ---------------------------------------------------------------- carpentry
// A box of geraniums under a window: leaves, and red over them.
function flowers(f:Face,u0:number,u1:number,v:number,o:number,low:boolean,seed=1){
 const {b}=f;f.box(deep(),u0,u1,v-.26,v,o,o+.26);const n=max(2,round((u1-u0)/(low?.7:.3)));for(let i=0;i<n;i++){const u=u0+(i+.5)*(u1-u0)/n,r=.17+.07*spread(i+seed),p=f.at(u,v+.08+.05*spread(i+seed+9),o+.15);ball(b,leaf_(),p[0],p[1],p[2],r,low?4:5);const m=[geranium(),geranium(),paint('canvas',0xf07a92)][floor(3*spread(i+seed+3))];for(let j=0;j<(low?1:3);j++){const q=f.at(u+.14*(spread(i*3+j)-.5)*2,v+.2+.1*spread(i*5+j),o+.17+.12*(spread(i*7+j)-.3));ball(b,m,q[0],q[1],q[2],.1+.04*spread(i+j),low?4:5)}}
}
// Boards sawn to a pattern, a heart cut through every one of them.
function sawn(f:Face,m:M,u0:number,u1:number,v:number,o:number,h:number,low:boolean){
 const {b}=f,n=max(1,round((u1-u0)/(low?.9:.34))),w=(u1-u0)/n;f.box(m,u0,u1,v+h-.05,v+h+.05,o-.08,o+.08);f.box(m,u0,u1,v+.06,v+.15,o-.05,o+.05);if(low){f.box(m,u0,u1,v+.15,v+h-.05,o-.02,o+.02);return}
 for(let i=0;i<n;i++){const c=u0+(i+.5)*w,q=(t:number)=>w*(.30+.16*cos(t*PI*4)),N=6;for(let j=0;j<N;j++){const a=j/N,e=(j+1)/N,y=(t:number)=>v+.13+(h-.18)*t,g=a>=.33&&e<=.7?.05:0;for(const s of [-1,1]){const p=[f.at(c+s*g,y(a),o),f.at(c+s*q(a),y(a),o),f.at(c+s*q(e),y(e),o),f.at(c+s*g,y(e),o)] as P3[];b.leaf(m,p[0],p[1],p[2],p[3],[0,1,0])}}}
}
// Carved edge under a roof: a wave with drops.
function edge(b:Body,m:M,p:P3,q:P3,low:boolean,h=.42){const l=hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]),n=round(l/(low?1.4:.5));b.bar(m,[p[0],p[1],p[2]],[q[0],q[1],q[2]],.07,.2);if(low)return;for(let i=0;i<n;i++){const a=along(p,q,i/n),c=along(p,q,(i+1)/n),k=along(p,q,(i+.5)/n);b.tri(m,[a[0],a[1]-.08,a[2]],[k[0],k[1]-h,k[2]],[c[0],c[1]-.08,c[2]]);b.tri(m,[c[0],c[1]-.08,c[2]],[k[0],k[1]-h,k[2]],[a[0],a[1]-.08,a[2]])}}
// A row of windows with one long sill, shutters painted in the colours of the house.
function lights(f:Face,u0:number,u1:number,v:number,h:number,n:number,m:M,low:boolean,o=0,box=true,seed=1){const w=(u1-u0)/n;for(let i=0;i<n;i++){const c=u0+(i+.5)*w;sash(f,c,v,w*.52,h,o,cream(),glass(),low,2,2,.09);for(const s of [-1,1])f.box(m,c+s*w*.39-w*.1,c+s*w*.39+w*.1,v-.05,v+h+.05,o+.02,o+.09,'k')}if(box)flowers(f,u0+.1,u1-.1,v-.12,o+.14,low,seed)}
// The broad front of a house of the country: white below, timber above, one balcony
// after the other, a low roof that reaches far out and is held down with stones.
function chalet(b:Body,x:number,y:number,z:number,yaw:number,s:number,i:number,low:boolean){
 const f=new Face(b,x,y,z,yaw),w=8.4*s,d=15*s,h0=3.1*s,h1=6.0*s,h2=8.8*s,k=.46,top=h2+w*k,m=paint('timber',[0x3f7148,0xa23a2c,0x3b6b8c,0x7a5a2e][i%4]),L=i%2?brown():larch(),D=deep(),R=shingle(),o=2.0*s,st=low?1.6:.42;f.box(stone(),-w-.4,w+.4,-5,.5,-d-.4,.5,'b');f.box(lime(),-w,w,.5,h0,-d,0,'bt')
 const logs=(g:Face,u0:number,u1:number,v0:number,v1:number,t?:(u:number)=>number)=>g.boards(L,u0,u1,v0,v1,0,low?.8:.3,t);logs(f,-w,w,h0,h2);logs(f,-w,w,h2,top,u=>top-abs(u)*k);for(const q of [-1,1]){const g=f.turned(q*w,0,-d/2,q*PI/2);logs(g,-d/2,d/2,h0,h2);lights(g,-d*.38,d*.38,h0+.9*s,1.25*s,4,m,low,0,!low,i+3);lights(g,-d*.38,d*.38,h1+.8*s,1.1*s,4,m,low,0,false);for(let j=0;j<3;j++)sash(g,(j-1)*d*.28,1.1*s,1.1*s,1.4*s,0,stone(),glass(),low,2,2,.16)}f.box(L,-w,w,h0,h2,-d-.02,-d,'f')
 // Ends of the logs show at the corners, beams with carved heads carry the floors.
 for(const q of [-1,1])for(let j=0;j<(low?0:14);j++)f.box(D,q*w-.16,q*w+.16,h0+.2+j*(h2-h0)/14,h0+.42+j*(h2-h0)/14,-.1,.22,'k');for(const v of [h0,h1]){f.box(D,-w-.1,w+.1,v-.16,v+.14,-.1,.2,'k');for(let j=0;j<=6;j++)f.box(D,-w+.2+j*(2*w-.4)/6-.11,-w+.2+j*(2*w-.4)/6+.11,v-.3,v-.05,0,1.5*s,'k')}
 for(const [v,W] of [[h0,w],[h1,w],[h2+.1,w*.52]]){f.box(L,-W,W,v-.02,v+.1,0,1.55*s,'k');sawn(f,L,-W,W,v+.1,1.5*s,.95*s,low);if(v<h2)flowers(f,-W+.2,W-.2,v+1.0*s,1.5*s,low,i+floor(v))}
 lights(f,-w+.7,w-.7,h0+.75*s,1.35*s,6,m,low,0,false);lights(f,-w+.7,w-.7,h1+.7*s,1.3*s,6,m,low,0,false);lights(f,-w*.42,w*.42,h2+.75*s,1.15*s,3,m,low,0,false);sash(f,0,h2+2.35*s,.7*s,.7*s,0,cream(),glass(),low,2,2,.1);for(let j=0;j<5;j++){const u=-w+w*.4*(j+.5);if(j===2){f.box(m,u-.8*s,u+.8*s,.5,2.6*s,0,.12,'k');f.box(stone(),u-1*s,u+1*s,2.6*s,2.85*s,0,.2,'k')}else sash(f,u,1.05*s,1.3*s,1.35*s,0,stone(),glass(),low,3,2,.18)}
 // A frieze painted on the boards: a row of stars between two lines.
 for(const v of [h1-.62*s,h1-.28*s])f.box(cream(),-w+.3,w-.3,v-.03,v+.03,.03,.06,'k');if(!low)for(let j=0;j<22;j++){const c=-w+.7+j*(2*w-1.4)/21,v=h1-.45*s;for(const a of [0,PI/3,2*PI/3])b.bar(j%2?paint('timber',0xd8a13a):cream(),f.at(c-.11*cos(a),v-.11*sin(a),.055),f.at(c+.11*cos(a),v+.11*sin(a),.055),.02,.045,false)}
 const E=h2-o*k;for(const q of [-1,1]){const A=(u:number,z0:number,v:number)=>f.at(q*u,v,z0),c:P3[]=q>0?[A(w+o,o,E),A(w+o,-d-o*.6,E),A(0,-d-o*.6,top),A(0,o,top)]:[A(w+o,-d-o*.6,E),A(w+o,o,E),A(0,o,top),A(0,-d-o*.6,top)];courses(b,R,c[0],c[1],c[2],c[3],st,L);edge(b,cream(),A(w+o,o+.05,E-.02),A(0,o+.05,top-.02),low);b.bar(D,A(w+o,o,E-.12),A(w+o,-d-o*.6,E-.12),.12,.2)
  for(const t of [.2,.5,.8]){const p=A((w+o)*(1-t),o-.3,E+(top-E)*t+.13),e=A((w+o)*(1-t),-d-o*.5,E+(top-E)*t+.13);b.bar(D,p,e,.12,.1);for(let j=0;j<(low?4:9);j++){const g=along(p,e,(j+.4+.3*spread(j+t*9))/(low?4:9));ball(b,stone(),g[0],g[1]+.14,g[2],.2+.1*spread(j*3+t*7),low?4:6)}}
  for(const u of [w-.1,w*.5])b.bar(D,f.at(q*u,h2+(w-u)*k-.25,-.2),f.at(q*u,h2+(w-u)*k-.25,o-.15),.24,.3);b.bar(D,f.at(q*(w-.1),h2-1.4*s,0),f.at(q*(w-.1),h2-.3,o-.4),.16,.18)}
 b.bar(D,f.at(0,top-.25,-.2),f.at(0,top-.25,o-.1),.26,.32);f.box(lime(),w*.36-.6*s,w*.36+.6*s,top-w*.36*k-.6,top+1.0*s,-d*.6-.6*s,-d*.6+.6*s,'b');f.box(stone(),w*.36-.75*s,w*.36+.75*s,top+.95*s,top+1.12*s,-d*.6-.75*s,-d*.6+.75*s)
}

// ---------------------------------------------------------------- the stand
const shape:Shape={eave:[9.0,-1.5],ridge:[13.6,-11],tail:[8.9,-19.6]},half0=57.75
function stand(m:Making){
 const low=m.low,L=half0+1.1,W=larch(),C=cream(),D=deep(),R=shingle(),u=beneath(shape);return covered(m,{shape,tiles:R,lining:paint('timber',0xc08a56),beam:brown(),trim:C,wall:W,stone:paint('timber',0xa98a62),bays:11,seed:1601,step:.36,front:-3.05,
  post({b},x,top,z,i){const f=new Face(b,x,0,z);f.box(stone(),-.42,.42,0,.8,-.42,.4,'b');b.turn(W,x,z,[[.26,.8],[.26,1.1],[.34,1.2],[.22,1.35],[.22,3.1],[.33,3.3],[.33,3.6],[.2,3.8],[.2,5.9],[.31,6.05],[.31,6.35],[.22,6.5],[.22,top]],low?6:8);for(const s of [-1,1])if(i+s>=0&&i+s<=11)bracket(b,W,[x+s*.15,6.4,z],[x+s*2.2,top+.05,z],.1,low?4:8);bracket(b,W,[x,6.5,z+.1],[x,top+.05,z+1.3],.09,low?4:6);flowers(f,-.5,.5,3.1,.24,low,i)},
  back(k,inner,outer,half,top){for(const [f,v] of [[inner,6.96],[outer,0]] as [Face,number][]){f.boards(W,-half,half,v,top+.4,0,low?.7:.3);for(let i=0;i<=22;i++)f.box(D,-half+i*half/11-.1,-half+i*half/11+.1,v,top+.4,0,.1,'ktb')}for(let i=0;i<22;i++){const c=-half+(i+.5)*half/11;if(i%3!==1){sash(inner,c,7.65,1.5,.95,0,C,glass(),low,3,1,.1);for(const s of [-1,1])inner.box(paint('timber',0x3f7148),c+s*1.2-.36,c+s*1.2+.36,7.6,8.65,.02,.1,'k')}lights(outer,c-1.9,c+1.9,4.6,1.5,2,paint('timber',0x3f7148),low,0,!low,i);if(i%4===2)outer.box(brown(),c-1.2,c+1.2,.1,3,.02,.1,'k')}},
  dress(k,f,half){
   const {b}=k;for(const s of [-1,1])edge(b,C,[-L,(s>0?shape.eave:shape.tail)[0]-.06,(s>0?shape.eave:shape.tail)[1]+s*.05],[L,(s>0?shape.eave:shape.tail)[0]-.06,(s>0?shape.eave:shape.tail)[1]+s*.05],low,.5)
   // Poles across the shingles with stones on them, so that the south wind leaves the roof where it is.
   for(const t of [.16,.42,.68])for(const [e,g] of [[shape.eave,shape.ridge],[shape.tail,shape.ridge]]){const y=e[0]+(g[0]-e[0])*t+.13,z=e[1]+(g[1]-e[1])*t;b.slab(D,0,y,z,2*L-.6,.1,.13,'b',[1,0,0]);for(let i=0,n=low?16:44;i<n;i++)ball(b,stone(),-L+1+(i+.8*spread(i+t*31))*(2*L-2)/n,y+.15,z,.2+.12*spread(i*3+t*17),low?4:6)}
   // Three broad gables with a carved sun, windows and a balcony each.
   for(const [x,h] of [[-34,6.4],[0,8.6],[34,6.4]]){const g=new Face(b,x,0,-1.6),v=8.7,r=h*.52,o=1.0,q=.52;g.boards(W,-h,h,v,v+r,0,low?.7:.28,c=>v+r-abs(c)*q);const e=v-o*q,back=(y:number)=>{const t=min(.98,(y-shape.eave[0])/(shape.ridge[0]-shape.eave[0]));return -(shape.eave[1]-shape.ridge[1])*max(0,t)-1};for(const s of [-1,1]){const A=(c:number,z:number,y:number)=>g.at(s*c,y,z),c:P3[]=s>0?[A(h+o,o,e),A(h+o,-.8,e),A(0,back(v+r),v+r),A(0,o,v+r)]:[A(h+o,-.8,e),A(h+o,o,e),A(0,o,v+r),A(0,back(v+r),v+r)];courses(b,R,c[0],c[1],c[2],c[3],low?1.4:.36,paint('timber',0xc08a56));edge(b,C,A(h+o,o+.05,e),A(0,o+.05,v+r),low,.46)}
    g.box(D,-h,h,v-.24,v+.06,0,.24,'k');lights(g,-h*.5,h*.5,v+.55,1.0,x?3:4,paint('timber',0x3f7148),low,0,true,x+50);const c=v+r*.72,n=low?8:14;for(let i=0;i<n;i++){const a=2*PI*i/n;b.bar(paint('timber',0xd8a13a),g.at(.24*cos(a),c+.24*sin(a),.08),g.at(.56*cos(a),c+.56*sin(a),.08),.04,.1,false)}const p=(a:number)=>g.at(.26*cos(a),c+.26*sin(a),.1);for(let i=0;i<10;i++)b.tri(paint('timber',0xd8a13a),g.at(0,c,.1),p(2*PI*i/10),p(2*PI*(i+1)/10));void u}
   sawnRail(k,half,low)
  }})
}
// Boxes of geraniums stand on the wall of the front row from one end to the other.
function sawnRail(k:Work,half:number,low:boolean){const f=new Face(k.b,0,0,-3.38);for(let i=0;i<11;i++){const c=-half+(i+.5)*2*half/11;flowers(f,c-4.2,c+4.2,2.02,.06,low,i*7)}}

// ---------------------------------------------------------------- the meadow
const slope=(x:number,z:number)=>{const a=ripple(x*.021+3,z*.021),c=ripple(x*.07,z*.07+5),y=(34*pow(ease(-64,-205,z),1.15)*(.68+.62*a)+2.2*(c-.5)*ease(-66,-90,z))*ease(-330,-250,z)*ease(-215,-150,x)*ease(104,28,x+.18*(z+66)),r=4.6*ease(54,80,x)*ease(-84,-60,z)*ease(78,52,z)*ease(150,118,x)*(.8+.4*a),e=max(y,r);return e<.03?-.4:e-.05}
function cow(b:Body,x:number,z:number,yaw:number,i:number,low:boolean){
 const y=slope(x,z),C=cos(yaw),S=sin(yaw),s=1.05,at=(f:number,u:number,q=0):P3=>[x+s*(f*S+q*C),y+s*u,z+s*(f*C-q*S)],m=paint('fibre',[0x8d7f72,0x7a5a42,0x9a8c7d,0x6e5444][i%4]),n=low?5:8,down=i%3!==0,h=down?.55:1.5;b.pipe(m,[at(-.95,1.1),at(-.8,1.12),at(0,1.06),at(.7,1.12),at(.95,1.15)],.34,n,.3,true);ball(b,m,...at(-.85,1.1),.36*s,n);ball(b,m,...at(.85,1.12),.36*s,n);b.pipe(m,[at(.85,1.2),at(1.25,down?.95:1.45),at(1.45,h)],.2,n,.14);b.pipe(m,[at(1.4,h+.08),at(1.75,h-.16)],.15,n,.1,true);b.slab(paint('fibre',0xe9e2d4),...at(1.78,h-.18),.2,.14,.2);for(const q of [-.2,.2]){for(const f of [-.8,.78])b.pipe(m,[at(f,.9,q),at(f+.03,.02,q)],.1,low?4:5,.06);b.pipe(paint('fibre',0xe9e2d4),[at(1.42,h+.18,q*.6),at(1.44,h+.34,q*1.2)],.035,4,.01);b.pipe(m,[at(1.38,h+.12,q*.7),at(1.34,h+.1,q*1.7)],.06,4,.02)}b.pipe(m,[at(-1.1,1.2),at(-1.24,.9),at(-1.22,.4)],.035,4);ball(b,m,...at(-.45,.76),.17*s,5);b.turn(paint('zinc',0xc99a45),at(1.24,0)[0],at(1.24,0)[2],[[.15,y+(down?.52:.98)],[.11,y+(down?.72:1.18)],[.03,y+(down?.78:1.24)]],low?5:8)
}
function hay(b:Body,x:number,z:number,yaw:number,s:number,low:boolean){
 const f=new Face(b,x,slope(x,z)-.4,z,yaw),w=3.6*s,d=5*s,h=3*s,t=h+w*.5,W=paint('timber',0x6b4a32),R=shingle();for(const u of [-w+.3,w-.3])for(const o of [-.3,-d+.3])f.box(stone(),u-.35,u+.35,-3,.6,o-.35,o+.35,'b');f.boards(W,-w,w,.6,h,0,low?.8:.36);f.boards(W,-w,w,h,t,0,low?.8:.36,u=>t-abs(u)*.5);for(const q of [-1,1])f.turned(q*w,0,-d/2,q*PI/2).boards(W,-d/2,d/2,.6,h,0,low?.8:.36);f.box(paint('render',0x241a12),-.9*s,.9*s,.8,2.5*s,.02,.06,'k');b.bar(deep(),f.at(-.9*s,.9,.1),f.at(.9*s,2.4*s,.1),.06,.14)
 for(const q of [-1,1]){const A=(u:number,o:number,v:number)=>f.at(q*u,v,o),c:P3[]=q>0?[A(w+.8,.9,h-.4),A(w+.8,-d-.7,h-.4),A(0,-d-.7,t),A(0,.9,t)]:[A(w+.8,-d-.7,h-.4),A(w+.8,.9,h-.4),A(0,.9,t),A(0,-d-.7,t)];courses(b,R,c[0],c[1],c[2],c[3],low?1:.4,W);for(const e of [.3,.7]){const y=h-.4+(t-h+.4)*e+.12,u=(w+.8)*(1-e);b.bar(deep(),A(u,.7,y),A(u,-d-.5,y),.1,.1);for(let j=0;j<5;j++)ball(b,stone(),...A(u,.3-j*d/4.4,y+.15),.24+.1*spread(j+e),5)}}
}
// Firs: boughs in whorls that hang and lift again at the tip. One tree, planted many times.
function firs(root:T.Object3D,list:number[][],low:boolean){
 const b=new Body(),G=[0x1f3820,0x29452a,0x182f1b].map(c=>paint('canvas',c)),N=low?6:12;b.pipe(paint('timber',0x54402f),[[0,-.05,0],[0,.9,0]],.018,5,.003);for(let j=0;j<N;j++){const t=j/N,y=.10+.86*t**.92,r=.21*(1-t)**.82+.012,n=low?5:8;for(let i=0;i<n;i++){const a=2*PI*(i+.5*(j%2))/n+.4*spread(j*9+i),R=r*(.8+.4*spread(j*31+i)),w=R*.58,s=sin(a),c=cos(a),p=(q:number,u:number,h:number):P3=>[q*s+u*c,y+h,q*c-u*s],m=G[(i+j)%3],A=p(0,0,.045),B=p(R*.62,w,-.02-.16*R),E=p(R,0,-.05*R/.2),D=p(R*.62,-w,-.02-.16*R),K=p(R*.6,0,.012);b.tri(m,A,D,K);b.tri(m,A,K,B);b.tri(m,K,D,E);b.tri(m,K,E,B);b.tri(m,A,B,D);b.tri(m,B,E,D)}}b.turn(G[0],0,0,[[.012,.93],[0,1]],4)
 const h=new T.Group();b.into(h);settle(h);const e=new T.InstancedMesh((h.children[0] as T.Mesh).geometry,structure(low),list.length),m4=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0),c=new T.Color();list.forEach(([x,y,z,H],i)=>{e.setMatrixAt(i,m4.compose(new T.Vector3(x,y,z),q.setFromAxisAngle(up,i*2.4),new T.Vector3(H*(.9+.3*spread(i)),H,H*(.9+.3*spread(i+4)))));e.setColorAt(i,c.setHSL(.27+.06*spread(i+7),.12*spread(i+2),.78+.2*spread(i+3)))})
 const g=e.geometry.clone();g.setAttribute('dim',new T.InstancedBufferAttribute(new Float32Array(list.length),1));e.geometry=g;e.name='Firs';e.castShadow=true;e.receiveShadow=true;e.computeBoundingSphere();root.add(e)
}

// ---------------------------------------------------------------- mountains
const cam=(deg:number,d:number):[number,number]=>[-30+d*sin(deg*PI/180),66-d*cos(deg*PI/180)]
const rid=(x:number,y:number)=>1-abs(2*ripple(x,y)-1)
// The chain bends round the valley. Beds of limestone lie one on another and dip
// to the west: a cliff, a ledge that holds the snow, the next cliff. Gullies of
// every width cut through them, lean the way the joints run, and drop their
// stones in cones on the meadows.
const gullies=[[-262,15,30,.5],[-172,34,46,-.3],[-88,11,26,.2],[-22,22,40,.55],[62,12,24,-.45],[128,40,52,.25],[232,10,22,.6],[296,17,34,-.2],[402,46,60,.35],[486,11,28,-.5],[538,19,36,.1],[655,38,54,-.35],[716,10,24,.4],[812,24,42,.3],[905,13,26,-.4],[985,36,50,.2]]
const alp=(x:number,z:number)=>{
 const zc=-905+.42*max(0,x-330)+44*(ripple(x*.0046,3)-.5)+16*(ripple(x*.021,8)-.5),wx=x+58*(ripple(x*.0072,z*.0095)-.5)+20*(ripple(x*.026,z*.03)-.5),d=zc-z,k=d/210,t=max(0,min(1,1+(k<0?k:-k*1.15))),g=(c:number,w:number)=>exp(-pow(abs((x-c)/w),1.5))
 const crest=128+96*g(270,120)+58*g(30,90)+66*g(560,95)+44*g(800,110)+40*g(-190,120)+50*g(1010,120)+(34*rid(wx*.0125,1.3)+22*rid(wx*.031,4.7)+12*rid(wx*.075,8.1)-20),p=t<.42?.30*pow(t/.42,1.15):.30+.70*pow((t-.42)/.58,.86)
 let cut=0,cone=0;for(const [c,w,e,lean] of gullies){const u=wx-c+lean*d*.55,q=w*(.45+.9*t);cut+=e*exp(-pow(abs(u)/q,1.7));const v=abs(x-c+lean*115)/(w*1.1+95*(1-t)*.62+6);cone+=e*.62*max(0,1-v)}
 const butt=(rid(wx*.0092+d*.0011,z*.0034+2)-.5)*64+(ripple(wx*.027,z*.024)-.5)*30+(ripple(wx*.07,z*.06)-.5)*12,rock=ease(.36,.56,t),raw=crest*1.16*p+(butt-cut*1.05)*p*(1-.5*p)*1.2
 // The beds: thick and thin, never level, thrown a little at every fault.
 const bed=(y:number,h:number,o:number)=>{const s=y/h+o,f=s-floor(s);return h*(floor(s)+ease(.38,.97,f)-o)},fault=.35*floor(3*ripple(x*.0052+9,1.5)),o=x*.0062+fault+.9*ripple(x*.011,z*.012),y=raw+rock*(1-.8*ease(.74,.98,t))*(.46*(bed(raw,46,o)-raw)+.26*(bed(raw,17,o*2.1+3)-raw))
 return max(-4,y+cone*(1-rock)*ease(.05,.3,t)+9*(ripple(x*.03,z*.03)-.5)*t-4)
}
function mountains(root:T.Object3D,low:boolean){
 summit(root,{x0:-720,x1:1330,z0:-1130,z1:-430,nx:low?150:400,nz:low?46:128,h:alp,name:'Alpstein',murk:1.2,k:1.5,mist:1.7,damp:46,rock:0x9d978b,rock2:0x63625f,line:150,soft:24,gully:1.05,steep:.66,tree:72,wood:0x2f4b2e,wood2:0x7b9a4c,grain:1.9,run:.3})
 // Foothills with woods and clearings between.
 massif(root,wilds(1.25,1.4,{rock:0x7f9a4e,rock2:0x6b8742,wood:0x25412a,wood2:0x5f8040,steep:.4,crown:7}),{x0:-640,x1:900,z0:-560,z1:-350,nx:low?80:220,nz:low?14:36,h:(x,z)=>(24+44*ripple(x*.0085+4,z*.0085)+12*ripple(x*.03,z*.03))*ease(-352,-440,z)*ease(-558,-500,z)*(.55+.45*ease(420,120,abs(x-300)))-3,name:'Foothills'})
}
// The abbey: two towers with helmets of green copper, the curved front between them.
function abbey(root:T.Object3D,low:boolean){
 const b=new Body(),[x,z]=cam(41,400),f=new Face(b,x,-2,z,-.42),S=paint('stone',0xd9c9a6),L=paint('stone',0xe9dcc0),C=paint('zinc',0x6f9c88),D=paint('render',0x4a4238),n=low?10:20,T0=[0x9a5540,0xa66048].map(c=>paint('brick',c))
 for(const s of [-1,1]){const u=s*15.5,w=6.2;let v=0;for(const [h,W] of [[17,w],[16,w-.4],[14,w-.9]]){f.box(S,u-W,u+W,v,v+h,-2*w,0,'b');f.box(L,u-W-.8,u+W+.8,v+h-1,v+h,-2*w-.6,.8);for(const e of [-1,1])f.box(L,u+e*(W-.9)-.7,u+e*(W-.9)+.7,v,v+h-1,0,.6,'k');sash(f,u,v+4,2.8,7.4,.02,L,D,true,1,1,.6);const g=f.turned(u+s*W,0,-w,s*PI/2);sash(g,0,v+4,2.8,7.4,.02,L,D,true,1,1,.6);v+=h}
  // Clock, then the helmet: a bell, a lantern, a second bell, ball and cross.
  const p=f.at(u,0,-w),r=(q:number[][])=>q.map(([a,h])=>[a,f.y+v+h]);b.turn(C,p[0],p[2],r([[7.8,0],[7.4,1.2],[7.0,3],[5.6,5.6],[3.6,7.4],[2.7,8.6]]),8);b.turn(L,p[0],p[2],r([[2.6,8.6],[2.6,13.4],[3.3,13.6]]),8);for(let i=0;i<8;i++){const a=(i+.5)*PI/4,g=new Face(b,p[0]+2.45*sin(a),0,p[2]+2.45*cos(a),a);g.box(D,-.55,.55,f.y+v+9.3,f.y+v+12.8,0,.1,'k')}b.turn(C,p[0],p[2],r([[3.4,13.6],[3.3,14.6],[2.4,16.4],[1.0,17.8],[.45,19.4],[.2,21]]),8);ball(b,paint('zinc',0xd9b04a),p[0],f.y+v+21.4,p[2],.75,8);b.pipe(paint('zinc',0xd9b04a),[[p[0],f.y+v+22,p[2]],[p[0],f.y+v+25.4,p[2]]],.16,4);b.bar(paint('zinc',0xd9b04a),[p[0]-.9,f.y+v+24.3,p[2]],[p[0]+.9,f.y+v+24.3,p[2]],.2,.25)}
 f.box(S,-9.6,9.6,0,34,-10,-1.4,'b');for(let i=0;i<(low?6:14);i++){const N=low?6:14,a=PI*i/N,c=PI*(i+1)/N,q=(t:number)=>f.at(-9.4*cos(t),34+8*sin(t)**1.3,-1.4);b.tri(S,f.at(0,34,-1.4),q(c),q(a));b.bar(L,q(a),q(c),1.4,1)}for(const v of [16,33])f.box(L,-9.6,9.6,v-.6,v+.6,-1.8,-.7,'k');sash(f,0,19,4.6,11,-1.4,L,D,true,1,1,.7);for(const u of [-5.6,0,5.6])sash(f,u,3,2.6,8,-1.4,L,D,true,1,1,.6)
 // The long nave with its rotunda.
 f.box(S,-13,13,0,24,-86,-10,'b');courses(b,T0,f.at(13.6,23.6,-10),f.at(13.6,23.6,-87),f.at(0,34,-87),f.at(0,34,-10),2);courses(b,T0,f.at(-13.6,23.6,-87),f.at(-13.6,23.6,-10),f.at(0,34,-10),f.at(0,34,-87),2);const q=f.turned(13,0,-48,PI/2);for(let i=0;i<9;i++)sash(q,-34+i*8.4,6,3,12,.02,L,D,true,1,1,.6);{const p=f.at(0,0,-46);b.turn(S,p[0],p[2],[[19,-2],[19,f.y+25]],n);b.turn(T0[0],p[0],p[2],[[20,f.y+24.6],[15,f.y+32],[6,f.y+37],[0,f.y+38]],n)}f.box(S,16,70,0,17,-70,-54,'b');courses(b,T0,f.at(15,16.6,-53),f.at(71,16.6,-53),f.at(71,25,-62),f.at(15,25,-62),2);courses(b,T0,f.at(71,16.6,-71),f.at(15,16.6,-71),f.at(15,25,-62),f.at(71,25,-62),2);for(let i=0;i<11;i++)for(const v of [4,10])sash(f,19+i*4.8,v,1.5,3,-54,L,D,true,1,1,.3)
 far(root,b,'Abbey of two towers',1.3,1.15)
}
const paints=['#f1e6d0','#e9d6b4','#f5efe2','#d9b48c','#e6c9a4','#c98f68','#efe2c6','#b7c0ae'],reds=['#9a5540','#a86249','#8c4c3a','#b06a50']
const town:Building[]=Array.from({length:84},(_,i)=>{const deg=30+27*spread(i+3),d=300+150*spread(i+41),[x,z]=cam(deg,d),w=9+7*spread(i+9),e=9+5*spread(i+14),h=9+3.2*floor(3*spread(i+23)),t=spread(i+31)*1.2-.5,c=cos(t),s=sin(t);return {k:1,h:h+4,b:0,y:-3,r:3.5+2*spread(i+6),c:paints[floor(spread(i+57)*8)],rc:reds[i%4],m:'',n:'',p:[[-w/2,-e/2],[w/2,-e/2],[w/2,e/2],[-w/2,e/2]].flatMap(([p,q])=>[x+c*p+s*q,z-s*p+c*q])}})
// Behind the gate: stone arches as high as a church, a span of iron in the
// middle, and the red train that crosses at a quarter past.
function viaduct(root:T.Object3D,low:boolean){
 const b=new Body(),z=205,H=38,f=new Face(b,10,0,z,PI),S=paint('stone',0xb5ab97),L=paint('stone',0xcabfa8),I=paint('steel',0x6d4a3a);for(const [u0,n] of [[-190,7],[42,7]]){const w=21;for(const [g,o] of [[f,3.4],[new Face(b,10,0,z,0),3.4]] as [Face,number][]){const a=new Face(b,...g.at(0,0,o),g.yaw),s=g===f?1:-1,U0=s>0?u0:-(u0+n*w);arches(a,S,{u0:U0,u1:U0+n*w,n,v0:-10,v1:H,w:15.6,spring:H-10.6,deep:6.8,trim:L,low})}for(let i=0;i<=n;i++){const u=u0+i*w;f.box(L,u-3.3,u+3.3,-10,8,-4.6,4.6,'b');f.box(L,u-3,u+3,H-11.4,H-10.5,-3.9,3.9)}f.box(L,u0-3,u0+n*w+3,H,H+1.1,-4,4);f.balustrade(P.dark(),u0,u0+n*w,H+1.1,3.8,1.1,true,.6,4)}
 // The iron span hangs like a fish's belly between two towers of stone.
 for(const u of [-41,40])f.box(S,u-4,u+4,-10,H+1.1,-4.6,4.6,'b');const N=10;for(const o of [-2.6,2.6])for(let i=0;i<N;i++){const a=i/N,c=(i+1)/N,U=(t:number)=>-37+73*t,y=(t:number)=>H-2-12*4*t*(1-t);b.bar(I,f.at(U(a),H-.6,o),f.at(U(c),H-.6,o),.9,1,false);b.bar(I,f.at(U(a),y(a),o),f.at(U(c),y(c),o),.8,.9,false);if(i)b.bar(I,f.at(U(a),y(a),o),f.at(U(a),H-.6,o),.5,.5,false);b.bar(I,f.at(U(a),i<N/2?H-.6:y(a),o),f.at(U(c),i<N/2?y(c):H-.6,o),.4,.4,false)}f.box(L,-37,36,H,H+1.1,-4,4)
 const R=paint('steel',0xc32a28),W=paint('steel',0xf2eee2);for(let i=0;i<5;i++){const u=-64+i*20.4;f.box(R,u,u+19.6,H+1.9,H+5.2,-1.5,1.5,'');f.box(glass(),u+1.2,u+18.4,H+3.3,H+4.5,-1.55,1.55,'tb');f.box(W,u,u+19.6,H+2.7,H+2.95,-1.56,1.56,'tb');f.box(paint('sheet',0x8e9492),u+.3,u+19.3,H+5.2,H+5.6,-1.35,1.35,'b');f.box(P.dark(),u+1,u+18.6,H+1.1,H+1.9,-1.1,1.1,'')}
 far(root,b,'Viaduct',1.2,1.3);hills(root,{name:'Hills towards the lake',h:92,z:540,k:5,murk:1.8,low,wave:3.7,seed:19,cloth:['#6f9444','#7fa450','#64893e','#8fae5a'],wood:['#2c4a2e','#375a38','#234026','#48683f'],trees:6200})
}
function build(m:Making){
 const {k,end}=begin(m,()=>1,1611),{b,r}=k,low=m.low,land=group(m.sc);land.name='Alpine meadow';mountains(land,low);abbey(land,low);viaduct(land,low)
 mound(land,turfed('alps',{wild:.42}),{x0:-218,x1:152,z0:-332,z1:80,nx:low?66:148,nz:low?74:164,h:slope,name:'Meadow'})
 // Three farms far up the slope are drawn with fewer boards.
 const h=new Body();chalet(h,70,slope(70,-40)-.5,-42,-PI/2+.22,1.05,0,low);chalet(h,71,slope(71,-4)-.4,-4,-PI/2,1.12,1,low);chalet(h,72,slope(72,34)-.4,33,-PI/2-.16,1.05,2,low);chalet(h,-52,slope(-52,-96)-.6,-96,.2,1.05,1,true);chalet(h,30,slope(30,-176)-.8,-176,-.2,1.0,0,true);chalet(h,-26,slope(-26,-214)-.8,-214,.1,.95,2,true);hay(h,-6,-104,.35,1.3,low);hay(h,-86,-170,.5,1.2,low);hay(h,58,-128,-.5,1.1,low);const v=group(land);h.into(v);settle(v);v.name='Inns and huts'
 for(let i=0;i<(low?16:34);i++){const x=i<12?-27+5.6*i+3*spread(i):-46+112*spread(i+5),z=i<12?-73-15*spread(i+61):-84-92*spread(i+77);if(hypot(x+6,z+104)<9||hypot(x+52,z+102)<13||slope(x,z)<1)continue;cow(b,x,z,6.28*spread(i+13),i,low)}
 // Split rails across the slope, a trough hollowed from a trunk with running water.
 const post=(x:number,z:number,X:number,Z:number)=>{const n=round(hypot(X-x,Z-z)/3);for(let i=0;i<=n;i++){const a=x+(X-x)*i/n,c=z+(Z-z)*i/n,y=max(0,slope(a,c));b.slab(brown(),a,y+.5,c,.14,1.5,.14,'b');if(i<n){const e=x+(X-x)*(i+1)/n,g=z+(Z-z)*(i+1)/n,Y=max(0,slope(e,g));for(const q of [.5,.95])b.bar(paint('timber',0x9a856a),[a,y+q,c],[e,Y+q+.06*sin(i*5),g],.08,.14,false)}}};post(-70,-72,66,-72);post(-40,-72,-34,-150);post(44,-72,34,-150);post(-90,-132,60,-140)
 b.pipe(brown(),[[53.5,.45,12],[53.5,.45,16.6]],.5,low?6:12,.5,true);b.slab(paint('glass',0x5c7f86),53.5,.86,14.3,.7,.1,4.2);b.slab(brown(),53.5,1,17.3,.4,2,.4,'b');b.pipe(P.zinc(),[[53.5,1.6,17.2],[53.5,1.62,16.6],[53.5,1.45,16.5]],.045,5);b.pipe(paint('glass',0xdcebee),[[53.5,1.45,16.5],[53.5,.9,16.4]],.03,4)
 // A tall pole with the flag of the country, and benches before the inns.
 {const x=22,z=-86,y=slope(x,z),q=(u:number,h_:number):P3=>[x+u,y+15+h_,z+.35*sin(u*1.3)];b.pipe(P.white(),[[x,y-.5,z],[x,y+20,z]],.13,7,.08);for(let i=0;i<6;i++)b.leaf(paint('canvas',0xc8202c),q(.1+i*.75,0),q(.1+(i+1)*.75,0),q(.1+(i+1)*.75,4.5),q(.1+i*.75,4.5));for(const [u0,u1,v0,v1] of [[1.8,2.9,.8,3.7],[.9,3.8,1.75,2.75]])for(let i=0;i<4;i++){const a=u0+(u1-u0)*i/4,c=u0+(u1-u0)*(i+1)/4,o=(p:P3,s:number):P3=>[p[0],p[1],p[2]+s];b.quad(cream(),o(q(a,v0),.05),o(q(c,v0),.05),o(q(c,v1),.05),o(q(a,v1),.05));b.quad(cream(),o(q(c,v0),-.05),o(q(a,v0),-.05),o(q(a,v1),-.05),o(q(c,v1),-.05))}}
 for(let i=0;i<14;i++){const z=-52+i*7.4,x=54.5;b.slab(larch(),x,.76,z,.8,.07,4.4);for(const s of [-.75,.75])b.slab(larch(),x+s,.46,z,.3,.06,4.4);for(const e of [-1.7,1.7])b.slab(brown(),x,.38,z+e,1.3,.76,.12,'b')}for(let i=0,c=low?20:96;i<c;i++)k.person(52+7*r(),.02,-56+108*r(),false,-PI/2+(r()-.5)*4);for(let i=0,c=low?12:70;i<c;i++){const x=-46+104*r(),z=-64-6*r();k.person(x,max(0,slope(x,z)),z,i%3===0,(r()-.5)*.8)}
 const list:number[][]=[],put=(x:number,z:number,H:number)=>list.push([x,max(0,slope(x,z))-.3,z,H]);for(const [cx,cz,n,R] of [[-88,-96,14,18],[-120,-150,20,30],[66,-108,11,14],[-62,-196,16,26],[46,-206,14,20],[6,-228,12,24],[88,-88,9,13],[-96,-230,16,26],[100,-60,8,12],[104,0,9,14],[100,44,8,14],[92,-28,5,8]])for(let i=0;i<(low?round(n/2):n);i++){const a=2.4*i+cx,q=R*sqrt((i+.5)/n);put(cx+q*sin(a),cz+q*cos(a)*.8,13+10*spread(cx+i*3))}for(let i=0;i<(low?20:60);i++){const x=-150+380*spread(i+200),z=-268-50*spread(i+300);put(x,z,15+9*spread(i))}firs(land,list,low)
 const root=end();root.name='Cows and rails';return root
}
export const stgallen:Setting={
 roofs:{1:{build:stand,way:'planks',open:shadeOf(shape),full:.84}},build,
 fair:{open:[false,false,true,false],clear:[70,34,30,60],halls:3,shops:2,lorries:4,cars:20,rows:[],cameras:[[51.8,68.5,0]]},
 land:{built:town,keep:(x,z,h)=>!(z<-60&&z>-345&&x>-225&&x<160)&&!(h&&z<-60)&&!(x>46&&x<156&&z<84)&&!(x<-44&&x>-78&&abs(z)<68)&&!(z>160&&z<250)&&!(h>0&&z>66&&abs(x)<200),
  plants:[...[[-70,-60],[-76,-34],[-74,-4],[-78,26],[-72,52]].map(([x,z],i)=>({kind:'pine' as const,x,z,h:18+3*sin(i*3),w:6,yaw:i,tint:.8}))]}
}
