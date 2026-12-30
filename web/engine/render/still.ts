// WHAT STANDS STILL COSTS NOTHING. Three.js puts every matrix of every object together anew in every picture, and
// for each of them a sphere to ask whether it can be seen, once more for each shadow map. In an arena nearly all of it stands where it was
// built. Here an object is worked out again only when it has moved, or when what it hangs on has.
//
// Nobody has to say that something stands still or that it moves: place, turn and size are compared with
// those of the last time. Objects whose matrix is written by hand (matrixAutoUpdate=false, such as crowd cards)
// also cache their world matrix and world bounding sphere by comparing their 16 matrix elements in place.
//
// This module also exposes the Wave 1 / Wave 2 C++ pthread frame-graph hooks and the unified C++ BVH Frustum +
// SIMD Software Hi-Z Occlusion Culler (`createSceneCuller`) producing zero-copy Uint32Array visibility bitmasks
// in WASM memory for RenderListCache.
import * as T from 'three'
import {engine,type Block} from '../engine'

declare module '../engine'{interface Exports{
 eq_wave1_begin():void
 eq_wave1_sync():void
 eq_wave2_begin():void
 eq_wave2_sync():void
 eq_wave_stats():number
 render_cull_create(maxItems:number,hizW:number,hizH:number):number
 render_cull_free(handle:number):void
 render_cull_items_ptr(handle:number):number
 render_cull_commit(handle:number,count:number):void
 render_cull_occluders_ptr(handle:number,triCount:number):number
 render_cull_occluders_commit(handle:number,triCount:number,twoSided:number):void
 render_cull_occluder_boxes(handle:number,boxesPtr:number,boxCount:number):void
 render_cull_occluders_clear(handle:number):void
 render_cull_pass(handle:number,slot:number,vpPtr:number,layerMask:number,useHiZ:number,shadowOnly:number,webgpuDepth:number):number
 render_cull_run_wave2(handle:number,passMask:number):number
 render_cull_mask_ptr(handle:number,slot:number):number
 render_cull_stats_ptr(handle:number):number
 render_strips_create(maxBoxes:number):number
 render_strips_free(handle:number):void
 render_strips_boxes_ptr(handle:number,maxBoxes:number):number
 render_strips_commit(handle:number,count:number):void
 render_strips_cull(handle:number,planesPtr:number,viewCount:number,ox:number,oy:number,oz:number):number
 render_strips_visible_ptr(handle:number):number
 render_strips_invalidate(handle:number):void
 render_rows_in_sight_parallel(ballsPtr:number,count:number,front:number,viewPtr:number,room:number):number
}}

type Still=T.Object3D&{
 was_?:number[]      // place, turn and size of the last time (matrixAutoUpdate=true)
 mwas_?:Float64Array // last 16 elements of o.matrix (matrixAutoUpdate=false)
 mwwas_?:Float64Array// last 16 elements of o.matrixWorld (matrixWorldAutoUpdate=false)
 turn_?:number       // number of the working out that its matrix in the world comes from. No two have the same
 hung_?:number       // and that of its parent, from which it was made. -2: it hung on nothing
 ball_?:Ball
 box_?:WorldBox
 boundingSphere?:T.Sphere|null
 boundingBox?:T.Box3|null
 computeBoundingSphere?:()=>void
 computeBoundingBox?:()=>void
 geometry?:T.BufferGeometry
}
type Ball={turn:number,x:number,y:number,z:number,r:number,world:T.Sphere}
type WorldBox={turn:number,lx:number,ly:number,lz:number,hx:number,hy:number,hz:number,world:T.Box3}
let turns=0

