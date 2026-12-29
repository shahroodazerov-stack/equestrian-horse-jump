// The roof of the arena at Al Shaqab. It is one long shell with a hole in it over the ring: low over the seats on the
// left, half as high again over the lounges on the right, and between them two bridges that cross at the short ends.
//
// Heights come from four photographs whose cameras were worked out together, the plan from a picture out of the air
// (arenas/real/doha/venue.md). Metres of the game: x to the right of a rider who comes in, z towards the gate. The
// middle of the roof lies 5.6 m nearer to the far end than the middle of the ring.
import * as T from 'three'
import type {Body,P3} from './body'
import {along} from './body'
import type {Burning} from './real/rig'
import {paint} from './surfaces'

const {sqrt,abs,max,min,round,hypot,sin,PI}=Math
// The hole: its middle, half its length, its edge on the left and on the right. Pillars and girders stand 17 m apart.
export const mid=-5.6,half=46.2,left=-42.6,right=36.6,step=17
const clip=(v:number)=>max(0,min(1,v)),u=(z:number)=>(z-mid)/half
// The top of the edge where it crosses from the low side to the high one.
const over=(x:number)=>{const t=clip((x-left)/(right-left));return 18.8+9.2*t+5*t*(1-t)+(x>right?.06*(x-right):0)}
const drop=(x:number)=>6.6+.4*clip((x-left)/(right-left)),lip=1.65
// The top of the edge anywhere round the hole, and the ceiling behind it.
export const edge=(x:number,z:number)=>over(x)+drop(x)*(1-min(1,u(z)**2))
export function ceiling(x:number,z:number){
 const d=max(0,left-x),fall=max(0,d-12)/62
 return over(x)+drop(x)*(1-u(z)**2*(1+.02*d))-lip-19.5*fall*fall
}
// How far the shell reaches to both sides, and where it ends behind the seats.
const reach=(x:number)=>64.6*sqrt(max(0,1-(max(0,left-x)/84)**2)),centre=-4.4
// Heights of the two girders under each bridge: how far behind the edge, and the lower tube.
const girders=[{e:3,y:(x:number)=>18.4+.1*x},{e:11,y:(x:number)=>14.4+.105*x}]
export type Light={at:P3,aim:P3,size:number,power:number}
// Light that shines by itself, with a colour for each corner: skylights, rooms behind glass, lamps under a step.
export class Glow{
 p:number[]=[];c:number[]=[]
 quad(q:readonly P3[],k:readonly P3[]){for(const i of [0,1,2,0,2,3]){this.p.push(...q[i]);this.c.push(...k[i%k.length])}}
 mesh(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false}));m.name='Lit surfaces';m.material.userData.emitter=true;m.userData.whole=true;return m}
}
// A quad that looks at a point, whichever way round its corners were given.
export function see(b:Body,m:T.Material,p:P3,q:P3,r:P3,s:P3,eye:P3,lay?:P3){
 const a=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],c=[s[0]-p[0],s[1]-p[1],s[2]-p[2]],n=[a[1]*c[2]-a[2]*c[1],a[2]*c[0]-a[0]*c[2],a[0]*c[1]-a[1]*c[0]]
 n[0]*(eye[0]-p[0])+n[1]*(eye[1]-p[1])+n[2]*(eye[2]-p[2])>=0?b.quad(m,p,q,r,s,lay):b.quad(m,s,r,q,p,lay)
}
export function roof(b:Body,g:Glow,low:boolean){
 const white=paint('steel',0xdedbd1),panel=paint('steel',0xe8e3d6),joint=paint('render',0x1c1d20),skin=paint('zinc',0x8d9494),band=paint('steel',0xa3a6a6),dark=paint('render',0x0c0d10),lamps:Light[]=[]
 const tube=(p:P3,q:P3,r:number,n=low?4:6)=>b.pipe(white,[p,q],r,n)
 // ---- The ceiling: smooth cream panels with open joints on all four sides (0588), dark behind. Between two girders runs a slot with
 // glass over it, black at night, small lamps along both its edges. Violet is only what the lamps behind the pillars throw on the panels.
 {
  const wide=step/(low?6:12),long=low?10:5,below:P3=[0,-60,0]
  const xs:number[]=[];for(let x=left;x>-126;x-=low?10:3.5)xs.push(x);xs.reverse();{const n=round((right-left)/long);for(let i=1;i<=n;i++)xs.push(left+(right-left)*i/n)}for(let x=right+long;x<76;x+=long)xs.push(x)
  const at=(x:number,z:number,o=0):P3=>[x,ceiling(x,z)+o,z]
  for(let i=1;i<xs.length;i++){
   const a=xs[i-1],c=xs[i],m=(a+c)/2,w=reach(m),open=m>left&&m<right
   if(w<2)continue
   const lo=centre-w,hi=centre+w,tip=(x:number,s:number)=>max(-1,min(1,(reach(x)-w)))*s,cut:number[]=[lo];for(let k=Math.ceil((lo-mid)/wide);mid+k*wide<hi;k++)if(mid+k*wide-cut[cut.length-1]>.4)cut.push(mid+k*wide);cut.push(hi)
   if(open)for(const v of [mid-half,mid+half]){cut.push(v)}cut.sort((p,q)=>p-q)
   for(let j=1;j<cut.length;j++){
    const p=cut[j-1],q=cut[j],z=(p+q)/2;if(q-p<.05||open&&abs(z-mid)<half)continue
    // Six strips of glass over the seats, each 2.4 m wide between two girders.
    const k=(z-mid)/step,glass=a<left-15&&a>left-66&&abs(k)<3&&abs(abs(k%1)-.5)<.1
    // The shell ends on a curve, not in steps.
    const p0=j===1?p-tip(a,1):p,p1=j===1?p-tip(c,1):p,q0=j===cut.length-1?q+tip(a,1):q,q1=j===cut.length-1?q+tip(c,1):q
    if(low){see(b,panel,at(a,p0),at(c,p1),at(c,q1),at(a,q0),below,[1,0,0]);continue}
    // The banks beside the blades hang close under it, and the panels over them are the brightest.
    let near=0;if(m<left)for(let k=-2;k<=2;k++)for(const o of [-3.9,3.9]){const Z=(z-mid-k*step-o)/2.9,X=(m+51.6)/3.4;near+=Math.exp(-Z*Z-X*X)}
    // On the other three sides the banks across the ring shine in under the edge: bright there, dull where the ceiling meets the house.
    const under=m<left?1:m>right?.70+.62*Math.exp(-(((m-right)/8.5)**2)):.78+.40*Math.exp(-(((abs(z-mid)-half)/6)**2))
    const e=.032,o=.007,t=(.95+.05*sin(i*7.3+j*3.1)+(((i*5+j*11)%13)<1?-.05:0))*(1+.42*near)*under,deep=max(.24,min(1,1-.76*(left-9-m)/24));b.hue=[t*deep,t*deep*(.97+.03*deep),t*deep*(1.02-.02*deep)]
    see(b,joint,at(a,p0,.10),at(c,p1,.10),at(c,q1,.10),at(a,q0,.10),below)
    if(!glass)see(b,panel,at(a+o,p0+e),at(c-o,p1+e),at(c-o,q1-e),at(a+o,q0-e),below,[1,0,0]);b.hue=undefined
   }
  }
  // The glass: the sky of a town at night. Along both edges hang small white lamps for whoever cleans up.
  for(let k=-2.5;k<3;k++){const z=mid+k*step,n=low?3:8;for(let i=0;i<n;i++){const a=left-16-46*i/n,c=left-16-46*(i+1)/n,A=1,B=1
   for(const s of [-1,1])g.quad([at(a,z,-.05),at(c,z,-.05),at(c,z+s*1.9,-.08),at(a,z+s*1.9,-.08)],[[.007*A,.007*A,.017*A],[.007*B,.007*B,.017*B],[.012*B,.011*B,.030*B],[.012*A,.011*A,.030*A]])}
   for(let i=0;i<8;i++){const x=left-17.5-5.6*i-.8*sin(i*3.7+k),s=(i+round(k+3))%2?1:-1;if(low&&i%2)continue;lamps.push({at:[x,ceiling(x,z)-.22,z+s*1.75],aim:[x+6,0,z],size:.06,power:.42})}}
  // The skin above it all, for whoever looks from outside.
  for(const [x0,x1,z0,z1] of [[left,right,-68.5,mid-half],[left,right,mid+half,59.8]] as const)for(let i=0;i<8;i++){const a=x0+(x1-x0)*i/8,c=x0+(x1-x0)*(i+1)/8;see(b,skin,at(a,z0,lip+.1),at(c,z0,lip+.1),at(c,z1,lip+.1),at(a,z1,lip+.1),[0,90,0])}
  for(let i=1;i<xs.length;i++){const a=xs[i-1],c=xs[i];if(a>=left&&c<=right+.1)continue;const n=8,A=reach(a),B=reach(c);for(let j=0;j<n;j++){const p=(x:number,w:number,t:number):P3=>at(x,centre-w+2*w*t,x>left-30?lip+.1:.6);see(b,skin,p(a,A,j/n),p(c,B,j/n),p(c,B,(j+1)/n),p(a,A,(j+1)/n),[0,120,0])}}
 }
 // Each bank has its own piece of the sand, across the ring or near by, as it was set with a man standing there.
 const lot=(i:number)=>{const q=sin(i*127.1)*43758.5453;return q-Math.floor(q)};let banks=0
 const patch=(v:P3,n:P3):P3=>{const i=round(banks++/4.4)*7,far=18+52*lot(i+1);return [max(-38,min(38,v[0]+n[0]*far+(n[0]?0:34*(lot(i+2)-.5)))),0,max(-56,min(56,v[2]+n[2]*far+(n[2]?0:44*(lot(i+3)-.5))))]}
 // ---- The edge round the hole: grey plates, rounded towards the ring, with long slots in which the lamps sit
 {
  const plate=(p:P3,q:P3,n:P3,slot:number)=>{
   const h=lip,tone=.97+.05*sin(p[0]*3.1+p[2]*1.7);b.hue=[tone,tone,tone];const l=(a:P3,y:number,o:number):P3=>[a[0]+n[0]*o,a[1]+y,a[2]+n[2]*o],eye:P3=[0,0,mid]
   see(b,band,l(p,-h,0),l(q,-h,0),l(q,-.62,.16),l(p,-.62,.16),eye);see(b,band,l(p,-.62,.16),l(q,-.62,.16),l(q,-.1,0),l(p,-.1,0),eye);see(b,band,l(p,-.1,0),l(q,-.1,0),l(q,.1,-.6),l(p,.1,-.6),[eye[0],99,eye[2]])
   if(slot){const a=along(p,q,.09),c=along(p,q,.91),d=hypot(c[0]-a[0],c[2]-a[2]);see(b,dark,l(a,-.92,.175),l(c,-.92,.175),l(c,-.40,.135),l(a,-.40,.135),eye);const k=round(d/.62);for(let i=0;i<slot&&i<k;i++){const v=l(along(a,c,(i+.5)/k),-.66,.24);lamps.push({at:v,aim:patch(v,n),size:.17,power:1})}}b.hue=undefined
  }
  const side=(from:P3,to:P3,parts:number,n:P3,lampsOf:(i:number)=>number)=>{for(let i=0;i<parts;i++){const t=(k:number):P3=>{const q=along(from,to,k/parts);return [q[0],edge(q[0],q[2]),q[2]]},g_=.004;const a=t(i),c=t(i+1);plate(along(a,c,g_),along(a,c,1-g_),n,lampsOf(i))}}
  const N=low?14:28,M=low?12:24
  // On the left the lamps are up in the white arch. On the right and on the bridges they are in the edge itself.
  side([left,0,mid-half],[left,0,mid+half],N,[1,0,0],()=>0)
  side([right,0,mid-half],[right,0,mid+half],N,[-1,0,0],i=>[4,3,5,5,0,5,5,5,0,4,5,5,5,5,5,5,4,0,5,5,5,0,5,5,4,2,4,3][low?i*2:i])
  side([left,0,mid-half],[right,0,mid-half],M,[0,0,1],i=>[2,4,0,4,4,0,4,3,4,0,4,4,4,0,4,2,4,4,0,4,4,0,2,4][low?i*2:i])
  side([left,0,mid+half],[right,0,mid+half],M,[0,0,-1],i=>[4,0,4,4,3,0,4,4,0,4,4,2,4,0,4,4,4,0,4,4,0,4,4,2][low?i*2:i])
 }
 // ---- Girders under the bridges
 const web=(p:P3,q:P3,up:(x:number,z:number)=>number,r:number,bay=4.2)=>{
  const l=hypot(q[0]-p[0],q[2]-p[2]),n=round(l/bay),at=(t:number):P3=>along(p,q,t),top=(t:number):P3=>{const a=at(t);return [a[0],up(a[0],a[2]),a[2]]},k=low?6:n
  for(let i=0;i<k;i++){tube(at(i/k),at((i+1)/k),r);tube(top(i/k),top((i+1)/k),r*.85)}
  for(let i=0;i<n;i++){const a=i/n,c=(i+1)/n,m=(a+c)/2;b.pipe(white,[top(a),at(m)],r*.42,low?3:5);b.pipe(white,[at(m),top(c)],r*.42,low?3:5)}
 }
 for(const s of [-1,1])for(const {e,y} of girders){
  const z=mid+s*(half+e),p:P3=[-50,y(-50),z],q:P3=[57,y(57),z];web(p,q,(x,Z)=>ceiling(max(left,min(right+18,x)),Z)-.22,.21)
 }
 // Tubes from one to the other, and the banks of lamps that hang between them.
 for(const s of [-1,1])for(let i=0;i<=9;i++){
  const x=left+4+i*7.9,z=mid+s*(half+3),Z=mid+s*(half+11),y=ceiling(x,z)-.25,Y=ceiling(x,Z)-.25;tube([x,y,z],[x,Y,Z],.11,5);if(!low)tube([x,girders[0].y(x),z],[x,Y,Z],.08,5)
  if(i%2)bank([x,ceiling(x,mid+s*(half+6.6))-.75,mid+s*(half+6.6)],[x*.5,0,mid+s*26],true)
 }
 // A bank: four lamps side by side in a white frame.
 function bank(at:P3,aim:P3,across:boolean){
  const w=2.9,h=.62,d=[aim[0]-at[0],aim[1]-at[1],aim[2]-at[2]],l=hypot(d[0],d[1],d[2]),v:P3=[d[0]/l,d[1]/l,d[2]/l],s:P3=across?[1,0,0]:[0,0,1],up:P3=[s[1]*v[2]-s[2]*v[1],s[2]*v[0]-s[0]*v[2],s[0]*v[1]-s[1]*v[0]],p=(i:number,j:number,o:number):P3=>[at[0]+s[0]*i*w/2+up[0]*j*h/2+v[0]*o,at[1]+s[1]*i*w/2+up[1]*j*h/2+v[1]*o,at[2]+s[2]*i*w/2+up[2]*j*h/2+v[2]*o]
  see(b,dark,p(-1,-1,0),p(1,-1,0),p(1,1,0),p(-1,1,0),aim);if(!low)for(const j of [-1,1]){b.bar(white,p(-1.04,j,.05),p(1.04,j,.05),.10,.14)}for(const i of [-1,1])b.bar(white,p(i*1.02,-1,.05),p(i*1.02,1,.05),.12,.12,false);b.leaf(white,p(-1,-1,-.12),p(1,-1,-.12),p(1,1,-.12),p(-1,1,-.12))
  for(const i of [-.8,.8])b.bar(white,p(i,0,-.1),[p(i,0,-.1)[0],at[1]+.75,p(i,0,-.1)[2]],.05,.05,false)
  for(let i=0;i<4;i++)lamps.push({at:p(-.75+i*.5,0,.12),aim,size:.2,power:1.1})
 }
 // ---- On the left: five groups of four slanted pillars, an arched girder on their heads, and girders that reach
 // forward from there to the edge and end in a white blade.
 const node=(k:number):P3=>[-61,17.9-.93*k*k,mid+k*step],floor=5.5
 for(let k=-3;k<=3;k++){
  const [x,y,z]=node(k),ends=abs(k)>2
  b.pipe(white,[[x,y-.9,z],[x,y-.2,z],[x,y+.35,z]],.85,low?6:10,.55,true)
  for(const [dx,dz] of ends?[[3.4,k>0?-5.2:5.2],[-3.4,k>0?-5.2:5.2],[1.5,k>0?3:-3]]:[[4,7],[4,-7],[-4.2,7],[-4.2,-7]]){const f:P3=[x+dx,floor,z+dz],h:P3=[x+dx*.09,y-.5,z+dz*.09],m=along(h,f,.5);b.pipe(white,[h,m,f],.30,low?6:9,.50);if(!low)b.pipe(paint('concrete',0x8b877e),[[f[0],floor-.1,f[2]],[f[0],floor+.16,f[2]]],.8,8,.7,true)}
 }
 const arch=(x:number,low_:(z:number)=>number,high:(z:number)=>number,r:number)=>{const n=26,z=(i:number)=>mid-3.1*step+6.2*step*i/n;for(let i=0;i<n;i++){const a=z(i),c=z(i+1),m=(a+c)/2;tube([x,low_(a),a],[x,low_(c),c],r);tube([x,high(a),a],[x,high(c),c],r*.85);b.pipe(white,[[x,low_(a),a],[x,high(m),m]],r*.45,low?3:5);b.pipe(white,[[x,high(m),m],[x,low_(c),c]],r*.45,low?3:5)}}
 {const foot=(z:number)=>17.9-.93*((z-mid)/step)**2,head=(x:number)=>(z:number)=>min(ceiling(x,z)-.2,foot(z)+2.7);arch(-59.7,foot,head(-59.7),.2);if(!low)arch(-62.3,foot,head(-62.3),.17)}
 // `n` points from the girder to the edge: a tube below, two under the ceiling, and the zigzag between them.
 const reachOut=(from:P3,x1:number,k:number,blade:number)=>{
  const z=mid+k*step,s=x1>from[0]?1:-1,tip:P3=[x1,ceiling(x1,z)-.75,z],n=low?4:6,at=(t:number)=>along(from,tip,t),top=(t:number,o:number):P3=>{const x=from[0]+(x1-from[0])*t;return [x,ceiling(x,z)-.22,z+o]}
  b.pipe(white,[from,tip],.24,low?5:8,.2);for(const o of [-1.25,1.25]){for(let i=0;i<n;i++)tube(top(i/n,o),top((i+1)/n,o),.13,5);for(let i=0;i<n;i++){b.pipe(white,[at(i/n),top((i+.5)/n,o)],.085,low?3:5);b.pipe(white,[top((i+.5)/n,o),at((i+1)/n)],.085,low?3:5)}}
  if(!low)for(let i=0;i<n;i++)b.pipe(white,[top((i+.5)/n,-1.25),top((i+.5)/n,1.25)],.07,4)
  // The blade: two white sheets that open upwards from the tube to the ceiling.
  const a=1-blade/abs(x1-from[0]),p=at(a),q:P3=[x1+s*1.1,ceiling(x1+s*1.1,z)-.3,z];for(const o of [-1.5,1.5]){const c=top(a,o);b.leaf(white,p,tip,q,[q[0],q[1]+.05,q[2]+o*.55]);b.leaf(white,p,tip,[q[0],q[1]+.05,q[2]+o*.55],c)}
 }
 for(let k=-2;k<=2;k++){
  const from=node(k);reachOut([from[0]+.9,from[1]+.1,from[2]],-46.4,k,5.2)
  // Two banks of lamps beside every blade.
  for(const o of [-3.9,3.9]){const z=mid+k*step+o,x=-50.4+(o>0?.7:0);bank([x,ceiling(x,z)-1.1,z],[8,0,mid+(z-mid)*.8],false)}
  // Behind the pillars the girder runs down with the shell into the dark.
  if(!low){const n=9,X=(i:number)=>-62.5-44*i/n,z=mid+k*step,t=(i:number,o:number):P3=>[X(i),ceiling(X(i),z)-.2,z+o],l=(i:number):P3=>[X(i),max(floor,ceiling(X(i),z)-2.6+.12*i),z];for(let i=0;i<n;i++){tube(l(i),l(i+1),.16,5);for(const o of [-1.1,1.1]){tube(t(i,o),t(i+1,o),.1,4);b.pipe(white,[l(i),t(i+.5,o)],.07,4);b.pipe(white,[t(i+.5,o),l(i+1)],.07,4)}}}
 }
 // ---- On the right: the same, without pillars, for there it lies on the house with the lounges
 {
  const foot=()=>27.6,x=57;arch(x-1.1,foot,z=>max(28,ceiling(x-1.1,z)-.25),.2);if(!low)arch(x+1.3,foot,z=>max(28,ceiling(x+1.3,z)-.25),.17)
  for(let k=-2;k<=2;k++)reachOut([x-1.2,27.6,mid+k*step],41.2,k,5)
 }
 // The four corners stand on groups of slanted pillars. The house ends between them.
 for(const [z,s] of [[-63.8,-1],[55.4,1]] as const){const h:P3=[56,18.4,z];b.pipe(white,[[56,17.6,z],[56,18.9,z]],.8,low?6:9,.5,true);for(const [x,dz] of [[52,-7.4*s],[52,4.6*s],[60.5,-6.4*s],[60.5,6.8*s]])b.pipe(white,[[56+(x-56)*.08,17.9,z+dz*.08],[x,-.1,z+dz]],.32,low?6:9,.5);tube(h,[56,ceiling(54.6,z)-.3,z],.3)}
 for(const z of [-60.5,51]){b.pipe(white,[[-57,10.4,z],[-54,0,z+(z<0?-3:3)]],.3,low?6:8,.42);b.pipe(white,[[-57,10.4,z],[-60,0,z+(z<0?3:-3)]],.3,low?6:8,.42)}
 // ---- The white arch over the edge on the left, on five feet, with a slot full of lamps along all of it
 {
  const n=low?14:27,X=(z:number)=>left-.9-6.4*(1-u(z)**2)**.85,Y=(z:number)=>20.9+9.2*(1-u(z)**2),deep=2.9,thick=2.1,z=(i:number)=>mid-half+.4+(2*half-.8)*i/n
  for(let i=0;i<n;i++){
   const a=z(i),c=z(i+1),q=(Z:number,y:number,o:number):P3=>[X(Z)+o,Y(Z)+y,Z],eye:P3=[0,0,mid],f=(y0:number,y1:number,o0:number,o1:number,m=white)=>see(b,m,q(a,y0,o0),q(c,y0,o0),q(c,y1,o1),q(a,y1,o1),eye)
   f(0,1.12,.0,.18);f(1.12,1.12,.18,-.45);f(1.12,2.0,-.45,-.45,dark);f(2.0,2.0,-.45,.18);f(2.0,deep,.18,.05)
   see(b,white,q(a,0,0),q(c,0,0),q(c,0,-thick),q(a,0,-thick),[0,-90,0]);see(b,skin,q(a,deep,.05),q(c,deep,.05),q(c,deep,-thick),q(a,deep,-thick),[0,99,0]);see(b,skin,q(a,0,-thick),q(c,0,-thick),q(c,deep,-thick),q(a,deep,-thick),[-150,0,mid])
   // A plate between one box of lamps and the next.
   if(!low)b.leaf(white,q(a,1.1,.16),q(a,2.02,.16),q(a,2.02,-.45),q(a,1.1,-.45))
   const k=low?3:5;if(i&&i<n-1)for(let j=0;j<k;j++){const Z=a+(c-a)*(j+.7)/(k+.4),v:P3=[X(Z)-.18,Y(Z)+1.56,Z];lamps.push({at:v,aim:[4+10*sin(i*2.1+j),0,mid+(Z-mid)*.62],size:low?.24:.19,power:.95+.35*sin(i*1.7)})}
  }
  for(const [Z,s] of [[z(0),-1],[z(n),1]] as const){const q=(y:number,o:number):P3=>[X(Z)+o,Y(Z)+y,Z];see(b,white,q(0,0),q(0,-thick),q(deep,-thick),q(deep,.05),[X(Z),Y(Z),Z+9*s])}
  for(let k=-2;k<=2;k++){const Z=mid+k*step,x=X(Z)-1,y0=ceiling(x,Z)+lip-.1,y1=Y(Z)+.05;if(y1<y0)continue;for(const o of [-.55,.55])b.leaf(white,[x+o,y0,Z-.7],[x+o,y0,Z+.7],[x+o,y1,Z+1.5],[x+o,y1,Z-1.5]);for(const s of [-1,1])b.leaf(white,[x-.55,y0,Z+.7*s],[x+.55,y0,Z+.7*s],[x+.55,y1,Z+1.5*s],[x-.55,y1,Z+1.5*s])}
 }
 return lamps
}
export const burning=(l:readonly Light[]):Burning[]=>l.map(q=>({at:q.at,aim:q.aim,size:q.size*1.2,colour:[.90,.95,1],halo:2.8,power:q.power*2.3,glare:4.6}))
