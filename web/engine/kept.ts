// WHAT COMES OUT THE SAME AT EVERY START IS WORKED OUT ONCE, ON OUR MACHINE. The waves of the water,
// blades of grass, a saddle laid on a back: each takes a tenth of a second or more, there are dozens of them, and
// they never differ. kept('water sheets',()=>...) gives the finished numbers if they are in one of the
// packed files that are open, and works them out if not, so nothing depends on the files being there.
//
// tools/keep.mjs plays the finished build once and writes down what was worked out: kept/start.vault for
// what the first pages ask for, and one for each place. They are made from the build that they lie in, so a changed line
// of code can never meet old numbers. The only rule for whoever uses this: **the name says everything
// that the answer depends on**, except the code. `kept('stand '+site+' '+rows, ...)`, not `kept('stand', ...)`.
//
// The answer is a new copy each time and belongs to whoever asked.
import * as T from 'three'
import type {Engine} from './engine'
declare module './engine'{interface Exports{
 eq_vault_open(file:number,size:number):number
 eq_vault_close(vault:number):void
 eq_vault_find(vault:number,name:number,length:number):number
 eq_vault_whole(row:number):number
 eq_vault_read(vault:number,row:number,to:number):number
 eq_vault_make():number
 eq_vault_add(maker:number,name:number,length:number,data:number,size:number):number
 eq_vault_finish(maker:number,size:number):number
 eq_vault_drop(maker:number):void
}}
const kinds={Float32Array,Float64Array,Uint8Array,Uint8ClampedArray,Uint16Array,Uint32Array,Int8Array,Int16Array,Int32Array}
type Kind=keyof typeof kinds
export type Numbers=InstanceType<typeof kinds[Kind]>
// Numbers, words, lists and small objects of them, with arrays of numbers anywhere inside.
export type Plain=undefined|null|boolean|number|string|Numbers|readonly Plain[]|{readonly [k:string]:Plain}
// A line of JSON in which {"#":3} is the third array, then the arrays, each from a multiple of eight.
export function written(what:unknown):Uint8Array<ArrayBuffer>{
 const arrays:Numbers[]=[],row:[kind:string,length:number][]=[]
 const text=new TextEncoder().encode(JSON.stringify([JSON.stringify(what,(_,v)=>{
  if(!ArrayBuffer.isView(v))return v
  const kind=v.constructor.name;if(!(kind in kinds))throw Error(kind+' cannot be kept')
  row.push([kind,(v as Numbers).length]);return {'#':arrays.push(v as Numbers)-1}
 })??'null',row]))
 let size=8+text.length;for(const a of arrays)size=(size+7&~7)+a.byteLength
 const out=new Uint8Array(size);new Uint32Array(out.buffer,0,1)[0]=text.length;out.set(text,8);let at=8+text.length
 for(const a of arrays){at=at+7&~7;out.set(new Uint8Array(a.buffer,a.byteOffset,a.byteLength),at);at+=a.byteLength}
 return out
}
export function read(b:Uint8Array<ArrayBuffer>):unknown{
 const length=new DataView(b.buffer,b.byteOffset).getUint32(0,true),[text,row]=JSON.parse(new TextDecoder().decode(b.subarray(8,8+length))) as [string,[Kind,number][]]
 let at=8+length
 const arrays=row.map(([kind,n])=>{at=at+7&~7;const A=kinds[kind],a=new A(b.buffer as ArrayBuffer,b.byteOffset+at,n);at+=a.byteLength;return a})
 return JSON.parse(text,(_,v)=>v&&typeof v==='object'&&typeof v['#']==='number'?arrays[v['#']]:v)
}

