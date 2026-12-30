// Our own engine, engine/ in C++, compiled to public/engine.wasm. This file
// loads it and lends its memory to script. What each part of it can do is said
// in a file of its own beside this one, which adds its functions to Exports.
//
// There is one memory. It grows while a place is loaded, and then every array
// over it is dead: ask for the array again each time it is used, block.f32, and
// never keep it. After seal() it should not grow any more, and says so if it does.
export interface Exports{
 memory:WebAssembly.Memory
 _initialize():void
 eq_version():number
 eq_start(workers:number):void
 eq_alloc(bytes:number,part:number):number
 eq_free(at:number,bytes:number,part:number):void
 eq_workers():number
 eq_errand():number
 eq_errand_end(errand:number):void
 eq_errand_free(errand:number):void
 eq_profile(on:number):void
 eq_next_picture():void
 eq_report():number
 eq_trace():number
 // Unified canonical Skeleton buffer (engine/anim/web/skeleton.cpp)
 eq_skeleton_make?(bones:number):number
 eq_skeleton_free?(skel:number):void
 eq_skeleton_ptr?(skel:number):number
 eq_skeleton_inverses_ptr?(skel:number):number
 eq_skeleton_skin_ptr?(skel:number):number
 eq_skeleton_sync_frames?(skel:number):void
 eq_skeleton_skin_update?(skel:number,rootWorld16:number):void
 // Frame scheduler & delta-compressed snapshot history (engine/frame/web/frame.cpp)
 eq_frame_loop_make?(hz:number,mostSteps:number):number
 eq_frame_loop_free?(loop:number):void
 eq_frame_loop_advance?(loop:number,seconds:number):number
 eq_frame_loop_step?(loop:number):number
 eq_frame_loop_picture?(loop:number,seconds:number):void
 eq_frame_loop_between?(loop:number):number
 eq_frame_loop_number?(loop:number):number
 eq_frame_loop_set_number?(loop:number,n:number):void
 eq_frame_loop_dropped?(loop:number):number
 eq_history_make?(roomBytes:number,wholeEvery:number):number
 eq_history_free?(h:number):void
 eq_history_scratch?(h:number,minBytes:number):number
 eq_history_push?(h:number,step:number,bytes:number):void
 eq_history_at?(h:number,step:number):number
 eq_history_found?(h:number):number
 eq_history_cut?(h:number,afterStep:number):void
 eq_history_clear?(h:number):void
 eq_history_count?(h:number):number
 eq_history_bytes?(h:number):number
 // World ECS (engine/world/web/world.cpp)
 eq_world_make?():number
 eq_world_free?(w:number):void
 eq_world_clear?(w:number):void
 eq_world_count?(w:number):number
 eq_world_version?(w:number):number
 eq_world_spawn?(w:number,mask:number,outGen:number):number
 eq_world_destroy?(w:number,index:number,gen:number):number
 eq_world_alive?(w:number,index:number,gen:number):number
 eq_world_set_pose?(w:number,index:number,gen:number,m16:number):void
 eq_world_get_pose?(w:number,index:number,gen:number,m16:number):number
 eq_world_set_vel?(w:number,index:number,gen:number,vx:number,vy:number,vz:number):void
 eq_world_set_bounds?(w:number,index:number,gen:number,cx:number,cy:number,cz:number,r:number):void
 eq_world_set_tag?(w:number,index:number,gen:number,kind:number,flags:number):void
 eq_world_step?(w:number,dt:number):void
 eq_world_save?(w:number,outBytes:number):number
 eq_world_load?(w:number,data:number,bytes:number):number
 eq_world_hash_lo?(w:number):number
 eq_world_hash_hi?(w:number):number
}
// The version of the functions above, kVersion in engine/bridge/web/bridge.cpp.
export const engineVersion=2
// Whose memory it is, in the order of MemTag in engine/core/memory.h.
export const parts=['core','world','frame','physics','horse','anim','soft','render','stream','audio','tools'] as const
export type Part=typeof parts[number]
export type Report={time:[name:string,calls:number,ms:number,own:number][],count:[name:string,value:number][],memory:[part:Part,now:number,most:number][]}

