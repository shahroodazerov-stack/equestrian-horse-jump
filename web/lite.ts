// The fitted models carry a second, shorter list of triangles over the same
// vertices, made by tools/assets/lite.mjs. It moves the surface by about two
// millimetres, which no shadow, reflection or distant shot can show.
import * as T from 'three'
import type {GLTF} from 'three/addons/loaders/GLTFLoader.js'

let brief=false
// Draw the short lists until told otherwise. Returns the last setting.
export function economy(on:boolean){const last=brief;brief=on;return last}

export async function withLite(gltf:GLTF){
 const jobs:Promise<void>[]=[]
 gltf.scene.traverse(o=>{
  if(!(o instanceof T.Mesh))return
  const data=o.geometry.userData as {lite?:unknown}
  if(typeof data.lite==='number')jobs.push(gltf.parser.getDependency('accessor',data.lite).then((a:T.BufferAttribute)=>{data.lite=a}))
 })
 await Promise.all(jobs)
 return gltf
}

const wired=new WeakSet<T.Object3D>()
// Swap the list around each draw. The vertices, the joints and the
// material stay the same. In between, the mesh keeps its full list. `far` says whether this one
// stands so far off that two millimetres are less than a point of the picture.
export function thrifty(root:T.Object3D,far?:()=>boolean){
 root.traverse(o=>{
  // Whoever has more lists than two chooses among them itself.
  if(!(o instanceof T.Mesh)||o.userData.ownLists||wired.has(o))return
  const g=o.geometry as T.BufferGeometry,{lite,liteBase=0,base=0}=g.userData as {lite?:T.BufferAttribute,liteBase?:number,base?:number},full=g.index
  if(!lite?.isBufferAttribute||!full||lite===full)return
  wired.add(o)
  const count=g.drawRange.count,short=count===base&&base<full.count?liteBase:count
  const use=(on:boolean)=>{
   if(o.geometry!==g)return
   g.index=on?lite:full;g.drawRange.count=on?short:count
  }
  const ownBeforeShadow=o.onBeforeShadow,ownAfterShadow=o.onAfterShadow
  o.onBeforeShadow=function(...all){ownBeforeShadow.apply(this,all);use(true)}
  // A mesh may have work of its own before it is drawn: the skin of a face draws its shadow then.
  const own=o.onBeforeRender,ownAfter=o.onAfterRender
  o.onBeforeRender=function(...all){own.apply(this,all);use(brief||!!far?.())}
  o.onAfterShadow=function(...all){use(false);ownAfterShadow.apply(this,all)}
  o.onAfterRender=function(...all){use(false);ownAfter.apply(this,all)}
 })
}

// Fast watertight spatial-hash vertex-clustering shadow LOD index for heavy static & instanced meshes
// that lack a pre-authored _lite list (collapses 7mm bevels and sub-texel trim while preserving silhouettes).
const shadowWired=new WeakSet<T.Object3D>()
const CELL_OFF=65536,CELL_RADIX=131072
export function shadowLite(g:T.BufferGeometry,cell?:number):T.BufferAttribute|undefined{
 const data=g.userData as {shadowLite?:T.BufferAttribute|null,lite?:T.BufferAttribute,shade?:unknown,flagRuns?:unknown,motionRuns?:unknown}
 if(data.shadowLite!==undefined)return data.shadowLite??undefined
 if(data.lite?.isBufferAttribute||data.shade||data.flagRuns||data.motionRuns||g.attributes.leaf){data.shadowLite=null;return}
 const p=g.attributes.position as T.BufferAttribute|T.InterleavedBufferAttribute|undefined
 if(!p||p.itemSize<3)return
 const idx=g.index,start=g.drawRange.start,allCount=idx?idx.count:p.count,end=Math.min(allCount,start+g.drawRange.count),triCount=Math.floor((end-start)/3)
 if(triCount<1500){data.shadowLite=null;return}
 if(!g.boundingBox)g.computeBoundingBox()
 const bb=g.boundingBox!
 const diag=Math.max(bb.max.x-bb.min.x,bb.max.y-bb.min.y,bb.max.z-bb.min.z)
 if(!Number.isFinite(diag)||diag<.2){data.shadowLite=null;return}
 const step=cell??(diag>=30?.032:diag>=10?.024:.016),inv=1/step
 // Ensure packed 17-bit coordinates stay in safe bounds (~±1500m).
 if(Math.max(Math.abs(bb.min.x),Math.abs(bb.max.x),Math.abs(bb.min.y),Math.abs(bb.max.y),Math.abs(bb.min.z),Math.abs(bb.max.z))*inv>=CELL_OFF-2){data.shadowLite=null;return}
 const vCount=p.count,rep=new Int32Array(vCount).fill(-1),cells=new Map<number,number>()
 const flat=(p as T.BufferAttribute).isBufferAttribute&&!p.normalized&&p.array instanceof Float32Array&&p.itemSize===3
 const pa=flat?(p as T.BufferAttribute).array as Float32Array:undefined
 const ixArr=idx?.array
 const mapVert=(v:number)=>{
  let r=rep[v];if(r>=0)return r
  let x:number,y:number,z:number
  if(pa){const o=v*3;x=pa[o];y=pa[o+1];z=pa[o+2]}else{x=p.getX(v);y=p.getY(v);z=p.getZ(v)}
  const key=((Math.floor(x*inv)+CELL_OFF)*CELL_RADIX+(Math.floor(y*inv)+CELL_OFF))*CELL_RADIX+(Math.floor(z*inv)+CELL_OFF)
  r=cells.get(key)??-1
  if(r<0){r=v;cells.set(key,v)}
  rep[v]=r;return r
 }
 const out=vCount>65535?new Uint32Array(triCount*3):new Uint16Array(triCount*3)
 let n=0
 for(let i=start;i+2<end;i+=3){
  const v0=ixArr?ixArr[i]:i,v1=ixArr?ixArr[i+1]:i+1,v2=ixArr?ixArr[i+2]:i+2
  const a=mapVert(v0),b=mapVert(v1),c=mapVert(v2)
  if(a===b||b===c||a===c)continue
  out[n++]=a;out[n++]=b;out[n++]=c
 }
 if(!n||n>triCount*3*.72){data.shadowLite=null;return}
 const attr=new T.BufferAttribute(out.slice(0,n),1)
 attr.name='ShadowLite'
 data.shadowLite=attr
 return attr
}

