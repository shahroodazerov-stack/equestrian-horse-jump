// AUTOMATIC DETAIL. Whoever builds a place makes his meshes as fine as they look good from near, and hands
// the place over: refine(scene). A second core cuts every heavy mesh that stands still into pieces of a
// hundred triangles, in all sizes, and from then on each picture draws of it what lies before the lens, and
// as fine as somebody can see. Nothing has to be built twice, and materials and corners stay as they are.
//
// Until the pieces are there the mesh is drawn as it always was. The same without the engine.
import * as T from 'three'
import type {Block,Engine} from '../engine'
import {engine} from '../engine'
import {sendEngineModule} from '../wasm-pool'
import {attachShadowLite} from '../../lite'
import {readers} from '../../view/let-go'
import {decodePiece,decodePiecesPack,fingerprintHeavy,type PieceRecord} from './disk'
import type {BouncedReport,Fine,Gather,Gathered,Heavy,Peek,Row,Shade,Shaded} from './pieces-core'
export const detail={
 on:true,
 bent:.6,      // the same for what bends: a crease in a sleeve opens what lay flat when the pieces were made
 pixels:.7,    // points of the picture that a surface may be off. Below one nobody finds it, and above two the outline gets corners
 shadow:2.8,   // the same for a shadow map, in points of that map (finer than a PCF/PCSS filter kernel, 4-8x fewer shadow tris)
 least:4000    // triangles. A smaller mesh is not worth asking about
}
export type Cut={index:T.BufferAttribute,starts:Int32Array,counts:Int32Array,ranges:number}
declare module 'three'{interface Mesh{pieces?:Pieces} interface BufferGeometry{ofPieces?:T.BufferAttribute}}
declare module '../engine'{interface Exports{
 render_pieces_batch_buf?(cap:number):number
 render_pieces_choose_batch?(count:number,cullHandle:number):void
 eq_unlz?(from:number,size:number,to:number,whole:number):number
}}

// Cached full-heap WASM views refreshed ONLY when engine instance or memory.buffer changes (zero per-draw allocations).
let heapEngine:Engine|undefined,heapBuf:ArrayBufferLike|undefined
let heapU32:Uint32Array|undefined,heapF32:Float32Array|undefined,heapI32:Int32Array|undefined
let lensOff=0,seenValid=false,seenHeight=-1,seenPixels=-1,isSharedMem=false
const seenWorld=new Float64Array(16),seenLens=new Float64Array(16)
const tmpMat=new T.Matrix4()

function syncHeap(e:Engine){
 const b=e.x.memory.buffer
 if(e!==heapEngine||b!==heapBuf){
  heapEngine=e;heapBuf=b
  heapU32=new Uint32Array(b);heapF32=new Float32Array(b);heapI32=new Int32Array(b)
  isSharedMem=typeof SharedArrayBuffer!=='undefined'&&b instanceof SharedArrayBuffer
  lensOff=e.x.render_lens()>>>2
  seenValid=false
 }
}

// What of three.js knows which lens looks: tools/three/patch.ts asks before each draw.
function look(e:Engine,camera:T.Camera,height:number){
 syncHeap(e)
 const mw=camera.matrixWorld.elements,p=camera.projectionMatrix.elements,pixels=p[15]===1?detail.shadow:detail.pixels
 if(seenValid&&seenHeight===height&&seenPixels===pixels){
  let same=true
  for(let i=0;i<16;i++)if(seenWorld[i]!==mw[i]||seenLens[i]!==p[i]){same=false;break}
  if(same)return
 }
 // Keep matrixWorldInverse in sync when called pre-render (preparePieces) before Three.js inverts it.
 camera.matrixWorldInverse.copy(camera.matrixWorld).invert()
 const v=camera.matrixWorldInverse.elements,f=heapF32!,o=lensOff
 for(let i=0;i<16;i++){seenWorld[i]=mw[i];f[o+i]=v[i];seenLens[i]=p[i];f[o+16+i]=p[i]}
 f[o+32]=height;f[o+33]=pixels
 e.x.render_lens_set()
 seenHeight=height;seenPixels=pixels;seenValid=true
}
const none=new Int32Array(0)

// Wave-2 parallel batch state (coordinated with engine/render/web/cull.cpp).
type BatchSlot={mesh:T.Mesh,pieces:Pieces}
const liveBatches:BatchSlot[]=[]
let batchPassSeq=0,batchCamera:T.Camera|undefined,batchHeight=-1
const batchEntries:BatchSlot[]=[]

