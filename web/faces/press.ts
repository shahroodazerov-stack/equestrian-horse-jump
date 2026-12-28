// A chin strap that is done up lies in the cheek and not on it. On every photograph the skin gives way under it and stands up on both sides, on
// a round cheek more than on a lean one, on the bone of the jaw and at the temple hardly at all. The straps of the game were
// laid round the head without touching it, and that alone said that nobody is in there. So strap and skin go in together, once, when
// the rider is loaded (web/rider.ts). What grows on the skin goes with it.
import type * as T from 'three'
const {abs,floor,max,min,sqrt}=Math
// Math.hypot minds numbers of any size, which costs ten times as much, and these are all a few centimetres.
const hypot=(a:number,b:number,c:number)=>sqrt(a*a+b*b+c*c)
const smooth=(a:number,b:number,x:number)=>{const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
// How deep the strap lies in the softest cheek, how high the skin stands beside it, and how far from its edge that is and ends, in metres.
const DEEP=.0021,RISE=.0011,BESIDE=.0052,ENDS=.0170,CELL=.009
// The strap counts up to ENDS along the skin and .006 off it.
const REACH=.0181
// 0 at the temple and before the ear, where bone is, 1 in the cheek. x forward and y up from between the eyes, z to the side.
export const softness=(x:number,y:number,z:number)=>smooth(-.012,-.045,y)*(1-.45*smooth(-.088,-.112,y))*smooth(.020,.040,abs(z))*(1-.35*smooth(-.075,-.100,x))
// How the skin goes at `d` metres from the edge of the strap.
export const dent=(d:number)=>-DEEP*(1-smooth(0,BESIDE*.75,d))+RISE*smooth(BESIDE*.45,BESIDE*1.15,d)*(1-smooth(BESIDE*1.15,ENDS,d))

type G=T.BufferGeometry
type P3=readonly [number,number,number]
// Which corners lie near a place, in cells. The number of a cell has room for eight metres each way.
const cell=(a:number,b:number,c:number)=>((a+1024)*2048+b+1024)*2048+c+1024
const grid=(p:T.BufferAttribute|T.InterleavedBufferAttribute,all:Iterable<number>)=>{
 const cells=new Map<number,number[]>();for(const i of all){const k=cell(floor(p.getX(i)/CELL),floor(p.getY(i)/CELL),floor(p.getZ(i)/CELL)),c=cells.get(k);if(c)c.push(i);else cells.set(k,[i])}
 return (x:number,y:number,z:number,far:number,tell:(i:number)=>void)=>{
  const [a,b,c]=[floor((x-far)/CELL),floor((y-far)/CELL),floor((z-far)/CELL)],[u,v,w]=[floor((x+far)/CELL),floor((y+far)/CELL),floor((z+far)/CELL)]
  for(let i=a;i<=u;i++)for(let j=b;j<=v;j++)for(let k=c;k<=w;k++){const here=cells.get(cell(i,j,k));if(here)for(const e of here)tell(e)}
 }
}
// skin, what grows on it, and the parts that hold the straps and their buckle. face: the place between the eyes. Gives back how far the deepest point went in.
export function pressCheeks(skin:G,strand:G|undefined,hide:G,hard:G|undefined,face:P3){
 const p=skin.attributes.position,n=skin.attributes.normal,h=hide.attributes.position,c=hide.attributes.color,of=(q:typeof p,i:number)=>[q.getX(i)-face[0],q.getY(i)-face[1],q.getZ(i)] as const
 // The straps of the head are sewn leather above the shoulders. Glove and rein are in the same part.
 const strap:number[]=[],near:number[]=[];for(let i=0;i<h.count;i++)if(c.getW(i)>.6&&hypot(...of(h,i))<.20&&h.getY(i)>face[1]-.14)strap.push(i)
 if(strap.length<50)return 0
 const at=grid(h,strap),went=new Float32Array(p.count),out=new Float32Array(3*p.count);let most=0
 for(let i=0;i<p.count;i++){
  const [x,y,z]=of(p,i);if(hypot(x,y,z)>.155)continue
  const soft=softness(x,y,z),nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i);if(soft<.01||nz*z<0)continue;near.push(i)
  // Across the skin and away from it: what stands off by a hand, as the end that hangs, does not press.
  const px=p.getX(i),py=p.getY(i),pz=p.getZ(i);let d=1;at(px,py,pz,REACH,k=>{const a=h.getX(k)-px,b=h.getY(k)-py,e=h.getZ(k)-pz,up=a*nx+b*ny+e*nz;if(up>-.004&&up<.006)d=min(d,hypot(a-up*nx,b-up*ny,e-up*nz))})
  // The corners of a strap stand up to three millimetres apart.
  if(d<ENDS)went[i]=soft*dent(max(0,d-.0013))
 }
 // The skin has no steps: every corner takes half of what the ones round it do.
 const x=skin.index!,round=new Map<number,Set<number>>();for(const i of near)round.set(i,new Set());for(let f=0;f<x.count;f+=3)for(let a=0;a<3;a++){const s=round.get(x.getX(f+a));if(s)for(let b=1;b<3;b++)s.add(x.getX(f+(a+b)%3))}
 // Corners of one place in two pieces of the picture go together, or the seam opens.
 const twins=new Map<string,number[]>();for(const i of near){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*1e5)).join();const t=twins.get(k);if(t)t.push(i);else twins.set(k,[i])}
 const even=()=>{for(const t of twins.values())if(t.length>1){const m=t.reduce((s,i)=>s+went[i],0)/t.length;for(const i of t)went[i]=m}}
 even();const was=went.slice();for(const [i,s] of round){let m=0;for(const k of s)m+=was[k];went[i]=.5*was[i]+.5*m/max(1,s.size)};even()
 const flat=facing(skin,round);for(const i of near){const w=went[i];if(!w)continue;most=min(most,w);out.set([n.getX(i)*w,n.getY(i)*w,n.getZ(i)*w],3*i)}
 // A hair asks the corner that it grows from.
 const place=new Map(near.map(i=>[i,[p.getX(i),p.getY(i),p.getZ(i)]])),skinAt=grid(p,near)
 if(strand){const s=strand.attributes.position;for(let k=0;k<s.count;k++){
  if(hypot(...of(s,k))>.155)continue;const x=s.getX(k),y=s.getY(k),z=s.getZ(k);let d=.007,i=-1;skinAt(x,y,z,d,e=>{const q=place.get(e)!,l=hypot(q[0]-x,q[1]-y,q[2]-z);if(l<d){d=l;i=e}})
  if(i>=0&&went[i])s.setXYZ(k,x+out[3*i],y+out[3*i+1],z+out[3*i+2])}
  s.needsUpdate=true}
 // Strap, buckle and what hangs on them go together: by the same over the whole width, where the cheek is that lies below. Asked in knots eight
 // millimetres apart, and between those it is even, or a buckle bends.
 const KNOT=.008,knots=new Map<number,readonly [number,number,number]>(),knot=(a:number,b:number,c:number)=>{
  const k=cell(a,b,c),had=knots.get(k);if(had)return had
  const x=a*KNOT,y=b*KNOT,z=c*KNOT;let least=1,u=0,v=0,w=0;skinAt(x,y,z,.024,i=>{const q=place.get(i)!,d=hypot(q[0]-x,q[1]-y,q[2]-z);least=min(least,d);if(d<.024){const t=Math.exp(-d*d/4.9e-5);u+=t*n.getX(i);v+=t*n.getY(i);w+=t*n.getZ(i)}})
  const l=hypot(u,v,w),m=l&&-DEEP*.86*softness(x-face[0],y-face[1],z)*(1-smooth(.012,.024,least))/l,o=[u*m,v*m,w*m] as const;knots.set(k,o);return o}
 const carry=(g:G,which:Iterable<number>)=>{const q=g.attributes.position;for(const i of which){
  const c=[q.getX(i),q.getY(i),q.getZ(i)],[x,y,z]=c,a=floor(x/KNOT),b=floor(y/KNOT),d=floor(z/KNOT),u=x/KNOT-a,v=y/KNOT-b,w=z/KNOT-d
  for(let k=0;k<8;k++){const i=k&1,j=k>>1&1,l=k>>2,o=knot(a+i,b+j,d+l),m=(i?u:1-u)*(j?v:1-v)*(l?w:1-w);c[0]+=m*o[0];c[1]+=m*o[1];c[2]+=m*o[2]}
  q.setXYZ(i,c[0],c[1],c[2])}q.needsUpdate=true}
 carry(hide,strap);if(hard)carry(hard,function*(){const q=hard.attributes.position;for(let i=0;i<q.count;i++)if(hypot(...of(q,i))<.20&&q.getY(i)<face[1]-.01&&q.getY(i)>face[1]-.14)yield i}())
 for(const i of near)if(went[i])p.setXYZ(i,p.getX(i)+out[3*i],p.getY(i)+out[3*i+1],p.getZ(i)+out[3*i+2])
 // The light turns by as much as the surface has.
 const now=facing(skin,round);for(const t of twins.values()){const a=[0,0,0];for(const i of t){const f=flat.get(i)!,g=now.get(i)!;for(let k=0;k<3;k++)a[k]+=g[k]-f[k]}
  for(const i of t){const v=[n.getX(i)+a[0]/t.length,n.getY(i)+a[1]/t.length,n.getZ(i)+a[2]/t.length],l=1/hypot(v[0],v[1],v[2]);n.setXYZ(i,v[0]*l,v[1]*l,v[2]*l)}}
 p.needsUpdate=n.needsUpdate=true
 return -most
}
// Which way the faces round each corner look, together.
function facing(g:G,round:Map<number,unknown>){
 const p=g.attributes.position,x=g.index!,sum=new Map<number,number[]>();for(const i of round.keys())sum.set(i,[0,0,0])
 for(let f=0;f<x.count;f+=3){
  const [a,b,c]=[x.getX(f),x.getX(f+1),x.getX(f+2)];if(!sum.has(a)&&!sum.has(b)&&!sum.has(c))continue
  const u=[p.getX(b)-p.getX(a),p.getY(b)-p.getY(a),p.getZ(b)-p.getZ(a)],v=[p.getX(c)-p.getX(a),p.getY(c)-p.getY(a),p.getZ(c)-p.getZ(a)],m=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]
  for(const i of [a,b,c]){const s=sum.get(i);if(s)for(let k=0;k<3;k++)s[k]+=m[k]}
 }
 for(const s of sum.values()){const l=1/(hypot(s[0],s[1],s[2])||1);for(let k=0;k<3;k++)s[k]*=l}
 return sum
}