function moved(o:Still){
 const {position:p,scale:s}=o,q=o.quaternion as unknown as {_x:number,_y:number,_z:number,_w:number},w=o.was_
 if(w===undefined){o.was_=[p.x,p.y,p.z,q._x,q._y,q._z,q._w,s.x,s.y,s.z];return true}
 if(w[0]===p.x&&w[1]===p.y&&w[2]===p.z&&w[3]===q._x&&w[4]===q._y&&w[5]===q._z&&w[6]===q._w&&w[7]===s.x&&w[8]===s.y&&w[9]===s.z)return false
 w[0]=p.x;w[1]=p.y;w[2]=p.z;w[3]=q._x;w[4]=q._y;w[5]=q._z;w[6]=q._w;w[7]=s.x;w[8]=s.y;w[9]=s.z;return true
}
function same16(a:ArrayLike<number>,b:Float64Array){
 return a[0]===b[0]&&a[1]===b[1]&&a[2]===b[2]&&a[3]===b[3]&&
  a[4]===b[4]&&a[5]===b[5]&&a[6]===b[6]&&a[7]===b[7]&&
  a[8]===b[8]&&a[9]===b[9]&&a[10]===b[10]&&a[11]===b[11]&&
  a[12]===b[12]&&a[13]===b[13]&&a[14]===b[14]&&a[15]===b[15]
}
function copy16(dst:Float64Array,src:ArrayLike<number>){
 dst[0]=src[0];dst[1]=src[1];dst[2]=src[2];dst[3]=src[3]
 dst[4]=src[4];dst[5]=src[5];dst[6]=src[6];dst[7]=src[7]
 dst[8]=src[8];dst[9]=src[9];dst[10]=src[10];dst[11]=src[11]
 dst[12]=src[12];dst[13]=src[13];dst[14]=src[14];dst[15]=src[15]
}
function matMoved(o:Still){
 const e=o.matrix.elements,w=o.mwas_
 if(w===undefined){const buf=new Float64Array(16);copy16(buf,e);o.mwas_=buf;return true}
 if(same16(e,w))return false
 copy16(w,e);return true
}
function mwMoved(o:Still){
 const e=o.matrixWorld.elements,w=o.mwwas_
 if(w===undefined){const buf=new Float64Array(16);copy16(buf,e);o.mwwas_=buf;return true}
 if(same16(e,w))return false
 copy16(w,e);return true
}
// True where children must be forced to recompute their matrixWorld.
function settle(o:Still,force:boolean){
 const parent=o.parent as Still|null,own=o.matrixAutoUpdate
 const localChanged=own?moved(o):matMoved(o)
 if(own&&localChanged)o.updateMatrix()
 if(!o.matrixWorldAutoUpdate){
  const worldChanged=mwMoved(o)
  if(worldChanged||o.turn_===undefined)o.turn_=++turns
  const told=worldChanged||o.matrixWorldNeedsUpdate||force
  o.matrixWorldNeedsUpdate=false
  return told
 }
 const from=parent===null?-2:parent.turn_??-1
 if(force||o.matrixWorldNeedsUpdate||localChanged||from!==o.hung_||from===-1){
  if(parent===null)o.matrixWorld.copy(o.matrix);else o.matrixWorld.multiplyMatrices(parent.matrixWorld,o.matrix)
  o.hung_=from;o.turn_=++turns;o.matrixWorldNeedsUpdate=false
 }
 return force
}
const sphere=new T.Sphere()
const was={world:T.Object3D.prototype.updateMatrixWorld,up:T.Object3D.prototype.updateWorldMatrix,seen:T.Frustum.prototype.intersectsObject}
function world(this:Still,force?:boolean){
 const on=settle(this,force===true),list=this.children
 for(let i=0,n=list.length;i<n;i++)list[i].updateMatrixWorld(on)
}
function up(this:Still,parents:boolean,children:boolean){
 const parent=this.parent
 if(parents&&parent!==null&&parent.matrixWorldAutoUpdate)parent.updateWorldMatrix(true,false)
 // If the parent manages its own matrixWorld and we didn't walk up, stay conservative.
 const by=parent!==null&&!parent.matrixWorldAutoUpdate
 settle(this,by)
 if(children){const list=this.children;for(let i=0,n=list.length;i<n;i++)list[i].updateWorldMatrix(false,true)}
}
function cachedWorldSphere(o:Still):T.Sphere{
 let s=o.boundingSphere
 if(s===undefined){const g=o.geometry!;if(g.boundingSphere===null)g.computeBoundingSphere();s=g.boundingSphere}
 else if(s===null){o.computeBoundingSphere!();s=o.boundingSphere}
 const {center:c,radius:r}=s!
 if(!o.matrixWorldAutoUpdate){
  if(mwMoved(o)||o.turn_===undefined)o.turn_=++turns
 }
 const turn=o.turn_
 if(turn===undefined)return sphere.copy(s!).applyMatrix4(o.matrixWorld)
 const b=o.ball_??={turn:-1,x:0,y:0,z:0,r:0,world:new T.Sphere()}
 if(b.turn!==turn||b.r!==r||b.x!==c.x||b.y!==c.y||b.z!==c.z){
  b.world.copy(s!).applyMatrix4(o.matrixWorld);b.turn=turn;b.r=r;b.x=c.x;b.y=c.y;b.z=c.z
 }
 return b.world
}
function seen(this:T.Frustum,o:Still){
 return this.intersectsSphere(cachedWorldSphere(o))
}
export function still(on=true){
 T.Object3D.prototype.updateMatrixWorld=on?world:was.world;T.Object3D.prototype.updateWorldMatrix=on?up:was.up
 T.Frustum.prototype.intersectsObject=on?seen as typeof was.seen:was.seen
}
still()

