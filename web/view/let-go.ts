// WHAT IS ON THE CARD NEED NOT BE HELD TWICE. three keeps the corners of every shape after it has sent them, and a
// landscape has some hundred million bytes of them that nobody reads again. Here the attribute lets go of its numbers.
// Whoever does ask for them later gets them all the same: as long as anybody else holds the array it is that very one,
// and otherwise it is read back from the card. Such a shape is then left alone for good, because that takes a moment.
//
// Only shapes that stand still are let go: nothing that was sent a second time, no rows of instances.
import * as T from 'three'
import type {} from '../engine/render/pieces'

type Holder=(T.BufferAttribute|T.InterleavedBuffer)&{array:T.TypedArray}
type Sent={buffer:WebGLBuffer,moves:boolean}
type Gone={who:WeakRef<Holder>,ref:WeakRef<T.TypedArray>,make:(n:number)=>T.TypedArray,length:number,size:number}
export const least=32768
// How many bytes are held by the card alone, and what had to be read back since the page began.
export const count={bytes:0,back:0,names:[] as string[]}
let gl:WebGL2RenderingContext|undefined
const sent=new WeakMap<object,Sent>(),gone=new WeakMap<WebGLBuffer,Gone>(),asked=new WeakSet<Holder>()
// Buffers that three has thrown away while script may still want what is in them.
let limbo:{buffer:WebGLBuffer,since:number}[]=[]

// Before the first shape is sent.
export function watch(r:T.WebGLRenderer){
 const g=r.getContext() as WebGL2RenderingContext;if(gl||!g.getBufferSubData)return
 gl=g;const {bufferData,bufferSubData,deleteBuffer}=g
 // Which buffer is bound the browser knows by itself: the driver is not asked.
 const bound=(target:number)=>g.getParameter(target===g.ELEMENT_ARRAY_BUFFER?g.ELEMENT_ARRAY_BUFFER_BINDING:target===g.UNIFORM_BUFFER?g.UNIFORM_BUFFER_BINDING:g.ARRAY_BUFFER_BINDING) as WebGLBuffer|null
 g.bufferData=function(this:WebGL2RenderingContext,target:number,array:ArrayBufferView,usage:number,...more:number[]){
  if(more.length)(bufferData as (...a:unknown[])=>void).call(g,target,array,usage,...more);else (bufferData as (...a:unknown[])=>void).call(g,target,array,usage)
  if(ArrayBuffer.isView(array)&&array.byteLength>=least){const buffer=bound(target);if(buffer)sent.set(array,{buffer,moves:sent.has(array)})}
 } as typeof g.bufferData
 g.bufferSubData=function(this:WebGL2RenderingContext,target:number,at:number,array:ArrayBufferView,from?:number,n?:number){
  const s=sent.get(array);if(s)s.moves=true
  const send=bufferSubData as (...a:unknown[])=>void;if(from===undefined)send.call(g,target,at,array);else send.call(g,target,at,array,from,n)
 } as typeof g.bufferSubData
 g.deleteBuffer=b=>{if(b&&gone.has(b))limbo.push({buffer:b,since:performance.now()});else deleteBuffer.call(g,b)}
 bury=b=>deleteBuffer.call(g,b)
}
let bury=(_:WebGLBuffer)=>{}

