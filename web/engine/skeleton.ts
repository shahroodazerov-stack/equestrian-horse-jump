// Unified Canonical WASM Skeleton Buffer (engine/anim/skeleton.h).
// Shared by articulate, rider.drive, flesh, mane, tail, neck, coat, and Three.js Skeleton.
// Each Bone's matrix.elements aliases its 16-float slice in WASM linear memory directly,
// so writes from either C++ SIMD or JS (including unit tests) are visible to all consumers with ZERO copies.
// Kept separate from web/engine/engine.ts so early.ts / engine-core stays minimal and 100% zero-Three.
import {ending,type Engine,type Errand,type Looks} from './engine'

export type BoneLike={matrix:{elements:ArrayLike<number>&{[i:number]:number}}}
const skeletonsByEngine=new WeakMap<Engine,WeakMap<object,EngineSkeleton>>()
const bonesByEngine=new WeakMap<Engine,WeakMap<object,{skel:EngineSkeleton,index:number}>>()

export class EngineSkeleton implements Looks{
 local!:Float32Array
 inverses!:Float32Array
 skin!:Float32Array
 readonly readers:Errand[]=[]
 private initialized=false
 constructor(readonly e:Engine,readonly ptr:number,readonly bones:readonly BoneLike[]){}
 look(){
  const n=this.bones.length*16,x=this.e.x
  const nextLocal=this.e.f32(x.eq_skeleton_ptr!(this.ptr),n)
  this.inverses=this.e.f32(x.eq_skeleton_inverses_ptr!(this.ptr),n)
  this.skin=this.e.f32(x.eq_skeleton_skin_ptr!(this.ptr),n)
  if(!this.initialized){
   this.initialized=true
   for(let i=0;i<this.bones.length;i++)nextLocal.set(this.bones[i].matrix.elements,i*16)
  }
  this.local=nextLocal
  for(let i=0;i<this.bones.length;i++){
   (this.bones[i].matrix as {elements:unknown}).elements=nextLocal.subarray(i*16,i*16+16)
  }
 }
 addReader(errand:Errand){if(!this.readers.includes(errand))this.readers.push(errand)}
 // Must be called before writing new bone transforms so concurrent reader errands finish cleanly.
 beginWrite(){for(let i=0;i<this.readers.length;i++)this.readers[i].end()}
 syncInverses(inverses:readonly {elements:ArrayLike<number>}[]){
  const dst=this.inverses,n=Math.min(this.bones.length,inverses.length)
  for(let i=0;i<n;i++)dst.set(inverses[i].elements,i*16)
 }
 syncFrames(){this.e.x.eq_skeleton_sync_frames!(this.ptr)}
}

export function canonicalSkeleton(e:Engine,bones:readonly BoneLike[]):EngineSkeleton|undefined{
 if(typeof e.x.eq_skeleton_make!=='function'||bones.length<1||bones.length>128)return undefined
 let map=skeletonsByEngine.get(e)
 if(!map){map=new WeakMap();skeletonsByEngine.set(e,map)}
 let skel=map.get(bones)
 if(!skel){
  const ptr=e.run(x=>x.eq_skeleton_make!(bones.length))
  if(!ptr)return undefined
  skel=e.keep(new EngineSkeleton(e,ptr,bones),ending('eq_skeleton_free',ptr))
  map.set(bones,skel)
  let bmap=bonesByEngine.get(e)
  if(!bmap){bmap=new WeakMap();bonesByEngine.set(e,bmap)}
  for(let i=0;i<bones.length;i++)bmap.set(bones[i],{skel,index:i})
 }
 return skel
}

export function canonicalBone(e:Engine,bone:object|undefined){return bone?bonesByEngine.get(e)?.get(bone):undefined}
