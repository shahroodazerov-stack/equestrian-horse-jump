// Pieces of a horse and his rider in one call, for a pass that asks nothing of them but where
// they are (the movement of the limbs in broadcast.ts). What bends with the same bones goes
// together, and so does what is stiff. The light list of triangles is taken where a piece has one,
// as economy() does for that pass. A piece that is hidden is left out of the list.
import * as T from 'three'
type Attribute=T.BufferAttribute|T.InterleavedBufferAttribute
const listOf=(g:T.BufferGeometry)=>{
 const {lite,liteBase=0,base=0}=g.userData as {lite?:T.BufferAttribute,liteBase?:number,base?:number},full=g.index,{start,count}=g.drawRange
 if(!full)return {list:undefined,from:start,to:Math.min(g.attributes.position.count,start+count)}
 if(lite?.isBufferAttribute&&lite!==full){const n=count===base&&base<full.count?liteBase:count;return {list:lite,from:start,to:Math.min(lite.count,start+n)}}
 return {list:full,from:start,to:Math.min(full.count,start+count)}
}
// Where the numbers of an attribute lie.
const plain=(a:Attribute)=>a instanceof T.InterleavedBufferAttribute?{data:a.data.array,step:a.data.stride,first:a.offset}:{data:a.array,step:a.itemSize,first:0}
const versionOf=(a:Attribute)=>a instanceof T.InterleavedBufferAttribute?a.data.version:a.version
const whole=(g:T.BufferGeometry)=>{const {lite}=g.userData as {lite?:T.BufferAttribute},list=g.index&&lite?.isBufferAttribute?lite:g.index;return {list,corners:list?.count??g.attributes.position.count}}
// The shapes one behind the other, each with only the points that its list asks for. `piece` is the
// number of each, for those that are stiff.
function join(shapes:readonly T.BufferGeometry[],bends:boolean){
 let points=0,corners=0
 // Of each shape: which of its points came along, and where every one of them lies now.
 const maps=shapes.map(s=>{
  const {list,corners:n}=whole(s),at=new Int32Array(s.attributes.position.count).fill(-1),from:number[]=[];corners+=n
  for(let i=0;i<n;i++){const p=list?list.getX(i):i;if(at[p]<0){at[p]=points+from.length;from.push(p)}}
  const start=points;points+=from.length;return {at,from,start}
 })
 const g=new T.BufferGeometry(),position=new T.BufferAttribute(new Float32Array(points*3),3),index=new T.BufferAttribute(new Uint32Array(corners),1)
 const bone=bends?new T.BufferAttribute(new Uint16Array(points*4),4):undefined,weight=bends?new T.BufferAttribute(new Uint16Array(points*4),4,true):undefined,piece=bends?undefined:new T.BufferAttribute(new Uint8Array(points),1)
 const seen=shapes.map(()=>-1)
 const copy=(k:number)=>{
  const {position:p,skinIndex:b,skinWeight:w}=shapes[k].attributes,{from,start}=maps[k],n=from.length;seen[k]=versionOf(p)
  const P=plain(p),out=position.array as Float32Array
  for(let i=0,t=start*3;i<n;i++){const f=from[i]*P.step+P.first;out[t++]=P.data[f];out[t++]=P.data[f+1];out[t++]=P.data[f+2]}
  if(piece)(piece.array as Uint8Array).fill(k,start,start+n)
  if(!bone)return
  const B=plain(b),V=plain(w),bones=bone.array as Uint16Array,weights=weight!.array as Uint16Array
  // One in a byte, in two or as a number: the same share of 65535.
  const much=!w.normalized?65535:V.data instanceof Uint8Array?257:1
  for(let i=0,t=start*4;i<n;i++)for(let c=0;c<4;c++,t++){bones[t]=B.data[from[i]*B.step+B.first+c];weights[t]=Math.round(V.data[from[i]*V.step+V.first+c]*much)}
 }
 shapes.forEach((_,k)=>copy(k))
 g.setAttribute('position',position);if(bone){g.setAttribute('skinIndex',bone);g.setAttribute('skinWeight',weight!)}else g.setAttribute('piece',piece!)
 g.setIndex(index);let laid=''
 return {geometry:g,
  // Which of them are in the picture now. The list is only written again when that, or how much of one is drawn, has changed.
  show(on:(k:number)=>boolean){
   shapes.forEach((s,k)=>{if(versionOf(s.attributes.position)!==seen[k]){copy(k);for(const a of Object.values(g.attributes))a.needsUpdate=true}})
   const lists=shapes.map((s,k)=>on(k)?listOf(s):undefined),key=lists.map(l=>l?l.from+'-'+l.to:'').join()
   if(key!==laid){
    laid=key;let n=0;const out=index.array as Uint32Array
    lists.forEach((l,k)=>{if(l)for(let i=l.from;i<l.to;i++)out[n++]=maps[k].at[l.list?l.list.getX(i):i]})
    g.setDrawRange(0,n);index.needsUpdate=true
   }
   return g.drawRange.count>0
  }}
}
// Whoever asks for the same pieces again gets the same shape, as long as they live: when somebody
// else comes into the picture, or for the other half of the screen.
const known=new WeakMap<T.Mesh,{owns:readonly T.Mesh[],of:readonly T.BufferGeometry[],shape:ReturnType<typeof join>}>()
export function together(owns:readonly T.Mesh[],bends:boolean){
 const had=known.get(owns[0]);if(had&&had.owns.length===owns.length&&owns.every((o,k)=>o===had.owns[k]&&o.geometry===had.of[k]))return had.shape
 const of=owns.map(o=>o.geometry),shape=join(of,bends);known.set(owns[0],{owns:[...owns],of,shape});return shape
}