// Some bytes that belong to script until free().
export class Block{
 constructor(private of:Engine,readonly at:number,readonly bytes:number,readonly part:Part){}
 private gone=false
 private made:{buffer?:ArrayBuffer,f32?:Float32Array,f64?:Float64Array,u32?:Uint32Array,i32?:Int32Array,u16?:Uint16Array,u8?:Uint8Array}={}
 get live(){return !this.gone}
 private views(){
  if(this.gone)throw Error('This memory was given back')
  const b=this.of.x.memory.buffer as ArrayBuffer
  if(this.made.buffer!==b)this.made={buffer:b}
  return this.made
 }
 get f32(){const m=this.views();return m.f32??=new Float32Array(m.buffer!,this.at,this.bytes>>2)}
 get f64(){const m=this.views();return m.f64??=new Float64Array(m.buffer!,this.at,this.bytes>>3)}
 get u32(){const m=this.views();return m.u32??=new Uint32Array(m.buffer!,this.at,this.bytes>>2)}
 get i32(){const m=this.views();return m.i32??=new Int32Array(m.buffer!,this.at,this.bytes>>2)}
 get u16(){const m=this.views();return m.u16??=new Uint16Array(m.buffer!,this.at,this.bytes>>1)}
 get u8(){const m=this.views();return m.u8??=new Uint8Array(m.buffer!,this.at,this.bytes)}
 free(){if(!this.gone){this.gone=true;this.made={};this.of.x.eq_free(this.at,this.bytes,parts.indexOf(this.part))}}
}

export interface Looks{look():void}
// Work of the engine that goes on while script does something else. Without threads it is done
// when it was begun, so nobody has to know. at goes to the function that begins it, and
// begun() after that. Whoever needs what comes out calls end() first.
export class Errand{
 readonly at:number
 owner:unknown
 open=false
 constructor(private of:Engine){this.at=of.x.eq_errand()}
 begun(){this.open=true}
 end(){
  if(!this.open)return
  this.open=false
  try{this.of.x.eq_errand_end(this.at)}catch(e){this.of.fail(e)}
 }
 free(){this.end();this.of.x.eq_errand_free(this.at)}
}

