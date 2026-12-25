// What people have carried into the stands of palais-stands.ts: tables for
// those who paid most, a cabin for the jury, cameras under their covers, the
// photographers' deck, the riders' own steps beside the way in, and what is
// under the arms of the great stair. No two of them were set up by one hand.
import {groundFloor} from './palais-floor'
import * as T from 'three'
import {attend,cast} from '../crowd'
import {pane} from '../glazing'
import {V} from '../mesh'
import {Body,along,type P3} from './body'
import {membrane} from './joinery'
import {bin,extinguisher,lot,thrown,wire} from './lived'
import {batten,canvas,dark,edge,exit,leaning,night,old,pine,plank,ply,slate,tube,type Side} from './palais-stands'
import {cross,nave} from './palais-form'
import {clear,words,type Work} from './parts'
import {paint} from './surfaces'

const {sin,cos,PI,floor,round,max,min,abs,hypot}=Math
const linen=()=>paint('canvas',0xd3ccbc),chair=()=>paint('timber',0x9a7a45),chrome=()=>paint('zinc',0xcdd2d3),glass=()=>paint('glass',0xdfe8e5),black=()=>paint('fibre',0x191c1e),white=()=>paint('steel',0xe9e6db)
// ---------------------------------------------------------------- light of their own
type Glow={p:number[],c:number[],n?:number[]}
const lights:Glow={p:[],c:[],n:[]}
export const shine=(s:Side,q:P3[],rgb:P3)=>{const {a,d}=s,w=(p:P3)=>[p[0]*cos(a)+(p[2]-d)*sin(a),p[1],-p[0]*sin(a)+(p[2]-d)*cos(a)];for(let i=2;i<q.length;i++)for(const j of [0,i-1,i]){lights.p.push(...w(q[j]));lights.c.push(...rgb);lights.n!.push(0,0,0)}}
// A globe of opal glass with a lamp in it, in metres of the arena. A little brighter below, where the glass is thinner.
export function opal(x:number,y:number,z:number,r:number,low:boolean){
 const n=low?4:6,m=low?7:10,t=.88+.24*lot([x,y,z]),at=(i:number,j:number):P3=>{const a=-PI/2+PI*i/n,b=2*PI*j/m;return [cos(a)*sin(b),sin(a),cos(a)*cos(b)]}
 for(let i=0;i<n;i++)for(let j=0;j<m;j++)for(const [a,b] of [[i,j],[i,j+1],[i+1,j+1],[i,j],[i+1,j+1],[i+1,j]]){const q=at(a,b),k=t*(1.02-.16*q[1]);lights.p.push(x+r*q[0],y+r*q[1],z+r*q[2]);lights.n!.push(...q);lights.c.push(1.42*k,1.22*k,.88*k)}
}
const face=(x:number,y:number,z:number,w:number,h:number):P3[]=>[[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z]]
const under=(x:number,y:number,z:number,w:number,d:number):P3[]=>[[x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2]]
// The pool of light round a lamp, on the cloth or the wood behind it: adds, and fades to nothing.
const pools:Glow={p:[],c:[]}
export const pool=(s:Side,o:P3,e:P3,f:P3,rgb:P3)=>{const {a,d}=s,n=14,at=(r:number,j:number)=>{const x=r*cos(2*PI*j/n),y=r*sin(2*PI*j/n),p=[0,1,2].map(i=>o[i]+e[i]*x+f[i]*y);return [p[0]*cos(a)+(p[2]-d)*sin(a),p[1],-p[0]*sin(a)+(p[2]-d)*cos(a)]},R=[0,.3,.62,1],L=[1,.52,.15,0],put=(i:number,j:number)=>{pools.p.push(...at(R[i],j));pools.c.push(...rgb.map(v=>v*L[i]))};for(let i=0;i<3;i++)for(let j=0;j<n;j++){put(i,j);put(i+1,j);put(i+1,j+1);if(i){put(i,j);put(i+1,j+1);put(i,j+1)}}}
const warm:P3=[1.9,1.42,.78],cool:P3=[1.5,1.6,1.62]
export function lamps():T.Object3D|undefined{
 if(!lights.p.length)return
 const shape=(q:Glow)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(q.p,3));g.setAttribute('color',new T.Float32BufferAttribute(q.c,3));if(q.n){g.setAttribute('bulb',new T.Float32BufferAttribute(q.n,3));q.n=[]}q.p=[];q.c=[];return g}
 const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 // Through frosted glass the filament is a soft spot in the middle, and the rim is only as bright as milk.
 m.onBeforeCompile=s=>{s.vertexShader='attribute vec3 bulb;varying vec3 vBulb,vEye;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vBulb=bulb;vEye=cameraPosition-(modelMatrix*vec4(position,1.)).xyz;');s.fragmentShader='varying vec3 vBulb,vEye;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n if(dot(vBulb,vBulb)>.1){float f=max(0.,dot(normalize(vBulb),normalize(vEye)));diffuseColor.rgb*=.46+.42*f+.95*pow(f,7.);}')}
 m.customProgramCacheKey=()=>'palais-opal'
 const o=new T.Mesh(shape(lights),m);o.name='Lamps of the stands';o.userData.noShadow=true
 if(pools.p.length){const h=new T.Mesh(shape(pools),new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}));h.name='Pools of lamplight';h.userData.noShadow=true;h.renderOrder=2;o.add(h)}
 return o
}

