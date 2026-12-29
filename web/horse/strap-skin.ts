// Breastplate and martingale go with the skin they lie on. In tack.glb they have shares of their own, taken from the horse as
// he once was. Where the neck comes down on the breast that is not good enough: the skin went one way with the blades and
// the flesh of the shoulder (haunch.ts), the leather another, and once in every stride the strap was gone under the coat.
// So each of its points asks the skin next to it which joints carry it, and how the flesh moves it.
import * as T from 'three'
import {haunch,hinds,sizes} from './haunch'

type Shares=ArrayLike<number>
const flesh=['_hind0','_hind1','_hind2','_hind3']
// Per skin and strap, for the horses that share them.
const made=new WeakMap<object,WeakMap<object,Record<string,T.BufferAttribute>>>()
const breasts=new WeakMap<T.BufferGeometry,Float32Array>(),ease=(a:number,b:number,v:number)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t)}
// How much each point of a piece of tack goes with the skin. Breastplate and martingale do altogether. Of the rest only what lies on the
// shoulder and behind the elbow: the front edge of the saddle cloth with its piping, and the girth, which gives less than skin does.
export function onBreast(g:T.BufferGeometry){
 let out=breasts.get(g);if(out)return out
 const p=g.attributes.position;out=new Float32Array(p.count);for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);if(y>.7&&x<.7)out[i]=y>1.05?ease(.29,.41,x):.85*ease(.16,.28,x)}
 for(const [name,from,count] of (g.userData as {pieces?:[string,number,number][]}).pieces??[])if(name!=='')for(let k=from;k<from+count;k++)out[g.index!.getX(k)]=+(name==='breast'||name==='martingale')
 breasts.set(g,out);return out
}
const places=(g:T.BufferGeometry)=>(g.attributes.rest??g.attributes.position) as T.BufferAttribute
// Four joints have room. What the fifth would have had is taken from each of them, so that none comes or goes with a jerk.
function few(own:Map<number,number>){const most=[...own].sort((a,b)=>b[1]-a[1]),less=most[4]?.[1]??0,four=most.slice(0,4),sum=four.reduce((s,q)=>s+q[1]-less,0);return four.map(([j,w])=>[j,(w-less)/sum] as const)}
// The points of a skin in boxes of two centimetres, and what the skin says at a place: the mean of what lies within reach, the closest most.
const size=.02,asked=new WeakMap<object,ReturnType<typeof asks>>()
function asks(skin:T.BufferGeometry){
 const p=places(skin),{skinIndex:J,skinWeight:W}=skin.attributes as Record<string,T.BufferAttribute>,H=flesh.map(k=>skin.attributes[k]) as (T.BufferAttribute|undefined)[],box=new Map<number,number[]>(),X=new Float32Array(3*p.count)
 for(let i=0;i<p.count;i++){const x=X[3*i]=p.getX(i),y=X[3*i+1]=p.getY(i),z=X[3*i+2]=p.getZ(i);if(x<.1||x>1||y<.65)continue;const k=(Math.floor(x/size)*1024+Math.floor(y/size))*1024+Math.floor(z/size)+512,b=box.get(k);if(b)b.push(i);else box.set(k,[i])}
 const close:number[]=[],far:number[]=[]
 // The light body has points four centimetres apart, so one looks further when there are not three.
 const look=(x:number,y:number,z:number,n:number)=>{
  close.length=far.length=0;const a=Math.floor(x/size),b=Math.floor(y/size),c=Math.floor(z/size)+512,most=n*size
  for(let i=a-n;i<=a+n;i++)for(let j=b-n;j<=b+n;j++)for(let k=c-n;k<=c+n;k++){const l=box.get((i*1024+j)*1024+k);if(l)for(const q of l){const d=Math.hypot(X[3*q]-x,X[3*q+1]-y,X[3*q+2]-z);if(d<most){close.push(q);far.push(d)}}}
  return close.length
 }
 return (x:number,y:number,z:number)=>{
  let n=1;while(look(x,y,z,n)<3&&n<3)n++;if(!close.length)return
  // As far as the third closest and a little: a thick stretch of skin does not count more than a thin one.
  let a=9,b=9,c=9;for(const d of far)if(d<a){c=b;b=a;a=d}else if(d<b){c=b;b=d}else if(d<c)c=d
  const reach=1.6*(c<9?c:b<9?b:a)+1e-4,own=new Map<number,number>(),moves=new Float32Array(16);let all=0
  for(let m=0;m<close.length;m++){
   if(far[m]>=reach)continue;const i=close[m],by=(1-far[m]/reach)**2;all+=by
   for(let k=0;k<4;k++){const w=W.getComponent(i,k),j=J.getComponent(i,k);if(w>0)own.set(j,(own.get(j)??0)+by*w)}
   for(let h=0;h<4;h++)if(H[h])for(let k=0;k<4;k++)moves[4*h+k]+=by*H[h]!.getComponent(i,k)
  }
  return {four:few(own),moves:moves.map(m=>m/all)}
 }
}
const askOf=(skin:T.BufferGeometry)=>{const W=skin.attributes.skinWeight;let a=asked.get(W);if(!a)asked.set(W,a=asks(skin));return a}
// The same strap with the shares and the flesh of this skin. userData.breast says how much of it is for each point.
export function onFlesh(g:T.BufferGeometry,skin:T.BufferGeometry){
 const of=(g.userData as {breast?:Shares}).breast
 if(!of?.length||!g.index||!skin.attributes.skinWeight)return g
 const a=g.attributes as Record<string,T.BufferAttribute>;let known=made.get(skin.attributes.skinWeight);if(!known)made.set(skin.attributes.skinWeight,known=new WeakMap())
 let own=known.get(g.index!)
 if(!own){
  // Not in bytes: joints stand in metres of the arena, and shares that miss the whole by a two-hundredth put a strap 15 cm off at the far fence.
  const J=a.skinIndex.clone(),W=new T.BufferAttribute(Float32Array.from({length:4*a.skinWeight.count},(_,i)=>a.skinWeight.getComponent(i>>2,i&3)),4),H=flesh.map(()=>new Float32Array(4*J.count)),ask=askOf(skin),p=places(g),said_=new Map<number,ReturnType<typeof ask>>(),worn=new Uint8Array(of.length);for(let k=0;k<g.index.count;k++)worn[g.index.getX(k)]=1
  for(let i=0;i<of.length;i++){
   if(!of[i]||!worn[i])continue
   // Along an edge up to four points lie in one place.
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i),key=(Math.round(x*2000)*8192+Math.round(y*2000))*4096+Math.round(z*2000);let said=said_.get(key);if(!said&&!said_.has(key))said_.set(key,said=ask(x,y,z));if(!said)continue
   // Flap, cloth and girth lie on each other and go together, or one comes through the next.
   const by=of[i]
   const both=new Map<number,number>(said.four.map(([j,w])=>[j,by*w]));for(let k=0;k<4;k++){const w=W.getComponent(i,k),j=J.getComponent(i,k);if(w>0)both.set(j,(both.get(j)??0)+(1-by)*w)}
   const four=few(both);for(let k=0;k<4;k++){J.setComponent(i,k,four[k]?.[0]??0);W.setComponent(i,k,four[k]?.[1]??0)}
   H.forEach((h,k)=>{for(let c=0;c<4;c++)h[4*i+c]=by*said.moves[4*k+c]})
  }
  known.set(g.index!,own={skinIndex:J,skinWeight:W,...Object.fromEntries(H.map((h,k)=>[flesh[k],new T.BufferAttribute(h,4)]))})
 }
 const out=new T.BufferGeometry();for(const [name,v] of Object.entries({...a,...own}))out.setAttribute(name,v)
 out.setIndex(g.index);out.boundingSphere=g.boundingSphere;out.boundingBox=g.boundingBox;out.userData=g.userData;out.drawRange={...g.drawRange};return out
}
// How the skin goes at some places of it, one matrix for each: for what hangs on the ring of the breastplate, and for what may not go into the
// breast. The joints carry it, and the flesh moves it ahead of them: tucked up, the forelegs push the breast out by centimetres.
export function pinned(horse:T.SkinnedMesh,...at:readonly (readonly [number,number,number])[]){
 const said=at.map(q=>askOf(horse.geometry)(...q)),m=new T.Matrix4(),{bones,boneInverses}=horse.skeleton,now=hinds(),size_=new T.Vector2(),out=at.map(()=>new T.Matrix4()),go=[0,0,0]
 const read=bones.filter(b=>/^(Spine|Chest|[LR]F(Upper|Lower|Blade))$/.test(b.name))
 return ()=>{
  // The angles of the legs are read in the world, and there the bones still stand as in the picture before.
  for(const b of read)b.updateWorldMatrix(false,false)
  haunch(horse.skeleton,horse.geometry,now);const far=sizes(horse.geometry,size_).x
  said.forEach((q,i)=>{
   const e=out[i].elements.fill(0);if(!q)return
   for(const [j,w] of q.four){m.multiplyMatrices(bones[j].matrix,boneInverses[j]);for(let k=0;k<16;k++)e[k]+=w*m.elements[k]}
   const r=ease(-.045,.045,at[i][2]);go.fill(0);for(let h=0;h<3;h++){const w=far*(now[6+h]*(1-r)+now[9+h]*r);for(let k=0;k<3;k++)go[k]+=w*q.moves[4*h+k]}
   for(let k=0;k<3;k++)e[12+k]+=e[k]*go[0]+e[4+k]*go[1]+e[8+k]*go[2]
  })
  return out
 }
}