const decoder=new TextDecoder()
type Threads={wasmMemory:WebAssembly.Memory}&Record<`_${string}`,unknown>
type Start=(o:{helpers:number,print(t:string):void,printErr(t:string):void})=>Promise<Threads>
export class Engine{
 readonly x:Exports
 private sealed=false
 private said=''    // the last line of the engine, for the reason when it stops
 private open=['','','']
 grown=0            // how often the memory grew after seal()
 // Cached full-heap typed-array views, invalidated ONLY when memory.buffer grows/detaches.
 private _buf?:ArrayBuffer
 private _f32?:Float32Array
 private _f64?:Float64Array
 private _u32?:Uint32Array
 private _i32?:Int32Array
 private _u16?:Uint16Array
 private _u8?:Uint8Array
 private _dv?:DataView
 // Those who lent memory of the engine to three.js. They take their arrays anew at the moment it grows. With threads the
 // older arrays stay good, for shared memory never moves.
 private kept=new Set<WeakRef<Looks>>()
 private ends=new FinalizationRegistry<()=>void>(end=>end())
 // With several cores, where the page may share memory between them.
 static async threads(start:Start,helpers:number){
  let e:Engine|undefined;const before:string[]=[],say=(t:string,wrong:boolean)=>{if(e){e.said=t;e.write(t,wrong)}else before.push(t)}
  const m=await start({helpers,print:t=>say(t,false),printErr:t=>say(t,true)})
  // Emscripten calls eq_wave _eq_wave.
  const x=Object.fromEntries(Object.entries(m).filter(([k,f])=>/^_[a-z]/.test(k)&&typeof f==='function').map(([k,f])=>[k.slice(1),f]))
  e=new Engine({...x,memory:m.wasmMemory} as unknown as Exports,undefined,helpers);for(const t of before)e.write(t,true)
  return e
 }
 constructor(module:WebAssembly.Module|Exports,private write=(text:string,wrong:boolean)=>{wrong?console.warn(text):console.log(text)},helpers=0){
  if(!(module instanceof WebAssembly.Module)){this.x=module;this.begin(helpers);return}
  const clock=()=>performance.now()
  const wasi={
   fd_write:(fd:number,list:number,count:number,done:number)=>this.print(fd,list,count,done),
   fd_close:()=>0,
   fd_seek:()=>70, // not a file
   fd_read:()=>8,
   clock_time_get:(_:number,__:bigint,to:number)=>{this.heapDV.setBigUint64(to,BigInt(Math.round(clock()*1e6)),true);return 0},
   proc_exit:(code:number)=>{throw Error('The engine ended with '+code)},
   environ_sizes_get:(n:number,b:number)=>{const v=this.heapDV;v.setUint32(n,0,true);v.setUint32(b,0,true);return 0},
   environ_get:()=>0
  }
  const env={
   emscripten_notify_memory_growth:()=>{this.invalidateViews();for(const held of this.kept)held.deref()?.look();if(this.sealed){this.grown++;this.write('The memory of the engine grew during a ride',true)}},
   emscripten_get_now:clock
  }
  this.x=new WebAssembly.Instance(module,{wasi_snapshot_preview1:wasi,env}).exports as unknown as Exports
  this.x._initialize();this.begin(0)
 }
 private invalidateViews(){this._buf=undefined;this._f32=this._f64=this._u32=this._i32=this._u16=this._u8=this._dv=undefined}
 private syncHeap(){
  const b=this.x.memory.buffer as ArrayBuffer
  if(this._buf!==b){this._buf=b;this._f32=this._f64=this._u32=this._i32=this._u16=this._u8=this._dv=undefined}
  return b
 }
 // Zero-allocation full-heap views over WASM memory (re-created only on memory growth).
 get heapF32(){const b=this.syncHeap();return this._f32??=new Float32Array(b)}
 get heapF64(){const b=this.syncHeap();return this._f64??=new Float64Array(b)}
 get heapU32(){const b=this.syncHeap();return this._u32??=new Uint32Array(b)}
 get heapI32(){const b=this.syncHeap();return this._i32??=new Int32Array(b)}
 get heapU16(){const b=this.syncHeap();return this._u16??=new Uint16Array(b)}
 get heapU8(){const b=this.syncHeap();return this._u8??=new Uint8Array(b)}
 get heapDV(){const b=this.syncHeap();return this._dv??=new DataView(b)}
 private begin(helpers:number){
  if(this.x.eq_version()!==engineVersion)throw Error(`engine.wasm is version ${this.x.eq_version()}, the game wants ${engineVersion}. Run bash tools/compile-engine.sh`)
  this.x.eq_start(helpers)
 }
 private print(fd:number,list:number,count:number,done:number){
  const v=this.heapDV;let n=0
  for(let i=0;i<count;i++){
   const at=v.getUint32(list+i*8,true),size=v.getUint32(list+i*8+4,true)
   this.open[fd]+=decoder.decode(this.heapU8.slice(at,at+size));n+=size
  }
  const lines=this.open[fd].split('\n');this.open[fd]=lines.pop()!
  for(const l of lines){this.said=l;this.write(l,fd===2)}
  v.setUint32(done,n,true);return 0
 }
 // It has stopped for good (web/app/mend.ts). Whoever still holds it may ask on and gets nothing, and what it wrote stays to be read.
 retire(){const {memory}=this.x,none=()=>0;(this as {x:Exports}).x=new Proxy({} as Exports,{get:(_,k)=>k==='memory'?memory:none})}
 fail(e:unknown):never{
  if(e instanceof WebAssembly.RuntimeError)throw Error('Engine: '+(this.said||e.message),{cause:e})
  throw e
 }
 // Calls into the engine. If it stops there, the error says why and where.
 run<T>(f:(x:Exports)=>T):T{
  try{return f(this.x)}catch(e){this.fail(e)}
 }
 alloc(bytes:number,part:Part){return new Block(this,this.run(x=>x.eq_alloc(bytes,parts.indexOf(part))),bytes,part)}
 // Arrays over memory that a part of the engine owns. For now, not to be kept.
 f32(at:number,count:number){return new Float32Array(this.x.memory.buffer,at,count)}
 u32(at:number,count:number){return new Uint32Array(this.x.memory.buffer,at,count)}
 u16(at:number,count:number){return new Uint16Array(this.x.memory.buffer,at,count)}
 u8(at:number,count:number){return new Uint8Array(this.x.memory.buffer,at,count)}
 text(at:number){const b=this.heapU8;return decoder.decode(b.slice(at,b.indexOf(0,at)))}
 // For something of the engine that script holds, such as a tail: look() takes its arrays, now and whenever memory has
 // grown. When nobody holds it any more, end() gives it back. end must not hold what it ends.
 // Its errand goes with it, and holds it as long as anybody may still ask for what the errand writes.
 keep<K extends Looks>(o:K,end:(x:Exports)=>void,errand?:Errand):K{
  const held=new WeakRef<Looks>(o),late=errand?.at;if(errand)errand.owner=o
  this.kept.add(held);this.ends.register(o,()=>{this.kept.delete(held);if(late)this.x.eq_errand_free(late);end(this.x)},o);o.look();return o
 }
 unkeep(o:Looks){
  this.ends.unregister(o)
  for(const held of this.kept)if(held.deref()===o){this.kept.delete(held);break}
 }
 // Takes that much more from the browser now, so that it does not have to grow later.
 reserve(bytes:number){const b=this.alloc(bytes,'core');b.free()}
 seal(on=true){this.sealed=on}
 get bytes(){return this.x.memory.buffer.byteLength}
 // How many threads work beside the one of script.
 get workers(){return this.x.eq_workers()}
 errand(){return new Errand(this)}
 measure(on:boolean){this.x.eq_profile(+on)}
 nextPicture(){this.x.eq_next_picture()}
 report():Report{return JSON.parse(this.text(this.run(x=>x.eq_report())))}
 // For ui.perfetto.dev.
 trace(){return this.text(this.run(x=>x.eq_trace()))}
}

