// What all rails of the ring are cut from: poles, boards without the faces nobody sees,
// and the row of posts that was set out by eye. Local frame of a side: x along the rail,
// z towards the ring, the ring begins at z=-.056.
import type {Craft,Mat,P3} from './fences-craft'
import type {Row} from './rail-table'

const {PI,sin,cos,hypot,max,min,round,abs}=Math
export type Run={
 k:Craft,row:Row,site:number,side:number,low:boolean,age:number
 // From where to where, and whether another post stands at that end already.
 a:number,b:number,shutA:boolean,shutB:boolean
 // Which ends are corners of the ring. The others stand at the gate.
 corner?:readonly [boolean,boolean]
 r:()=>number
 // Finer work where a rider comes within arm's length of it.
 at:(x:number)=>boolean
 // Clipped green from x0 to x1: middle in z, foot, height, breadth.
 green:(x0:number,x1:number,z:number,y:number,h:number,w:number)=>void
}
const sub=(a:P3,b:P3):P3=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a:P3,b:P3):P3=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=(a:P3):P3=>{const l=hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l]}
// A round thing through the points, n sides, closed at the ends if somebody can see them.
export function limb(k:Craft,m:Mat,p:readonly P3[],r:number|((t:number)=>number),n=6,caps=false){
 const R=typeof r==='number'?()=>r:r,pos:number[]=[],nor:number[]=[],idx:number[]=[],ends:[number,number,P3][]=[],last=p.length-1;let u:P3|undefined
 p.forEach((o,i)=>{
  const d=unit(sub(p[min(last,i+1)],p[max(0,i-1)])),q=u?u[0]*d[0]+u[1]*d[1]+u[2]*d[2]:0
  u=unit(u?[u[0]-q*d[0],u[1]-q*d[1],u[2]-q*d[2]]:cross(d,abs(d[1])>.9?[1,0,0]:[0,1,0]));const v=cross(d,u),w=R(i/last)
  for(let j=0;j<n;j++){const a=2*PI*(j+.5)/n,c=cos(a),s=sin(a),N:P3=[u[0]*c+v[0]*s,u[1]*c+v[1]*s,u[2]*c+v[2]*s];pos.push(o[0]+N[0]*w,o[1]+N[1]*w,o[2]+N[2]*w);nor.push(...N)}
  if(i)for(let j=0;j<n;j++){const a=(i-1)*n+j,b=(i-1)*n+(j+1)%n;idx.push(a,b,b+n,a,b+n,a+n)}
  if(caps&&(i===0||i===last)){const e=i?1:-1;ends.push([e,pos.length/3-n,[d[0]*e,d[1]*e,d[2]*e]])}
 })
 for(const [e,from,N] of ends){const o=pos.length/3;for(let j=0;j<n;j++){pos.push(pos[3*(from+j)],pos[3*(from+j)+1],pos[3*(from+j)+2]);nor.push(...N)}for(let j=1;j<n-1;j++)e>0?idx.push(o,o+j,o+j+1):idx.push(o,o+j+1,o+j)}
 k.raw(m,pos,nor,idx)
}
export const stick=(k:Craft,m:Mat,a:P3,b:P3,r:number,n=5,r2=r,caps=false)=>limb(k,m,[a,b],t=>r+(r2-r)*t,n,caps)
export type Turned={rx?:number,ry?:number,rz?:number,b?:number}
// A board. Far off it has no eased edges and no faces that nobody sees: k back, b bottom,
// t top, l and r the ends. Near the gate it is a real board.
export function slab(k:Craft,m:Mat,x:number,y:number,z:number,w:number,h:number,d:number,skip='',o:Turned={}){
 if(k.fine>=.6&&min(w,h,d)>.012){k.box(m,x,y,z,w,h,d,o);return}
 const X=w/2,Y=h/2,Z=d/2,pos:number[]=[],nor:number[]=[],idx:number[]=[]
 const face=(n:P3,...c:P3[])=>{const q=pos.length/3;for(const p of c){pos.push(...p);nor.push(...n)}idx.push(q,q+1,q+2,q,q+2,q+3)}
 face([0,0,1],[-X,-Y,Z],[X,-Y,Z],[X,Y,Z],[-X,Y,Z])
 if(!skip.includes('k'))face([0,0,-1],[X,-Y,-Z],[-X,-Y,-Z],[-X,Y,-Z],[X,Y,-Z])
 if(!skip.includes('t'))face([0,1,0],[-X,Y,Z],[X,Y,Z],[X,Y,-Z],[-X,Y,-Z])
 if(!skip.includes('b'))face([0,-1,0],[-X,-Y,-Z],[X,-Y,-Z],[X,-Y,Z],[-X,-Y,Z])
 if(!skip.includes('r'))face([1,0,0],[X,-Y,Z],[X,-Y,-Z],[X,Y,-Z],[X,Y,Z])
 if(!skip.includes('l'))face([-1,0,0],[-X,-Y,-Z],[-X,-Y,Z],[-X,Y,Z],[-X,Y,-Z])
 k.in(x,y,z,()=>k.raw(m,pos,nor,idx),o)
}
// Four slopes on a post throw the rain off.
export function hat(k:Craft,m:Mat,x:number,y:number,z:number,w:number,rise=w*.34){
 const pos:number[]=[],nor:number[]=[],q=w/2,l=hypot(q,rise),A:P3[]=[[-q,0,q],[q,0,q],[q,0,-q],[-q,0,-q]]
 for(let j=0;j<4;j++){const a=A[j],b=A[(j+1)%4],n:P3=[[0,q/l,rise/l],[rise/l,q/l,0],[0,q/l,-rise/l],[-rise/l,q/l,0]][j] as P3;pos.push(...a,...b,0,rise,0);nor.push(...n,...n,...n)}
 k.in(x,y,z,()=>k.raw(m,pos,nor,Array.from({length:12},(_,i)=>i)))
}
// A flat bar or a rod bent in the plane of the rail, as cheap as it can be seen from.
export const bent=(k:Craft,m:Mat,pts:readonly [number,number][],z:number,r:number,n=4)=>limb(k,m,pts.map(([x,y])=>[x,y,z] as P3),r,n)
// Posts stand where the man with the hammer paced them out. The two ends are given.
export function paced(r:Run,pitch:number,loose=.05){
 const n=max(1,round((r.b-r.a)/pitch)),w=(r.b-r.a)/n,xs=[r.a];for(let i=1;i<n;i++)xs.push(r.a+i*w+(r.r()-.5)*2*loose*w);xs.push(r.b);return xs
}
// Every post but those that another side or the gate has set already.
export const posts=(r:Run,xs:number[],fn:(x:number,i:number,end:boolean)=>void)=>xs.forEach((x,i)=>{if(i===0&&r.shutA||i===xs.length-1&&r.shutB)return;r.at(x);fn(x,i,i===0||i===xs.length-1)})
export const between=(r:Run,xs:number[],fn:(a:number,b:number,i:number)=>void)=>{for(let i=1;i<xs.length;i++){r.at((xs[i-1]+xs[i])/2);fn(xs[i-1],xs[i],i-1)}}
// Things that come in lengths and are set one after the other.
export const lengths=(r:Run,from:number,to:number,gap:(i:number)=>number,fn:(a:number,b:number,i:number)=>void)=>{
 const L=r.b-r.a,list:number[]=[];let sum=0;while(sum<L-(from+to)/2*.5){const v=from+(to-from)*r.r();list.push(v);sum+=v}
 let x=r.a;list.forEach((v,i)=>{const w=v*L/sum,g=gap(i);r.at(x+w/2);fn(x+g/2,x+w-g/2,i);x+=w})
}
// A line that hangs: s lower in the middle than at its ends.
export const slack=(a:P3,b:P3,s:number,n=4):P3[]=>Array.from({length:n+1},(_,i)=>{const t=i/n;return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-4*s*t*(1-t),a[2]+(b[2]-a[2])*t]})
// Grass that the mower does not reach.
export function tuft(k:Craft,m:Mat,x:number,z:number,w:number,h:number,n:number,r:()=>number){
 const pos:number[]=[],nor:number[]=[];for(let i=0;i<n;i++){const u=x+(r()-.5)*w,e=(r()-.5)*.10,t=h*(.45+.55*r()),b=.006+.006*r(),q=z+(r()-.5)*.05;pos.push(u-b,0,q,u+b,0,q,u+e,t,q+.02*r());nor.push(0,.9,.4,0,.9,.4,0,1,.2)}
 k.raw(m,pos,nor,Array.from({length:3*n},(_,i)=>i))
}