export class Pieces{
 readonly rows:Block
 readonly out:Block
 readonly world:Block
 readonly fours:number
 readonly margin:number
 readonly bytes:number
 private readonly answer:Cut
 private readonly wasIndex:T.BufferAttribute|null
 private readonly wasPosition:number
 private readonly wasIndexVersion:number
 private readonly wasStart:number
 private readonly wasCount:number
 private gone=false
 // Direct zero-copy views into WASM `out` when memory is a non-shared ArrayBuffer.
 private directBuf:ArrayBufferLike|undefined
 private directStarts:Int32Array=none
 private directCounts:Int32Array=none
 // Pre-allocated non-SAB buffers used when running with SharedArrayBuffer pthreads.
 private copyStarts:Int32Array=none
 private copyCounts:Int32Array=none
 private readonly kept:{step:number,triangles:number,cut:Cut}[]
 // Wave-2 pre-computed cut (isolated from `this.out` / `this.answer` so intervening shadow/mirror passes cannot clobber it).
 private readonly batchAnswer:Cut
 private batchStarts:Int32Array
 private batchCounts:Int32Array
 private batchPass=0
 private batchMesh:T.Mesh|undefined
 private batchBacks=-1
 private batchTris=0
 private batchSeen=0
 // How far a horse reaches from the root of its bones, and metres of the place for one of the mesh.
 reach=1.9;stretch=1
 readonly cost={triangles:0,seen:0}
 constructor(readonly geometry:T.BufferGeometry,fine:PieceRecord|Extract<Fine,{pieces:ArrayBuffer}>,margin:number,drawn?:{start:number,count:number}){
  const e=engine()!;this.fours=fine.pieces.byteLength/320;this.margin=margin
  this.rows=e.alloc(fine.pieces.byteLength,'render');this.rows.u8.set(new Uint8Array(fine.pieces))
  this.out=e.alloc(this.fours*4*8,'render');this.world=e.alloc(64,'render')
  this.bytes=fine.index.BYTES_PER_ELEMENT
  syncHeap(e)
  const half=this.fours*4
  if(isSharedMem){
   const cap=Math.min(half,256)
   this.copyStarts=new Int32Array(cap);this.copyCounts=new Int32Array(cap)
   this.answer={index:new T.BufferAttribute(fine.index,1),starts:this.copyStarts,counts:this.copyCounts,ranges:0}
  }else{
   this.syncDirect(e.x.memory.buffer)
   this.answer={index:new T.BufferAttribute(fine.index,1),starts:this.directStarts,counts:this.directCounts,ranges:0}
  }
  this.answer.index.name='Pieces';geometry.ofPieces=this.answer.index
  const batchCap=Math.min(half,128)
  this.batchStarts=new Int32Array(batchCap);this.batchCounts=new Int32Array(batchCap)
  this.batchAnswer={index:this.answer.index,starts:this.batchStarts,counts:this.batchCounts,ranges:0}
  this.wasIndex=geometry.index
  this.wasPosition=versionOf(geometry.attributes.position as T.BufferAttribute|T.InterleavedBufferAttribute)
  this.wasIndexVersion=geometry.index?.version??0
  this.wasStart=drawn?.start??geometry.drawRange.start
  this.wasCount=drawn?.count??geometry.drawRange.count
  const initCap=Math.min(half,128)
  this.kept=[
   {step:NaN,triangles:0,cut:{index:this.answer.index,starts:new Int32Array(initCap),counts:new Int32Array(initCap),ranges:0}},
   {step:NaN,triangles:0,cut:{index:this.answer.index,starts:new Int32Array(initCap),counts:new Int32Array(initCap),ranges:0}}
  ]
 }
 private syncDirect(b:ArrayBufferLike){
  if(this.directBuf!==b){
   const half=this.fours*4
   this.directBuf=b
   this.directStarts=new Int32Array(b,this.out.at,half)
   this.directCounts=new Int32Array(b,this.out.at+4*half,half)
  }
 }
 private finishOut(e:Engine,n:number,tris:number,seen:number){
  const ans=this.answer
  if(isSharedMem){
   if(this.copyStarts.length<n){const cap=Math.max(n*2,64);this.copyStarts=new Int32Array(cap);this.copyCounts=new Int32Array(cap)}
   const src=this.out.at>>>2,half=this.fours*4,all=heapI32!,st=this.copyStarts,ct=this.copyCounts
   for(let i=0;i<n;i++){st[i]=all[src+i];ct[i]=all[src+half+i]}
   ans.starts=st;ans.counts=ct
  }else{
   this.syncDirect(e.x.memory.buffer)
   ans.starts=this.directStarts;ans.counts=this.directCounts
  }
  ans.ranges=n;this.cost.triangles=tris;this.cost.seen=seen
 }
 /** @internal */
 _validFor(object:T.Mesh):boolean{
  const g=this.geometry
  if(this.gone||!detail.on||object.geometry!==g||g.drawRange.start!==this.wasStart||g.drawRange.count!==this.wasCount)return false
  const pAttr=g.attributes.position as T.BufferAttribute|T.InterleavedBufferAttribute
  const pVer=(pAttr as T.InterleavedBufferAttribute).isInterleavedBufferAttribute?(pAttr as T.InterleavedBufferAttribute).data.version:(pAttr as T.BufferAttribute).version
  const iVer=g.index?g.index.version:0
  return g.index===this.wasIndex&&pVer===this.wasPosition&&(iVer===this.wasIndexVersion||!!g.userData.sorted)
 }
 /** @internal */
 _stampBatch(mesh:T.Mesh,pass:number,backs:number,n:number,tris:number,seen:number){
  // Copy Wave-2 main-camera ranges out of `this.out` into isolated `batchStarts`/`batchCounts`
  // so shadow/mirror passes reusing `this.out` / `this.answer` never clobber the main pass.
  if(this.batchStarts.length<n){const cap=Math.max(n*2,64);this.batchStarts=new Int32Array(cap);this.batchCounts=new Int32Array(cap)}
  const src=this.out.at>>>2,half=this.fours*4,all=heapI32!,st=this.batchStarts,ct=this.batchCounts
  for(let i=0;i<n;i++){st[i]=all[src+i];ct[i]=all[src+half+i]}
  this.batchAnswer.starts=st;this.batchAnswer.counts=ct;this.batchAnswer.ranges=n
  this.batchPass=pass;this.batchMesh=mesh;this.batchBacks=backs
  this.batchTris=tris;this.batchSeen=seen
  this.cost.triangles=tris;this.cost.seen=seen
 }
 measure(o:T.SkinnedMesh){
  tmpMat.multiplyMatrices(o.skeleton.bones[0].matrixWorld,o.skeleton.boneInverses[0]).multiply(o.bindMatrix)
  this.stretch=tmpMat.getMaxScaleOnAxis()||1
 }
 // Horses and riders. The pieces were made of the resting shape; how large they are for the lens is the same in any pose.
 // Up close (<= 4 m) keeps 100% full detail, ramping smoothly over 4-8 m into screen-error cluster LOD; shadow maps use detail.shadow.
 private bent(e:Engine,camera:T.Camera,object:T.SkinnedMesh,height:number){
  syncHeap(e)
  const {out,fours}=this,b=object.skeleton.bones[0].matrixWorld.elements,c=camera.matrixWorld.elements,p=camera.projectionMatrix.elements,flat=p[15]===1
  let size:number
  if(flat){
   size=2/(p[5]*height)*detail.shadow
  }else{
   const dist=Math.hypot(b[12]-c[12],b[13]-c[13],b[14]-c[14])
   if(dist<=4){size=1e-6}
   else{
    const t=dist<8?(dist-4)*.25:1,ramp=t<1?.15+.85*(t*t*(3-2*t)):1
    size=2/(p[5]*height)*detail.bent*ramp*Math.max(.05,dist-this.reach)
   }
  }
  // In steps of a fifth, so that a horse at the same distance keeps what it has.
  const step=size<=1e-5?-128:Math.floor(Math.log(size/this.stretch)/.18),slot=flat?1:0,k=this.kept[slot]
  if(k.step!==step){
   const half=fours*4,metres=step===-128?0:Math.exp(step*.18)
   const at=e.x.render_pieces_level(this.rows.at,fours,metres,this.bytes,out.at,out.at+4*half)
   syncHeap(e)
   const o=at>>>2,n=heapU32![o],tris=heapU32![o+1]
   if(k.cut.starts.length<n){const cap=Math.max(n*2,64);k.cut.starts=new Int32Array(cap);k.cut.counts=new Int32Array(cap)}
   const src=out.at>>>2,all=heapI32!,st=k.cut.starts,ct=k.cut.counts
   for(let i=0;i<n;i++){st[i]=all[src+i];ct[i]=all[src+half+i]}
   k.step=step;k.cut.ranges=n;k.triangles=tris
  }
  this.cost.triangles=k.triangles
  return k.cut
 }
 // What to draw of it for this lens. Nothing at all: draw the mesh as it is.
 cut(camera:T.Camera,material:T.Material,object:T.Mesh,height:number):Cut|undefined{
  const e=engine(),g=this.geometry
  if(!e||this.gone||!detail.on||object.geometry!==g||g.drawRange.start!==this.wasStart||g.drawRange.count!==this.wasCount)return
  if((object as T.SkinnedMesh).isSkinnedMesh)return g.index===this.wasIndex?this.bent(e,camera,object as T.SkinnedMesh,height):undefined
  // Wave-2 pre-computed fast path: O(1), zero WASM calls, zero allocations, isolated from shadow/mirror cuts.
  if(this.batchPass===batchPassSeq&&this.batchMesh===object&&camera===batchCamera&&height===batchHeight){
   const wantBacks=material.side!==T.FrontSide?1:0
   if(wantBacks===this.batchBacks||this.batchBacks===1&&wantBacks===0&&(object.material as T.Material).side===T.FrontSide){
    this.cost.triangles=this.batchTris;this.cost.seen=this.batchSeen
    return this.batchAnswer
   }
  }
  const pAttr=g.attributes.position as T.BufferAttribute|T.InterleavedBufferAttribute
  const pVer=(pAttr as T.InterleavedBufferAttribute).isInterleavedBufferAttribute?(pAttr as T.InterleavedBufferAttribute).data.version:(pAttr as T.BufferAttribute).version
  const iVer=g.index?g.index.version:0
  if(g.index!==this.wasIndex||pVer!==this.wasPosition||(iVer!==this.wasIndexVersion&&!g.userData.sorted))return
  look(e,camera,height)
  const m=object.matrixWorld.elements,here=m[0]===1&&m[5]===1&&m[10]===1&&!m[12]&&!m[13]&&!m[14]&&!m[1]&&!m[2]&&!m[4]&&!m[6]&&!m[8]&&!m[9]
  if(!here){const w=this.world.f32;for(let i=0;i<16;i++)w[i]=m[i]}
  const {out,fours}=this,half=fours*4
  const backs=material.side!==T.FrontSide||(!here&&object.matrixWorld.determinant()<0)?1:0
  const at=e.x.render_pieces_choose(this.rows.at,fours,here?0:this.world.at,backs,this.margin,this.bytes,out.at,out.at+4*half)
  syncHeap(e)
  const o=at>>>2
  this.finishOut(e,heapU32![o],heapU32![o+1],heapU32![o+2])
  return this.answer
 }
 free(){
  if(this.gone)return
  this.gone=true;this.batchPass=0;this.batchMesh=undefined
  this.rows.free();this.out.free();this.world.free()
  for(let i=liveBatches.length-1;i>=0;i--)if(liveBatches[i].pieces===this){liveBatches[i]=liveBatches[liveBatches.length-1];liveBatches.pop()}
 }
}