// ---------------------------------------------------------------- furniture
const hue=(b:Body,g:number,f:()=>void)=>{const was=b.hue;b.hue=[g,g,g*.985];f();b.hue=was}
// Seat, back and four legs, turned by t about its own place. T 0 looks to the ring.
export function stool(b:Body,x:number,y:number,z:number,t:number,low:boolean,c=chair(),pad=0x7c2b33){
 const p=(u:number,h:number,v:number):P3=>[x+u*cos(t)+v*sin(t),y+h,z-u*sin(t)+v*cos(t)]
 for(const s of [-1,1]){b.bar(c,p(s*.19,0,-.20),p(s*.175,.90,-.235),.032,.032,false);if(!low)b.bar(c,p(s*.19,0,.19),p(s*.185,.45,.18),.032,.032,false)}
 b.bar(paint('canvas',pad),p(0,.465,-.21),p(0,.465,.20),.41,.055);b.bar(c,p(-.18,.88,-.235),p(.18,.88,-.235),.03,.06);if(!low)for(const u of [-.09,0,.09])b.bar(c,p(u,.5,-.215),p(u,.87,-.234),.016,.016,false)
}
function cloth(b:Body,x:number,y:number,z:number,R:number,h:number,low:boolean,m=linen(),seed=0){
 const n=low?10:26,p=(j:number,v:number):P3=>{const a=2*PI*j/n,r=R*(1+v*(.05+.10*(.5+.5*sin(j*2.51+seed))));return [x+r*sin(a),y+h*(1-v)+(v===1?.035*sin(j*1.3+seed):0),z+r*cos(a)]}
 for(let j=0;j<n;j++){b.tri(m,[x,y+h+.003,z],p(j,0),p(j+1,0));hue(b,.68+.28*(.5+.5*sin(j*2.51+seed+.7)),()=>b.quad(m,p(j,1),p(j+1,1),p(j+1,0),p(j,0),[0,1,0]))}
}
const goblet=(b:Body,x:number,y:number,z:number,full:boolean)=>{b.turn(glass(),x,z,[[.030,y],[.005,y+.008],[.005,y+.085],[.034,y+.125],[.029,y+.19]],6);if(full)b.turn(paint('glass',0xd9b866),x,z,[[.026,y+.115],[.030,y+.155],[0,y+.156]],6)}
function bucket(b:Body,x:number,y:number,z:number,tilt:number){b.turn(chrome(),x,z,[[0,y+.004],[.062,y+.004],[.088,y+.17],[.094,y+.175],[.078,y+.17],[.066,y+.10],[0,y+.10]],10);b.pipe(paint('glass',0x1f3a26),[[x,y+.08,z],[x+tilt*.11,y+.27,z+.03],[x+tilt*.14,y+.33,z+.035],[x+tilt*.19,y+.42,z+.05]],.037,6,.012);b.pipe(paint('zinc',0xcfae5a),[[x+tilt*.155,y+.36,z+.04],[x+tilt*.19,y+.425,z+.05]],.0165,6)}
function posy(b:Body,x:number,y:number,z:number,k:number,low:boolean){b.turn(paint('stone',0xdedacb),x,z,[[.045,y],[.07,y+.07],[.045,y+.14]],7);const c=[[0xf1ece0,0xd98b94,0x55723f],[0xb8434a,0xf3e6d0,0x4c6a3d],[0xe9c66a,0xf4efe4,0x5b7a45]][k%3];for(let j=0;j<(low?4:11);j++){const a=j*2.4+k,R=.022*Math.sqrt(j)*1.6;b.turn(paint('fibre',c[j%3]),x+R*sin(a),z+R*cos(a),[[0,y+.13+.02*(j%4)],[.036,y+.17+.02*(j%4)],[0,y+.21+.02*(j%4)]],5)}}
function lampOn(s:Side,x:number,y:number,z:number,low:boolean){const {b}=s.k;b.turn(paint('zinc',0xb08f4e),x,z,[[.055,y],[.055,y+.014],[.010,y+.03],[.010,y+.24]],7);b.turn(paint('canvas',0xf3e2bb),x,z,[[.105,y+.225],[.066,y+.36]],low?6:10);const n=6,ring=(r:number,h:number):P3[]=>Array.from({length:n},(_,i)=>[x+r*sin(2*PI*i/n),y+h,z+r*cos(2*PI*i/n)]);shine(s,ring(.095,.235),warm);const lo=ring(.108,.228),hi=ring(.069,.357);for(let i=0;i<n;i++){const j=(i+1)%n;shine(s,[lo[i],lo[j],hi[j],hi[i]],[1.25,.93,.50])};pool(s,[x,y+.006,z],[.34,0,0],[0,0,-.34],[.42,.27,.10])}
// A case with corners of steel, as every rigger owns forty of them.
export function flight(b:Body,x:number,y:number,z:number,w:number,h:number,d:number,yaw:number,c=0x23282b){
 const p=(u:number,v:number,o:number):P3=>[x+u*cos(yaw)+o*sin(yaw),y+v,z-u*sin(yaw)+o*cos(yaw)],q=(m:T.Material,i:number,e:number)=>{const W=w/2+e,D=d/2+e,a=[p(-W,i?0:.08,D),p(W,.08,D),p(W,h,D),p(-W,h,D),p(-W,.08,-D),p(W,.08,-D),p(W,h,-D),p(-W,h,-D)];b.quad(m,a[0],a[1],a[2],a[3]);b.quad(m,a[1],a[5],a[6],a[2]);b.quad(m,a[5],a[4],a[7],a[6]);b.quad(m,a[4],a[0],a[3],a[7]);b.quad(m,a[3],a[2],a[6],a[7])}
 q(paint('fibre',c),0,0);const E=old();for(const s of [-1,1])for(const t of [-1,1]){b.bar(E,p(s*w/2,.08,t*d/2),p(s*w/2,h,t*d/2),.03,.03,false);b.turn(black(),p(s*(w/2-.1),0,t*(d/2-.1))[0],p(s*(w/2-.1),0,t*(d/2-.1))[2],[[.04,y],[.04,y+.08]],6)}for(const t of [-1,1]){b.bar(E,p(-w/2,h,t*d/2),p(w/2,h,t*d/2),.03,.03,false);b.bar(E,p(-w/2,h*.66,t*(d/2+.004)),p(w/2,h*.66,t*(d/2+.004)),.012,.03,false);b.bar(E,p(t*w/2,h,-d/2),p(t*w/2,h,d/2),.03,.03,false)}
}
// Legs, a deck of ply and its rim, open at the side where feet can be seen.
function deck(k:Work,x0:number,x1:number,z0:number,z1:number,y:number,m=ply()){
 const {b,low}=k,w=x1-x0,d=z0-z1,n=max(1,round(w/2.07)),q=max(1,round(d/1.62)),T0=tube()
 for(let i=0;i<n;i++)for(let j=0;j<q;j++){const t=lot([x0+i,j,y]),g=.78+.32*t;b.hue=[g,g*.985,g*.95];const a=x0+w*i/n+.006,c=x0+w*(i+1)/n-.006,e=z0-d*j/q-.006,f=z0-d*(j+1)/q+.006;b.quad(m,[a,y,e],[c,y,e],[c,y,f],[a,y,f],[1,0,0])}
 b.hue=undefined;b.slab(old(),(x0+x1)/2,y-.07,z0-.02,w,.13,.045,'k');for(const x of [x0,x1])b.slab(old(),x,y-.07,(z0+z1)/2,.045,.13,d)
 for(let i=0;i<=n;i++)for(let j=0;j<=q;j++){if(low&&i%n&&j)continue;const x=x0+.03+(w-.06)*i/n,z=z0-.05-(d-.1)*j/q;b.slab(batten(),x,.025,z,.5,.05,.22,'b');b.pipe(T0,[[x,.05,z],[x,y-.1,z]],.0242,low?4:5)}
 for(let j=0;j<=q;j+=q)for(const l of [.35,y-.35])if(l>.3)b.pipe(T0,[[x0,l,z0-.05-(d-.1)*j/q],[x1,l,z0-.05-(d-.1)*j/q]],.0242,4);if(!low)for(let i=0;i<n;i+=2)b.pipe(old(),[[x0+w*i/n,.3,z0-.03],[x0+w*(i+1)/n,y-.2,z0-.03]],.0242,4)
}
const rail=(b:Body,p:P3,q:P3,h:number,low:boolean,every=2.07)=>{const l=hypot(q[0]-p[0],q[2]-p[2]),n=max(1,round(l/every)),u=(o:P3,v:number):P3=>[o[0],o[1]+v,o[2]];for(let i=0;i<=n;i++){const o=along(p,q,i/n);b.pipe(tube(),[u(o,-.2),u(o,h)],.0242,low?4:6)}for(const v of [h*.53,h-.01])b.pipe(tube(),[u(p,v),u(q,v)],.0242,low?4:6)}
const cable=(b:Body,p:P3[],r=.014)=>b.pipe(paint('fibre',0x16181a),p,r,3)

