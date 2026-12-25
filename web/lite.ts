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

// Swap the list around each draw. The vertices, the joints and the
// material stay the same. In between, the mesh keeps its full list. `far` says whether this one
// stands so far off that two millimetres are less than a point of the picture.
export function thrifty(root:T.Object3D,far?:()=>boolean){
 root.traverse(o=>{
  // Whoever has more lists than two chooses among them itself.
  if(!(o instanceof T.Mesh)||o.userData.ownLists)return
  const g=o.geometry as T.BufferGeometry,{lite,liteBase=0,base=0}=g.userData as {lite?:T.BufferAttribute,liteBase?:number,base?:number},full=g.index
  if(!lite?.isBufferAttribute||!full||lite===full)return
  const count=g.drawRange.count,short=count===base&&base<full.count?liteBase:count
  const use=(on:boolean)=>{
   if(o.geometry!==g)return
   g.index=on?lite:full;g.drawRange.count=on?short:count
  }
  o.onBeforeShadow=()=>use(true)
  // A mesh may have work of its own before it is drawn: the skin of a face draws its shadow then.
  const own=o.onBeforeRender;o.onBeforeRender=function(...all){own.apply(this,all);use(brief||!!far?.())}
  o.onAfterShadow=o.onAfterRender=()=>use(false)
 })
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
