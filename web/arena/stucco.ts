// Lime stucco under a hot sun, and what goes with it: walls that have bleached, blotched and been patched,
// barrel tiles laid one by one, iron before the windows, bougainvillea that nobody dares to cut.
import * as T from 'three'
import type {Body,P3} from './body'
import {hip,type Face} from './joinery'
import {lot,washed} from './lived'
import {habit,paint} from './surfaces'

const {sin,cos,PI,min,max,round,floor}=Math
type M=T.Material
export type Tone=(u:number,v:number)=>P3
// How a wall between v0 and v1 has aged at a spot: damp at the foot, dark under the eaves, bleached between.
export const weathered=(seed:number,v0:number,v1:number,shade=.9,damp=1):Tone=>(u,v)=>{
 const n=.5+.27*sin(u*.47+seed+1.6*sin(v*.31+seed*2))+.23*sin(v*.71-u*.33+seed*3),d=damp*max(0,1-(v-v0)/(1.1+.9*n)),e=max(0,1-(v1-v)/shade),t=.86+.15*n-.20*d-.26*e,w=.45+.55*n-.5*d
 return [t,t*(.978+.022*w)+.004*d,t*(.925+.075*w)]
}
// A wall whose corners each have a colour of their own.
export function coat(f:Face,m:M,u0:number,u1:number,v0:number,v1:number,tone:Tone,low:boolean,o=0){
 const {b}=f,n=max(1,round((u1-u0)/(low?6:1.6))),V=[v0,...(low?[v0+1.2,v1-.9]:[v0+.5,v0+1.4,...Array.from({length:floor((v1-v0)/2.2)},(_,i)=>v0+2.4+i*2.2),v1-.9,v1-.3]),v1].filter((v,i,a)=>!i||i===a.length-1||v>a[i-1]+.1&&v<v1-.1).sort((a,c)=>a-c),l=f.way(1,0),z=f.way(0,0,1),U=(i:number)=>u0+(u1-u0)*i/n
 b.wall(m,f.yaw,f.at(u0,v0,o),f.at(u1,v0,o),f.y+v0,f.y+v1,l)
 for(let i=0;i<n;i++)for(let j=1;j<V.length;j++){const p=[[U(i),V[j-1]],[U(i+1),V[j-1]],[U(i+1),V[j]],[U(i),V[j]]],[A,B,C,D]=p.map(([u,v])=>f.at(u,v,o)),[x,y,t,q]=p.map(([u,v])=>tone(u,v));b.tri(m,A,B,C,l,z,z,z,[x,y,t]);b.tri(m,A,C,D,l,z,z,z,[x,t,q])}
}
// The four walls of a house or a tower, u from -w to w, o from back to front.
export function shell(f:Face,m:M,u0:number,u1:number,v0:number,v1:number,o0:number,o1:number,seed:number,low:boolean,skip=''){
 const t=(i:number)=>weathered(seed+i*2.7,v0,v1),d=(o1-o0)/2,w=(u1-u0)/2,mid=f.turned((u0+u1)/2,0,(o0+o1)/2,0);[['f',0,w,d],['r',PI/2,d,w],['k',PI,w,d],['l',-PI/2,d,w]].forEach(([k,a,h,out],i)=>{if(!skip.includes(k as string))coat(mid.turned(0,0,0,a as number),m,-(h as number),h as number,v0,v1,t(i),low||k==='k',out as number)})
}
// Where the coat has come off: brick and lime under it, with an edge like a map.
export function patch(f:Face,u:number,v:number,r:number,s:number,o=.014){
 const {b}=f,n=9,q=(i:number,k:number)=>{const a=2*PI*i/n,R=r*k*(.55+.6*lot([i%n,s,7]));return f.at(u+R*1.3*cos(a),v+R*sin(a),o+(k<1?.004:0))},z=f.way(0,0,1),l=f.way(1,0),c:P3=[1,1,1],e:P3=[.78,.74,.68]
 for(let i=0;i<n;i++)b.tri(paint('render',0xc4b595),f.at(u,v,o),q(i,1),q(i+1,1),l,z,z,z,[c,e,e]);if(r>.5)for(let i=0;i<n;i++)b.tri(paint('brick',0xb27d5f),f.at(u,v,o+.004),q(i,.55),q(i+1,.55),l,z,z,z);b.drip(f.yaw,f.at(u+r*.3,v-r*.5),.2+.3*r,1.2+r,.55)
}
// Barrel tiles: a cover over every joint, each tile a little different, the lowest row like a scalloped hem.
// Corners as in courses(). On Performance the courses do.
export function barrels(b:Body,paints:readonly M[],a:P3,c:P3,d:P3,e:P3,wide=.46,long=.62){
 const L=(p:P3,q:P3,t:number):P3=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t],size=(p:P3,q:P3)=>Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]),w=size(a,c),h=size(L(a,c,.5),L(e,d,.5)),n=max(1,round(h/long)),u:P3=[(c[0]-a[0])/w,(c[1]-a[1])/w,(c[2]-a[2])/w],v:P3=[e[0]-a[0],e[1]-a[1],e[2]-a[2]]
 let N:P3=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const s=Math.hypot(...N)||1;N=[N[0]/s,N[1]/s,N[2]/s];const up=(p:P3,k:number,x=0):P3=>[p[0]+N[0]*k+u[0]*x,p[1]+N[1]*k+u[1]*x,p[2]+N[2]*k+u[2]*x],k=v[0]*u[0]+v[1]*u[1]+v[2]*u[2],V:P3=[v[0]-u[0]*k,v[1]-u[1]*k,v[2]-u[2]*k]
 // Where the slope is cut by a hip the tiles stand in the same rows as below: x is measured along the eave.
 const x0=(t:number)=>k*t,x1=(t:number)=>{const q:P3=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],K=q[0]*u[0]+q[1]*u[1]+q[2]*u[2];return w+(K-w)*t},at=(x:number,t:number):P3=>[a[0]+u[0]*x+V[0]*t,a[1]+u[1]*x+V[1]*t,a[2]+u[2]*x+V[2]*t],r=wide*.36
 b.quad(paints[0],up(a,.0),up(c,.0),up(d,.0),up(e,.0),u)
 for(let i=0;i<n;i++){const t0=i/n,t1=min(1,(i+1.12)/n),m0=max(x0(t0),x0(t1)),m1=min(x1(t0),x1(t1))
  for(let j=Math.ceil((m0+.1)/wide);j*wide<m1-.05;j++){const x=j*wide,q=lot([i,j,w]),old=.5+.5*sin(j*.21+i*.34+w)+.35*sin(j*.07-i*.6),t=(.70+.42*q)*(old<.25?.84:1),m=paints[floor((q*7.3+old*1.4+2)%1*paints.length)],A=at(x,t0),B=at(x,t1)
   const hue:P3=q>.965?[.52,.55,.5]:old<.1?[t*.86,t*.93,t*.88]:[t,t*(.97+.05*q),t*(.94+.08*q)]
   washed(b,hue,()=>{b.quad(m,up(A,.02,-r),up(A,.15,-r*.15),up(B,.10,-r*.15),up(B,.0,-r),V);b.quad(m,up(A,.15,-r*.15),up(A,.03,r),up(B,.0,r),up(B,.10,-r*.15),V)})
   if(!i)washed(b,[.42,.4,.4],()=>b.tri(m,up(A,.01,-r),up(A,.01,r),up(A,.15,-r*.15),u))}}
}
// A hipped roof of barrel tiles. The back is not seen by anybody and keeps its plain courses.
export function crown(f:Face,o:{u0:number,u1:number,o0:number,o1:number,v:number,rise:number,tiles:readonly M[],trim:M,under?:M,step:number},low:boolean){
 hip(f,low?o:{...o,step:2.4});if(low)return
 const {b}=f,{u0,u1,o0,o1}=o,q=min(u1-u0,o1-o0)/2-.04,v=o.v+.05,t=o.v+o.rise+.06,e=.07,A=(u:number,z:number,h:number)=>f.at(u,h,z)
 barrels(b,o.tiles,A(u0,o1+e,v),A(u1,o1+e,v),A(u1-q,o1+e-q,t),A(u0+q,o1+e-q,t));for(const s of [-1,1]){const u=s>0?u1+e:u0-e,i=u-s*q,[a,c]=s>0?[o1,o0]:[o0,o1],k=s>0?-q:q;barrels(b,o.tiles,A(u,a,v),A(u,c,v),A(i,c-k,t),A(i,a+k,t),.52,.7)}
}
// A grille of wrought iron that bellies out over the sill.
export function grille(f:Face,u:number,v:number,w:number,h:number,low:boolean){
 const {b}=f,I=paint('steel',0x22302b),W=w/2+.14,n=low?3:7,y0=v-.12,y1=v+h+.12
 for(let i=0;i<=n;i++){const x=u-W+2*W*i/n;if(low)b.bar(I,f.at(x,y0,.3),f.at(x,y1,.2),.05,.05,false);else b.pipe(I,[f.at(x,y1,.06),f.at(x,y1-.1,.22),f.at(x,y0+h*.42,.24),f.at(x,y0+h*.18,.44),f.at(x,y0,.36),f.at(x,y0,.06)],.018,3)}
 for(const [y,o] of low?[[y0,.32],[y1,.22]]:[[y0,.36],[y0+h*.42,.25],[y0+h*.72,.24],[y1-.1,.23]])b.bar(I,f.at(u-W,y,o),f.at(u+W,y,o),.035,.035,false)
}
const blooms=[0xa3205f,0x8a1a50,0xb83a78,0x6f1642,0xc2558c],leaves=[0x3b5a2a,0x486c33,0x2c4622]
// Bougainvillea: green wood at the foot, a cloud of colour where it reaches the sun, some of it blown over
// the edge. The leaves that lie deep are dark. On Performance fewer and larger ones make the same cloud.
export function climber(f:Face,u0:number,u1:number,v0:number,v1:number,seed:number,clear:(u:number,v:number)=>boolean=()=>true){
 const {b}=f,low=habit.low,n=round((u1-u0)*(v1-v0)*(low?5.5:21)),mid=(u0+u1)/2;for(let i=0;i<n;i++){
  const r=(k:number)=>lot([seed,i,k]),y=r(2)**.9,wide=(u1-u0)/2*(.55+.5*sin(PI*min(1,y*1.15))+.22*sin(y*9+seed)),u=mid+wide*(r(1)+r(9)-1)*1.05+.35*sin(y*5+seed),v=v0+(v1-v0)*y*(1+.1*sin(u*3+seed));if(!clear(u,v))continue
  const top=sin(u*2.1+v*1.3+seed)*.22+y,bloom=top>.42&&r(7)>.16,deep=r(5),s=(low?.17:.10)+(low?.19:.13)*r(3),a=6.28*r(4),o=.05+(.12+.3*sin(PI*min(1,y)))*deep,t=(.5+.62*deep)*(.85+.3*r(6)),c=sin(a),d=cos(a),lean=.6*(r(8)-.5),q=(x:number,z:number):P3=>f.at(u+s*(x*d-z*c),v+s*(x*c+z*d),o+s*(x*lean+.35*z))
  washed(b,[t,t,t],()=>b.quad(paint('canvas',bloom?blooms[floor(r(10)*blooms.length)]:leaves[i%3]),q(-1,-.7),q(.9,-.8),q(1,.8),q(-.7,.9)))
 }
}
