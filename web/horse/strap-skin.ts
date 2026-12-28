// Breastplate and martingale go with the skin they lie on. In tack.glb they have shares of their own, taken from the horse as
// he once was. Where the neck comes down on the breast that is not good enough: the skin went one way with the blades and
// the flesh of the shoulder (haunch.ts), the leather another, and once in every stride the strap was gone under the coat.
// So each of its points asks the skin next to it which joints carry it, and how the flesh moves it.
import * as T from 'three'

type Points=readonly number[]
const near=.045,flesh=['_hind0','_hind1','_hind2','_hind3']
// Per skin and strap, for the horses that share them.
const made=new WeakMap<object,WeakMap<object,Record<string,T.BufferAttribute>>>()
const breasts=new WeakMap<T.BufferGeometry,number[]>()
// The points of breastplate and martingale in the list of all leather, or all steel.
export function onBreast(g:T.BufferGeometry){
 let out=breasts.get(g);if(out)return out
 const all=new Set<number>();for(const [name,from,count] of (g.userData as {pieces?:[string,number,number][]}).pieces??[])if(name==='breast'||name==='martingale')for(let k=from;k<from+count;k++)all.add(g.index!.getX(k))
 breasts.set(g,out=[...all]);return out
}
const places=(g:T.BufferGeometry)=>(g.attributes.rest??g.attributes.position) as T.BufferAttribute
// The points of a skin in boxes, and what the skin says at a place: the mean of what lies within reach, the closest most.
function asks(skin:T.BufferGeometry){
 const p=places(skin),{skinIndex:J,skinWeight:W}=skin.attributes as Record<string,T.BufferAttribute>,H=flesh.map(k=>skin.attributes[k]) as (T.BufferAttribute|undefined)[],box=new Map<number,number[]>(),key=(x:number,y:number,z:number)=>(Math.floor(x/near)+512)*1048576+(Math.floor(y/near)+512)*1024+Math.floor(z/near)+512
 for(let i=0;i<p.count;i++){if(p.getX(i)<.1)continue;const k=key(p.getX(i),p.getY(i),p.getZ(i)),b=box.get(k);if(b)b.push(i);else box.set(k,[i])}
 return (x:number,y:number,z:number)=>{
  const close:[number,number][]=[];for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(let c=-1;c<2;c++)for(const i of box.get(key(x+a*near,y+b*near,z+c*near))??[]){const d=Math.hypot(p.getX(i)-x,p.getY(i)-y,p.getZ(i)-z);if(d<near)close.push([i,d])}
  if(!close.length)return
  // As far as the third closest and a little: a thick stretch of skin does not count more than a thin one.
  close.sort((a,b)=>a[1]-b[1]);const reach=1.6*(close[2]??close.at(-1)!)[1]+1e-4,own=new Map<number,number>(),moves=new Float32Array(16);let all=0
  for(const [i,d] of close){
   if(d>=reach)break;const by=(1-d/reach)**2;all+=by
   for(let k=0;k<4;k++){const w=W.getComponent(i,k),j=J.getComponent(i,k);if(w>0)own.set(j,(own.get(j)??0)+by*w)}
   H.forEach((h,a)=>{if(h)for(let k=0;k<4;k++)moves[4*a+k]+=by*h.getComponent(i,k)})
  }
  // Four joints have room. What the fifth would have had is taken from each of them, so that none comes or goes with a jerk.
  const most=[...own].sort((a,b)=>b[1]-a[1]),less=most[4]?.[1]??0,four=most.slice(0,4).map(([j,w])=>[j,w-less] as const),sum=four.reduce((s,q)=>s+q[1],0)
  return {four:four.map(([j,w])=>[j,w/sum] as const),moves:moves.map(m=>m/all)}
 }
}
// The same strap with the shares and the flesh of this skin. userData.breast says which of its points lie there.
export function onFlesh(g:T.BufferGeometry,skin:T.BufferGeometry){
 const of=(g.userData as {breast?:Points}).breast
 if(!of?.length||!skin.attributes.skinWeight)return g
 const a=g.attributes as Record<string,T.BufferAttribute>;let known=made.get(skin.attributes.skinWeight);if(!known)made.set(skin.attributes.skinWeight,known=new WeakMap())
 let own=known.get(a.skinWeight)
 if(!own){
  // Not in bytes: joints stand in metres of the arena, and shares that miss the whole by a two-hundredth put a strap 15 cm off at the far fence.
  const J=a.skinIndex.clone(),W=new T.BufferAttribute(Float32Array.from({length:4*a.skinWeight.count},(_,i)=>a.skinWeight.getComponent(i>>2,i&3)),4),H=flesh.map(()=>new Float32Array(4*J.count)),ask=asks(skin),p=places(g)
  for(const i of of){
   const said=ask(p.getX(i),p.getY(i),p.getZ(i));if(!said)continue
   for(let k=0;k<4;k++){J.setComponent(i,k,said.four[k]?.[0]??0);W.setComponent(i,k,said.four[k]?.[1]??0)}
   H.forEach((h,k)=>h.set(said.moves.subarray(4*k,4*k+4),4*i))
  }
  known.set(a.skinWeight,own={skinIndex:J,skinWeight:W,...Object.fromEntries(H.map((h,k)=>[flesh[k],new T.BufferAttribute(h,4)]))})
 }
 const out=new T.BufferGeometry();for(const [name,v] of Object.entries({...a,...own}))out.setAttribute(name,v)
 out.setIndex(g.index);out.boundingSphere=g.boundingSphere;out.boundingBox=g.boundingBox;out.userData=g.userData;out.drawRange={...g.drawRange};return out
}
// How the joints carry the skin at one place of it: one matrix for what hangs on the ring of the breastplate.
export function pinned(horse:T.SkinnedMesh,x:number,y:number,z:number){
 const four=asks(horse.geometry)(x,y,z)?.four??[],m=new T.Matrix4(),{bones,boneInverses}=horse.skeleton
 return (out:T.Matrix4)=>{const e=out.elements.fill(0);for(const [j,w] of four){m.multiplyMatrices(bones[j].matrix,boneInverses[j]);for(let k=0;k<16;k++)e[k]+=w*m.elements[k]}return out}
}
