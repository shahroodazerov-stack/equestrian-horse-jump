// WHAT IS ON THE CARD NEED NOT BE HELD TWICE. three keeps the corners of every shape after it has sent them, and a
// landscape has some hundred million bytes of them that nobody reads again. Here the attribute lets go of its numbers.
// Whoever does ask for them later gets them all the same: as long as anybody else holds the array it is that very one,
// and otherwise it is read back from the card. Such a shape is then left alone for good, because that takes a moment.
//
// Only shapes that stand still are let go: nothing that was sent a second time, no rows of instances.
import {lighter} from '../app/tidy'
import * as T from 'three'
import type {} from '../engine/render/pieces'

type Holder=(T.BufferAttribute|T.InterleavedBuffer)&{array:T.TypedArray}
type Sent={buffer:WebGLBuffer,size:number,moves:boolean}
type Gone={who:WeakRef<Holder>,ref:WeakRef<T.TypedArray>,make:new(n:number)=>T.TypedArray,length:number,size:number}
export const least=32768
// How many bytes are held by the card alone, and what had to be read back since the page began.
export const count={bytes:0,back:0,names:[] as string[]}
let gl:WebGL2RenderingContext|undefined
const sent=new WeakMap<object,Sent>(),gone=new WeakMap<WebGLBuffer,Gone>(),asked=new WeakSet<Holder>()
// Buffers that three has thrown away while script may still want what is in them.
// And those that left the card: when somebody travels on before the last shapes of a place have been looked at, there is nothing to read back.
const left=new WeakSet<WebGLBuffer>()
let limbo:{buffer:WebGLBuffer,since:number}[]=[],lately=0

export const onCard=(array:T.TypedArray)=>sent.has(array)
// Before the first shape is sent.
export function watch(r:T.WebGLRenderer){
 const g=r.getContext() as WebGL2RenderingContext;if(gl||!g.getBufferSubData)return
 gl=g;const {bindBuffer,bufferData,bufferSubData,deleteBuffer}=g
 const ARRAY=g.ARRAY_BUFFER,ELEMENT=g.ELEMENT_ARRAY_BUFFER,UBO=g.UNIFORM_BUFFER,STATIC=g.STATIC_DRAW,DYNAMIC=g.DYNAMIC_DRAW
 // Track global ARRAY_BUFFER binding directly (0 getParameter queries); ELEMENT_ARRAY_BUFFER is VAO state so query on demand.
 let boundArray:WebGLBuffer|null=null
 g.bindBuffer=function(this:WebGL2RenderingContext,target:number,buffer:WebGLBuffer|null){
  if(target===ARRAY)boundArray=buffer
  bindBuffer.call(g,target,buffer)
 }
 const bound=(target:number)=>(target===ARRAY&&boundArray)||g.getParameter(target===ELEMENT?g.ELEMENT_ARRAY_BUFFER_BINDING:target===UBO?g.UNIFORM_BUFFER_BINDING:g.ARRAY_BUFFER_BINDING) as WebGLBuffer|null
 const sendData=bufferData as (...a:unknown[])=>void,sendSub=bufferSubData as (...a:unknown[])=>void
 g.bufferData=function(this:WebGL2RenderingContext,target:number,array:ArrayBufferView|number|null,usage:number,srcOffset?:number,length?:number){
  if(srcOffset===undefined)sendData.call(g,target,array,usage)
  else if(length===undefined)sendData.call(g,target,array,usage,srcOffset)
  else sendData.call(g,target,array,usage,srcOffset,length)
  // Only static non-UBO buffers >= least can ever be released by letGo(); skip tracking dynamic/streaming/UBO buffers entirely.
  if(target!==UBO&&(STATIC===undefined||usage===STATIC)&&ArrayBuffer.isView(array)&&array.byteLength>=least){
   const buffer=bound(target)
   if(buffer)sent.set(array,{buffer,size:array.byteLength,moves:sent.has(array)})
  }
 } as typeof g.bufferData
 g.bufferSubData=function(this:WebGL2RenderingContext,target:number,at:number,array:ArrayBufferView,from?:number,n?:number){
  // Zero WeakMap overhead on UBOs and small (<32 KB) streaming updates.
  if(target!==UBO&&ArrayBuffer.isView(array)&&array.byteLength>=least){
   const s=sent.get(array)
   if(s&&!s.moves){
    s.moves=true
    // A buffer created as STATIC_DRAW that receives a full-buffer update is actually dynamic: promote once to DYNAMIC_DRAW.
    if(DYNAMIC!==undefined&&at===0&&from===undefined&&array.byteLength===s.size){sendData.call(g,target,array,DYNAMIC);return}
   }
  }
  if(from===undefined)sendSub.call(g,target,at,array)
  else if(n===undefined)sendSub.call(g,target,at,array,from)
  else sendSub.call(g,target,at,array,from,n)
 } as typeof g.bufferSubData
 g.deleteBuffer=b=>{
  if(b&&b===boundArray)boundArray=null
  if(b&&gone.has(b))limbo.push({buffer:b,since:performance.now()})
  else{if(b)left.add(b);deleteBuffer.call(g,b)}
 }
 bury=b=>{if(b===boundArray)boundArray=null;left.add(b);deleteBuffer.call(g,b)}
}
let bury=(_:WebGLBuffer)=>{}