// ---------------------------------------------------------------- the boxes at the ring
// Where a florist may set something, in the frame of this side: low in the middle of a table, tall beside a front post.
export const bouquets:{at:P3,tall:boolean}[]=[]
// How much higher the back half of the boxes is.
const step=.27
// A long table under linen that falls to the floor in folds.
function board(b:Body,x:number,y:number,z:number,w:number,d:number,h:number,low:boolean,seed:number){
 const m=linen(),n=low?max(3,round(w*3)):round(w*11),f=(u:number)=>.018*sin(u*21+seed)+.012*sin(u*8.3+seed*2),X=(i:number)=>x-w/2+w*i/n;b.quad(m,[x-w/2,y+h+.003,z+d/2],[x+w/2,y+h+.003,z+d/2],[x+w/2,y+h+.003,z-d/2],[x-w/2,y+h+.003,z-d/2],[1,0,0])
 for(let i=0;i<n;i++){const u=X(i),v=X(i+1);hue(b,.66+.30*(.5+.5*sin(u*21+seed+1.2)),()=>b.quad(m,[u,y+.01,z+d/2+.03+f(u)],[v,y+.01,z+d/2+.03+f(v)],[v,y+h+.003,z+d/2],[u,y+h+.003,z+d/2],[1,0,0]))}
 for(const q of [-1,1])hue(b,.90,()=>b.leaf(m,[x+q*w/2,y+.01,z-d/2],[x+q*w/2,y+.01,z+d/2],[x+q*w/2,y+h,z+d/2],[x+q*w/2,y+h,z-d/2],[0,0,1]))
}
// What stands before each guest: a plate with something sweet, wine and water, a napkin that has been used.
function laid(s:Side,at:number[][],y:number,seed:number,low:boolean){
 if(low)return;const {b}=s.k
 for(const [e,[x,z,q]] of at.entries()){const t=lot([e,seed,5]),c=cos(q),n=sin(q),p=(u:number,v:number)=>[x-u*c+v*n,z+u*n+v*c]
  {const [X,Z]=p(0,0);b.turn(paint('stone',0xf3f0e8),X,Z,[[.115,y+.012],[.075,y+.004],[0,y+.004]],10);if(t<.7)b.turn(paint('fibre',[0x6b3a26,0xe7d3a2,0xb23a3f,0x3a2219][floor(t*5.7)]),X,Z,[[.034,y+.008],[.036,y+.034],[0,y+.045]],7)}
  {const [X,Z]=p(.13,-.10);goblet(b,X,y,Z,t<.75)}{const [X,Z]=p(.055,-.15);goblet(b,X,y,Z,lot([e,seed,2])<.3)}
  if(t>.4){const [X,Z]=p(-.17,.02);b.slab(linen(),X,y+.014,Z,.10,.025,.13,'b')}}
}
// A candle in a glass.
function candle(s:Side,x:number,y:number,z:number,low:boolean){const {b}=s.k;if(!low)b.turn(glass(),x,z,[[.032,y],[.036,y+.085]],8);const n=5,R=.024;shine(s,Array.from({length:n},(_,i):P3=>[x+R*sin(2*PI*i/n),y+.055,z+R*cos(2*PI*i/n)]),[2.6,1.7,.7]);shine(s,[[x-.008,y+.055,z],[x+.008,y+.055,z],[x,y+.092,z]],[4.2,3.0,1.4]);pool(s,[x,y+.005,z],[.24,0,0],[0,0,-.24],[.40,.25,.09])}
function ringside(s:Side){
 const {k}=s,{b,low}=k,r=k.r,Y=1.34,z0=-3.52,z1=edge(6)+.06,X0=-14.4,X1=5.1
 deck(k,X0,X1,z0,z1,Y,plank())
 // Carpet that has been walked on since Thursday.
 {const c=paint('canvas',0x5b2429);for(let i=0;i<14;i++){const a=X0+.1+(X1-X0-.2)*i/14,e=a+(X1-X0-.2)/14,g=.82+.3*lot([i,3,9]);hue(b,g,()=>b.quad(c,[a,Y+.008,z0-.1],[e,Y+.008,z0-.1],[e,Y+.008,z1+.1],[a,Y+.008,z1+.1],[1,0,0]))}}
 // The back half is a step higher, so that whoever dines there sees the fences over the heads of the front tables.
 const zs=-6.56;b.slab(paint('canvas',0x5b2429),(X0+X1)/2,Y+step/2,(zs+z1)/2,X1-X0-.1,step,zs-z1);b.slab(paint('zinc',0xb99550),(X0+X1)/2,Y+step-.012,zs+.006,X1-X0-.1,.03,.02,'k');bouquets.length=0
 const cuts=[X0];while(cuts.at(-1)!<X1-2.4)cuts.push(min(X1,cuts.at(-1)!+2.55+1.75*r()**1.4));if(X1-cuts.at(-1)!<1.2)cuts[cuts.length-1]=X1;else if(cuts.at(-1)!<X1)cuts.push(X1)
 const cream=paint('timber',0xe6dfcb),gold=paint('zinc',0xb99550),cap=paint('timber',0x3b4a42),panel=(x0:number,x1:number,z:number,g:number)=>{hue(b,g,()=>b.slab(cream,(x0+x1)/2,Y+.33,z,x1-x0,.66,.04));b.slab(cap,(x0+x1)/2,Y+.68,z,x1-x0+.02,.045,.11);b.slab(cap,(x0+x1)/2,Y+.05,z+.012,x1-x0,.10,.04,'k');if(!low){const n=max(1,round((x1-x0)/1.1));for(let i=0;i<n;i++){const c=x0+(x1-x0)*(i+.5)/n,w=(x1-x0)/n-.18;for(const [y,h] of [[.14,.012],[.58,.012]])b.slab(gold,c,Y+y,z+.023,w,h,.012,'k');for(const q of [-1,1])b.slab(gold,c+q*w/2,Y+.36,z+.023,.012,.45,.012,'k')}}}
 for(let i=1;i<cuts.length;i++){
  const a=cuts[i-1],c=cuts[i],w=c-a,x=(a+c)/2,t=lot([a,c,1]);panel(a+.03,c-.03,z0,.92+.12*t)
  b.pipe(gold,[[a+.05,Y+.84,z0],[c-.05,Y+.84,z0]],.018,low?4:6);for(const e of [a+.08,c-.08])b.pipe(gold,[[e,Y+.68,z0],[e,Y+.84,z0]],.014,4)
  // The wall to the neighbours, knee high, open where one walks in.
  const zb=-6.35-.3*t;if(i<cuts.length-1){hue(b,.88+.12*t,()=>b.leaf(cream,[c,Y,z0],[c,Y,zb],[c,Y+.62,zb],[c,Y+.62,z0],[0,0,1]));b.slab(cap,c,Y+.64,(z0+zb)/2,.09,.045,z0-zb);b.slab(cap,c,Y+.46,zb,.10,.92,.10,'b')}
  const z=-4.78-.42*t,long=w>3.6,seats=long?5:w>3?4:3,R=long?.64:.54,cx=x+(t-.5)*.3;cloth(b,cx,Y,z,R,.75,low,linen(),i*1.7);const y=Y+.755
  lampOn(s,cx-.20+.1*t,y,z+.20,low);laid(s,Array.from({length:seats},(_,e)=>{const q=-1.2+e*2.4/(seats-1)+PI;return [cx+R*.66*sin(q),z+R*.66*cos(q),q]}),y,i,low)
  if(!low){if(t>.3)bucket(b,cx+R*.5,y,z+.12,t>.6?1:-1);b.slab(paint('render',0xf2ede0),cx+.1,y+.004,z+R*.70,.15,.006,.21,'b')}
  posy(b,cx,y,z,0,low);bouquets.push({at:[cx,y,z],tall:false},{at:[a+.42,Y,z0-.42],tall:true})
  for(let e=0;e<seats;e++){const q=-1.25+e*2.5/(seats-1)+.16*(r()-.5)+PI,D=R+.36+.16*r(),px=min(c-.32,max(a+.32,cx+D*sin(q))),pz=z+D*cos(q)
   // Pushed back and turned as people leave them.
   const turn=.6*sin(-q)*.8+(r()-.5)*.5;stool(b,px,Y,pz,turn,low,chair(),0xd9d2c0);if(r()<.95)k.person(px,Y+.03,pz,true,turn,'loge');else if(!low)thrown(b,px-.24*sin(turn),Y+.93,pz-.24*cos(turn),.42,[0x2d3a4c,0x8b7a58,0x3a3f3b,0x6e2c2e][floor(4*lot([e,i,9]))],lot([i,e,3]))}
  // At the sideboard nobody sits. That is where one stands about with a glass, in twos and threes.
  if(c>2.6){for(const [u,v,q,who] of [[-.62,-7.05,.9,'loge'],[-.12,-7.32,-.5,'loge'],[.42,-6.98,-.9,'loge'],[-1.12,-7.42,.4,'loge']] as const)if(x+u>a+.3&&x+u<c-.3)k.person(x+u,Y+step+.02,v,false,q,who);continue}
  // Behind them, a step higher, the long table of the same house, elbow to elbow.
  const wide=w-.34,n=max(3,floor(wide/.60)),zt=-7.13-.06*t,Yt=Y+step,yt=Yt+.755;board(b,x,Yt,zt,wide,.70,.75,low,i);laid(s,Array.from({length:n},(_,e)=>[x-wide/2+wide*(e+.5)/n,zt-.16,PI]),yt,i+3,low)
  if(!low)posy(b,x,yt,zt+.06,0,low);bouquets.push({at:[x,yt,zt+.06],tall:false});candle(s,x-wide*.27,yt,zt+.10,low);candle(s,x+wide*.24,yt,zt+.12,low);if(!low)bucket(b,x+wide*(t>.5?.38:-.36),yt,zt+.14,t>.5?1:-1)
  for(let e=0;e<n;e++){const px=x-wide/2+wide*(e+.5)/n+.05*(r()-.5),pz=zt-.70-.07*r(),turn=(r()-.5)*.5;if(!low)stool(b,px,Yt,pz,turn,true,chair(),0xd9d2c0);if(r()<.94)k.person(px,Yt+.03,pz,true,turn,'loge')}
  if(t>.45)k.person(t>.7?c-.36:a+.36,Y+.02,-6.05,false,(t>.7?-1:1)*.35,i%2?'waiter':'loge')}
 behind(s,X0,Y,z1)
 // Behind the steps stands what the kitchen sent up and nobody has taken back: crates, linen in a cage, a tray of glasses.
 for(const [i,[c,g]] of ([[0x7a3b2c,0],[0x7a3b2c,.03],[0x3d5a46,-.04],[0x2f4a63,.05]] as const).entries()){const y=.14+.31*i;b.slab(paint('fibre',c),X1+.62+g,y+.14,-8.2+g,.62,.27,.42,'b');b.slab(black(),X1+.62+g,y+.17,-7.985+g,.20,.06,.012)}b.slab(old(),X1+.62,.09,-8.2,.70,.05,.5);b.slab(paint('render',0xb99a6c),X1+.60,1.56,-8.18,.5,.32,.36,'b')
 b.slab(white(),X1+1.42,.62,-8.9,.62,.95,.5,'b');for(const u of [-.33,.33])for(const v of [-.27,.27])b.pipe(old(),[[X1+1.42+u,.05,-8.9+v],[X1+1.42+u,1.62,-8.9+v]],.012,4);if(!low)for(const y of [.5,.95,1.4])b.pipe(old(),[[X1+1.09,y,-8.63],[X1+1.75,y,-8.63]],.007,3)
 // Steps up from the floor at one end, with the rope that is never hung back.
 for(let i=0;i<5;i++)b.slab(ply(),X1+.35+.27*(4-i),(i+.5)*Y/10*1.0,-5.4,.28,(i+1)*Y/5*1.0,1.2,'b')
}

