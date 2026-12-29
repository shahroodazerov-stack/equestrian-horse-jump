// The hands of the nearest public. The bodies come with the fingers of a dummy: spread like a fan and thin at the
// ends, and when somebody claps they are claws. There are bones for all four fingers together only, so nobody can
// close them in a pose. They are closed here once, when the shapes arrive: each finger is turned at its knuckle
// towards the two in the middle, and made a little fuller. Nothing is downloaded for it.
import {unit,type Shape} from './crowd-pack'
import {kept} from '../engine/kept'

const {abs,hypot,max,min,round}=Math,dot=(a:number[],b:number[])=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
// How much of the angle to the middle fingers is taken away, and how much fuller a finger gets.
export const closing=.80,fuller=1.13
type Finger={root:number[],along:number[],points:number[]}
const heaviest=(s:Shape,i:number)=>{let b=0;for(let e=1;e<3;e++)if(s.skin[i*8+4+e]>s.skin[i*8+4+b])b=e;return s.skin[i*8+b]}
// The four fingers of one hand, found by what hangs together beyond the first joint. One place of the surface can
// have several corners, and they are taken together. `points` are places, not corners.
export function fingers(s:Shape,side:number):Finger[]{
 const {point,full,skin}=s;let n=0;for(const p of point)if(p>=n)n=p+1
 const up=Int32Array.from({length:n},(_,i)=>i),root=(i:number)=>{while(up[i]!==i)i=up[i]=up[up[i]];return i},at=new Int32Array(n).fill(-1),tip=new Uint8Array(n),first=new Uint8Array(n)
 for(let i=0;i<s.n;i++){const p=point[i];at[p]=i;if(skin[i*8+3]!==1)continue;const b=heaviest(s,i);if(b===16+side)tip[p]=1;else if(b===14+side)first[p]=1}
 for(let i=0;i<full.length;i+=3){const a=point[full[i]],b=point[full[i+1]],c=point[full[i+2]];if(tip[b]){if(tip[a])up[root(a)]=root(b);if(tip[c])up[root(b)]=root(c)}else if(tip[c]&&tip[a])up[root(c)]=root(a)}
 const parts=new Map<number,number[]>();for(let p=0;p<n;p++)if(tip[p]){const r=root(p),l=parts.get(r);if(l)l.push(p);else parts.set(r,[p])}
 const four=[...parts.values()].sort((a,b)=>b.length-a.length).slice(0,4);if(four.length<4||four[3].length<3)return []
 const place=(p:number)=>[0,1,2].map(e=>s.position[at[p]*4+e]/unit),knuckle=[0,1,2].map(e=>s.joints[(14+side)*3+e]),joint=[0,1,2].map(e=>s.joints[(16+side)*3+e]),wrist=[0,1,2].map(e=>s.joints[(12+side)*3+e])
 const ahead=joint.map((x,e)=>x-wrist[e]),l=hypot(...ahead)
 const out=four.map(points=>{
  // The line of a finger: from the middle of its nearer half to that of the further one.
  const reach=points.map(p=>place(p).reduce((t,x,e)=>t+(x-wrist[e])*ahead[e]/l,0)),half=(max(...reach)+min(...reach))/2,mean=(far:boolean)=>{const q=points.filter((_,i)=>reach[i]>half===far);return [0,1,2].map(e=>q.reduce((t,p)=>t+place(p)[e],0)/q.length)}
  const a=mean(false),b=mean(true),d=b.map((x,e)=>x-a[e]),m=hypot(...d),along=d.map(x=>x/m)
  // Back along that line to the row of knuckles.
  const back=dot(a.map((x,e)=>x-knuckle[e]),along);return {root:a.map((x,e)=>x-back*along[e]),along,points:[...points]}
 })
 // The first joint of each finger is what hangs on to it, one triangle after the other, down to the palm.
 const own=new Int8Array(n).fill(-1),still:number[]=[];four.forEach((q,i)=>{for(const p of q)own[p]=i})
 for(let i=0;i<full.length;i+=3){const a=point[full[i]],b=point[full[i+1]],c=point[full[i+2]];if((tip[a]||first[a])&&(tip[b]||first[b])&&(tip[c]||first[c]))still.push(a,b,c)}
 for(let ring=0;ring<8;ring++){
  const add:number[]=[];for(let i=0;i<still.length;i+=3)for(let k=0;k<3;k++){const p=still[i+k],q=still[i+(k+1)%3];if(own[p]<0&&own[q]>=0)add.push(p,own[q]);else if(own[q]<0&&own[p]>=0)add.push(q,own[p])}
  if(!add.length)break;for(let i=0;i<add.length;i+=2)if(own[add[i]]<0){own[add[i]]=add[i+1];out[add[i+1]].points.push(add[i])}
 }
 // Three points at a tip are no direction. All of a finger together are, so the line is laid through everybody it has.
 for(const f of out){
  const q=f.points.map(place);let a=0,b=0,c=0;for(const p of q){a+=p[0];b+=p[1];c+=p[2]}a/=q.length;b/=q.length;c/=q.length
  // How the points are spread, as a table of six numbers: its longest axis is the finger.
  let xx=0,xy=0,xz=0,yy=0,yz=0,zz=0;for(const p of q){const x=p[0]-a,y=p[1]-b,z=p[2]-c;xx+=x*x;xy+=x*y;xz+=x*z;yy+=y*y;yz+=y*z;zz+=z*z}
  let [u,v,w]=f.along;for(let k=0;k<12;k++){const x=xx*u+xy*v+xz*w,y=xy*u+yy*v+yz*w,z=xz*u+yz*v+zz*w,l=hypot(x,y,z);u=x/l;v=y/l;w=z/l}
  const back=(a-knuckle[0])*u+(b-knuckle[1])*v+(c-knuckle[2])*w;f.along=[u,v,w];f.root=[a-back*u,b-back*v,c-back*w]
 }
 return out
}
const done=new WeakSet<Shape>()
export function closed(s:Shape,how=closing,name?:string){
 if(done.has(s))return;done.add(s)
 const {at,to}=name?kept('hands '+name+' '+how,()=>moved(s,how)):moved(s,how)
 for(let i=0;i<at.length;i++)for(let e=0;e<3;e++)s.position[at[i]*4+e]=to[3*i+e]
}
// Which corners go, and where to.
function moved(s:Shape,how:number){
 const {position:P,point,skin}=s,at:number[]=[],to_:number[]=[]
 for(const side of [0,1]){
  const four=fingers(s,side);if(!four.length)continue
  // In the order of the row, so that the two in the middle can be told from the outer ones.
  const from=four[0].root,off=(f:Finger)=>f.root.map((x,e)=>x-from[e]),across=off(four.reduce((a,b)=>hypot(...off(b))>hypot(...off(a))?b:a))
  four.sort((a,b)=>dot(off(a),across)-dot(off(b),across))
  const mid=four[1].along.map((x,e)=>x+four[2].along[e]),l=hypot(...mid),to=mid.map(x=>x/l),whose=new Map<number,number>()
  // Each finger's way from its own direction to the common one, bent in one plane at the knuckle.
  const goals=four.map((f,i)=>{const g=f.along.map((x,e)=>x+(to[e]-x)*how),n=hypot(...g);if(dot(f.along,to)>.6)for(const p of f.points)whose.set(p,i);return g.map(x=>x/n)})
  for(let i=0;i<s.n;i++){
   if(skin[i*8+3]!==1)continue
   const own=whose.get(point[i]);if(own===undefined)continue
   const {root:[a,b,c],along:[u,v,w]}=four[own],[U,V,W]=goals[own],x=P[i*4]/unit-a,y=P[i*4+1]/unit-b,z=P[i*4+2]/unit-c,t=x*u+y*v+z*w,k=min(1,max(0,t/.018)),full=1+(fuller-1)*k
   at.push(i);to_.push(round((a+t*(u+(U-u)*k)+(x-t*u)*full)*unit),round((b+t*(v+(V-v)*k)+(y-t*v)*full)*unit),round((c+t*(w+(W-w)*k)+(z-t*w)*full)*unit))
  }
 }
 return {at:Uint32Array.from(at),to:Int16Array.from(to_)}
}
// How far apart the tips of two neighbours are, as a share of the distance between their knuckles: 1 is parallel.
export function spread(s:Shape,side:number){
 const four=fingers(s,side),gap=(a:number[],b:number[])=>hypot(...a.map((x,e)=>x-b[e])),tip=(f:Finger)=>f.root.map((x,e)=>x+.06*f.along[e])
 if(!four.length)return NaN
 let far=0,a=0,b=1;for(let i=0;i<4;i++)for(let k=i+1;k<4;k++){const g=gap(four[i].root,four[k].root);if(g>far){far=g;a=i;b=k}}
 return abs(gap(tip(four[a]),tip(four[b])))/far
}