// Zero-alloc cached static world bounds & transform generation accessors.
export function worldTurnOf(o:T.Object3D):number{return (o as Still).turn_??-1}
export function worldSphereOf(o:T.Object3D,out?:T.Sphere):T.Sphere|null{
 const s=o as Still
 if(s.boundingSphere===undefined&&!s.geometry)return null
 const w=cachedWorldSphere(s)
 return out?out.copy(w):w
}
export function worldBoxOf(o:T.Object3D,out:T.Box3):boolean{
 const s=o as Still
 let lb=s.boundingBox
 if(lb===undefined){
  const g=s.geometry;if(!g)return false
  if(g.boundingBox===null)g.computeBoundingBox()
  lb=g.boundingBox
 }else if(lb===null){
  if(!s.computeBoundingBox)return false
  s.computeBoundingBox();lb=s.boundingBox
 }
 if(!lb||lb.isEmpty())return false
 if(!s.matrixWorldAutoUpdate&&(mwMoved(s)||s.turn_===undefined))s.turn_=++turns
 const turn=s.turn_,{min:lo,max:hi}=lb
 if(turn===undefined){out.copy(lb).applyMatrix4(s.matrixWorld);return true}
 const wb=s.box_??={turn:-1,lx:0,ly:0,lz:0,hx:0,hy:0,hz:0,world:new T.Box3()}
 if(wb.turn!==turn||wb.lx!==lo.x||wb.ly!==lo.y||wb.lz!==lo.z||wb.hx!==hi.x||wb.hy!==hi.y||wb.hz!==hi.z){
  wb.world.copy(lb).applyMatrix4(s.matrixWorld)
  wb.turn=turn;wb.lx=lo.x;wb.ly=lo.y;wb.lz=lo.z;wb.hx=hi.x;wb.hy=hi.y;wb.hz=hi.z
 }
 out.copy(wb.world);return true
}

// ============================================================================
// Wave 1 / Wave 2 Per-Frame Pthread Scheduler Hooks
// ============================================================================

export function wave1Begin(){engine()?.x.eq_wave1_begin?.()}
export function wave1Sync(){engine()?.x.eq_wave1_sync?.()}
export function wave2Begin(){engine()?.x.eq_wave2_begin?.()}
export function wave2Sync(){engine()?.x.eq_wave2_sync?.()}

export interface WaveTimingStats{
 simUs:number;cullUs:number;simTasks:number;cullTasks:number;workers:number;frame:number
}
const waveStatsOut:WaveTimingStats={simUs:0,cullUs:0,simTasks:0,cullTasks:0,workers:0,frame:0}
let waveStatsBuf:ArrayBuffer|undefined,waveStatsView:Uint32Array|undefined,waveStatsPtr=0
export function waveStats():WaveTimingStats{
 const e=engine()
 if(!e||typeof e.x.eq_wave_stats!=='function')return waveStatsOut
 const ptr=e.x.eq_wave_stats(),buf=e.x.memory.buffer as ArrayBuffer
 if(!waveStatsView||waveStatsBuf!==buf||waveStatsPtr!==ptr){
  waveStatsBuf=buf;waveStatsPtr=ptr;waveStatsView=new Uint32Array(buf,ptr,8)
 }
 waveStatsOut.simUs=waveStatsView[0];waveStatsOut.cullUs=waveStatsView[1]
 waveStatsOut.simTasks=waveStatsView[2];waveStatsOut.cullTasks=waveStatsView[3]
 waveStatsOut.workers=waveStatsView[4];waveStatsOut.frame=waveStatsView[5]
 return waveStatsOut
}