// What the boxes have at their backs, hired by three people who never spoke:
// painted sheets as in a drawing room, a long curtain, and then the bare cloth
// of the stand with a sideboard against it and one field where all is open.
function behind(s:Side,X0:number,Y:number,z1:number){
 const {k}=s,{b,low}=k,r=k.r,gold=paint('zinc',0xb99550),cap=paint('timber',0x3b4a42),z=z1+.12
 const sconce=(x:number,y:number,z:number,g=1)=>{b.slab(gold,x,y,z,.07,.22,.03);b.pipe(gold,[[x,y,z],[x,y-.04,z+.12],[x,y+.05,z+.15]],.011,4);b.turn(paint('canvas',0xf3e2bb),x,z+.15,[[.09,y+.05],[.055,y+.20]],low?6:9);shine(s,[[x-.08,y+.055,z+.235],[x+.08,y+.055,z+.235],[x+.05,y+.195,z+.205],[x-.05,y+.195,z+.205]],warm);pool(s,[x,y+.12,z+.035],[1.05,0,0],[0,1.25,0],[.30*g,.19*g,.075*g])}
 // Sheets of 1.22, painted twice in one evening. The fourth stands open to the pantry.
 const paper=paint('timber',0xb9bda4),dado=paint('timber',0x5f7263),x0=X0+.1,n=6,w=1.31,y1=Y+2.18;for(let i=0;i<n;i++){const a=x0+i*w,c=a+w,x=(a+c)/2,t=lot([i,5,5]);if(i===3){
   b.quad(paint('canvas',0x231d17),[a,Y,z-.9],[c,Y,z-.9],[c,y1,z-.9],[a,y1,z-.9],[1,0,0]);for(const e of [a,c])b.leaf(ply(),[e,Y,z],[e,Y,z-.9],[e,y1,z-.9],[e,y1,z],[0,1,0]);b.slab(plank(),x,Y+.9,z-.7,w-.1,.04,.36);b.slab(plank(),x,Y+1.35,z-.75,w-.1,.03,.26);if(!low)for(let e=0;e<9;e++)goblet(b,a+.15+e*.125,Y+(e%2?.93:1.37),z-.68,false);shine(s,under(x,y1-.06,z-.5,.5,.08),[2.4,1.8,1.0]);pool(s,[x,Y+1.45,z-.86],[.8,0,0],[0,.95,0],[.42,.28,.12]);if(!low)membrane(b,paint('canvas',0x6c2a2d),(u,v)=>[a+.03+.40*u,Y+.04+(y1-Y-.1)*v,z+.05+.045*sin(u*24)+.02*sin(u*9)],14,2,true,'v')
  }else{hue(b,.90+.18*t,()=>b.quad(paper,[a+.004,Y+.82,z],[c-.004,Y+.82,z],[c-.004,y1,z+.004*t],[a+.004,y1,z],[1,0,0]));hue(b,.86+.2*t,()=>b.quad(dado,[a+.004,Y,z+.01],[c-.004,Y,z+.01],[c-.004,Y+.8,z+.01],[a+.004,Y+.8,z+.01],[1,0,0]));b.slab(cap,x,Y+.82,z+.03,w,.05,.05);if(!low)b.slab(cap,a,Y+1.1,z+.012,.045,2.16,.02,'b')}
  b.slab(cap,x,y1,z+.02,w,.09,.08,'')}
 for(const [i,x] of [1,4.72].entries())sconce(x0+x*w+.1*i,Y+1.55,z+.02)
 // Two frames, bought with the panels. One hangs crooked, one is a mirror.
 for(const [x,wd,h,t,g] of [[2.02,.62,.80,.035,0],[5.45,.66,.92,-.012,1]] as const){const X=x0+x*w,y=Y+1.52,q=(u:number,v:number,o:number):P3=>[X+u*cos(t)-v*sin(t),y+u*sin(t)+v*cos(t),z+o];for(const e of [-1,1]){b.bar(gold,q(-wd/2,e*h/2,.03),q(wd/2,e*h/2,.03),.04,.03);b.bar(gold,q(e*wd/2,-h/2,.03),q(e*wd/2,h/2,.03),.04,.03)}b.quad(g?paint('glass',0x9fb0ac):paint('render',0xe9e1cc),q(-wd/2,-h/2,.02),q(wd/2,-h/2,.02),q(wd/2,h/2,.02),q(-wd/2,h/2,.02),[1,0,0]);if(!g&&!low)b.quad(paint('render',0x7f8a7a),q(-wd*.32,-h*.30,.024),q(wd*.32,-h*.30,.024),q(wd*.32,h*.32,.024),q(-wd*.32,h*.32,.024),[1,0,0])}
 // The curtain: linen on a tube, in three lengths that do not quite meet. Behind it the deck runs on.
 {const Z=z1-.70,top=Y+2.42;b.quad(plank(),[-6.4,Y,z1+.02],[2.3,Y,z1+.02],[2.3,Y,Z],[-6.4,Y,Z],[1,0,0]);const g0=z1-.52;b.pipe(tube(),[[-6.3,top+.03,g0],[2.2,top+.03,g0]],.0242,low?4:6)
  for(const [a,c,e] of [[-6.2,-3.4,0],[-3.36,-1.7,1],[-.8,2.1,2]] as const){const l=c-a,m=paint('canvas',[0xcfc3a6,0xc9bea4,0xd2c6aa][e]),n=low?round(l*3):round(l*13);membrane(b,m,(u,v)=>{const f=l*u*9.2+1.1*sin(l*u*1.7+e);return [a+l*u+.02*sin(f*.5+e),Y+.03+.02*sin(u*31+e)+(top-Y-.03)*v,g0+(.055-.02*v)*sin(f)+.02*sin(f*2.3+e)*(1-v)]},n,2,true,'v')}
  for(const x of [-4.8,-2.6,.9])pool(s,[x,Y+1.7,g0+.10],[1.25,0,0],[0,1.35,0],[.20,.13,.05]);if(!low)for(const x of [-4.8,-2.6,.9]){wire(b,[x,top+.1,g0+.2],[x,Y+2.0,g0+.3],0,.006)}for(const x of [-4.8,-2.6,.9]){b.turn(gold,x,g0+.3,[[.11,Y+1.86],[.06,Y+1.98],[.02,Y+2.02]],low?6:10);shine(s,Array.from({length:6},(_,e):P3=>[x+.095*sin(e*PI/3),Y+1.87,g0+.3+.095*cos(e*PI/3)]),[3,2.2,1.2])}
  k.person(-1.25,Y+step+.02,g0+.35,false,-.5,'loge')}
 // The sideboard, a stack of chairs too many, and a man who waits to be asked.
 const F=Y+step;for(const [x,wd] of [[3.95,1.8]] as const){b.slab(cap,x,F+.43,z1+.42,wd,.86,.5,'b');cloth_(b,x,F+.865,z1+.42,wd+.06,.56,low);if(!low){for(let e=0;e<wd*4;e++)goblet(b,x-wd/2+.14+e*.235,F+.88,z1+.33+.15*(e%2),false);bucket(b,x+wd*.3,F+.88,z1+.52,1)}}
 if(!low)for(let i=0;i<6;i++){const y=F+.12*i,c=paint('timber',0xd8d2c1);b.slab(c,2.68+.012*i,y+.47,z1+.42,.42,.05,.42);if(!i)for(const u of [-.17,.17])for(const v of [-.17,.17])b.pipe(c,[[2.68+u,F,z1+.42+v],[2.68+u,F+.45,z1+.42+v]],.016,4);b.bar(c,[2.50+.012*i,y+.86,z1+.24],[2.88+.012*i,y+.86,z1+.24],.03,.10)}
 for(const x of [3.1,4.75])sconce(x,Y+1.72,z1+.16,.8)
 k.person(4.70,Y+step+.02,z1+.98,false,-.25+(r()-.5)*.3,'waiter')
}
// A runner of linen over a sideboard, longer at one end.
function cloth_(b:Body,x:number,y:number,z:number,w:number,d:number,low:boolean){const m=linen(),h=.34,n=low?2:9;b.quad(m,[x-w/2,y+.006,z+d/2],[x+w/2,y+.006,z+d/2],[x+w/2,y+.006,z-d/2],[x-w/2,y+.006,z-d/2],[1,0,0]);for(let i=0;i<n;i++){const u=x-w/2+w*i/n,v=u+w/n,f=(j:number)=>z+d/2+.012+.016*sin(j*2.4),l=(j:number)=>y-h-.07*j/n+.012*sin(j*3);hue(b,.88+.12*lot([i,x,1]),()=>b.quad(m,[u,l(i),f(i)],[v,l(i+1),f(i+1)],[v,y+.006,z+d/2],[u,y+.006,z+d/2],[1,0,0]))}}

