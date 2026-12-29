// AUTOMATIC DETAIL. Whoever builds a place makes his meshes as fine as they look good from near, and hands
// the place over: refine(scene). A second core cuts every heavy mesh that stands still into pieces of a
// hundred triangles, in all sizes, and from then on each picture draws of it what lies before the lens, and
// as fine as somebody can see. Nothing has to be built twice, and materials and corners stay as they are.
//
// Until the pieces are there the mesh is drawn as it always was. The same without the engine.
import * as T from 'three'
import type {Block} from '../engine'
import {engine} from '../engine'
import {readers} from '../../view/let-go'
import {floats} from './module'
import type {BouncedReport,Fine,Gather,Gathered,Heavy,Row,Shade,Shaded} from './pieces-core'
export const detail={
 on:true,
 bent:.6,      // the same for what bends: a crease in a sleeve opens what lay flat when the pieces were made
 pixels:.7,    // points of the picture that a surface may be off. Below one nobody finds it, and above two the outline gets corners
 shadow:1,     // the same for a shadow map, in points of that map
 least:4000    // triangles. A smaller mesh is not worth asking about
}
export type Cut={index:T.BufferAttribute,starts:Int32Array,counts:Int32Array,ranges:number}
declare module 'three'{interface Mesh{pieces?:Pieces} interface BufferGeometry{ofPieces?:T.BufferAttribute}}