export function attachShadowLite(o:T.Object3D,cell?:number){
 const m=o as T.Mesh&{isSkinnedMesh?:boolean,isBatchedMesh?:boolean,isInstancedMesh?:boolean,pieces?:unknown}
 if(!(o instanceof T.Mesh)||!m.castShadow||m.isSkinnedMesh||m.isBatchedMesh||m.userData.ownLists||shadowWired.has(o)||wired.has(o))return
 const g=m.geometry as T.BufferGeometry
 const lite=shadowLite(g,cell);if(!lite)return
 shadowWired.add(o)
 const ownBefore=m.onBeforeShadow,ownAfter=m.onAfterShadow
 let swapped=false,savedIndex:T.BufferAttribute|null=null,savedStart=0,savedCount=Infinity
 m.onBeforeShadow=function(...all){
  ownBefore.apply(this,all)
  // Static meshes with active Pieces use Pieces.cut() for frustum-culled QEM shadow LOD;
  // InstancedMesh and not-yet-refined meshes immediately use shadowLite on frame 1.
  if((m.pieces&&!m.isInstancedMesh)||m.geometry!==g)return
  savedIndex=g.index;savedStart=g.drawRange.start;savedCount=g.drawRange.count
  g.index=lite;g.drawRange.start=0;g.drawRange.count=lite.count;swapped=true
 }
 m.onAfterShadow=function(...all){
  if(swapped&&m.geometry===g){g.index=savedIndex;g.drawRange.start=savedStart;g.drawRange.count=savedCount;swapped=false}
  ownAfter.apply(this,all)
 }
}

// A geometry that shows only some of its pieces, on the same vertices.
type Runs=[string,number,number][]
const picked=new WeakMap<T.BufferGeometry,Map<string,T.BufferGeometry>>()
const gather=(index:T.BufferAttribute,runs:Runs)=>{
 const list=new (index.array.constructor as Uint32ArrayConstructor)(runs.reduce((n,r)=>n+r[2],0));let at=0
 for(const [,from,count] of runs){list.set((index.array as Uint32Array).subarray(from,from+count),at);at+=count}
 return new T.BufferAttribute(list,1)
}
export function pick(g:T.BufferGeometry,names:readonly string[]){
 const {pieces,litePieces,lite}=g.userData as {pieces?:Runs,litePieces?:Runs,lite?:T.BufferAttribute}
 if(!pieces||!g.index)return g
 const wanted=pieces.filter(q=>names.includes(q[0])),key=wanted.map(q=>q[0]).join()
 const known=picked.get(g)??new Map<string,T.BufferGeometry>();picked.set(g,known)
 let out=known.get(key)
 if(!out){
  out=new T.BufferGeometry()
  for(const [name,a] of Object.entries(g.attributes))out.setAttribute(name,a)
  out.setIndex(gather(g.index,wanted));out.boundingSphere=g.boundingSphere;out.boundingBox=g.boundingBox
  out.userData={part:g.userData.part}
  if(lite?.isBufferAttribute&&litePieces)out.userData.lite=gather(lite,litePieces.filter(q=>names.includes(q[0])))
  known.set(key,out)
 }
 return out.index!.count?out:undefined
}