// Wave-2 parallel Pieces selection: dispatches all active static Pieces meshes to C++ jobs::parallelFor in ONE call.
// Called right after camera.updateMatrix() and before rendering; gracefully no-ops if engine.wasm lacks batch export.
export function preparePieces(camera:T.Camera,height:number,cullHandle=0):number{
 const e=engine()
 if(!e||!detail.on||!liveBatches.length||!e.x.render_pieces_batch_buf||!e.x.render_pieces_choose_batch)return 0
 look(e,camera,height)
 batchEntries.length=0
 for(let i=0;i<liveBatches.length;i++){
  const s=liveBatches[i],o=s.mesh,p=s.pieces
  if(!o.visible||!o.parent||!p._validFor(o))continue
  // Skip geometries shared across multiple meshes so each instance keeps its own matrixWorld in cut().
  if(sharedGeoms.has(p))continue
  batchEntries.push(s)
 }
 const count=batchEntries.length
 if(!count)return 0
 const bufPtr=e.x.render_pieces_batch_buf(count)
 if(!bufPtr)return 0
 syncHeap(e)
 const u=heapU32!,f=heapF32!,base=bufPtr>>>2
 const allowHiZ=cullHandle?1:0
 for(let i=0;i<count;i++){
  const {mesh:o,pieces:p}=batchEntries[i],m=o.matrixWorld.elements
  const here=m[0]===1&&m[5]===1&&m[10]===1&&!m[12]&&!m[13]&&!m[14]&&!m[1]&&!m[2]&&!m[4]&&!m[6]&&!m[8]&&!m[9]
  if(!here){const w=p.world.f32;for(let k=0;k<16;k++)w[k]=m[k]}
  const mat=o.material as T.Material
  const backs=mat.side!==T.FrontSide||(!here&&o.matrixWorld.determinant()<0)?1:0
  const half=p.fours*4,at=base+i*12
  u[at]=p.rows.at;u[at+1]=p.fours;u[at+2]=here?0:p.world.at;u[at+3]=backs
  f[at+4]=p.margin;u[at+5]=p.bytes;u[at+6]=p.out.at;u[at+7]=p.out.at+4*half
  u[at+8]=allowHiZ;u[at+9]=0;u[at+10]=0;u[at+11]=0
 }
 e.x.render_pieces_choose_batch(count,cullHandle)
 syncHeap(e)
 const uAfter=heapU32!,pass=++batchPassSeq
 batchCamera=camera;batchHeight=height
 for(let i=0;i<count;i++){
  const {mesh:o,pieces:p}=batchEntries[i],at=base+i*12
  p._stampBatch(o,pass,uAfter[at+3],uAfter[at+9],uAfter[at+10],uAfter[at+11])
 }
 return count
}
export function endPiecesPass(){batchCamera=undefined;batchHeight=-1}
const sharedGeoms=new WeakSet<Pieces>()