// What of three.js knows which lens looks: tools/three/patch.ts asks before each draw.
let seen:{view:number[],lens:number[],height:number,pixels:number}|undefined
function look(camera:T.Camera,height:number){
 const e=engine()!,v=camera.matrixWorldInverse.elements,p=camera.projectionMatrix.elements,pixels=p[15]===1?detail.shadow:detail.pixels
 if(seen&&seen.height===height&&seen.pixels===pixels){let same=true;for(let i=0;i<16;i++)if(seen.view[i]!==v[i]||seen.lens[i]!==p[i]){same=false;break}if(same)return}
 const to=floats(e.x,e.x.render_lens(),34);to.set(v);to.set(p,16);to[32]=height;to[33]=pixels;e.x.render_lens_set()
 seen={view:[...v],lens:[...p],height,pixels}
}
const none=new Int32Array(0)
export class Pieces{
 private readonly rows:Block
 private readonly out:Block
 private readonly world:Block
 private readonly fours:number
 private readonly answer:Cut
 private readonly was:{index:T.BufferAttribute|null,position:number,indexVersion:number,start:number,count:number}
 private gone=false
 // Of one index. The list itself may be on the card alone by the time somebody asks (web/view/let-go.ts).
 private readonly bytes:number
 private readonly kept:{step:number,triangles:number,cut:Cut}[]
 // How far a horse reaches from the root of its bones, and metres of the place for one of the mesh.
 reach=1.9;stretch=1
 readonly cost={triangles:0,seen:0}
 constructor(private readonly geometry:T.BufferGeometry,fine:Extract<Fine,{pieces:ArrayBuffer}>,private readonly margin:number,drawn?:{start:number,count:number}){
  const e=engine()!;this.fours=fine.pieces.byteLength/320
  this.rows=e.alloc(fine.pieces.byteLength,'render');this.rows.u8.set(new Uint8Array(fine.pieces))
  this.out=e.alloc(this.fours*4*8,'render');this.world=e.alloc(64,'render')
  this.answer={index:new T.BufferAttribute(fine.index,1),starts:none,counts:none,ranges:0};this.answer.index.name='Pieces';geometry.ofPieces=this.answer.index
  this.was={...versions(geometry),...drawn};this.bytes=fine.index.BYTES_PER_ELEMENT
  this.kept=[0,1].map(()=>({step:NaN,triangles:0,cut:{index:this.answer.index,starts:none,counts:none,ranges:0}}))
 }
 measure(o:T.SkinnedMesh){
  const m=new T.Matrix4().multiplyMatrices(o.skeleton.bones[0].matrixWorld,o.skeleton.boneInverses[0]).multiply(o.bindMatrix)
  this.stretch=m.getMaxScaleOnAxis()||1
 }
 // Horses and riders. The pieces were made of the resting shape; how large they are for the lens is the same in any pose.
 private bent(camera:T.Camera,object:T.SkinnedMesh,height:number){
  const {out,fours,answer}=this,b=object.skeleton.bones[0].matrixWorld.elements,c=camera.matrixWorld.elements,p=camera.projectionMatrix.elements,flat=p[15]===1
  let size=2/(p[5]*height)*detail.bent
  if(!flat)size*=Math.max(.05,Math.hypot(b[12]-c[12],b[13]-c[13],b[14]-c[14])-this.reach)
  // In steps of a fifth, so that a horse at the same distance keeps what it has.
  const step=Math.floor(Math.log(size/this.stretch)/.18),slot=flat?1:0,k=this.kept[slot]
  if(k.step!==step){
   const e=engine()!,half=fours*4,at=e.run(x=>x.render_pieces_level(this.rows.at,fours,Math.exp(step*.18),this.bytes,out.at,out.at+4*half)),got=e.u32(at,3),n=got[0],all=out.i32
   if(k.cut.starts.length<n){k.cut.starts=new Int32Array(n*2);k.cut.counts=new Int32Array(n*2)}
   for(let i=0;i<n;i++){k.cut.starts[i]=all[i];k.cut.counts[i]=all[half+i]}
   k.step=step;k.cut.ranges=n;k.triangles=got[1]
  }
  this.cost.triangles=k.triangles
  return k.cut
 }
 // What to draw of it for this lens. Nothing at all: draw the mesh as it is.
 cut(camera:T.Camera,material:T.Material,object:T.Mesh,height:number):Cut|undefined{
  const e=engine(),g=this.geometry
  if(!e||this.gone||!detail.on||object.geometry!==g||g.drawRange.start!==this.was.start||g.drawRange.count!==this.was.count)return
  if((object as T.SkinnedMesh).isSkinnedMesh)return g.index===this.was.index?this.bent(camera,object as T.SkinnedMesh,height):undefined
  const now=versions(g);if(now.index!==this.was.index||now.position!==this.was.position||now.indexVersion!==this.was.indexVersion&&!g.userData.sorted)return
  look(camera,height)
  const m=object.matrixWorld.elements,here=m[0]===1&&m[5]===1&&m[10]===1&&!m[12]&&!m[13]&&!m[14]&&!m[1]&&!m[2]&&!m[4];if(!here)this.world.f32.set(m)
  const {out,fours,answer}=this,half=fours*4
  const at=e.x.render_pieces_choose(this.rows.at,fours,here?0:this.world.at,+(material.side!==T.FrontSide||!here&&object.matrixWorld.determinant()<0),this.margin,this.bytes,out.at,out.at+4*half),got=e.u32(at,3)
  // Out of the memory of the engine, which its threads share: not every browser draws from such memory.
  const all=out.i32,n=got[0];if(answer.starts.length<n){answer.starts=new Int32Array(n*2);answer.counts=new Int32Array(n*2)}
  for(let i=0;i<n;i++){answer.starts[i]=all[i];answer.counts[i]=all[half+i]}
  answer.ranges=n;this.cost.triangles=got[1];this.cost.seen=got[2]
  return answer
 }
 free(){if(this.gone)return;this.gone=true;this.rows.free();this.out.free();this.world.free()}
}
const versions=(g:T.BufferGeometry)=>({index:g.index,position:versionOf(g.attributes.position),indexVersion:g.index?.version??0,start:g.drawRange.start,count:g.drawRange.count})
const versionOf=(a:T.BufferAttribute|T.InterleavedBufferAttribute)=>(a as T.InterleavedBufferAttribute).isInterleavedBufferAttribute?(a as T.InterleavedBufferAttribute).data.version:(a as T.BufferAttribute).version