// ---------------------------------------------------------------- the jury
function jury(s:Side){
 const {k}=s,{b,low}=k,r=k.r,X0=-11.2,X1=-1.9,z0=-3.62,z1=-9.7,Y=1.92,H=2.5,F=paint('steel',0xdcd8ca),D=dark(),w=X1-X0
 deck(k,X0,X1,z0+.1,z1,Y);for(let v=0;v<4;v++){const a=X0+w*v/4,c=X0+w*(v+1)/4;if(v!==2)canvas(b,slate,u=>[a+(c-a)*u,.05,z0+.16],u=>[a+(c-a)*u,Y-.02,z0+.15],[0,0,1],c-a,low,{seed:.2*v,drop:v===3?1:undefined})}
 for(const x of [X0,X1])canvas(b,slate,u=>[x,.05,x===X0?z1+(z0-z1)*u:z0+(z1-z0)*u],u=>[x,Y-.02,x===X0?z1+(z0-z1)*u:z0+(z1-z0)*u],[x===X0?-1:1,0,0],z0-z1,low)
 // Floor, back wall with what they have pinned to it, a roof of ply under roofing felt.
 b.quad(paint('canvas',0x4b5257),[X0,Y+.01,z0],[X1,Y+.01,z0],[X1,Y+.01,z1],[X0,Y+.01,z1],[1,0,0]);const W=paint('render',0xd9d2c0),R=paint('timber',0xc9b48a)
 b.quad(W,[X0,Y,z1+.06],[X1,Y,z1+.06],[X1,Y+H,z1+.06],[X0,Y+H,z1+.06],[1,0,0]);b.quad(ply(),[X1,Y,z1],[X0,Y,z1],[X0,Y+H,z1],[X1,Y+H,z1],[1,0,0]);b.slab(R,(X0+X1)/2,Y+H+.06,(z0+z1)/2+.1,w+.5,.10,z0-z1+.8);b.slab(paint('fibre',0x3b4042),(X0+X1)/2,Y+H+.12,(z0+z1)/2+.1,w+.52,.02,z0-z1+.82,'b')
 // Front of four panes, no two alike; one is pushed aside for the bell.
 const at=[X0,X0+2.55,X0+4.45,X0+7.35,X1];for(const [i,x] of at.entries())b.slab(F,x,Y+H/2,z0,.09,H,.10,'tb');for(const [y,h] of [[.88,.10],[H-.05,.10],[.05,.1]])b.slab(F,(X0+X1)/2,Y+y,z0,w,h,.12);b.slab(paint('timber',0xe4dcc6),(X0+X1)/2,Y+.46,z0-.02,w-.1,.76,.05);b.slab(paint('timber',0x3b4a42),(X0+X1)/2,Y+.95,z0+.08,w+.1,.045,.26)
 for(let i=0;i<4;i++)if(i!==1)clear(k.glass,(at[i]+at[i+1])/2,Y+1.68,z0,at[i+1]-at[i]-.1,1.42);clear(k.glass,at[2]+.92,Y+1.68,z0-.07,1.75,1.40)
 for(const x of [X0,X1]){for(const z of [z0,z0-2.4,z1])b.slab(F,x,Y+H/2,z,.10,H,.09,'tb');for(const y of [.88,H-.05])b.slab(F,x,Y+y,(z0+z1)/2,.12,.10,z0-z1);b.leaf(paint('timber',0xe4dcc6),[x,Y,z0],[x,Y,z1],[x,Y+.84,z1],[x,Y+.84,z0]);b.leaf(ply(),[x,Y+.9,z0-2.45],[x,Y+.9,z1],[x,Y+H,z1],[x,Y+H,z0-2.45],[0,1,0]);clear(k.glass,x,Y+1.68,z0-1.2,2.25,1.42,PI/2)}
 // The desk under the sill: screens with their backs to the ring, lists held down by a stapler, a bell.
 const y=Y+.76,dz=z0-.62;b.slab(paint('timber',0xb79a69),(X0+X1)/2,y,dz,w-.3,.04,.74);b.slab(D,(X0+X1)/2,y-.4,dz+.32,w-.4,.74,.02)
 for(const [x,W1,t] of [[X0+1.05,.56,.12],[X0+1.75,.52,-.25],[X0+5.2,.62,.05],[X0+8.2,.54,-.3]] as const){const p=(u:number,v:number,o:number):P3=>[x+u*cos(t)+o*sin(t),y+v,dz+.06-u*sin(t)+o*cos(t)];b.bar(D,p(-W1/2,.36,0),p(W1/2,.36,0),.04,.35);b.bar(D,p(0,.02,-.02),p(0,.22,-.02),.05,.05,false);b.slab(D,x,y+.03,dz+.05,.22,.015,.16);shine(s,[p(W1/2-.02,.21,-.03),p(-W1/2+.02,.21,-.03),p(-W1/2+.02,.51,-.03),p(W1/2-.02,.51,-.03)],[.55,.75,.85])}
 if(!low){for(let i=0;i<9;i++){const x=X0+.5+w*.93*lot([i,2,6]),n=1+floor(5*lot([i,7,1]));b.slab(paint('render',lot([i,1,1])<.2?0xf0dd8d:0xf5f2e9),x,y+.022+.006*n,dz-.05+.16*lot([i,5,1]),.21,.012*n,.297,'b')}b.turn(paint('zinc',0xc9a14c),X0+3.3,dz+.2,[[.10,y+.02],[.09,y+.06],[.05,y+.13],[.014,y+.16],[.014,y+.2]],10);goblet(b,X0+4.1,y+.02,dz+.1,false);b.turn(paint('fibre',0xf3f1ea),X0+6.5,dz+.18,[[.035,y+.02],[.042,y+.12]],8);b.pipe(D,[[X0+4.7,y+.02,dz+.1],[X0+4.72,y+.22,dz+.12],[X0+4.7,y+.34,dz-.04]],.009,4)}
 for(const x of [X0+1.4,X0+3.15,X0+4.75,X0+6.35,X0+7.9]){const t=(lot([x,1,1])-.5)*.5;stool(b,x,Y,dz-.78,t,low,D,0x2f3437);if(abs(x-X0-6.35)>.1)k.person(x,Y+.03,dz-.75,true,t)}k.person(X0+6.1,Y+.02,dz-1.9,false,.4);k.person(X0+2.2,Y+.02,z1+1.2,false,2.5)
 // On the wall: a clock, the order of go, somebody's jacket. Two strips of light.
 k.print.board(X0+6.2,Y+1.62,z1+.08,1.9,1.0,k.print.face('order of go',300,158,(c,W1,H1)=>{c.fillStyle='#f3f0e6';c.fillRect(0,0,W1,H1);c.fillStyle='#27383a';c.fillRect(0,0,W1,20);c.font='500 11px "Barlow Condensed",sans-serif';for(let i=0;i<22;i++){const X=10+floor(i/11)*150,Y1=36+(i%11)*11.3;c.fillStyle=i<9?'#9aa3a2':'#1d2a2b';c.fillText(String(i+1),X,Y1);c.fillRect(X+18,Y1-5,40+(i*37)%52,4);c.fillRect(X+110,Y1-5,18,4)}}));b.turn(D,X0+3.6,z1+.08,[[0,Y+1.9]],3)
 k.print.board(X0+2.4,Y+1.75,z1+.08,.46,.46,k.print.face('office clock',72,72,(c,W1)=>{c.fillStyle='#d9d2c0';c.fillRect(0,0,W1,W1);c.translate(W1/2,W1/2);c.fillStyle='#fbfaf4';c.beginPath();c.arc(0,0,33,0,7);c.fill();c.strokeStyle='#1c2426';c.lineWidth=3;c.stroke();for(let i=0;i<12;i++){c.save();c.rotate(i*PI/6);c.fillStyle='#1c2426';c.fillRect(-1,-30,2,5);c.restore()}c.lineWidth=3;for(const [a,l] of [[1+55/60,17],[11,26]] as const){c.beginPath();c.moveTo(0,0);c.lineTo(l*sin(a*PI/6),-l*cos(a*PI/6));c.stroke()}}))
 if(!low)thrown(b,X0+4.4,Y+1.75,z1+.14,.44,0x27364a,.3);for(const x of [X0+2.2,X0+6.9]){b.slab(white(),x,Y+H-.05,z0-2.3,1.5,.06,.16);shine(s,under(x,Y+H-.085,z0-2.3,1.44,.12),[2.6,2.5,2.2])}
 // Outside: lists taped to the glass, a cable that goes over the roof, the cooler.
 k.print.board(X0+.55,Y+1.5,z0+.012,.21,.30,k.print.face('taped list',40,58,(c,W1,H1)=>{c.fillStyle='#faf8f0';c.fillRect(0,0,W1,H1);c.fillStyle='#7d8786';for(let i=0;i<9;i++)c.fillRect(5,7+i*5.4,14+(i*13)%16,2)}))
 k.print.board(X0+5.9,Y+.47,z0+.012,2.1,.42,k.print.face('jury sign',330,66,words('JURY','#e4dcc6','#26413a','600',.7)))
 b.slab(paint('steel',0xd4d5d0),X1-.9,Y+H+.42,z0-1.6,.86,.56,.36);b.turn(D,X1-1.05,z0-1.415,[[.2,Y+H+.42]],3);cable(b,[[X1-.9,Y+H+.3,z0-1.8],[X1+.12,Y+H+.18,z0-2.2],[X1+.10,Y+.6,z0-2.3],[X1+.14,.05,z0-2.4]]);cable(b,[[X0+1.8,Y+H+.15,z0+.42],[X0+1.7,Y+H-.02,z0+.5],[X0+.2,Y+H-.10,z0+.46],[X0-.08,Y+H-.2,z0+.3],[X0-.09,.05,z0]])
 for(let i=0;i<(low?4:9);i++)b.slab(ply(),X1+.55+.0,(i+.5)*Y/9,-9.35+.28*i+.0,1.0,.05,.3);b.pipe(tube(),[[X1+1.05,.05,-9.4],[X1+1.05,1,-9.4],[X1+1.05,Y+.95,-7.1],[X1+1.05,Y,-7.1]],.0242,6)
}

