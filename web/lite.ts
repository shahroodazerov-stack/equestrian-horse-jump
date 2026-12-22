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
// material stay the same. In between, the mesh keeps its full list.
export function thrifty(root:T.Object3D){
 root.traverse(o=>{
  if(!(o instanceof T.Mesh))return
  const g=o.geometry as T.BufferGeometry,{lite,liteBase=0,base=0}=g.userData as {lite?:T.BufferAttribute,liteBase?:number,base?:number},full=g.index
  if(!lite?.isBufferAttribute||!full||lite===full)return
  const count=g.drawRange.count,short=count===base&&base<full.count?liteBase:count
  const use=(on:boolean)=>{
   if(o.geometry!==g)return
   g.index=on?lite:full;g.drawRange.count=on?short:count
  }
  o.onBeforeShadow=()=>use(true)
  o.onBeforeRender=()=>use(brief)
  o.onAfterShadow=o.onAfterRender=()=>use(false)
 })
}