function give(h:Holder,array:T.TypedArray){Object.defineProperty(h,'array',{value:array,writable:true,enumerable:true,configurable:true})}
function read(b:WebGLBuffer,q:Gone){
 const there=q.ref.deref();if(there)return there
 const array=q.make(q.length);gl!.bindBuffer(gl!.COPY_READ_BUFFER,b);gl!.getBufferSubData(gl!.COPY_READ_BUFFER,0,array);gl!.bindBuffer(gl!.COPY_READ_BUFFER,null)
 return array
}
// The numbers of one attribute, if they may go. `name` is for whoever wonders who asked for them again.
export function letGo(h:Holder,name=''){
 if(!gl||asked.has(h)||(Object.getOwnPropertyDescriptor(h,'array')?.get))return false
 const array=h.array,s=array&&sent.get(array);if(!s||s.moves||h.usage!==T.StaticDrawUsage||array.byteLength<least||gone.has(s.buffer))return false
 const make=array.constructor as new(n:number)=>T.TypedArray,size=array.byteLength,q:Gone={who:new WeakRef(h),ref:new WeakRef(array),make:n=>new make(n),length:array.length,size},{buffer}=s
 gone.set(buffer,q);count.bytes+=size
 const over=(a:T.TypedArray)=>{asked.add(h);gone.delete(buffer);count.bytes-=size;give(h,a);sent.set(a,{buffer,moves:false})}
 Object.defineProperty(h,'array',{enumerable:true,configurable:true,
  get(){
   const there=q.ref.deref();if(there)return there
   const a=read(buffer,q);over(a);count.back+=size;if(count.names.length<200)count.names.push(name+'  by '+(new Error().stack??'').split('\n').slice(2,5).map(l=>l.trim().replace(/^at /,'').replace(/\(?https?:\/\/[^/]*\/([^?:]*)[^:]*:(\d+).*/,'$1:$2')).join(' < '))
   return a
  },
  set(a:T.TypedArray){over(a)}})
 return true
}
// Everything a shape is made of.
// `list`: its index too. three asks a batch for the index in every picture, only to see how many bytes one of them has.
export function letGoShape(g:T.BufferGeometry,name='',list=true){
 if(g.userData.held)return
 for(const [k,a] of [...Object.entries(g.attributes),['index',list?g.index:null] as const,['pieces',g.ofPieces] as const]){
  if(!a||(a as {isInstancedBufferAttribute?:boolean}).isInstancedBufferAttribute)continue
  const h=(a as T.InterleavedBufferAttribute).data??a;if(!(h as {isInstancedInterleavedBuffer?:boolean}).isInstancedInterleavedBuffer)letGo(h as Holder,name+' '+k)
 }
}
// Who still wants to read shapes of the place that stands, on another core for example. As long as one says so, nothing goes.
const box=new T.Box3(),ball=new T.Sphere()
export const readers=new Set<()=>boolean>()
// What web/surface-view.ts draws in part: it picks its triangles from the whole list in every picture.
const picked=['gallerySeats','galleryShell','groundGrid','horizon']
// A place, some shapes in each picture, so that none of them waits.
export function* letGoPlace(root:T.Object3D):Generator<undefined,void,undefined>{
 const all=new Map<T.BufferGeometry,[string,boolean]>(),many:T.BatchedMesh[]=[];root.traverse(o=>{
  const g=(o as T.Mesh).geometry;if(!g||all.has(g)||(o as T.SkinnedMesh).isSkinnedMesh||g.morphAttributes.position)return
  let name='',list=!(o instanceof T.BatchedMesh);for(let q:T.Object3D|null=o;q;q=q.parent){name||=q.name;if(picked.some(k=>q!.userData[k]))list=false}
  if(o instanceof T.BatchedMesh)many.push(o)
  all.set(g,[name,list])
 })
 while([...readers].some(f=>f()))yield
 // three measures the shapes of a batch when it first looks for them, and that may be a long way down the course.
 for(const o of many){
  const info=(o as unknown as {_geometryInfo:{count:number,boundingBox:T.Box3|null,boundingSphere:T.Sphere|null}[]})._geometryInfo
  for(let i=0,read=0;i<info.length;i++)if(!info[i].boundingSphere){o.getBoundingBoxAt(i,box);o.getBoundingSphereAt(i,ball);if((read+=info[i].count)>9000){read=0;yield}}
 }
 let n=0;for(const [g,[name,list]] of all){letGoShape(g,name,list);if(++n%8===0)yield}
}
// What three has thrown away: a shape that nobody has any more goes for good. One that somebody has kept for the
// next time gets its numbers back first.
export function clean(now=performance.now()){
 if(!gl||!limbo.length)return
 const old=limbo;limbo=[]
 for(const e of old){
  const q=gone.get(e.buffer),h=q?.who.deref()
  if(q&&h&&now-e.since<20000){limbo.push(e);continue}
  if(q){count.bytes-=q.size;if(h)give(h,read(e.buffer,q))}
  gone.delete(e.buffer);bury(e.buffer)
 }
}