// ---------------------------------------------------------------- cameras
// A big studio camera on its pedestal. t: way it looks. covered: under a grey hood for the night.
function tv(b:Body,x:number,y:number,z:number,t:number,covered:boolean,low:boolean){
 const p=(u:number,v:number,o:number):P3=>[x+u*cos(t)+o*sin(t),y+v,z-u*sin(t)+o*cos(t)],K=black(),G=paint('steel',0x3a4044)
 for(let i=0;i<3;i++){const a=t+i*2*PI/3+.5;b.pipe(K,[[x,y+.95,z],[x+.46*sin(a),y+.02,z+.46*cos(a)]],.028,low?4:6)}b.turn(G,x,z,[[.10,y+.92],[.14,y+1.0],[.14,y+1.1],[.07,y+1.16]],low?6:10)
 if(covered){const n=low?8:22,m=paint('canvas',0x767d7c),P=(u:number,v:number):P3=>{const a=2*PI*u,L=.62-.10*v,W=.27-.05*v,q=(1-v)**2*.10*sin(a*5+1)+.03*sin(a*11),e=v>.86?1-(v-.86)/.14:1;return p((W+q)*sin(a)*e,.62+1.08*Math.min(1,v/.86)+.05*sin(a*2+.8),(L+q)*cos(a)*e+.12)};membrane(b,m,P,n,low?3:7,false,'v');b.pipe(paint('fibre',0xb35a20),Array.from({length:n+1},(_,i)=>{const q=P(i/n,.42);return [q[0],q[1],q[2]] as P3}),.012,3);return}
 b.bar(K,p(0,1.34,-.30),p(0,1.34,.28),.26,.34);b.bar(G,p(0,1.38,.28),p(0,1.38,1.02),.24,.25);b.bar(K,p(0,1.38,1.02),p(0,1.38,1.16),.33,.31);b.bar(K,p(-.02,1.62,-.42),p(-.02,1.62,-.22),.24,.17);b.bar(G,p(0,1.55,-.2),p(0,1.55,.2),.05,.05);for(const s of [-1,1])b.pipe(K,[p(s*.12,1.18,-.2),p(s*.2,1.12,-.62)],.017,4)
}
function platform(s:Side,x0:number,x1:number,Y:number,z0:number,z1:number,c:number,kind:number){
 const {k}=s,{b,low}=k;deck(k,x0,x1,z0,z1,Y);const w=x1-x0,q=.05;rail(b,[x0+q,Y,z0-q],[x1-q,Y,z0-q],1.08,low);rail(b,[x0+q,Y,z0-q],[x0+q,Y,z1+q],1.08,low);rail(b,[x1-q,Y,z1+q],[x1-q,Y,z0-q],1.08,low);rail(b,[x0+q,Y,z1+q],[x1-1.1,Y,z1+q],1.08,low)
 const n=max(1,round(w/2.07));for(let v=0;v<n;v++){const a=x0+w*v/n,e=x0+w*(v+1)/n;canvas(b,c,u=>[a+(e-a)*u,v===n-1&&kind?Y*.45:.06,z0+.03],u=>[a+(e-a)*u,Y+1.02,z0+.02],[0,0,1],e-a,low,{seed:lot([a,Y,1]),drop:kind&&v===0?-1:undefined,every:.9})}
 canvas(b,c,u=>[x1+.03,Y-.2,z0+(z1-z0)*.6*u],u=>[x1+.03,Y+1.02,z0+(z1-z0)*.6*u],[1,0,0],(z0-z1)*.6,low)
 if(kind){ // Two places: one is hooded, at the other a man has had his eye to the finder for three hours.
  tv(b,x0+1.6,Y,z0-1.25,-.2,true,low);tv(b,x0+5.1,Y,z0-1.05,.25,false,low);k.person(x0+4.95,Y+.02,z0-1.75,false,.25);k.person(x0+7.6,Y+.03,z0-1.9,true,.1);stool(b,x0+7.6,Y,z0-1.9,.1,low,black(),0x2f3437)
  b.slab(black(),x0+6.35,Y+.5,z0-.75,.75,1.0,.5,'b');b.bar(black(),[x0+6.1,Y+1.22,z0-.75],[x0+6.6,Y+1.22,z0-.7],.05,.36);flight(b,x0+3.2,Y,z1+.55,1.1,.62,.6,.1);flight(b,x0+3.15,Y+.63,z1+.55,.8,.42,.5,-.12,0x4a2027);k.print.board(x0+2.9,Y+.55,z0+.13,1.5,.46,k.print.face('cam 2',150,46,words('CAM 2 / 3','#1c2426','#d9d4c4','500',.7)))
 }else{tv(b,x0+w*.45,Y,z0-1.1,-.35,false,low);k.person(x0+w*.45+.12,Y+.02,z0-1.8,false,-.35);if(!low)thrown(b,x1-.7,Y+1.1,z0-.02,.42,0x4f5a43,.6)}
 cable(b,[[x0+w*.5,Y+.03,z0-1.2],[x0+w*.48,Y+.03,z1+.1],[x0+w*.46,Y-.35,z1-.1],[x0+w*.4,.3,z1-.14],[x0+w*.2,.03,z1-.5],[x0-1.8,.03,z1-1.4]],.028);if(!low)for(const o of [.06,.13])cable(b,[[x0+w*.5+o,Y+.03,z0-1.2],[x0+w*.48+o,Y+.03,z1+.1],[x0+w*.46+o*2,Y-.55-o,z1-.12],[x0+w*.4+o,.2,z1-.16],[x0+w*.3,.03,z1-.9],[x0-1.4,.03,z1-2.4]])
}
// ---------------------------------------------------------------- where the lenses kneel
function pit(s:Side){
 const {k}=s,{b,low}=k,X0=27.5,X1=34.4,Y=.92,z0=-3.55,z1=edge(3)+.04;deck(k,X0,X1,z0,z1,Y);b.pipe(tube(),[[X0,Y+.98,z0-.04],[X1,Y+.98,z0-.04]],.0242,6)
 // The rail is wrapped in pipe lagging, so that nobody dents a lens. One length has slipped.
 for(const [a,c] of [[X0+.2,X0+2.1],[X0+2.16,X0+4.0],[X0+4.5,X1-.3]])b.pipe(paint('fibre',0x54585a),[[a,Y+.98,z0-.04],[c,Y+.98,z0-.04]],.055,low?5:8);for(let i=0;i<4;i++)b.pipe(tube(),[[X0+(X1-X0)*i/3,Y-.2,z0-.04],[X0+(X1-X0)*i/3,Y+1,z0-.04]],.0242,5)
 for(const [i,x] of [.62,1.5,2.95,4.55,5.35,6.3].entries()){const t=lot([i,6,2]),z=z0-.55-.75*(i%2)-.1*t;attend(hold(s),V(X0+x,Y+(i%2?.36:0),z),(t-.5)*.7,{who:cast.lens[i%3],stand:true,follow:1.3,phase:i*1.9});if(i%2)b.slab(paint('fibre',i%4===1?0x2b2f31:0x6d7470),X0+x,Y+.18,z,.6,.36,.45,'b')
  if(!low){b.bar(black(),[X0+x+.45,Y+.13,z-.35],[X0+x+.88,Y+.13,z-.30],.26,.24);b.pipe(black(),[[X0+x+.5,Y+.22,z-.33],[X0+x+.6,Y+.42,z-.2],[X0+x+.8,Y+.24,z-.3]],.012,4)}}
 // A lens as long as an arm waits on its foot.
 b.pipe(black(),[[X0+3.75,Y,z0-.35],[X0+3.75,Y+1.12,z0-.35]],.017,5);b.pipe(paint('steel',0xd9d8d0),[[X0+3.72,Y+1.18,z0-.62],[X0+3.76,Y+1.2,z0-.22]],.058,low?6:10,.075);b.pipe(black(),[[X0+3.76,Y+1.2,z0-.22],[X0+3.775,Y+1.21,z0-.05]],.085,low?6:10,.09,true)
 flight(b,X1-.6,Y,z1+.45,.7,.55,.5,.2,0x2e3336);shine(s,[[X1-.80,Y+.60,z1+.42],[X1-.42,Y+.60,z1+.50],[X1-.44,Y+.83,z1+.40],[X1-.82,Y+.83,z1+.32]],[.6,.72,.8])
}
// The frame of the side, for those who are placed by the crowd itself.
const holds=new WeakMap<Side,T.Object3D>()
const hold=(s:Side)=>{let o=holds.get(s);if(!o){o=new T.Object3D();o.position.set(-sin(s.a)*s.d,0,-cos(s.a)*s.d);o.rotation.y=s.a;holds.set(s,o)}return o}

// ---------------------------------------------------------------- the riders' own steps
function riders(s:Side){
 const {k}=s,{b,low}=k,r=k.r,X0=-58.6,X1=-48.4,steps=5,D=1.32,Y=(i:number)=>.95+.46*i,Z=(i:number)=>-3.6-D*i,w=X1-X0
 for(let i=0;i<steps;i++){const y=Y(i),z=Z(i),n=5;for(let v=0;v<n;v++){const a=X0+w*v/n+.006,c=X0+w*(v+1)/n-.006,t=lot([v,i,57]),g=.74+.34*t;b.hue=[g,g*.98,g*.94];b.quad(ply(),[a,y,z],[c,y,z],[c,y,z-D],[a,y,z-D],[1,0,0]);b.quad(plank(),[a,y-.24,z],[c,y-.24,z],[c,y,z],[a,y,z],[1,0,0])}b.hue=undefined
  for(let v=0;v<=4;v++){const x=X0+.04+(w-.08)*v/4;b.pipe(tube(),[[x,.05,z-.1],[x,y-.1,z-.1]],.0242,low?4:5);if(!low)b.slab(batten(),x,.025,z-.1,.5,.05,.22,'b')}
  // Benches of plank that people have pulled about.
  if(i>0)for(const [u,l] of [[.21+.05*sin(i*2),3.1],[.62-.06*sin(i*3),2.4],[.90,1.5]] as const){if(lot([i,l,3])<.16)continue;const x=X0+w*u,t=.10*(lot([i,l,1])-.5),p=(q:number,h:number,o:number):P3=>[x+q*cos(t)+o*sin(t),y+h,z-.72-q*sin(t)+o*cos(t)];b.bar(plank(),p(-l/2,.43,0),p(l/2,.43,0),.30,.045);for(const q of [-1,1])b.bar(batten(),p(q*(l/2-.25),0,0),p(q*(l/2-.25),.41,0),.24,.05,false)
   for(let e=0;e<l/.72;e++){const q=-l/2+.35+e*.72,c=p(q,0,0);if(r()<.74)k.person(c[0],c[1]+.02,c[2],true,.5+(r()-.5)*.5)
    // For a Grand Prix nearly all of them come.
    else if(lot([i,round(l*10),e])<.8)k.person(c[0],c[1]+.02,c[2],true,.5+(lot([i,round(l*10),e],2)-.5)*.5)}}
  // And whoever finds no room on a bench sits on the edge of the step, with the feet on the next.
  if(i>0)for(let e=0;e<9;e++){const x=X0+.7+e*1.12+.5*(lot([i,e,61])-.5);if(lot([i,e,62])<.78)k.person(x,y-.44,z-.12,true,.45+.6*(lot([i,e,63])-.5))}
 }
 rail(b,[X0+.05,Y(0),Z(0)+.02],[X1-.05,Y(0),Z(0)+.02],1.02,low,2.5);for(const x of [X0+.03,X1-.03]){const q=(i:number,v:number):P3=>[x,Y(i)+v,Z(i)-.1];for(const v of [.5,1.02])b.pipe(tube(),[q(0,v),q(steps-1,v),[x,Y(steps-1)+v,Z(steps)+.05]],.0242,low?4:6);for(let i=0;i<steps;i++)b.pipe(tube(),[q(i,-.1),q(i,1.02)],.0242,5)}rail(b,[X0+.05,Y(steps-1),Z(steps)+.05],[X1-.05,Y(steps-1),Z(steps)+.05],1.05,low)
 canvas(b,night,u=>[X0+.1+w*.38*u,.06,Z(0)+.10],u=>[X0+.1+w*.38*u,Y(0)-.02,Z(0)+.08],[0,0,1],w*.38,low);canvas(b,slate,u=>[X0+.2+w*.46*u,Y(4)+.05,Z(5)+.02],u=>[X0+.2+w*.46*u,Y(4)+1.0,Z(5)+.02],[0,0,1],w*.46,low,{drop:1})
 // What they came with: jackets and rugs over every tube, a cooler, buckets, boots, a crate of apples.
 const rail_=(x:number,c:number,wd:number,t:number)=>thrown(b,x,Y(0)+1.05,Z(0)+.02,wd,c,t);rail_(X0+1.7,0x20304a,.46,.2);rail_(X0+2.35,0x22324b,.44,.7);rail_(X0+4.9,0x7d2a30,.9,.45);rail_(X0+7.9,0x3f5743,.5,.1);if(!low)rail_(X0+9.3,0xc9bfa6,.42,.8);thrown(b,X0+6.6,Y(4)+1.07,Z(5)+.05,.95,0x27415c,.55)
 b.slab(paint('fibre',0x2c5d86),X0+3.2,Y(1)+.19,Z(1)-.5,.62,.36,.38,'b');b.slab(paint('fibre',0xe8e8e2),X0+3.22,Y(1)+.41,Z(1)-.5,.64,.07,.40);b.bar(paint('fibre',0xe8e8e2),[X0+2.95,Y(1)+.52,Z(1)-.5],[X0+3.5,Y(1)+.52,Z(1)-.5],.03,.03)
 for(const [x,i,c] of [[6.1,0,0x2d3b40],[8.7,2,0x8e2a2a],[1.1,3,0x365a7c]] as const)b.turn(paint('fibre',c),X0+x,Z(i)-.4,[[.11,Y(i)],[.15,Y(i)+.28],[.135,Y(i)+.28],[.10,Y(i)+.03],[0,Y(i)+.03]],low?7:11)
 if(!low){for(const x of [5.35,5.52])b.turn(paint('fibre',0x17191a),X0+x,Z(1)-.45,[[.05,Y(1)],[.055,Y(1)+.05],[.045,Y(1)+.12],[.06,Y(1)+.44],[.05,Y(1)+.44]],7);b.slab(batten(),X0+7.4,Y(1)+.14,Z(1)-.35,.5,.28,.34,'bt');for(let i=0;i<9;i++)b.turn(paint('fibre',i%3?0xa8343a:0xc9b04e),X0+7.24+.15*(i%3),Z(1)-.46+.11*floor(i/3),[[0,Y(1)+.2],[.045,Y(1)+.245],[0,Y(1)+.28]],6)}
 for(const [x,i,t] of [[.8,0,.9],[2.9,0,.6],[3.5,0,-.4],[5.7,0,.7],[8.4,0,.5],[9.1,0,.9],[6.9,2,.3],[1.9,2,.7],[8.9,3,.5],[4.4,4,.6],[5.1,4,-.9]] as const)k.person(X0+x,Y(i)+.02,Z(i)-.42-.2*lot([x,i,1]),false,t)
 k.print.board(X0+w*.74,Y(4)+.6,Z(5)+.11,1.7,.4,k.print.face('riders',210,50,words('CAVALIERS ET GROOMS','#d9d4c4','#23302f','600',.56)))
}