// The end for Engine.keep. A function written where the thing is made remembers all that any function there uses, the thing
// itself or the horse it lies on too, and then neither of them ever ends. This one knows a name and a number.
export const ending=(name:string,of:number)=>(x:object)=>{(x as Record<string,(of:number)=>void>)[name](of)}

// Gives an attribute of a picture numbers of a block to draw from. It finds them again by itself
// when the memory grows, also in a picture made before the part that writes them runs again.
// `errand` is the work that writes them: it is waited for when the picture wants to have them.
export function lend(to:{array:ArrayLike<number>},block:Block,from=0,count=(block.bytes>>2)-from,errand?:Errand){
 let whole:Float32Array|undefined,part:Float32Array=new Float32Array(0)
 Object.defineProperty(to,'array',{configurable:true,enumerable:true,get(){
  if(!block.live)return part=new Float32Array(0)
  if(errand?.open)errand.end()
  if(whole!==block.f32){whole=block.f32;part=whole.subarray(from,from+count)}
  return part
 }})
}

// The same for an array that stays where it is: whoever reads it waits for the work that writes it. Memory that belongs to
// something of the engine (keep) goes this way. Uses shared monomorphic getter/setter functions and guards errand.open
// inline so V8 never materializes a per-read context or closure across BufferAttribute/DataTexture hot loops.
const kLateOwn=Symbol('eq.lateOwn'),kLateErr=Symbol('eq.lateErr')
const kLateDataOwn=Symbol('eq.lateDataOwn'),kLateDataErr=Symbol('eq.lateDataErr')
function lateArrayGet(this:Record<symbol,unknown>){
 const err=this[kLateErr] as Errand
 if(err.open)err.end()
 return this[kLateOwn]
}
function lateArraySet(this:Record<symbol,unknown>,a:unknown){this[kLateOwn]=a}
function lateDataGet(this:Record<symbol,unknown>){
 const err=this[kLateDataErr] as Errand
 if(err.open)err.end()
 return this[kLateDataOwn]
}
function lateDataSet(this:Record<symbol,unknown>,a:unknown){this[kLateDataOwn]=a}
export function lateOf<K extends string,A>(to:Record<K,A>,name:K,errand:Errand){
 if(name==='array'){
  const obj=to as unknown as Record<symbol,unknown>;obj[kLateOwn]=to[name];obj[kLateErr]=errand
  Object.defineProperty(to,name,{configurable:true,enumerable:true,get:lateArrayGet,set:lateArraySet})
  return
 }
 if(name==='data'){
  const obj=to as unknown as Record<symbol,unknown>;obj[kLateDataOwn]=to[name];obj[kLateDataErr]=errand
  Object.defineProperty(to,name,{configurable:true,enumerable:true,get:lateDataGet,set:lateDataSet})
  return
 }
 let own=to[name]
 Object.defineProperty(to,name,{configurable:true,enumerable:true,get(){if(errand.open)errand.end();return own},set(a:A){own=a}})
}