const largest=(a:ArrayLike<number>)=>a instanceof Uint8Array?255:a instanceof Int8Array?127:a instanceof Uint16Array?65535:a instanceof Int16Array?32767:1
const row=(a:T.BufferAttribute|T.InterleavedBufferAttribute):Row=>{
 const i=a as T.InterleavedBufferAttribute,own=!i.isInterleavedBufferAttribute
 return {array:(own?(a as T.BufferAttribute).array:i.data.array) as Row['array'],size:Math.min(4,a.itemSize),from:own?0:i.offset,step:own?a.itemSize:i.data.stride,scale:a.normalized?1/largest(own?(a as T.BufferAttribute).array:i.data.array):1}
}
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
  c.worker.postMessage(new URL('./engine.wasm',document.baseURI).href);return c
 }catch{cores=null}
}
// One with nothing to do.
const idle=()=>cores?.find(c=>!c.busy)??(cores&&cores.length<helpers.most?start():undefined)
function work(){while(next.length){const c=idle();if(!c)return;c.busy++;next.shift()!(c)}}
function done(c:Core){c.busy--;work();if(!waiting.size&&!next.length)rest()}
const ready:(()=>void)[]=[]
// The card gets the new index of one mesh with each picture, so none of them has to wait for all.
export function settle(){ready.shift()?.()}
// All of it at once and here: for a photograph, where nobody rides.
export async function settled(){while((waiting.size||next.length)&&cores)await new Promise(r=>setTimeout(r,50));while(ready.length)settle()}
// The other core still reads the shapes of the place then, so they stay in memory until it is through.
readers.add(()=>!!(waiting.size||next.length||ready.length))
export const report={meshes:0,waiting:0,triangles:0,ms:0,failed:0}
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
// Looks through a place and has everything heavy cut up. Once more after something was added: what is known is passed over.
export function refine(root:T.Object3D){
 if(!engine()||typeof Worker==='undefined')return
 const list:T.Mesh[]=[];root.traverse(o=>{if(heavy(o))list.push(o)})
 // The heaviest first: they are what the card feels.
 for(const o of list.sort((a,b)=>trianglesOf(b.geometry)-trianglesOf(a.geometry))){
  const g=o.geometry as T.BufferGeometry,m=o.material as T.Material,had=known.get(g)
  if(had instanceof Pieces){o.pieces=had;continue}
  if(had){users.get(g)?.add(o);continue}
  if(!cores)return
  const all=new Set([o]);users.set(g,all)
  const bends=o instanceof T.SkinnedMesh
  const {position,normal,uv,skinIndex:_,...others}=g.attributes as Record<string,T.BufferAttribute|T.InterleavedBufferAttribute>,more:Row[]=[]
  // How a corner bends stays its own whatever is drawn of the mesh, and between two corners it hardly changes.
  let room=15;for(const [k,a] of Object.entries(others)){if(bends&&/^(_|rest$|tangent$|skinWeight$)/.test(k))continue;const r=row(a);if(r.size>room)continue;room-=r.size;more.push(r)}
  // A normal may bring a fourth number of its own.
  if(normal?.itemSize===4&&room){const r=row(normal);r.from+=3;r.size=1;more.push(r)}
  // What is drawn of it when the place is built. A town that only a high lens sees is set to nothing by the first low one, and that may come before its turn.
  const part=drawnOf(g),{start,count}=g.drawRange
  known.set(g,'coming');report.waiting++
  const life=lifeOf(g)
  const send=async(to:Core)=>{
   if(life.over){report.waiting--;done(to);return}
   const leaves=leafy(g,m),id=++number,was=versions(g)
   waiting.set(id,(f:Fine)=>{
    report.waiting--
    if(life.over)return
    if(f.failed!==undefined){users.delete(g);report.failed++;console.warn(`Detail of ${o.name||'a mesh'}: ${f.failed}`);return}
    const now=versions(g);if(now.index!==was.index||!(o instanceof T.SkinnedMesh)&&now.position!==was.position){users.delete(g);return}
    ready.push(()=>{
     if(life.over)return
     const pieces=new Pieces(g,f,leaves?.25:0,{start,count});if(o instanceof T.SkinnedMesh)pieces.measure(o);known.set(g,pieces);for(const q of all)q.pieces=pieces
     users.delete(g)
     report.meshes++;report.triangles+=f.report.triangles;report.ms+=f.report.ms
    })
   })
   const here=()=>!!cores?.includes(to),wanted=()=>!life.over&&here(),rows=[{...row(position),size:3},normal&&{...row(normal),size:3},uv&&{...row(uv),size:2},...more],copies=new Map<Numbers,Numbers>()
   for(const r of rows)if(r&&!copies.has(r.array))copies.set(r.array,await copy(r.array,wanted))
   const index=g.index&&wanted()?await copy((g.index.array as Uint32Array).subarray(...part),wanted):undefined
   if(!here())return
   if(life.over){waiting.delete(id);report.waiting--;done(to);return}
   const [at,out,on,...others]=rows.map(r=>r&&{...r,array:copies.get(r.array)!})
   const job:Heavy={id,count:position.count,position:at!,normal:out,uv:on,more:others as Row[],index,prune:!leaves}
   to.worker.postMessage(job,[...copies.values(),...index?[index]:[]].map(a=>a.buffer as ArrayBuffer))
  }
  next.push(c=>void send(c))
 }
 work()
}