// ============================================================================
// Unified C++ BVH Frustum + SIMD Software Hi-Z Occlusion Culler Bridge
// ============================================================================

export const CullFlag={
 None:0,
 AlwaysVisible:1<<0,
 NoHiZ:1<<1,
 Dynamic:1<<2,
 ShadowCaster:1<<3,
 Hidden:1<<4
} as const

export interface VisibilityCacheLike{
 readonly version:number
 ensureFresh():void
 assignSequentialCullIndices():readonly T.Object3D[]
 setVisibilityMask(camera:T.Camera,bits:Uint32Array|null,count?:number):void
}

export interface CullStatsSnapshot{
 total:number;mainVisible:number;frustumCulled:number;hizCulled:number;occluderTris:number;rasterUs:number;cullUs:number;words:number
}
export interface SceneCuller{
 readonly handle:number
 readonly active:boolean
 readonly count:number
 registerObjects(objects:readonly T.Object3D[],opts?:{dynamic?:(o:T.Object3D)=>boolean,noHiZ?:(o:T.Object3D)=>boolean,occluder?:(o:T.Object3D)=>boolean}):number
 setOccluderBoxes(boxes:Float32Array,boxCount:number):void
 setOccluderTriangles(xyz:Float32Array,triCount:number,twoSided?:boolean):void
 updateDynamic():void
 setPass(slot:number,camera:T.Camera,opts?:{useHiZ?:boolean,shadowOnly?:boolean}):void
 runWave2(passMask?:number):number
 cullForCache(cache:VisibilityCacheLike,mainCamera:T.Camera,shadowCamera?:T.Camera,useHiZ?:boolean):number
 mask(slot?:number):Uint32Array
 isVisible(index:number,slot?:number):boolean
 stats():CullStatsSnapshot
 dispose():void
}

const tmpVP=new T.Matrix4(),tmpBox=new T.Box3(),tmpSph=new T.Sphere(),emptyMask=new Uint32Array(0)
const isVerifiedOccluderBox=(o:T.Object3D)=>{
 // NEVER rasterize arbitrary curved/hollow/non-convex meshes' outer Box3 AABBs as solid Hi-Z bricks
 // (e.g. horseshoe grandstands, vaulted hall roofs, L-shaped perimeter walls enclose empty air!).
 // Only accept explicitly verified solid convex box occluders (`userData.occluder === true`);
 // arbitrary shapes may supply exact opaque triangles via `setOccluderTriangles(...)`.
 return !!o.visible&&o.userData.occluder===true
}