const versions=(g:T.BufferGeometry)=>({index:g.index,position:versionOf(g.attributes.position as T.BufferAttribute|T.InterleavedBufferAttribute),indexVersion:g.index?.version??0,start:g.drawRange.start,count:g.drawRange.count})
const versionOf=(a:T.BufferAttribute|T.InterleavedBufferAttribute)=>(a as T.InterleavedBufferAttribute).isInterleavedBufferAttribute?(a as T.InterleavedBufferAttribute).data.version:(a as T.BufferAttribute).version

const largest=(a:ArrayLike<number>)=>a instanceof Uint8Array?255:a instanceof Int8Array?127:a instanceof Uint16Array?65535:a instanceof Int16Array?32767:1
const row=(a:T.BufferAttribute|T.InterleavedBufferAttribute):Row=>{
 const i=a as T.InterleavedBufferAttribute,own=!i.isInterleavedBufferAttribute
 const arr=(own?(a as T.BufferAttribute).array:i.data.array) as Row['array']
 const half=!!(a as unknown as {isFloat16BufferAttribute?:boolean}).isFloat16BufferAttribute
 return {array:arr,size:Math.min(4,a.itemSize),from:own?0:i.offset,step:own?a.itemSize:i.data.stride,scale:half||!a.normalized?1:1/largest(arr),half}
}

