// Under an ear bonnet no skin is drawn. The yarn lies two millimetres above it, and with fewer triangles, for a
// pair further off or in the prize-giving, the skin came through it in patches as large as a hand's palm.
// The vertices stay with the body, only its list of triangles is shorter. The skin goes on under the rim.
import * as T from 'three'
import {derived,numbersIn} from '../engine/kept'

// The first colour of the yarn is the way to its edge: this many metres from 0 to 1, .5 at the edge (bonnet() in tools/assets/horse/tack.py).
export const EDGE=.10
const cell=.016,reach=.012,rim=.009,known=new WeakMap<T.BufferGeometry,WeakMap<T.BufferGeometry,T.BufferGeometry>>()
// Which vertices of a body lie under the yarn, at least `rim` metres from its edge.
export function covered(body:T.BufferGeometry,cap:T.BufferGeometry){
 const p=body.attributes.rest??body.attributes.position,n=body.attributes.normal,q=cap.attributes.position,c=cap.attributes.color,list=cap.index!,grid=new Map<number,number[]>(),out=new Uint8Array(p.count)
 const at=(x:number)=>Math.floor(x/cell),key=(x:number,y:number,z:number)=>((x+512)*1024+y+512)*1024+z+512
 const A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),P=new T.Vector3(),N=new T.Vector3(),near=new T.Vector3(),share=new T.Vector3(),tri=new T.Triangle(A,B,C),box=new T.Box3(),all=new T.Box3()
 const read=(f:number)=>{A.fromBufferAttribute(q,list.getX(f));B.fromBufferAttribute(q,list.getX(f+1));C.fromBufferAttribute(q,list.getX(f+2))}
 for(let f=0;f<list.count;f+=3){
  read(f);box.makeEmpty().expandByPoint(A).expandByPoint(B).expandByPoint(C).expandByScalar(reach);all.union(box)
  for(let x=at(box.min.x);x<=at(box.max.x);x++)for(let y=at(box.min.y);y<=at(box.max.y);y++)for(let z=at(box.min.z);z<=at(box.max.z);z++){const k=key(x,y,z),had=grid.get(k);if(had)had.push(f);else grid.set(k,[f])}
 }
 for(let i=0;i<p.count;i++){
  P.fromBufferAttribute(p,i);if(!all.containsPoint(P))continue
  let least=reach,edge=0;N.fromBufferAttribute(n,i)
  for(const f of grid.get(key(at(P.x),at(P.y),at(P.z)))??[]){
   read(f);tri.closestPointToPoint(P,near);const far=near.distanceTo(P);if(far>=least)continue
   // The other side of an ear is near, too, and looks the other way.
   if(tri.getNormal(share).dot(N)<.2)continue
   if(!tri.getBarycoord(near,share))continue
   least=far;edge=share.x*c.getX(list.getX(f))+share.y*c.getX(list.getX(f+1))+share.z*c.getX(list.getX(f+2))
  }
  // The first colour of the yarn is the way to its edge, see crochet() in web/tack.ts.
  if(least<reach&&(edge-.5)*EDGE>rim)out[i]=1
 }
 if(body.index)enclosed(body.index,p,out,all)
 return out
}
// The sleeves are closed, so an ear is never seen, nor is the skin round its root, which lies deeper than `reach`. In the light
// model a triangle of it was large enough to come out beside the ear. What has yarn all round it is under the yarn as well.
function enclosed(list:T.BufferAttribute,p:T.BufferAttribute|T.InterleavedBufferAttribute,out:Uint8Array,box:T.Box3){
 // Vertices in the same place are one: the seams of the picture run through the ears.
 const id=new Map<string,number>(),same=new Map<number,number>(),up=new Map<number,number>(),P=new T.Vector3(),OUTSIDE=-1
 const of=(i:number)=>{let had=same.get(i);if(had!==undefined)return had
  P.fromBufferAttribute(p,i);if(!box.containsPoint(P))had=OUTSIDE
  else{const k=`${Math.round(P.x*2e4)},${Math.round(P.y*2e4)},${Math.round(P.z*2e4)}`;had=id.get(k)??i;id.set(k,had)}
  same.set(i,had);return had}
 const top=(i:number)=>{while((up.get(i)??i)!==i)i=up.get(i)!;return i}
 const join=(a:number,b:number)=>{a=top(a);b=top(b);if(a!==b)up.set(Math.max(a,b),Math.min(a,b))}
 const beside=new Set<number>()
 for(let f=0;f<list.count;f+=3){
  const v=[list.getX(f),list.getX(f+1),list.getX(f+2)],w=v.map(of);if(w.every(k=>k===OUTSIDE))continue
  const bare=w.filter((_,k)=>!out[v[k]]);for(const k of bare)join(bare[0],k)
  if(bare.length&&bare.length<3)beside.add(bare[0])
 }
 const inside=new Set([...beside].map(top));inside.delete(top(OUTSIDE))
 for(const [i,k] of same)if(k!==OUTSIDE&&!out[i]&&inside.has(top(k)))out[i]=1
}
export function underBonnet(body:T.BufferGeometry,cap:T.BufferGeometry){
 const old=known.get(body)?.get(cap);if(old||!body.index)return old??body
 const hidden=derived('under the bonnet',[numbersIn(body,...body.attributes.rest?['rest']:[],'position','normal','index'),numbersIn(cap,'position','color','index')],()=>covered(body,cap),'mine'),g=new T.BufferGeometry()
 const seen=(index:T.BufferAttribute,count:number)=>{
  const list=new (index.array.constructor as Uint32ArrayConstructor)(count);let n=0
  for(let i=0;i<count;i+=3){const a=index.getX(i),b=index.getX(i+1),c=index.getX(i+2);if(hidden[a]&&hidden[b]&&hidden[c])continue;list[n++]=a;list[n++]=b;list[n++]=c}
  return new T.BufferAttribute(list.slice(0,n),1)
 }
 for(const [name,a] of Object.entries(body.attributes))g.setAttribute(name,a)
 g.setIndex(seen(body.index,body.index.count));g.boundingSphere=body.boundingSphere;g.boundingBox=body.boundingBox
 const {lite}=body.userData as {lite?:T.BufferAttribute};g.userData={...body.userData,...lite?.isBufferAttribute?{lite:seen(lite,lite.count)}:{}}
 const of=known.get(body)??new WeakMap<T.BufferGeometry,T.BufferGeometry>();of.set(cap,g);known.set(body,of);return g
}