// ---- Frame History (delta-compressed flat snapshot ring buffer from engine/frame) ----
export class FrameHistory implements Looks{
 private _buf?:ArrayBuffer
 private _view:Uint8Array<ArrayBuffer>=new Uint8Array(0)
 private _ptr=0
 private _cap=0
 private _hit:{found:number,data:Uint8Array<ArrayBuffer>}={found:0,data:new Uint8Array(0)}
 private gone=false
 constructor(private e:Engine,private h:number){}
 look(){this._buf=undefined}
 scratch(minBytes:number):Uint8Array<ArrayBuffer>{
  const ptr=this.e.x.eq_history_scratch!(this.h,minBytes),b=this.e.x.memory.buffer as ArrayBuffer
  if(this._buf!==b||this._ptr!==ptr||this._cap<minBytes){
   this._buf=b;this._ptr=ptr;this._cap=minBytes;this._view=new Uint8Array(b,ptr,minBytes)
  }
  return this._view
 }
 push(step:number,bytes:number){this.e.x.eq_history_push!(this.h,step,bytes)}
 at(step:number):{found:number,data:Uint8Array<ArrayBuffer>}|undefined{
  const n=this.e.x.eq_history_at!(this.h,step);if(!n)return undefined
  const data=this.scratch(n)
  this._hit.found=this.e.x.eq_history_found!(this.h)
  this._hit.data=data.length===n?data:data.subarray(0,n)
  return this._hit
 }
 cut(afterStep:number){this.e.x.eq_history_cut!(this.h,afterStep)}
 clear(){this.e.x.eq_history_clear!(this.h)}
 count(){return this.e.x.eq_history_count!(this.h)}
 bytes(){return this.e.x.eq_history_bytes!(this.h)}
 free(){if(!this.gone){this.gone=true;this.e.unkeep(this);this.e.x.eq_history_free!(this.h)}}
}
export function frameHistory(roomBytes=4<<20,wholeEvery=16):FrameHistory|undefined{
 const e=engine();if(!e||typeof e.x.eq_history_make!=='function')return undefined
 const h=e.run(x=>x.eq_history_make!(roomBytes,wholeEvery))
 return h?e.keep(new FrameHistory(e,h),ending('eq_history_free',h)):undefined
}

// ---- Fixed-step Frame Loop (engine/frame) ----
export class FrameLoop implements Looks{
 private gone=false
 constructor(private e:Engine,private l:number){}
 look(){}
 advance(seconds:number){return this.e.x.eq_frame_loop_advance!(this.l,seconds)}
 step(){return this.e.x.eq_frame_loop_step!(this.l)}
 picture(seconds:number){this.e.x.eq_frame_loop_picture!(this.l,seconds)}
 get between(){return this.e.x.eq_frame_loop_between!(this.l)}
 get number(){return this.e.x.eq_frame_loop_number!(this.l)}
 setNumber(n:number){this.e.x.eq_frame_loop_set_number!(this.l,n)}
 get dropped(){return this.e.x.eq_frame_loop_dropped!(this.l)}
 free(){if(!this.gone){this.gone=true;this.e.unkeep(this);this.e.x.eq_frame_loop_free!(this.l)}}
}
export function frameLoop(hz=120,mostSteps=8):FrameLoop|undefined{
 const e=engine();if(!e||typeof e.x.eq_frame_loop_make!=='function')return undefined
 const l=e.run(x=>x.eq_frame_loop_make!(hz,mostSteps))
 return l?e.keep(new FrameLoop(e,l),ending('eq_frame_loop_free',l)):undefined
}