// ---------------------------------------------------------------- under the arms of the stair
// To the right coffee, to the left the coats. The arches of the hall stand open behind both.
function bar(s:Side){
 const {k}=s,{b,low}=k,r=k.r,x0=11.9,x1=17.3,z=-18.4,W=paint('timber',0x5d3b26),Z=chrome(),x=(x0+x1)/2,w=x1-x0
 b.slab(W,x,.54,z,w,1.08,.62,'b');b.slab(Z,x,1.105,z+.04,w+.16,.05,.76);b.slab(paint('timber',0x3f2719),x,.06,z+.33,w,.12,.05);b.pipe(paint('zinc',0xc19a4d),[[x0+.1,.22,z+.42],[x1-.1,.22,z+.42]],.022,6);if(!low)for(let i=0;i<7;i++){b.slab(paint('timber',0x6f492f),x0+(i+.5)*w/7,.60,z+.318,w/7-.12,.74,.02,'k');b.bar(paint('timber',0x45291a),[x0+i*w/7,.12,z+.325],[x0+i*w/7,1.06,z+.325],.07,.04,false)}
 // Shelves with a mirror, bottles that differ.
 b.slab(W,x,1.35,z-1.75,w-.5,2.7,.35,'b');b.quad(paint('glass',0x8a9a98),[x0+.6,1.35,z-1.57],[x1-.6,1.35,z-1.57],[x1-.6,2.5,z-1.57],[x0+.6,2.5,z-1.57]);for(const y of [1.32,1.72,2.12])b.slab(W,x,y,z-1.46,w-.9,.03,.24);if(!low)for(let i=0;i<34;i++){const t=lot([i,3,3]);if(t<.12)continue;const X=x0+.75+(i%17)*.24+.05*t,y=i<17?1.335:1.735,h=.24+.10*t;b.turn(paint('glass',[0x23402a,0x5b3a1c,0xc9d6cf,0x7a2a22,0xb58a3a][floor(t*5)]),X,z-1.44,[[.036,y],[.036,y+h*.6],[.013,y+h*.78],[.013,y+h]],6)}
 // The machine: a barrel of brass and chrome with an eagle nobody polishes, two groups, cups on top.
 const mx=x0+1.5,m=1.13;b.slab(Z,mx,m+.27,z-.02,.92,.36,.46);b.slab(paint('zinc',0xb98b45),mx,m+.47,z-.02,.98,.05,.52);b.slab(black(),mx,m+.05,z-.02,.96,.09,.52);if(!low){b.pipe(paint('zinc',0xb98b45),[[mx-.46,m+.60,z-.02],[mx+.46,m+.60,z-.02]],.10,10,.10,true);for(const u of [-.24,.24]){b.turn(Z,mx+u,z-.31,[[.045,m+.12],[.045,m+.22]],8);b.pipe(black(),[[mx+u,m+.17,z-.33],[mx+u-.03,m+.15,z-.52]],.016,5)}for(let i=0;i<11;i++)b.turn(paint('stone',0xf2eee3),mx-.42+.085*i,z+.12-.12*(i%2),[[.025,m+.5],[.038,m+.555]],7);for(const u of [-.5,.52])b.pipe(Z,[[mx+u,m+.35,z+.1],[mx+u*1.06,m+.25,z+.22],[mx+u*1.06,m+.08,z+.2]],.009,4)}
 if(!low){for(let i=0;i<13;i++){const t=lot([i,8,8]),X=x0+2.4+2.7*t;b.turn(paint('stone',0xf2eee3),X,z+.12*sin(i*2),[[.055,1.135],[.062,1.142],[.028,1.142],[.036,1.195]],7)}b.turn(glass(),x1-.6,z,[[.16,1.13],[.16,1.30],[.10,1.38],[.02,1.40]],12);for(let i=0;i<5;i++)b.turn(paint('fibre',0xb9813f),x1-.6+.07*cos(i*1.3),z+.07*sin(i*1.3),[[0,1.14],[.05,1.17],[0,1.2]],6)}
 k.print.board(x1-1.1,2.05,z-1.545,1.0,.86,k.print.face('coffee',170,146,(c,W1,H1)=>{c.fillStyle='#20292a';c.fillRect(0,0,W1,H1);c.fillStyle='#e8e2cf';c.font='500 21px Georgia,serif';for(const [i,[a,p]] of [['café','2,50'],['noisette','2,80'],['crème','4,20'],['thé','4,00'],['tartine','5,50']].entries()){c.fillText(a,14,30+i*25);c.textAlign='right';c.fillText(p,W1-14,30+i*25);c.textAlign='left'}}))
 for(const [i,X] of [x0+.9,x0+2.75,x0+4.55].entries()){const y=2.42-.10*i;wire(b,[X,9.6,z],[X,y+.24,z],0,.008);b.turn(paint('steel',0x3c5a4b),X,z,[[.21,y],[.15,y+.12],[.05,y+.22],[.03,y+.25]],low?7:12);shine(s,Array.from({length:8},(_,e):P3=>[X+.18*sin(e*PI/4),y+.01,z+.18*cos(e*PI/4)]),[3.2,2.5,1.5]);pool(s,[X,1.137,z],[.62,0,0],[0,0,-.33],[.40,.27,.12])}
 k.person(x0+1.7,.02,z-.72,false,.1);k.person(x0+3.9,.02,z-.75,false,-.5);for(const [u,o,t] of [[2.3,.85,PI-.3],[3.0,.9,2.4],[4.7,1.0,-2.6],[5.2,1.75,-1.9],[1.0,1.6,2.2]] as const)k.person(x0+u,.02,z+o,false,t+(r()-.5)*.3)
 // Two high tables, one of them wiped.
 for(const [u,o] of [[.4,2.7],[3.6,3.0]] as const){b.turn(dark(),x0+u,z+o,[[.24,0],[.24,.02],[.03,.05],[.03,1.05]],10);b.turn(paint('stone',0xe6e1d3),x0+u,z+o,[[.32,1.05],[.33,1.07],[.32,1.09],[0,1.09]],low?9:16);if(u>1)goblet(b,x0+u+.1,1.09,z+o,false)}k.person(x0+3.1,.02,z+3.3,false,1.4);k.person(x0+4.1,.02,z+3.2,false,-1.7)
}
function coats(s:Side){
 const {k}=s,{b,low}=k,r=k.r,x0=-17.5,x1=-11.9,z=-18.2,w=x1-x0,x=(x0+x1)/2,W=paint('timber',0x46584e)
 b.slab(W,x-.4,.5,z,w-.8,1.0,.55,'b');b.slab(paint('timber',0xa98a5f),x-.4,1.02,z+.03,w-.7,.05,.68);k.print.board(x-1.0,.62,z+.285,2.0,.42,k.print.face('cloakroom',230,48,words('VESTIAIRE','#46584e','#e6dfc9','500',.72)))
 // Three rails, the first full, the last with room.
 const tones=[0x23272b,0x2f3b4c,0x5b4a35,0x3b3f3c,0x7a6a4e,0x4c2a2d,0x8a867a,0x1c2f3a];for(let q=0;q<3;q++){const Z=z-1.0-.62*q,y=1.72;b.pipe(chrome(),[[x0+.3,y,Z],[x1-.5,y,Z]],.02,5);for(const X of [x0+.3,x,x1-.5])b.pipe(chrome(),[[X,0,Z],[X,y,Z]],.02,5);if(low&&q)continue
  for(let X=x0+.45;X<x1-.65;X+=.085+.06*lot([X,q,1])+(lot([X,q,2])<.05+.12*q?.5:0)){const t=lot([X,q,3]),h=.85+.42*t,c=paint('canvas',tones[floor(lot([X,q,4])*8)]);b.pipe(chrome(),[[X,y+.03,Z],[X,y-.06,Z]],.006,3);b.leaf(c,[X+.02,y-.08-h,Z-.21],[X+.03*sin(t*30),y-.08-h,Z+.21],[X,y-.16,Z+.23],[X,y-.16,Z-.23],[0,1,0]);b.quad(c,[X-.045,y-.08-h,Z+.21],[X+.045,y-.08-h,Z+.215],[X+.035,y-.16,Z+.23],[X-.035,y-.16,Z+.23],[0,1,0])}}
 // Hats, umbrellas in a stand, a number left on the counter, and the woman who knows every coat by its owner.
 if(!low){for(const [u,c] of [[.9,0x23272b],[1.35,0x6b5a44],[3.6,0x2c3942]] as const)b.turn(paint('canvas',c),x0+u,z-.02,[[.17,1.05],[.175,1.06],[.10,1.07],[.095,1.16],[.05,1.19],[0,1.185]],12);b.turn(dark(),x1-.35,z+.7,[[.14,0],[.17,.55],[.155,.55]],10);for(let i=0;i<6;i++){const a=i*1.1;b.pipe(paint('canvas',tones[(i*3)%8]),[[x1-.35+.06*sin(a),.05,z+.7+.06*cos(a)],[x1-.35+.13*sin(a),.86,z+.7+.13*cos(a)]],.022,5,.012)}}
 k.person(x-.9,.02,z-.55,false,.2);for(const [u,o,t] of [[1.7,.8,PI],[2.6,1.2,2.6],[4.6,1.5,-2.2]] as const)k.person(x0+u,.02,z+o,false,t+(r()-.5)*.4)
 for(const X of [x0+1.4,x1-1.8]){const y=2.6;b.slab(white(),X,y,z-.5,1.3,.07,.18);wire(b,[X-.5,9.6,z-.5],[X-.5,y,z-.5],0,.007);wire(b,[X+.5,9.6,z-.5],[X+.5,y,z-.5],0,.007);shine(s,under(X,y-.04,z-.5,1.24,.14),[2.7,2.6,2.3])}
 // A notice board on the pier side, half of it out of date.
 b.slab(paint('timber',0x6d5636),x0-.0,1.65,z+1.5,.06,1.15,1.7);k.print.quad([x0+.035,1.13,z+2.3],[x0+.035,1.13,z+.7],[x0+.035,2.17,z+.7],[x0+.035,2.17,z+2.3],k.print.face('notices',240,156,(c,W1,H1)=>{c.fillStyle='#8d7450';c.fillRect(0,0,W1,H1);for(let i=0;i<13;i++){const t=lot([i,1,7]),u=lot([i,2,7]);c.save();c.translate(24+t*(W1-60),20+u*(H1-60));c.rotate((t-.5)*.22);c.fillStyle=['#f4f1e6','#f0dd8d','#e3e9ea','#f4f1e6'][i%4];c.fillRect(0,0,30+10*u,40+6*t);c.fillStyle='#59625f';for(let j=0;j<6;j++)c.fillRect(4,6+j*5.5,12+(i*7+j*11)%16,1.8);c.restore()}}))
}
// ---------------------------------------------------------------- where the great piers stand
// A gap is a way in: a sign on a post, cases that were not needed, a ramp over the cables.
function gap(s:Side,x:number,seed:number){
 const {k}=s,{b,low}=k,t=lot([seed,x,1]),e=x>0?1:-1
 b.pipe(tube(),[[x-e*1.9,0,-4.3],[x-e*1.9,3.15,-4.3]],.03,6);b.slab(dark(),x-e*1.9,.03,-4.3,.6,.06,.6,'b');exit(s,x-e*1.62,2.95,-4.25,['A','C','E','G'][seed%4])
 for(let i=0;i<3;i++){const z=-4.9-.92*i;b.quad(paint('fibre',0x1b1d1f),[x-1.6,.005,z],[x-1.6,.075,z-.25],[x-1.6,.075,z-.66],[x-1.6,.005,z-.9],[0,0,1]);b.quad(paint('fibre',i%2?0xc7a02c:0x1b1d1f),[x-2.0,.075,z-.25],[x+1.9,.075,z-.25],[x+1.9,.075,z-.62],[x-2.0,.075,z-.62],[1,0,0])}
 if(t<.7){flight(b,x+e*1.55,0,-10.6,1.2,1.05,.62,.08);flight(b,x+e*1.6,1.06,-10.6,1.15,.72,.6,-.05,0x2b3a44);if(t<.4)flight(b,x+e*1.5,1.79,-10.62,.8,.45,.5,.14,0x5a2a26)}else{b.slab(ply(),x+e*1.7,.95,-10.4,1.25,1.9,.14,'b');b.slab(plank(),x+e*1.62,.9,-10.2,1.25,1.8,.05,'b')}
 if(!low){extinguisher(b,x-e*2.2,0,-4.6);bin(b,x+e*2.0,0,-6.1);b.turn(black(),x-e*1.2,-9.2,[[.05,0],[.42,.01],[.42,.05],[.1,.07],[.1,.30],[.42,.32],[.42,.36],[.05,.37]],12)}
 k.person(x-e*.7,.02,-7.6,false,(t-.5)*2);if(t>.3)k.person(x+e*.3,.02,-8.1,false,-1.2+t);k.person(x-e*1.4,.02,-4.9,false,.2)
}
// Duckboards behind the rail for those who have no seat, in lengths as they came off the lorry.
function planks(s:Side){
 const {b,low}=s.k;for(const o of leaning)if(o.side===s.side){const n=max(1,round((o.u1-o.u0)/2.44)),w=(o.u1-o.u0)/n;for(let i=0;i<n;i++){const x=o.u0+(i+.5)*w,t=lot([x,s.side,4]),z=-.92+.05*(t-.5);if(low){b.slab(ply(),x,o.y-.02,z,w-.03,.04,1.2,'b');continue}
  for(let j=0;j<8;j++){const g=.72+.36*lot([x,j,2]);b.hue=[g,g*.985,g*.95];b.slab(plank(),x+.012*(lot([x,j,3])-.5),o.y-.014,z-.525+.15*j,w-.03,.028,.128,'b',[1,0,0]);b.hue=undefined}for(const e of [-.42,0,.42])b.slab(batten(),x+e*w,.012,z,.06,.024,1.16,'b',[0,0,1])}
  // Yellow tape on the edge one would trip over, and a paper cup.
  b.slab(paint('fibre',0xc9a52f),(o.u0+o.u1)/2,o.y+.002,-1.50,o.u1-o.u0-.1,.004,.045,'b');if(!low)b.turn(paint('render',0xe9e3d2),o.u0+1.7,-1.32,[[.028,o.y],[.038,o.y+.09],[.034,o.y+.09],[.026,o.y+.01]],8)}
}
export function dressing(s:Side){
 const {k,side}=s,{b,low}=k;planks(s);groundFloor(s)
 if(side===0){bar(s);coats(s);pit(s)
  // In the corner stand things that had to go somewhere.
  flight(b,36.1,0,-4.35,1.3,1.1,.7,.12);flight(b,36.2,1.11,-4.4,1.2,.75,.66,-.08,0x33424a);flight(b,38.0,0,-4.5,.9,1.35,.7,-.2,0x1f2426);b.slab(ply(),39.9,.95,-4.95,1.6,1.9,.08,'b');for(let i=0;i<(low?2:6);i++)b.pipe(old(),[[34.8,.10+.055*(i%3),-4.4-.06*i],[37.9,.12+.05*(i%2),-4.75-.06*i]],.0242,4)
  k.person(-33.4,.02,-5.2,false,.3);k.person(-33.3,.02,-7.3,false,2.2);k.person(35.5,.02,-6.6,false,-.4)}
 // The cameras stand high, at the backs of two low blocks. In front of the great piers one walks in.
 const lo=nave.z-cross.pier,hi=nave.z+cross.pier
 if(side===1){riders(s);jury(s);platform(s,-22.2,-12.3,5.35,-10.95,-14.7,night,1);gap(s,-hi,1);gap(s,-lo,2)}
 if(side===3){ringside(s);platform(s,54.3,58.1,4.95,-10.9,-14.3,pine,0);gap(s,lo,3);gap(s,hi,4)}
}