export function createSceneCuller(maxItems=4096,hizW=256,hizH=128):SceneCuller{
 const e=engine()
 const hasApi=!!e&&typeof e.x.render_cull_create==='function'
 let handle=hasApi?e!.x.render_cull_create(maxItems,hizW,hizH):0
 let vpBlock:Block|undefined=handle?e!.alloc(64,'render'):undefined
 let boxBlock:Block|undefined
 let count=0,words=0,lastCacheVersion=-1

 // Cached typed-array views over WASM memory (refreshed only if memory.buffer grows).
 let memBuf:ArrayBuffer|undefined
 let itemsPtr=0,itemsF32:Float32Array|undefined,itemsU32:Uint32Array|undefined
 let statsPtr=0,statsU32:Uint32Array|undefined
 const maskPtrs=[0,0,0,0],maskViews:(Uint32Array|undefined)[]=[undefined,undefined,undefined,undefined]

 // Transform generation tracking for O(dirty) per-frame updates without JS allocations.
 let registered:readonly T.Object3D[]=[]
 let itemTurns=new Int32Array(0)
 const statsSnap:CullStatsSnapshot={total:0,mainVisible:0,frustumCulled:0,hizCulled:0,occluderTris:0,rasterUs:0,cullUs:0,words:0}

 function refreshViews(){
  if(!handle)return false
  const eng=engine();if(!eng)return false
  const buf=eng.x.memory.buffer as ArrayBuffer
  const ip=eng.x.render_cull_items_ptr(handle)
  if(memBuf!==buf||itemsPtr!==ip||!itemsF32){
   memBuf=buf;itemsPtr=ip
   itemsF32=new Float32Array(buf,ip,maxItems*12)
   itemsU32=new Uint32Array(buf,ip,maxItems*12)
   statsPtr=eng.x.render_cull_stats_ptr(handle)
   statsU32=statsPtr?new Uint32Array(buf,statsPtr,8):undefined
   for(let s=0;s<4;s++){
    maskPtrs[s]=eng.x.render_cull_mask_ptr(handle,s)
    maskViews[s]=maskPtrs[s]&&words?new Uint32Array(buf,maskPtrs[s],words):undefined
   }
  }
  return true
 }
 function writeItem(i:number,o:T.Object3D,flags:number){
  const f=itemsF32!,u=itemsU32!,base=i*12
  const anyO=o as T.Object3D&{isSkinnedMesh?:boolean,isInstancedMesh?:boolean,isBatchedMesh?:boolean,isSprite?:boolean,geometry?:T.BufferGeometry}
  const isSkinned=!!anyO.isSkinnedMesh
  const isInstanced=!!anyO.isInstancedMesh||!!anyO.isBatchedMesh
  const geom=anyO.geometry
  const posAttr=geom?.attributes?.position as (T.BufferAttribute|T.InterleavedBufferAttribute|undefined)
  const posUsage=posAttr&&((posAttr as T.InterleavedBufferAttribute).isInterleavedBufferAttribute?(posAttr as T.InterleavedBufferAttribute).data.usage:(posAttr as T.BufferAttribute).usage)
  const dynamicGeom=!!anyO.isSprite||
   (!isInstanced&&!!(geom as T.InstancedBufferGeometry|undefined)?.isInstancedBufferGeometry)||
   (!isInstanced&&posUsage!==undefined&&posUsage!==T.StaticDrawUsage)||
   (!isInstanced&&!!(geom&&Object.keys(geom.morphAttributes).length))
  if(!o.frustumCulled||dynamicGeom){
   f[base]=f[base+1]=f[base+2]=f[base+3]=f[base+4]=f[base+5]=0
   f[base+6]=f[base+7]=f[base+8]=f[base+9]=0
   flags|=CullFlag.AlwaysVisible
  }else if(isSkinned||isInstanced){
   // SkinnedMesh, InstancedMesh, and BatchedMesh: match Three.js frustum.intersectsObject(o) via
   // worldSphereOf(o) (which uses o.boundingSphere / o.computeBoundingSphere()), never Hi-Z occluded.
   flags|=CullFlag.NoHiZ
   if(worldSphereOf(o,tmpSph)&&Number.isFinite(tmpSph.radius)&&tmpSph.radius>0){
    const {x,y,z}=tmpSph.center,r=tmpSph.radius
    f[base]=x-r;f[base+1]=y-r;f[base+2]=z-r;f[base+3]=x+r;f[base+4]=y+r;f[base+5]=z+r
    f[base+6]=x;f[base+7]=y;f[base+8]=z;f[base+9]=r
   }else{
    f[base]=f[base+1]=f[base+2]=f[base+3]=f[base+4]=f[base+5]=0
    f[base+6]=f[base+7]=f[base+8]=f[base+9]=0
    flags|=CullFlag.AlwaysVisible
   }
  }else if(worldBoxOf(o,tmpBox)){
   tmpBox.getBoundingSphere(tmpSph)
   const boxR=tmpSph.radius
   // Only expand if a custom boundingSphere was explicitly padded beyond the box (e.g. wind sway).
   const ws=worldSphereOf(o)
   if(ws&&ws.radius>boxR+1e-3){
    const pad=ws.radius-boxR
    tmpBox.min.x-=pad;tmpBox.min.y-=pad;tmpBox.min.z-=pad
    tmpBox.max.x+=pad;tmpBox.max.y+=pad;tmpBox.max.z+=pad
    tmpSph.copy(ws)
   }
   f[base]=tmpBox.min.x;f[base+1]=tmpBox.min.y;f[base+2]=tmpBox.min.z
   f[base+3]=tmpBox.max.x;f[base+4]=tmpBox.max.y;f[base+5]=tmpBox.max.z
   f[base+6]=tmpSph.center.x;f[base+7]=tmpSph.center.y;f[base+8]=tmpSph.center.z;f[base+9]=tmpSph.radius
  }else if(worldSphereOf(o,tmpSph)){
   const {x,y,z}=tmpSph.center,r=tmpSph.radius
   f[base]=x-r;f[base+1]=y-r;f[base+2]=z-r;f[base+3]=x+r;f[base+4]=y+r;f[base+5]=z+r
   f[base+6]=x;f[base+7]=y;f[base+8]=z;f[base+9]=r
  }else{
   f[base]=f[base+1]=f[base+2]=f[base+3]=f[base+4]=f[base+5]=0
   f[base+6]=f[base+7]=f[base+8]=f[base+9]=0
   flags|=CullFlag.AlwaysVisible
  }
  // Note: RenderListCache filters object.visible directly, so we do NOT bake static !o.visible as Hidden
  // (preventing stale culling if an initially hidden mesh becomes visible later without topology rebuild).
  if(o.castShadow)flags|=CullFlag.ShadowCaster
  u[base+10]=flags
  u[base+11]=o.layers.mask>>>0
 }

 const api:SceneCuller={
  get handle(){return handle},
  get active(){return handle!==0&&!!engine()},
  get count(){return count},

  registerObjects(objects,opts){
   registered=objects
   count=Math.min(objects.length,maxItems)
   words=(count+31)>>>5
   if(!handle||!refreshViews())return 0
   const eng=engine()!
   eng.x.render_cull_occluders_clear(handle)
   if(itemTurns.length<count)itemTurns=new Int32Array(count)
   const occBoxes:number[]=[]
   for(let i=0;i<count;i++){
    const o=objects[i]
    const anyO=o as T.Object3D&{isSkinnedMesh?:boolean,isInstancedMesh?:boolean,isBatchedMesh?:boolean}
    const isSkinned=!!anyO.isSkinnedMesh
    const isInstanced=!!anyO.isInstancedMesh||!!anyO.isBatchedMesh
    const isDyn=isSkinned||isInstanced||!!o.userData.dynamic||(opts?.dynamic?.(o)??false)
    let flags=isDyn?CullFlag.Dynamic:CullFlag.None
    const hasBox=!isSkinned&&!isInstanced&&worldBoxOf(o,tmpBox)
    const isOcc=!isDyn&&hasBox&&(opts?.occluder?opts.occluder(o):isVerifiedOccluderBox(o))
    // Occluders, hero/skinned, instanced/batched, and transparent objects never self-occlude via Hi-Z.
    const mat=o instanceof T.Mesh?(Array.isArray(o.material)?o.material[0]:o.material):undefined
    if(isOcc||isSkinned||isInstanced||o.userData.noHiZ||mat?.transparent||(opts?.noHiZ?.(o)??false))flags|=CullFlag.NoHiZ
    if(isOcc){occBoxes.push(tmpBox.min.x,tmpBox.min.y,tmpBox.min.z,tmpBox.max.x,tmpBox.max.y,tmpBox.max.z)}
    writeItem(i,o,flags)
    itemTurns[i]=worldTurnOf(o)
   }
   eng.x.render_cull_commit(handle,count)
   if(occBoxes.length){
    const nBoxes=occBoxes.length/6
    if(!boxBlock||boxBlock.bytes<occBoxes.length*4){boxBlock?.free();boxBlock=eng.alloc(occBoxes.length*4,'render')}
    boxBlock.f32.set(occBoxes)
    eng.x.render_cull_occluder_boxes(handle,boxBlock.at,nBoxes)
   }
   // Refresh mask views for the committed word count.
   memBuf=undefined;refreshViews()
   return count
  },

  setOccluderBoxes(boxes,boxCount){
   const eng=engine();if(!handle||!eng||!boxCount)return
   const bytes=boxCount*24
   if(!boxBlock||boxBlock.bytes<bytes){boxBlock?.free();boxBlock=eng.alloc(bytes,'render')}
   boxBlock.f32.set(boxes.length===boxCount*6?boxes:boxes.subarray(0,boxCount*6))
   eng.x.render_cull_occluders_clear(handle)
   eng.x.render_cull_occluder_boxes(handle,boxBlock.at,boxCount)
  },

  setOccluderTriangles(xyz,triCount,twoSided=false){
   const eng=engine();if(!handle||!eng||!triCount)return
   const ptr=eng.x.render_cull_occluders_ptr(handle,triCount)
   if(!ptr)return
   const dst=new Float32Array(eng.x.memory.buffer as ArrayBuffer,ptr,triCount*9)
   dst.set(xyz.length===triCount*9?xyz:xyz.subarray(0,triCount*9))
   eng.x.render_cull_occluders_commit(handle,triCount,twoSided?1:0)
   memBuf=undefined
  },

  updateDynamic(){
   if(!handle||!count||!refreshViews())return
   const f=itemsF32!,u=itemsU32!
   let promoted=false
   for(let i=0;i<count;i++){
    const o=registered[i],turn=worldTurnOf(o),base=i*12,curFlags=u[base+10]
    let dirty=turn!==itemTurns[i]
    if(!dirty&&o.frustumCulled&&((o as T.InstancedMesh).isInstancedMesh||(o as unknown as {isBatchedMesh?:boolean}).isBatchedMesh)){
     const ws=worldSphereOf(o)
     if(ws&&(ws.radius!==f[base+9]||ws.center.x!==f[base+6]||ws.center.y!==f[base+7]||ws.center.z!==f[base+8]))dirty=true
    }
    if(dirty){
     if((curFlags&CullFlag.Dynamic)===0)promoted=true
     const nextFlags=(curFlags&CullFlag.NoHiZ)|CullFlag.Dynamic
     writeItem(i,o,nextFlags)
     itemTurns[i]=turn
    }
   }
   // If a previously static object moved (e.g., knocked fence rail), move it out of the static BVH once.
   if(promoted)engine()?.x.render_cull_commit(handle,count)
  },

  setPass(slot,camera,opts){
   const eng=engine();if(!handle||!eng||!vpBlock)return
   // Defense-in-depth (#128): ensure camera.matrixWorldInverse is fresh even on Frame 1 or camera cuts.
   camera.matrixWorldInverse.copy(camera.matrixWorld).invert()
   tmpVP.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
   vpBlock.f32.set(tmpVP.elements)
   const webgpu=camera.coordinateSystem===T.WebGPUCoordinateSystem?1:0
   eng.x.render_cull_pass(handle,slot,vpBlock.at,camera.layers.mask>>>0,opts?.useHiZ?1:0,opts?.shadowOnly?1:0,webgpu)
  },

  runWave2(passMask=1){
   const eng=engine();if(!handle||!eng)return 0
   return eng.x.render_cull_run_wave2(handle,passMask)
  },

  cullForCache(cache,mainCamera,shadowCamera,useHiZ=true){
   if(!handle||!engine())return 0
   cache.ensureFresh()
   if(cache.version!==lastCacheVersion){
    api.registerObjects(cache.assignSequentialCullIndices())
    lastCacheVersion=cache.version
   }
   api.updateDynamic()
   api.setPass(0,mainCamera,{useHiZ})
   let maskBits=1
   if(shadowCamera){
    api.setPass(1,shadowCamera,{useHiZ:false,shadowOnly:true})
    maskBits|=2
   }
   const vis=api.runWave2(maskBits)
   cache.setVisibilityMask(mainCamera,api.mask(0),count)
   if(shadowCamera)cache.setVisibilityMask(shadowCamera,api.mask(1),count)
   return vis
  },

  mask(slot=0){
   if(!handle||!words||!refreshViews())return emptyMask
   return maskViews[slot]??emptyMask
  },

  isVisible(index,slot=0){
   if(!handle||index<0||index>=count)return true
   const m=api.mask(slot)
   return ((m[index>>>5]>>>(index&31))&1)!==0
  },

  stats(){
   if(!handle||!refreshViews()||!statsU32)return statsSnap
   statsSnap.total=statsU32[0];statsSnap.mainVisible=statsU32[1]
   statsSnap.frustumCulled=statsU32[2];statsSnap.hizCulled=statsU32[3]
   statsSnap.occluderTris=statsU32[4];statsSnap.rasterUs=statsU32[5]
   statsSnap.cullUs=statsU32[6];statsSnap.words=statsU32[7]
   return statsSnap
  },

  dispose(){
   if(handle){engine()?.x.render_cull_free?.(handle);handle=0}
   vpBlock?.free();vpBlock=undefined
   boxBlock?.free();boxBlock=undefined
   memBuf=undefined;itemsF32=itemsU32=statsU32=undefined
   for(let s=0;s<4;s++)maskViews[s]=undefined
   registered=[];count=words=0;lastCacheVersion=-1
  }
 }
 return api
}