// The bonnet is cut from several pieces, and their edges were up to a millimetre apart: over the skin that was a
// hair, without skin it is a slit. Corners that lie side by side become one, and where a corner meets the middle
// of the other piece's edge, that edge gets a corner as well.
type Lists={lite?:T.BufferAttribute,liteBase?:number,base?:number}
const near={full:[.0024,.0030],lite:[.0040,.0060]}
export function openEdges(p:T.BufferAttribute|T.InterleavedBufferAttribute,rim:T.BufferAttribute|T.InterleavedBufferAttribute,list:ArrayLike<number>){
 const id=new Map<string,number>(),of=(i:number)=>{const k=`${Math.round(p.getX(i)*5e4)},${Math.round(p.getY(i)*5e4)},${Math.round(p.getZ(i)*5e4)}`,had=id.get(k);if(had!==undefined)return had;id.set(k,i);return i}
 const all=new Map<string,[number,number,number,number,number]>()
 for(let f=0;f<list.length;f+=3)for(let k=0;k<3;k++){
  const a=list[f+k],b=list[f+(k+1)%3],u=of(a),v=of(b);if(u===v)continue
  const key=u<v?u+','+v:v+','+u,had=all.get(key);if(had)had[4]++;else all.set(key,[f+k,a,b,0,1])
 }
 // The hem itself is open, and has to be.
 return [...all.values()].filter(e=>e[4]===1&&Math.min(rim.getX(e[1]),rim.getX(e[2]))>.5+.0048/EDGE).map(([at,a,b])=>({at,a,b}))
}
export function closed(g:T.BufferGeometry){
 if(!g.index)return g
 const names=Object.keys(g.attributes),count=g.attributes.position.count,rim=g.attributes.color,extra:{from:number,to:number,t:number,at:T.Vector3}[]=[],X1=new T.Vector3(),X2=new T.Vector3()
 const place=(i:number,v=new T.Vector3())=>i<count?v.fromBufferAttribute(g.attributes.position,i):v.copy(extra[i-count].at)
 const sew=(whole:number[],[corner,edge]:number[])=>{
  const list=whole.slice(),open=openEdges(g.attributes.position as T.BufferAttribute,rim,list),ends=[...new Set(open.flatMap(e=>[e.a,e.b]))],boss=new Map(ends.map(i=>[i,i])),top=(i:number):number=>{const b=boss.get(i)!;return b===i?i:top(b)}
  const A=new T.Vector3(),B=new T.Vector3(),P=new T.Vector3(),pairs:[number,number,number][]=[]
  for(let i=0;i<ends.length;i++)for(let j=0;j<i;j++){const far=place(ends[i],A).distanceTo(place(ends[j],B));if(far<corner)pairs.push([far,ends[i],ends[j]])}
  // The nearest first, and never two corners of one edge, or the edge would be gone.
  for(const [,a,b] of pairs.sort((x,y)=>x[0]-y[0])){
   const u=top(a),v=top(b);if(u===v||open.some(e=>{const x=top(e.a),y=top(e.b);return x===u&&y===v||x===v&&y===u}))continue
   boss.set(u,v)
  }
  const groups=new Map<number,number[]>();for(const i of ends)groups.set(top(i),[...groups.get(top(i))??[],i])
  const moved=new Map<number,number>(),spots=new Map<number,T.Vector3>()
  for(const [k,some] of groups){
   const mid=new T.Vector3();for(const i of some)mid.add(place(i,A));mid.divideScalar(some.length);spots.set(k,mid)
   if(some.length>1)for(const i of some){moved.set(i,count+extra.length);extra.push({from:i,to:i,t:0,at:mid})}
  }
  // Corners on the edges of the piece beside them.
  const on=new Map<number,{t:number,at:T.Vector3}[]>()
  for(const [k,at] of spots){
   let best:{e:typeof open[number],t:number}|undefined,least=edge
   for(const e of open){
    if(top(e.a)===k||top(e.b)===k)continue
    A.copy(spots.get(top(e.a))!);B.copy(spots.get(top(e.b))!).sub(A);const t=P.copy(at).sub(A).dot(B)/B.lengthSq();if(t<=.01||t>=.99)continue
    const far=P.copy(A).addScaledVector(B,t).distanceTo(at);if(far<least){least=far;best={e,t}}
   }
   if(best)on.set(best.e.at,[...on.get(best.e.at)??[],{t:best.t,at}])
  }
  for(let i=0;i<list.length;i++)list[i]=moved.get(list[i])??list[i]
  const out:number[]=[]
  for(let f=0;f<list.length;f+=3){
   if(!on.has(f)&&!on.has(f+1)&&!on.has(f+2)){out.push(list[f],list[f+1],list[f+2]);continue}
   const round:number[]=[]
   for(let k=0;k<3;k++){round.push(list[f+k]);for(const {t,at} of (on.get(f+k)??[]).sort((a,b)=>a.t-b.t)){round.push(count+extra.length);extra.push({from:whole[f+k],to:whole[f+(k+1)%3],t,at})}}
   // A fan from the corner across, or from the one that spans the best triangles.
   let first=0,worth=-1;const X=round.map(i=>place(i).clone())
   for(let s=0;s<round.length;s++){let least=9;for(let k=1;k<round.length-1;k++){const a=X[s],b=X[(s+k)%round.length],c=X[(s+k+1)%round.length];least=Math.min(least,A.copy(b).sub(a).cross(B.copy(c).sub(a)).length())}if(least>worth){worth=least;first=s}}
   for(let k=1;k<round.length-1;k++)out.push(round[first],round[(first+k)%round.length],round[(first+k+1)%round.length])
  }
  return out
 }
 // What is still open is a hole with three sides, as small as a grain of rice.
 const filled=(list:number[])=>{
  const same=(a:number,b:number)=>place(a,X1).distanceToSquared(place(b,X2))<1e-9,at={getX:(i:number)=>place(i,X1).x,getY:(i:number)=>place(i,X1).y,getZ:(i:number)=>place(i,X1).z} as T.BufferAttribute
  const edge={getX:(i:number)=>i<count?rim.getX(i):rim.getX(extra[i-count].from)} as T.BufferAttribute,open=openEdges(at,edge,list),done=new Set<number>()
  open.forEach((e,i)=>{
   if(done.has(i))return
   const j=open.findIndex((q,n)=>n!==i&&!done.has(n)&&same(q.b,e.a)),k=j<0?-1:open.findIndex((q,n)=>n!==i&&n!==j&&!done.has(n)&&same(q.b,open[j].a)&&same(q.a,e.b))
   if(k<0)return
   list.push(e.b,e.a,open[j].a);for(const n of [i,j,k])done.add(n)
  })
  return list
 }
 const data=g.userData as Lists,full=filled(sew(Array.from(g.index.array),near.full)),lite=data.lite?.isBufferAttribute?filled(sew(Array.from(data.lite.array),near.lite)):undefined,o=new T.BufferGeometry()
 for(const name of names){
  const a=g.attributes[name],size=a.itemSize,whole=name.startsWith('skinIndex'),list=new (a.array.constructor as Float32ArrayConstructor)((count+extra.length)*size),made=new T.BufferAttribute(list,size,a.normalized)
  for(let i=0;i<count;i++)for(let k=0;k<size;k++)made.setComponent(i,k,a.getComponent(i,k))
  extra.forEach((e,n)=>{for(let k=0;k<size;k++)made.setComponent(count+n,k,name==='position'?e.at.getComponent(k):whole||name==='skinWeight'?a.getComponent(e.t<.5?e.from:e.to,k):a.getComponent(e.from,k)*(1-e.t)+a.getComponent(e.to,k)*e.t)})
  o.setAttribute(name,made)
 }
 o.setIndex(full);o.boundingSphere=g.boundingSphere;o.boundingBox=g.boundingBox
 o.userData={...g.userData,...data.base!==undefined?{base:full.length}:{},...lite?{lite:new T.Uint16BufferAttribute(lite,1),liteBase:lite.length}:{}}
 return o
}