// ---- ECS World handle (engine/world) ----
export class WorldECS implements Looks{
 private gone=false
 private tmp:Block
 constructor(private e:Engine,readonly w:number){this.tmp=e.alloc(64,'world')}
 look(){}
 clear(){this.e.x.eq_world_clear!(this.w)}
 get count(){return this.e.x.eq_world_count!(this.w)}
 get version(){return this.e.x.eq_world_version!(this.w)}
 spawn(mask:number,out?:{index:number,gen:number}){
  const idx=this.e.x.eq_world_spawn!(this.w,mask,this.tmp.at),gen=this.tmp.u32[0]
  if(out){out.index=idx;out.gen=gen;return out}
  return {index:idx,gen}
 }
 destroy(index:number,gen:number){return !!this.e.x.eq_world_destroy!(this.w,index,gen)}
 alive(index:number,gen:number){return !!this.e.x.eq_world_alive!(this.w,index,gen)}
 setPose(index:number,gen:number,m:ArrayLike<number>){this.tmp.f32.set(m);this.e.x.eq_world_set_pose!(this.w,index,gen,this.tmp.at)}
 setVel(index:number,gen:number,vx:number,vy:number,vz:number){this.e.x.eq_world_set_vel!(this.w,index,gen,vx,vy,vz)}
 setBounds(index:number,gen:number,cx:number,cy:number,cz:number,r:number){this.e.x.eq_world_set_bounds!(this.w,index,gen,cx,cy,cz,r)}
 step(dt:number){this.e.x.eq_world_step!(this.w,dt)}
 free(){if(!this.gone){this.gone=true;this.e.unkeep(this);this.tmp.free();this.e.x.eq_world_free!(this.w)}}
}
export function worldECS():WorldECS|undefined{
 const e=engine();if(!e||typeof e.x.eq_world_make!=='function')return undefined
 const w=e.run(x=>x.eq_world_make!())
 return w?e.keep(new WorldECS(e,w),ending('eq_world_free',w)):undefined
}

let ready:Engine|undefined,coming:Promise<Engine|undefined>|undefined
// Whether the game may use it. ?engine=off keeps the older ways, to compare the two.
let retired=false
export const engineWanted=()=>!retired&&(typeof location==='undefined'||new URLSearchParams(location.search).get('engine')!=='off')
// The engine, or nothing: not loaded, not wanted, or a browser that cannot run it. Then the older way does the work.
export const engine=()=>ready
export const setEngine=(e:Engine|undefined)=>{ready=e}
// From here on the older ways do the work.
export function retireEngine(){const e=ready;ready=undefined;retired=true;e?.retire()}
// Whether it was the engine that stopped, or another module of the same kind.
export const engineStopped=(e:unknown)=>!!ready&&[e,(e as Error|undefined)?.cause].some(q=>q instanceof WebAssembly.RuntimeError)
// A core that never begins would keep the engine away for good: a program that watches over the computer can hold back a
// worker without a word. After so many seconds one core is enough.
const patience=8000
const within=<T>(p:Promise<T>,ms:number)=>new Promise<T>((done,wrong)=>{const t=setTimeout(()=>wrong(Error('its cores did not begin')),ms);p.then(done,wrong).finally(()=>clearTimeout(t))})
export function loadEngine(){
 if(ready||!engineWanted())return Promise.resolve(ready)
 return coming??=(async()=>{
  const helpers=helpersFor()
  if(helpers)try{return ready=await within(threadsScript().then(f=>Engine.threads(f,helpers)),patience)}catch(e){console.warn('The engine works on one core: '+e)}
  const r=await fetch('./engine.wasm');if(!r.ok)throw Error('Missing engine.wasm')
  return ready=new Engine(await WebAssembly.compile(await r.arrayBuffer()))
 })().catch(e=>{console.warn('The engine did not start: '+e);return undefined})
}
// Threads beside this one. The browser needs a core itself, and one more for the driver of the
// graphics card. ?engine=1 keeps everything on this one.
export function helpersFor(cores=globalThis.navigator?.hardwareConcurrency??1){
 if(typeof SharedArrayBuffer==='undefined'||new URLSearchParams(location.search).get('engine')==='1')return 0
 return Math.max(0,Math.min(6,cores-2))
}
// public/engine-threads.js, that Emscripten wrote. Its workers start from the same address.
const threadsScript=()=>new Promise<Start>((done,wrong)=>{
 const s=document.createElement('script');s.src='./engine-threads.js'
 s.onload=()=>{s.remove();const f=(globalThis as unknown as {equestrianEngine?:Start}).equestrianEngine;f?done(f):wrong(Error('engine-threads.js holds no engine'))}
 s.onerror=()=>{s.remove();wrong(Error('Missing engine-threads.js'))}
 document.head.append(s)
})