function give(h:Holder,array:T.TypedArray){Object.defineProperty(h,'array',{value:array,writable:true,enumerable:true,configurable:true})}
function read(b:WebGLBuffer,q:Gone){
 const there=q.ref.deref();if(there)return there
 const array=new q.make(q.length);gl!.bindBuffer(gl!.COPY_READ_BUFFER,b);gl!.getBufferSubData(gl!.COPY_READ_BUFFER,0,array);gl!.bindBuffer(gl!.COPY_READ_BUFFER,null)
 return array
}
// The numbers of one attribute, if they may go. `name` is for whoever wonders who asked for them again.
export function letGo(h:Holder,name=''){
 if(!gl||asked.has(h)||(Object.getOwnPropertyDescriptor(h,'array')?.get))return false
 const array=h.array,s=array&&sent.get(array);if(!s||s.moves||h.usage!==T.StaticDrawUsage||array.byteLength<least||gone.has(s.buffer)||left.has(s.buffer))return false
 const size=array.byteLength,{buffer}=s
 // No function in here: it would remember this shape for as long as its buffer is there, and the shape would never be gone.
 const q:Gone={who:new WeakRef(h),ref:new WeakRef(array),make:array.constructor as Gone['make'],length:array.length,size}
 gone.set(buffer,q);count.bytes+=size
 const over=(a:T.TypedArray)=>{asked.add(h);gone.delete(buffer);count.bytes-=size;give(h,a);sent.set(a,{buffer,size:a.byteLength,moves:false})}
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
// `list`: its index too.
export function letGoShape(g:T.BufferGeometry,name='',list=true){
 if(g.userData.held)return
 for(const [k,a] of [...Object.entries(g.attributes),['index',list?g.index:null] as const,['pieces',g.ofPieces] as const]){
  if(!a||(a as {isInstancedBufferAttribute?:boolean}).isInstancedBufferAttribute)continue
  const h=(a as T.InterleavedBufferAttribute).data??a;if(!(h as {isInstancedInterleavedBuffer?:boolean}).isInstancedInterleavedBuffer)letGo(h as Holder,name+' '+k)
 }
}
const ofFence=(o:T.Object3D)=>{if((o as T.BatchedMesh).isBatchedMesh||(o as T.InstancedMesh).isInstancedMesh)return false;for(let q:T.Object3D|null=o;q;q=q.parent)if(q.userData.fence)return true;return false}
// Who still wants to read shapes of the place that stands, on another core for example. As long as one says so, nothing goes.
export const readers=new Set<()=>boolean>()
// What web/surface-view.ts draws in part: it picks its triangles from the whole list in every picture.
const picked=['gallerySeats','galleryShell','groundGrid','horizon']
type Part={start:number,count:number,boundingBox:T.Box3|null,boundingSphere:T.Sphere|null}
// How far each shape of a batch reaches. three asks when it first looks for the shape, and that may be a long way down the course:
// a large one takes some milliseconds. So it is done while the place is built, with the same sums and the same answer.
export function* measure(root:T.Object3D):Generator<undefined,void,undefined>{
 const many:T.BatchedMesh[]=[],lone=new Set<T.BufferGeometry>();root.traverse(o=>{
  if(o instanceof T.BatchedMesh){many.push(o);return}
  const g=(o as T.Mesh).geometry as T.BufferGeometry|undefined,p=g?.attributes.position
  if(g&&o.frustumCulled&&!g.boundingSphere&&!(o as T.SkinnedMesh).isSkinnedMesh&&p instanceof T.BufferAttribute&&!(p instanceof T.InstancedBufferAttribute)&&p.usage===T.StaticDrawUsage)lone.add(g)
 });let read=0
 for(const g of lone){g.computeBoundingSphere();if((read+=g.attributes.position.count)>200000){read=0;yield}}
 for(const o of many){
  const p=o.geometry?.getAttribute('position'),info=(o as unknown as {_geometryInfo?:Part[]})._geometryInfo
  if(!info||!p||info.every(q=>q.boundingSphere))continue
  // Packed numbers are taken apart once.
  const packed=p.normalized||(p as unknown as {isInterleavedBufferAttribute?:boolean}).isInterleavedBufferAttribute,a=packed?new Float64Array(3*p.count):p.array,k=packed?3:p.itemSize
  if(packed)for(let i=0;i<p.count;i++){a[3*i]=p.getX(i);a[3*i+1]=p.getY(i);a[3*i+2]=p.getZ(i)}
  const at=o.geometry.index?.array
  for(const q of info)if(!q.boundingSphere){
   const box=q.boundingBox??new T.Box3(),{min,max}=box,end=q.start+q.count
   if(!q.boundingBox)for(let i=q.start;i<end;i++){const j=(at?at[i]:i)*k,x=a[j],y=a[j+1],z=a[j+2];if(x<min.x)min.x=x;if(y<min.y)min.y=y;if(z<min.z)min.z=z;if(x>max.x)max.x=x;if(y>max.y)max.y=y;if(z>max.z)max.z=z}
   const ball=new T.Sphere(),c=box.getCenter(ball.center);let far=0
   for(let i=q.start;i<end;i++){const j=(at?at[i]:i)*k,x=c.x-a[j],y=c.y-a[j+1],z=c.z-a[j+2],d=x*x+y*y+z*z;if(d>far)far=d}
   ball.radius=Math.sqrt(far);q.boundingBox=box;q.boundingSphere=ball
   if((read+=q.count)>200000){read=0;yield}
  }
 }
}
// A place, some shapes in each picture, so that none of them waits.
export function* letGoPlace(root:T.Object3D):Generator<undefined,void,undefined>{
 const all=new Map<T.BufferGeometry,[string,boolean]>();root.traverse(o=>{
  const g=(o as T.Mesh).geometry;if(!g||all.has(g)||(o as T.SkinnedMesh).isSkinnedMesh||g.morphAttributes.position)return
  let name='',list=true;for(let q:T.Object3D|null=o;q; q=q.parent){name||=q.name;if(!(o instanceof T.BatchedMesh)&&picked.some(k=>q!.userData[k]))list=false}
  // A wing that is hit is looked up in its shape and copied (venue/rocking.ts, arena/fence-rock.ts). To read that back from the
  // card would hold the picture of the knock.
  if(ofFence(o)){g.userData.held=true;return}
  if(o.userData.wings)asked.add(g.attributes.position as Holder)
  // Flags that wave are drawn from the whole list as well.
  if(g.userData.flagRuns||g.userData.motionRuns)list=false
  all.set(g,[name,list])
 })
 while([...readers].some(f=>f()))yield
 yield* measure(root)
 let n=0;for(const [g,[name,list]] of all){letGoShape(g,name,list);if(++n%8===0)yield}
 yield;yield* moveOut(root);lighter()
}
// A finished place comes as one large file, and each of its lists is a window into it. The small ones that stay here would keep
// all of it, sixty million bytes for less than ten. They get a home of their own, and the file goes. Only lists that
// nobody has written to since: whoever writes may have the window in hand.
export function* moveOut(root:T.Object3D,file=1<<22):Generator<undefined,void,undefined>{
 const files=new Map<ArrayBufferLike,{bytes:number,lists:Set<Holder>}>(),known=new Set<object>()
 const see=(a:T.BufferAttribute|T.InterleavedBufferAttribute|null|undefined)=>{
  if(!a)return
  const h=((a as T.InterleavedBufferAttribute).data??a) as Holder;if(known.has(h))return
  known.add(h);if(h.version||h.usage!==T.StaticDrawUsage||Object.getOwnPropertyDescriptor(h,'array')?.get)return
  const b=h.array?.buffer;if(!(b instanceof ArrayBuffer)||b.byteLength<file)return
  const f=files.get(b);if(f){f.lists.add(h);f.bytes+=h.array.byteLength}else files.set(b,{bytes:h.array.byteLength,lists:new Set([h])})
 }
 root.traverse(o=>{const g=(o as T.Mesh).geometry;if(g){Object.values(g.attributes).forEach(see);see(g.index);see((g as {ofPieces?:T.BufferAttribute}).ofPieces)}if(o instanceof T.InstancedMesh){see(o.instanceMatrix);see(o.instanceColor)}})
 let n=0
 for(const [b,{bytes,lists}] of files)if(bytes*2<b.byteLength){
  const moved=new Map<T.TypedArray,T.TypedArray>()
  for(const h of lists){
   // Meanwhile it may have been written to, or let go.
   if(h.version||Object.getOwnPropertyDescriptor(h,'array')?.get||h.array.buffer!==b)continue
   const old=h.array;let own=moved.get(old);if(!own){own=old.slice() as T.TypedArray;moved.set(old,own);const s=sent.get(old);if(s)sent.set(own,s);n+=own.byteLength}
   h.array=own;if(n>5e5){n=0;yield}
  }
 }
}
// What three has thrown away: a shape that nobody has any more goes for good. One that somebody has kept for the
// next time gets its numbers back first.
export function clean(now=performance.now()){
 if(!gl||!limbo.length)return
 const old=limbo;limbo=[]
 for(const e of old){
  const q=gone.get(e.buffer),h=q?.who.deref()
  // Most of them are only not cleared away yet, and whoever asks gets his numbers from here all the same. To read one
  // back waits for the card, so that is for what is still there after two minutes, and one in a second.
  if(q&&h){if(now-e.since<120000||now-lately<1000){limbo.push(e);continue}lately=now}
  if(q){count.bytes-=q.size;if(h)give(h,read(e.buffer,q))}
  gone.delete(e.buffer);bury(e.buffer)
 }
}