// Offline pre-baked .pieces binary packs (EQPK): streamed straight into WASM memory in milliseconds.
const prebaked=new Map<string,Uint8Array>()
const loadedPacks=new Map<string,Promise<number>>()
let modelsPackRequested=false

function unlzWithEngine(src:Uint8Array,whole:number):Uint8Array|undefined{
 const e=engine();if(!e||!e.x.eq_unlz)return
 const a=e.alloc(src.byteLength,'stream'),b=e.alloc(whole,'stream')
 try{
  a.u8.set(src)
  if(!e.x.eq_unlz(a.at,src.byteLength,b.at,whole))return
  return b.u8.slice(0,whole)
 }finally{b.free();a.free()}
}

export function registerPiecesPack(buf:ArrayBuffer|Uint8Array):number{
 const map=decodePiecesPack(buf);if(!map)return 0
 for(const [k,v] of map)prebaked.set(k,v)
 return map.size
}

export function loadPiecesPack(nameOrUrl:string):Promise<number>{
 const url=/[/.]/.test(nameOrUrl)?nameOrUrl:`./pieces/${nameOrUrl}.pieces`
 const prev=loadedPacks.get(url);if(prev)return prev
 if(typeof fetch==='undefined')return Promise.resolve(0)
 const p=fetch(url).then(r=>r.ok?r.arrayBuffer():undefined).then(b=>b?registerPiecesPack(b):0).catch(()=>0)
 loadedPacks.set(url,p);return p
}

export const prebakedCount=()=>prebaked.size