type Things=Map<string,Uint8Array<ArrayBuffer>>
// Everything out of a packed file. Under the empty name lies the list of the others.
export function unpacked(e:Engine,bytes:Uint8Array):Things|undefined{
 const all:Things=new Map(),file=e.alloc(bytes.length,'stream');file.u8.set(bytes)
 const at=e.run(x=>x.eq_vault_open(file.at,bytes.length))
 const get=(name:string)=>{
  const word=new TextEncoder().encode(name),w=e.alloc(word.length+1,'stream');w.u8.set(word)
  const row=e.run(x=>x.eq_vault_find(at,w.at,word.length));w.free();if(!row)return
  const size=e.x.eq_vault_whole(row),to=e.alloc(size+1,'stream')
  try{return e.run(x=>x.eq_vault_read(at,row,to.at))?to.u8.slice(0,size) as Uint8Array<ArrayBuffer>:undefined}finally{to.free()}
 }
 try{
  const list=at&&get('');if(!list)return
  for(const name of JSON.parse(new TextDecoder().decode(list)) as string[]){const b=get(name);if(b)all.set(name,b)}
  return all
 }finally{if(at)e.run(x=>x.eq_vault_close(at));file.free()}
}
const open=new Map<string,Things>()
// Opens kept/NAME.vault, or does nothing if there is none. All of it happens on another core, with an engine of its own whose
// memory goes with it, and what comes over is not copied.
export async function shelf(name:string){
 if(typeof Worker==='undefined'||open.has(name))return
 open.set(name,new Map())
 const w=new Worker(new URL('./kept-worker.ts',import.meta.url),{type:'module',name:'kept'})
 try{put(name,await new Promise<Things|undefined>((go,bad)=>{w.onmessage=e=>go(e.data);w.onerror=e=>bad(e);w.postMessage(new URL(`./kept/${name}.vault`,location.href).href)}))}catch(e){console.warn('kept/'+name+': ',e)}finally{w.terminate()}
}
export function put(name:string,things:Things|undefined){if(things)open.set(name,things)}
// When its place stands. The memory goes back.
export const closeShelf=(name:string)=>{open.delete(name)}
export const counted={found:0,made:0,ms:0}
type Keeping=(name:string,bytes:Uint8Array,ms:number)=>void
export function kept<X>(name:string,make:()=>X):X{
 for(const s of open.values()){const b=s.get(name);if(b){counted.found++;return read(b.slice()) as X}}
 const from=performance.now(),x=make(),ms=performance.now()-from;counted.made++;counted.ms+=ms
 keeping()?.(name,written(x),ms)
 return x
}
// The same for work that changes arrays in their place: `arrays` hold the answer afterwards.
export function keptIn(name:string,arrays:readonly Numbers[],work:()=>void){
 let done=false;const all=kept(name,()=>{work();done=true;return arrays})
 if(!done)all.forEach((a,i)=>arrays[i].set(a as never))
}
// And for a shape. Its attributes come as they were, each with its own array.
type Shape={attributes:Record<string,[array:Numbers,size:number,normalized:boolean]>,index?:Numbers,groups:{start:number,count:number,materialIndex?:number}[],about:Record<string,Plain>}
export function keptShape(name:string,make:()=>T.BufferGeometry){
 let own:T.BufferGeometry|undefined
 const s=kept<Shape>(name,()=>{
  own=make();const attributes:Shape['attributes']={}
  for(const [k,a] of Object.entries(own.attributes)){if(!(a instanceof T.BufferAttribute)||a instanceof T.InstancedBufferAttribute)throw Error(name+': '+k+' cannot be kept');attributes[k]=[a.array as Numbers,a.itemSize,a.normalized]}
  return {attributes,index:own.index?.array as Numbers|undefined,groups:own.groups,about:own.userData}
 })
 if(own)return own
 const g=new T.BufferGeometry();for(const [k,[a,size,normalized]] of Object.entries(s.attributes))g.setAttribute(k,new T.BufferAttribute(a,size,normalized))
 if(s.index)g.setIndex(new T.BufferAttribute(s.index,1));for(const q of s.groups)g.addGroup(q.start,q.count,q.materialIndex);g.userData=s.about
 return g
}
// For work that bends shapes that came from a file: what it changed of them is kept.
export function keptOn(name:string,shapes:readonly T.BufferGeometry[],work:()=>void){
 let done=false
 const all=kept<[shape:number,attribute:string,array:Numbers,size:number,normalized:boolean][]>(name,()=>{
  done=true;if(!keeping()){work();return []}
  const now=()=>shapes.map(g=>new Map<string,[Numbers,number,boolean]>([...Object.entries(g.attributes),...g.index?[['#',g.index] as const]:[]].map(([k,a])=>[k,[numbersOf(a),a.itemSize,a.normalized]])))
  const was=now();for(const m of was)for(const q of m.values())q[0]=q[0].slice();work()
  return now().flatMap((m,i)=>[...m].filter(([k,[a]])=>{const b=was[i].get(k)?.[0];return !b||b.length!==a.length||b.constructor!==a.constructor||b.some((v,n)=>!Object.is(v,a[n]))}).map(([k,q])=>[i,k,...q] as [number,string,Numbers,number,boolean]))
 })
 if(!done)for(const [i,k,array,size,normalized] of all){
  // '#' is the list of triangles.
  const g=shapes[i],a=(k==='#'?g.index:g.attributes[k]) as Attribute|null|undefined,had=a&&numbersOf(a)
  if(a&&had?.length===array.length&&had.constructor===array.constructor)putIn(a,array)
  else{const b=new T.BufferAttribute(array,size,normalized);if(k==='#')g.setIndex(b);else g.setAttribute(k,b)}
 }
}
// The bare numbers of an attribute. A file may lay several of them between each other.
type Attribute=T.BufferAttribute|T.InterleavedBufferAttribute
const between=(a:Attribute,each:(all:number,own:number)=>void)=>{const {stride}=(a as T.InterleavedBufferAttribute).data;for(let i=0;i<a.count;i++)for(let k=0;k<a.itemSize;k++)each(i*stride+(a as T.InterleavedBufferAttribute).offset+k,i*a.itemSize+k)}
function numbersOf(a:Attribute):Numbers{
 if(a instanceof T.BufferAttribute)return a.array as Numbers
 const all=a.data.array as Numbers,own=new (all.constructor as new(n:number)=>Numbers)(a.count*a.itemSize);between(a,(i,k)=>{own[k]=all[i]});return own
}
function putIn(a:Attribute,own:Numbers){if(a instanceof T.BufferAttribute)(a.array as Numbers).set(own as never);else{const all=a.data.array as Numbers;between(a,(i,k)=>{all[i]=own[k]})}a.needsUpdate=true}
const keeping=()=>(globalThis as {keeping?:Keeping}).keeping
// For tools/keep.mjs: a packed file with all of these in it.
export function packed(e:Engine,all:Iterable<readonly [name:string,bytes:Uint8Array]>){
 const maker=e.run(x=>x.eq_vault_make()),size=e.alloc(4,'stream')
 try{
  const list=[...all]
  for(const [name,bytes] of [...list,['',new TextEncoder().encode(JSON.stringify(list.map(([n])=>n)))] as const]){
   const word=new TextEncoder().encode(name),w=e.alloc(word.length+1,'stream'),b=e.alloc(bytes.length+1,'stream');w.u8.set(word);b.u8.set(bytes)
   const good=e.run(x=>x.eq_vault_add(maker,w.at,word.length,b.at,bytes.length));w.free();b.free();if(!good)throw Error('No room for '+name)
  }
  const at=e.run(x=>x.eq_vault_finish(maker,size.at));if(!at)throw Error('No room')
  return e.u8(at,size.u32[0]).slice()
 }finally{size.free();e.run(x=>x.eq_vault_drop(maker))}
}
