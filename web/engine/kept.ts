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
// Where that is hard to say, in a stand that was put together from two hundred parts, the name is what went into it:
// derived('sky over the seats',[corners,places],()=>...) takes a key of 128 bits of all these numbers. That
// takes a thousandth of a second for each four megabytes, and it can never be wrong.
//
// What no packed file has, such as a course that was drawn for this career, is worked out here, and stays on the
// player's disk for the next time (kept-worker.ts).
//
// The answer is a new copy each time and belongs to whoever asked. Numbers that stand outside of an array have to be finite.
import * as T from 'three'
import {engine,type Engine} from './engine'
declare module './engine'{interface Exports{
 eq_vault_open(file:number,size:number):number
 eq_vault_close(vault:number):void
 eq_vault_find(vault:number,name:number,length:number):number
 eq_vault_whole(row:number):number
 eq_vault_read(vault:number,row:number,to:number):number
 eq_vault_make(effort:number):number
 eq_vault_add(maker:number,name:number,length:number,data:number,size:number):number
 eq_vault_finish(maker:number,size:number):number
 eq_vault_drop(maker:number):void
 eq_keyer():number
 eq_keyer_add(keyer:number,data:number,size:number):void
 eq_keyer_end(keyer:number,to:number):void
}}
const kinds={Float32Array,Float64Array,Uint8Array,Uint8ClampedArray,Uint16Array,Uint32Array,Int8Array,Int16Array,Int32Array}
type Kind=keyof typeof kinds
export type Numbers=InstanceType<typeof kinds[Kind]>
// Numbers, words, lists and small objects of them, with arrays of numbers or a whole file anywhere inside.
export type Plain=undefined|null|boolean|number|string|Numbers|ArrayBuffer|readonly Plain[]|{readonly [k:string]:Plain}
// A line of JSON in which {"#":3} is the third array, then the arrays, each from a multiple of eight.
export function written(what:unknown):Uint8Array<ArrayBuffer>{
 const arrays:Numbers[]=[],row:[kind:string,length:number][]=[]
 const text=new TextEncoder().encode(JSON.stringify([JSON.stringify(what,(_,v)=>{
  if(v instanceof ArrayBuffer){row.push(['ArrayBuffer',v.byteLength]);return {'#':arrays.push(new Uint8Array(v))-1}}
  if(!ArrayBuffer.isView(v)){
   // JSON would make an empty {} of these and say nothing.
   if(v instanceof Map||v instanceof Set||v instanceof Blob)throw Error(v.constructor.name+' cannot be kept')
   return v
  }
  const kind=v.constructor.name;if(!(kind in kinds))throw Error(kind+' cannot be kept')
  row.push([kind,(v as Numbers).length]);return {'#':arrays.push(v as Numbers)-1}
 })??'null',row]))
 let size=8+text.length;for(const a of arrays)size=(size+7&~7)+a.byteLength
 const out=new Uint8Array(size);new Uint32Array(out.buffer,0,1)[0]=text.length;out.set(text,8);let at=8+text.length
 for(const a of arrays){at=at+7&~7;out.set(new Uint8Array(a.buffer,a.byteOffset,a.byteLength),at);at+=a.byteLength}
 return out
}
export function read(b:Uint8Array<ArrayBuffer>):unknown{
 const length=new DataView(b.buffer,b.byteOffset).getUint32(0,true),[text,row]=JSON.parse(new TextDecoder().decode(b.subarray(8,8+length))) as [string,[Kind|'ArrayBuffer',number][]]
 let at=8+length
 const arrays=row.map(([kind,n])=>{at=at+7&~7;if(kind==='ArrayBuffer'){const from=b.byteOffset+at;at+=n;return b.buffer.slice(from,from+n)}
  const A=kinds[kind],a=new A(b.buffer as ArrayBuffer,b.byteOffset+at,n);at+=a.byteLength;return a})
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
// Those that come with the game. All others are only ever on the player's disk.
export const shipped=(name:string)=>/^(start|rings|country|land-\w+)$/.test(name)
// Which build this is: the name of its last script holds a key of all the code. A server for developing has none, and
// there nothing is put on the disk, because the code changes while the names stay.
const build=()=>typeof document==='undefined'?'':/assets\/[\w-]*?-([\w-]{8})\.js/.exec([...document.querySelectorAll<HTMLScriptElement>('script[type=module][src]')].at(-1)?.src??'')?.[1]??''
export type Order={at:string,name:string,build:string,put?:[name:string,bytes:Uint8Array<ArrayBuffer>][]}
const own=new Map<string,{made:[name:string,bytes:Uint8Array<ArrayBuffer>][],ms:number}>()
// Another core for a moment, with an engine of its own, whose memory goes with it. What comes over is not copied.
const beside=(o:Order)=>new Promise<Things|undefined>((go,bad)=>{
 const w=new Worker(new URL('./kept-worker.ts',import.meta.url),{type:'module',name:'kept'}),end=(f:()=>void)=>{w.terminate();f()}
 w.onmessage=e=>end(()=>go(e.data));w.onerror=e=>end(()=>bad(Error(e.message||'did not start')));w.postMessage(o,(o.put??[]).map(([,b])=>b.buffer))
})
const coming=new Map<string,Promise<void>>()
// Opens kept/NAME.vault and what this machine has worked out for it before.
export function shelf(name:string):Promise<void>{
 if(typeof Worker==='undefined')return Promise.resolve()
 let c=coming.get(name)
 if(!c){
  own.set(name,{made:[],ms:0});open.set(name,new Map())
  coming.set(name,c=beside({at:location.href,name,build:build()}).then(all=>{if(all&&coming.has(name))put(name,all)}).catch(e=>console.warn('kept/'+name+': ',e)))
 }
 return c
}
export function put(name:string,things:Things|undefined){if(things)open.set(name,things)}
// When its place stands. The memory goes back, and what was missing goes to the disk.
export function closeShelf(name:string){
 const o=own.get(name);open.delete(name);own.delete(name);coming.delete(name)
 // For less than a fifth of a second nobody has to write.
 if(o&&o.ms>200&&build())beside({at:location.href,name,build:build(),put:o.made}).catch(()=>{})
}
export const counted={found:0,made:0,ms:0}
type Keeping=(name:string,bytes:Uint8Array,ms:number)=>void
// `into` is the shelf of this machine that gets it if nobody had it: without a word the one that was opened last.
export function kept<X>(name:string,make:()=>X,into?:string):X{
 for(const s of open.values()){const b=s.get(name);if(b){counted.found++;return read(b.slice()) as X}}
 const from=performance.now(),x=make();store(name,x,performance.now()-from,into);return x
}
// For whoever lets another core do the work: is it there, and here it is. `ms` is what it took there.
export const known=(name:string)=>[...open.values()].some(s=>s.has(name))
export const keep=(name:string,x:unknown,ms:number,into?:string)=>{if(!known(name))store(name,x,ms,into)}
function store(name:string,x:unknown,ms:number,into?:string){
 counted.made++;counted.ms+=ms
 const to=into&&own.has(into)?into:[...own.keys()].at(-1),last=to?own.get(to):undefined,tell=keeping()
 // Whoever asks again while it is open finds it there.
 if(tell||last&&ms>10&&build()){const b=written(x);tell?.(name,b,ms);if(last){last.made.push([name,b]);last.ms+=ms;open.get(to!)?.set(name,b)}}
}
// The same with the key of `of` for a name: all that the work reads.
export const derived=<X>(kind:string,of:Plain,make:()=>X,into?:string):X=>{
 // Nobody has it and nobody wants it.
 const e=(open.size||keeping())&&engine();return e?kept(kind+' '+keyOf(e,of),make,into):make()
}
const piece=1<<20
export function keyOf(e:Engine,of:Plain){
 const arrays:Numbers[]=[],text=JSON.stringify(of,(_,v)=>v instanceof ArrayBuffer?{'#':arrays.push(new Uint8Array(v)),k:'ArrayBuffer',n:v.byteLength}:ArrayBuffer.isView(v)?{'#':arrays.push(v as Numbers),k:v.constructor.name,n:(v as Numbers).length}:v)??''
 const b=e.alloc(piece,'stream'),k=e.run(x=>x.eq_keyer())
 const add=(a:ArrayBufferView)=>{for(let i=0;i<a.byteLength;i+=piece){const p=new Uint8Array(a.buffer,a.byteOffset+i,Math.min(piece,a.byteLength-i));b.u8.set(p);e.x.eq_keyer_add(k,b.at,p.length)}}
 add(new TextEncoder().encode(text));for(const a of arrays)add(a)
 e.x.eq_keyer_end(k,b.at);const key=[...b.u32.subarray(0,4)].map(n=>n.toString(16).padStart(8,'0')).join('');b.free();return key
}
// The same for work that changes arrays in their place: `arrays` hold the answer afterwards.
export function keptIn(name:string,arrays:readonly Numbers[],work:()=>void){
 let done=false;const all=kept(name,()=>{work();done=true;return arrays})
 if(!done)all.forEach((a,i)=>arrays[i].set(a as never))
}
export function derivedIn(kind:string,of:Plain,arrays:readonly Numbers[],work:()=>void,into?:string){
 let done=false;const all=derived(kind,of,()=>{work();done=true;return arrays},into)
 if(!done)all.forEach((a,i)=>arrays[i].set(a as never))
}
// And for a shape. Its attributes come as they were, each with its own array, and so do lists that lie in its notes.
type Row=[array:Numbers,size:number,normalized:boolean]
export type Shape={attributes:Record<string,Row>,index?:Numbers,groups:{start:number,count:number,materialIndex?:number}[],about:Record<string,Plain>,lists:Record<string,Row>}
const rowOf=(a:Attribute):Row=>[numbersOf(a),a.itemSize,a.normalized]
export function plainShape(g:T.BufferGeometry):Shape{
 const attributes:Shape['attributes']={},about:Shape['about']={},lists:Shape['lists']={}
 for(const [k,a] of Object.entries(g.attributes)){if(!(a instanceof T.BufferAttribute||a instanceof T.InterleavedBufferAttribute)||a instanceof T.InstancedBufferAttribute)throw Error(k+' cannot be kept');attributes[k]=rowOf(a)}
 for(const [k,v] of Object.entries(g.userData))if(v instanceof T.BufferAttribute)lists[k]=rowOf(v);else about[k]=v as Plain
 return {attributes,index:g.index?.array as Numbers|undefined,groups:g.groups,about,lists}
}
export function shapeFrom(s:Shape){
 const g=new T.BufferGeometry(),of=([a,size,normalized]:Row)=>new T.BufferAttribute(a,size,normalized)
 for(const [k,r] of Object.entries(s.attributes))g.setAttribute(k,of(r))
 if(s.index)g.setIndex(new T.BufferAttribute(s.index,1));for(const q of s.groups)g.addGroup(q.start,q.count,q.materialIndex)
 g.userData={...s.about};for(const [k,r] of Object.entries(s.lists))g.userData[k]=of(r)
 return g
}
export function keptShape(name:string,make:()=>T.BufferGeometry){
 let own:T.BufferGeometry|undefined;const s=kept<Shape>(name,()=>plainShape(own=make()));return own??shapeFrom(s)
}
// All numbers of a shape, or of some of its attributes, to say what work is `derived` from.
export const numbersIn=(g:T.BufferGeometry|undefined,...names:string[]):Plain=>g&&[(names.length?names:Object.keys(g.attributes)).map(k=>{const a=g.attributes[k] as Attribute|undefined;return a?[k,numbersOf(a)]:k}),(!names.length||names.includes('index'))&&g.index?g.index.array as Numbers:null]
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
export function numbersOf(a:Attribute):Numbers{
 if(a instanceof T.BufferAttribute)return a.array as Numbers
 const all=a.data.array as Numbers,own=new (all.constructor as new(n:number)=>Numbers)(a.count*a.itemSize);between(a,(i,k)=>{own[k]=all[i]});return own
}
function putIn(a:Attribute,own:Numbers){if(a instanceof T.BufferAttribute)(a.array as Numbers).set(own as never);else{const all=a.data.array as Numbers;between(a,(i,k)=>{all[i]=own[k]})}a.needsUpdate=true}
const keeping=()=>(globalThis as {keeping?:Keeping}).keeping
// For tools/keep.mjs: a packed file with all of these in it.
// Little `effort` for what a player waits beside.
export function packed(e:Engine,all:Iterable<readonly [name:string,bytes:Uint8Array]>,effort=96){
 const maker=e.run(x=>x.eq_vault_make(effort)),size=e.alloc(4,'stream')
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