// The other core gets a copy of its own, for a view into the file that a place came in would take the whole file along. One large mesh is forty megabytes, and copied at once that held up a picture for 30 ms
// in the first seconds of a ride. So a megabyte is copied at a time and the page breathes in between.
const slice=1<<20,breath=()=>new Promise<void>(f=>setTimeout(f))
type Numbers=Row['array']
async function copy<A extends Numbers>(from:A,wanted:()=>boolean):Promise<A>{
 const to=new (from.constructor as new(n:number)=>A)(from.length),step=Math.floor(slice/from.BYTES_PER_ELEMENT)
 for(let i=0;i<from.length&&wanted();i+=step){to.set(from.subarray(i,i+step) as never,i);if(from.byteLength>slice/8)await breath()}
 return to
}
// Leaves move in the wind and may not vanish one by one, or a hedge gets thin with distance.
const leafy=(g:T.BufferGeometry,m:T.Material)=>'leaf' in g.attributes||m.alphaTest>0||m.alphaToCoverage||m.alphaHash
// What of the list is drawn. Behind it may lie another one for the shadows (web/arena/glance.ts), which has its own ways.
const drawnOf=(g:T.BufferGeometry)=>{const all=g.index?.count??g.attributes.position?.count??0,from=g.drawRange.start;return [from,Math.max(0,Math.min(all,from+g.drawRange.count))] as const}
const trianglesOf=(g:T.BufferGeometry)=>{const [a,b]=drawnOf(g);return (b-a)/3}
export function heavy(o:T.Object3D):o is T.Mesh{
 const kind=o as T.Object3D&{isBatchedMesh?:boolean,isInstancedMesh?:boolean,isSkinnedMesh?:boolean}
 if(kind.isBatchedMesh||kind.isInstancedMesh||!(o instanceof T.Mesh)||Array.isArray(o.material))return false
 const g=o.geometry as T.BufferGeometry,p=g.attributes.position,m=o.material as T.Material
 if((g as T.InstancedBufferGeometry).isInstancedBufferGeometry||!p||p.itemSize<3||trianglesOf(g)<detail.least||trianglesOf(g)>2e6||!g.index&&g.drawRange.count!==Infinity||!kind.isSkinnedMesh&&Object.keys(g.morphAttributes).length)return false
 // What somebody writes into during the ride changes under the pieces.
 const usage=(p as T.InterleavedBufferAttribute).isInterleavedBufferAttribute?(p as T.InterleavedBufferAttribute).data.usage:(p as T.BufferAttribute).usage
 if(!kind.isSkinnedMesh&&usage!==T.StaticDrawUsage||o.userData.groundGrid||o.userData.whole||(m as T.MeshBasicMaterial).wireframe)return false
 // Behind glass the order of the triangles counts.
 return !m.transparent
}
// The cores that help. A computer with eight threads or more has two to spare for the half minute of a first visit.
type Core={worker:Worker,busy:number}
let cores:Core[]|null=[],number=0,pause:ReturnType<typeof setTimeout>|undefined
const threads=globalThis.navigator?.hardwareConcurrency??2
export const helpers={most:threads>=16?3:threads>=8?2:1}
const waiting=new Map<number,(f:never)=>void>(),known=new WeakMap<T.BufferGeometry,Pieces|'coming'>(),users=new WeakMap<T.BufferGeometry,Set<T.Mesh>>()
// One at a time for each core: what is sent is a copy, and copies of a whole countryside at once are more than a small computer has.
const next:((c:Core)=>void)[]=[]
// Their memory has grown to what the heaviest mesh took. Nobody needs it during a ride.
const rest=()=>{clearTimeout(pause);pause=setTimeout(()=>{if(cores?.length&&!waiting.size&&!next.length){for(const c of cores)c.worker.terminate();cores=[]}},4000)}
const close=()=>{for(const c of cores??[])c.worker.terminate();cores=null;waiting.clear();next.length=0}
function start(){
 if(!cores)return
 try{
  const c:Core={worker:new Worker(new URL('./pieces-core.ts',import.meta.url),{type:'module'}),busy:0};cores.push(c)
  c.worker.onmessage=({data}:MessageEvent<Fine|Shaded|Gathered>)=>{const f=waiting.get(data.id);waiting.delete(data.id);f?.(data as never);done(c)}
  c.worker.onerror=e=>{e.preventDefault();console.warn('Detail: '+e.message);close()}
  // Share the single compiled WebAssembly.Module instead of re-fetching and recompiling engine.wasm per worker.
  void sendEngineModule(c.worker,typeof document!=='undefined'?document.baseURI:undefined)
  return c
 }catch{cores=null}
}
// One with nothing to do.
const idle=()=>cores?.find(c=>!c.busy)??(cores&&cores.length<helpers.most?start():undefined)
function work(){while(next.length){const c=idle();if(!c)return;c.busy++;next.shift()!(c)}}
function done(c:Core){c.busy--;work();if(!waiting.size&&!next.length)rest()}
const ready:(()=>void)[]=[]
// Drain ready meshes within a 2.5 ms frame budget so warm cache hits settle in 1-2 frames without hitching.
export function settle(){
 if(!ready.length)return
 const until=performance.now()+2.5
 do{ready.shift()?.()}while(ready.length&&performance.now()<until)
}
// All of it at once and here: for a photograph, where nobody rides.
export async function settled(){while((waiting.size||next.length)&&cores)await new Promise(r=>setTimeout(r,50));while(ready.length)ready.shift()?.()}
// The other core still reads the shapes of the place then, so they stay in memory until it is through.
readers.add(()=>!!(waiting.size||next.length||ready.length))
export const report={meshes:0,waiting:0,triangles:0,ms:0,failed:0,prebaked:0,opfsHits:0}
// What stands in the way of the lamps of a place (web/engine/render/lamps.ts). `then` is called between two pictures, or never.
export function shadeLamps(job:Omit<Shade,'id'>,then:(rows:Float32Array,open:number)=>void){
 const to=idle()??cores?.[0],id=++number;if(!to)return
 to.busy++
 waiting.set(id,(s:Shaded)=>{if(s.failed!==undefined)console.warn('Shade of the lamps: '+s.failed);else ready.unshift(()=>then(s.rows,s.open))})
 to.worker.postMessage({...job,id} satisfies Shade,[job.things.buffer as ArrayBuffer])
}
// The light that comes back from everything in a place (web/engine/render/bounced.ts). Also between two pictures, or never.
export function gather(job:Omit<Gather,'id'>,then:(rows:Uint16Array,report:BouncedReport)=>void){
 const to=idle()??cores?.[0],id=++number;if(!to)return false
 to.busy++
 waiting.set(id,(g:Gathered)=>{if(g.failed!==undefined)console.warn('Light that comes back: '+g.failed);else ready.unshift(()=>then(g.rows,g.report))})
 to.worker.postMessage({...job,id} satisfies Gather,[job.corners,job.surfaces,job.sky,job.beams].map(a=>a.buffer as ArrayBuffer));return true
}
// Tells when a shape is gone, and frees its pieces. The shape of a horse stays when a place goes, and what listens to it stays
// too: written inside refine() it remembered the list there, and with it every place that was ever ridden.
function lifeOf(g:T.BufferGeometry){
 const life={over:false},gone=()=>{g.removeEventListener('dispose',gone);life.over=true;const p=known.get(g);if(p instanceof Pieces)p.free();known.delete(g);users.delete(g)}
 g.addEventListener('dispose',gone);return life
}
function registerBatch(o:T.Mesh,p:Pieces){
 if((o as T.SkinnedMesh).isSkinnedMesh)return
 for(let i=0;i<liveBatches.length;i++)if(liveBatches[i].pieces===p){sharedGeoms.add(p);return}
 liveBatches.push({mesh:o,pieces:p})
}
// Looks through a place and has everything heavy cut up. Once more after something was added: what is known is passed over.
export function refine(root:T.Object3D){
 // Attach lightweight shadow LOD to heavy static/instanced shadow casters immediately (frame-1 shadow speedup).
 root.traverse(o=>{if(o instanceof T.Mesh&&o.castShadow)attachShadowLite(o)})
 if(!engine())return
 if(!modelsPackRequested&&typeof fetch!=='undefined'&&typeof location!=='undefined'){modelsPackRequested=true;void loadPiecesPack('models')}
 const list:T.Mesh[]=[];root.traverse(o=>{if(heavy(o))list.push(o)})
 // The heaviest first: they are what the card feels.
 for(const o of list.sort((a,b)=>trianglesOf(b.geometry)-trianglesOf(a.geometry))){
  const g=o.geometry as T.BufferGeometry,m=o.material as T.Material,had=known.get(g)
  if(had instanceof Pieces){o.pieces=had;registerBatch(o,had);continue}
  if(had){users.get(g)?.add(o);continue}
  const bends=o instanceof T.SkinnedMesh,leaves=leafy(g,m)
  const {position,normal,uv,skinIndex:_,...others}=g.attributes as Record<string,T.BufferAttribute|T.InterleavedBufferAttribute>,more:Row[]=[]
  // How a corner bends stays its own whatever is drawn of the mesh, and between two corners it hardly changes.
  let room=15;for(const [k,a] of Object.entries(others)){if(bends&&/^(_|rest$|tangent$|skinWeight$)/.test(k))continue;const r=row(a);if(r.size>room)continue;room-=r.size;more.push(r)}
  // A normal may bring a fourth number of its own.
  if(normal?.itemSize===4&&room){const r=row(normal);r.from+=3;r.size=1;more.push(r)}
  // What is drawn of it when the place is built. A town that only a high lens sees is set to nothing by the first low one, and that may come before its turn.
  const part=drawnOf(g),{start,count}=g.drawRange
  const posRow={...row(position),size:3},norRow=normal&&{...row(normal),size:3},uvRow=uv&&{...row(uv),size:2}
  const [,,geomKey]=fingerprintHeavy({count:position.count,position:posRow,normal:norRow,uv:uvRow,more,index:g.index?.array,indexStart:part[0],indexEnd:part[1],prune:!leaves})

  // Fast Path 1: Offline pre-baked .pieces pack hit — stream straight into WASM synchronously before frame 1!
  const packed=prebaked.get(geomKey)
  if(packed){
   const rec=decodePiece(packed,unlzWithEngine)
   if(rec){
    const pieces=new Pieces(g,rec,leaves?.25:0,{start,count})
    if(bends)pieces.measure(o as T.SkinnedMesh)
    known.set(g,pieces);o.pieces=pieces;registerBatch(o,pieces);lifeOf(g)
    report.meshes++;report.triangles+=rec.report.triangles;report.prebaked++
    continue
   }
  }

  if(typeof Worker==='undefined'||!cores)continue
  const all=new Set([o]);users.set(g,all)
  known.set(g,'coming');report.waiting++
  const life=lifeOf(g),was=versions(g)

  const attach=(f:Extract<Fine,{pieces:ArrayBuffer}>)=>{
   if(life.over)return
   const now=versions(g);if(now.index!==was.index||!(o instanceof T.SkinnedMesh)&&now.position!==was.position){users.delete(g);return}
   ready.push(()=>{
    if(life.over)return
    const pieces=new Pieces(g,f,leaves?.25:0,{start,count});if(o instanceof T.SkinnedMesh)pieces.measure(o);known.set(g,pieces)
    for(const q of all){q.pieces=pieces;registerBatch(q,pieces)}
    users.delete(g)
    report.meshes++;report.triangles+=f.report.triangles;report.ms+=f.report.ms
   })
  }

  // Fast Path 2: Check OPFS by 64-bit geomKey FIRST without copying megabytes of vertex buffers!
  // Only on a genuine cold miss do we copy attribute buffers and run render_pieces_build.
  const buildOn=(to:Core)=>{
   const sendBuild=async()=>{
    if(life.over){report.waiting--;done(to);return}
    const id=++number
    waiting.set(id,(f:Fine)=>{
     report.waiting--
     if(life.over)return
     if(f.failed!==undefined){users.delete(g);report.failed++;console.warn(`Detail of ${o.name||'a mesh'}: ${f.failed}`);return}
     if(!('miss' in f&&f.miss))attach(f as Extract<Fine,{pieces:ArrayBuffer}>)
    })
    const here=()=>!!cores?.includes(to),wanted=()=>!life.over&&here(),rows=[posRow,norRow,uvRow,...more],copies=new Map<Numbers,Numbers>()
    for(const r of rows)if(r&&!copies.has(r.array))copies.set(r.array,await copy(r.array,wanted))
    const index=g.index&&wanted()?await copy((g.index.array as Uint32Array).subarray(...part),wanted):undefined
    if(!here())return
    if(life.over){waiting.delete(id);report.waiting--;done(to);return}
    const [at,out,on,...restRows]=rows.map(r=>r&&{...r,array:copies.get(r.array)!})
    const job:Heavy={id,key:geomKey,count:position.count,position:at!,normal:out,uv:on,more:restRows as Row[],index,prune:!leaves}
    to.worker.postMessage(job,[...copies.values(),...index?[index]:[]].map(a=>a.buffer as ArrayBuffer))
   }
   void sendBuild()
  }

  const peekOn=(to:Core)=>{
   if(life.over){report.waiting--;done(to);return}
   const id=++number
   waiting.set(id,(f:Fine)=>{
    if(life.over){report.waiting--;return}
    if(f.failed!==undefined){report.waiting--;users.delete(g);report.failed++;console.warn(`Detail of ${o.name||'a mesh'}: ${f.failed}`);return}
    if('miss' in f&&f.miss){next.push(c=>buildOn(c));work();return}
    report.waiting--;report.opfsHits++
    attach(f as Extract<Fine,{pieces:ArrayBuffer}>)
   })
   to.worker.postMessage({id,peek:true,key:geomKey} satisfies Peek)
  }
  next.push(c=>peekOn(c))
 }
 work()
}
