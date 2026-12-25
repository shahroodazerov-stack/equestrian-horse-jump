// A chin strap that is done up lies in the cheek and not on it. On every photograph the skin gives way under it and stands up on both sides, on
// a round cheek more than on a lean one, on the bone of the jaw and at the temple hardly at all. The straps of the game were
// laid round the head without touching it, and that alone said that nobody is in there. So strap and skin go in together, once, when
// the rider is loaded (web/rider.ts). What grows on the skin goes with it.
import type * as T from 'three'
const {abs,floor,hypot,max,min}=Math
const smooth=(a:number,b:number,x:number)=>{const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
// How deep the strap lies in the softest cheek, how high the skin stands beside it, and how far from its edge that is and ends, in metres.
const DEEP=.0021,RISE=.0011,BESIDE=.0052,ENDS=.0170,CELL=.009
// 0 at the temple and before the ear, where bone is, 1 in the cheek. x forward and y up from between the eyes, z to the side.
export const softness=(x:number,y:number,z:number)=>smooth(-.012,-.045,y)*(1-.45*smooth(-.088,-.112,y))*smooth(.020,.040,abs(z))*(1-.35*smooth(-.075,-.100,x))
// How the skin goes at `d` metres from the edge of the strap.
export const dent=(d:number)=>-DEEP*(1-smooth(0,BESIDE*.75,d))+RISE*smooth(BESIDE*.45,BESIDE*1.15,d)*(1-smooth(BESIDE*1.15,ENDS,d))

type G=T.BufferGeometry
type P3=readonly [number,number,number]
const grid=(p:T.BufferAttribute|T.InterleavedBufferAttribute,all:Iterable<number>)=>{
 const cells=new Map<string,number[]>();for(const i of all){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>floor(v/CELL)).join();const c=cells.get(k);if(c)c.push(i);else cells.set(k,[i])}
 return function*(x:number,y:number,z:number,far:number){const n=Math.ceil(far/CELL),[a,b,c]=[x,y,z].map(v=>floor(v/CELL));for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++)for(let k=-n;k<=n;k++)yield* cells.get(`${a+i},${b+j},${c+k}`)??[]}
}
// skin, what grows on it, and the part that holds the straps. face: the place between the eyes. Gives back how far the deepest point went in.
export function pressCheeks(skin:G,strand:G|undefined,hide:G,face:P3){
 const p=skin.attributes.position,n=skin.attributes.normal,h=hide.attributes.position,c=hide.attributes.color,of=(q:typeof p,i:number)=>[q.getX(i)-face[0],q.getY(i)-face[1],q.getZ(i)] as const
 // The straps of the head are sewn leather above the shoulders. Glove and rein are in the same part.
 const strap:number[]=[],near:number[]=[];for(let i=0;i<h.count;i++)if(c.getW(i)>.6&&hypot(...of(h,i))<.20&&h.getY(i)>face[1]-.14)strap.push(i)
 if(strap.length<50)return 0
 const at=grid(h,strap),went=new Float32Array(p.count),out=new Float32Array(3*p.count);let most=0
 for(let i=0;i<p.count;i++){
  const [x,y,z]=of(p,i);if(hypot(x,y,z)>.155)continue
  const soft=softness(x,y,z),nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i);if(soft<.01||nz*z<0)continue;near.push(i)
  // Across the skin and away from it: what stands off by a hand, as the end that hangs, does not press.
  let d=1;for(const k of at(p.getX(i),p.getY(i),p.getZ(i),ENDS)){const a=h.getX(k)-p.getX(i),b=h.getY(k)-p.getY(i),e=h.getZ(k)-p.getZ(i),up=a*nx+b*ny+e*nz;if(up>-.004&&up<.006)d=min(d,hypot(a-up*nx,b-up*ny,e-up*nz))}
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
 // What lies on the skin asks the corner next to it.
 const skinAt=grid(p,near),place=near.map(i=>[p.getX(i),p.getY(i),p.getZ(i)]),row=new Map(near.map((i,k)=>[i,k])),next=(x:number,y:number,z:number,far:number)=>{let d=far,best=-1;for(const i of skinAt(x,y,z,far)){const q=place[row.get(i)!],e=hypot(q[0]-x,q[1]-y,q[2]-z);if(e<d){d=e;best=i}}return best}
 const carried:[T.BufferAttribute|T.InterleavedBufferAttribute,number,number,boolean][]=[];for(const k of strap){const i=next(h.getX(k),h.getY(k),h.getZ(k),.012);if(i>=0)carried.push([h,k,i,true])}
 if(strand){const s=strand.attributes.position;for(let k=0;k<s.count;k++){if(hypot(...of(s,k))>.155)continue;const i=next(s.getX(k),s.getY(k),s.getZ(k),.007);if(i>=0&&went[i])carried.push([s,k,i,false])}}
 for(const [q,k,i,worn] of carried){
  // The whole width of the strap goes in by the same, where its middle lies.
  let w=went[i];if(worn){const [x,y,z]=[q.getX(k)-face[0],q.getY(k)-face[1],q.getZ(k)];w=-DEEP*.86*softness(x,y,z)}
  q.setXYZ(k,q.getX(k)+n.getX(i)*w,q.getY(k)+n.getY(i)*w,q.getZ(k)+n.getZ(i)*w)}
 for(const i of near)if(went[i])p.setXYZ(i,p.getX(i)+out[3*i],p.getY(i)+out[3*i+1],p.getZ(i)+out[3*i+2])
 // The light turns by as much as the surface has.
 const now=facing(skin,round);for(const t of twins.values()){const a=[0,0,0];for(const i of t){const f=flat.get(i)!,g=now.get(i)!;for(let k=0;k<3;k++)a[k]+=g[k]-f[k]}
  for(const i of t){const v=[n.getX(i)+a[0]/t.length,n.getY(i)+a[1]/t.length,n.getZ(i)+a[2]/t.length],l=1/hypot(v[0],v[1],v[2]);n.setXYZ(i,v[0]*l,v[1]*l,v[2]*l)}}
 p.needsUpdate=n.needsUpdate=h.needsUpdate=true;if(strand)strand.attributes.position.needsUpdate=true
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
