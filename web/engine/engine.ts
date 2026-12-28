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
 eq_profile(on:number):void
 eq_next_picture():void
 eq_report():number
 eq_trace():number
}
// The version of the functions above, kVersion in engine/bridge/web/bridge.cpp.
export const engineVersion=1
// Whose memory it is, in the order of MemTag in engine/core/memory.h.
export const parts=['core','world','frame','physics','horse','anim','soft','render','stream','audio','tools'] as const
export type Part=typeof parts[number]
export type Report={time:[name:string,calls:number,ms:number,own:number][],count:[name:string,value:number][],memory:[part:Part,now:number,most:number][]}

// Some bytes that belong to script until free().
export class Block{
 constructor(private of:Engine,readonly at:number,readonly bytes:number,readonly part:Part){}
 private gone=false
 private made:{buffer?:ArrayBuffer,f32?:Float32Array,u32?:Uint32Array,i32?:Int32Array,u16?:Uint16Array,u8?:Uint8Array}={}
 private live(){
  if(this.gone)throw Error('This memory was given back')
  const b=this.of.x.memory.buffer as ArrayBuffer
  if(this.made.buffer!==b)this.made={buffer:b}
  return this.made
 }
 get f32(){const m=this.live();return m.f32??=new Float32Array(m.buffer!,this.at,this.bytes>>2)}
 get u32(){const m=this.live();return m.u32??=new Uint32Array(m.buffer!,this.at,this.bytes>>2)}
 get i32(){const m=this.live();return m.i32??=new Int32Array(m.buffer!,this.at,this.bytes>>2)}
 get u16(){const m=this.live();return m.u16??=new Uint16Array(m.buffer!,this.at,this.bytes>>1)}
 get u8(){const m=this.live();return m.u8??=new Uint8Array(m.buffer!,this.at,this.bytes)}
 free(){if(!this.gone){this.gone=true;this.made={};this.of.x.eq_free(this.at,this.bytes,parts.indexOf(this.part))}}
}

export interface Looks{look():void}
export class Engine{
 readonly x:Exports
 private sealed=false
 private said=''    // the last line of the engine, for the reason when it stops
 private open=['','','']
 grown=0            // how often the memory grew after seal()
 // Those who lent memory of the engine to three.js. They take their arrays anew at the moment it grows.
 private kept=new Set<WeakRef<Looks>>()
 private ends=new FinalizationRegistry<()=>void>(end=>end())
 constructor(module:WebAssembly.Module,private write=(text:string,wrong:boolean)=>{wrong?console.warn(text):console.log(text)}){
  const clock=()=>performance.now()
  const wasi={
   fd_write:(fd:number,list:number,count:number,done:number)=>this.print(fd,list,count,done),
   fd_close:()=>0,
   fd_seek:()=>70, // not a file
   fd_read:()=>8,
   clock_time_get:(_:number,__:bigint,to:number)=>{new DataView(this.x.memory.buffer).setBigUint64(to,BigInt(Math.round(clock()*1e6)),true);return 0},
   proc_exit:(code:number)=>{throw Error('The engine ended with '+code)},
   environ_sizes_get:(n:number,b:number)=>{const v=new DataView(this.x.memory.buffer);v.setUint32(n,0,true);v.setUint32(b,0,true);return 0},
   environ_get:()=>0
  }
  const env={
   emscripten_notify_memory_growth:()=>{for(const held of this.kept)held.deref()?.look();if(this.sealed){this.grown++;this.write('The memory of the engine grew during a ride',true)}},
   emscripten_get_now:clock
  }
  this.x=new WebAssembly.Instance(module,{wasi_snapshot_preview1:wasi,env}).exports as unknown as Exports
  this.x._initialize()
  if(this.x.eq_version()!==engineVersion)throw Error(`engine.wasm is version ${this.x.eq_version()}, the game wants ${engineVersion}. Run bash tools/compile-engine.sh`)
  this.x.eq_start(0)
 }
 private print(fd:number,list:number,count:number,done:number){
  const v=new DataView(this.x.memory.buffer);let n=0
  for(let i=0;i<count;i++){
   const at=v.getUint32(list+i*8,true),size=v.getUint32(list+i*8+4,true)
   this.open[fd]+=new TextDecoder().decode(new Uint8Array(this.x.memory.buffer,at,size).slice());n+=size
  }
  const lines=this.open[fd].split('\n');this.open[fd]=lines.pop()!
  for(const l of lines){this.said=l;this.write(l,fd===2)}
  v.setUint32(done,n,true);return 0
 }
 // Calls into the engine. If it stops there, the error says why and where.
 run<T>(f:(x:Exports)=>T):T{
  try{return f(this.x)}catch(e){
   if(e instanceof WebAssembly.RuntimeError)throw Error('Engine: '+(this.said||e.message),{cause:e})
   throw e
  }
 }
 alloc(bytes:number,part:Part){return new Block(this,this.run(x=>x.eq_alloc(bytes,parts.indexOf(part))),bytes,part)}
 // Arrays over memory that a part of the engine owns. For now, not to be kept.
 f32(at:number,count:number){return new Float32Array(this.x.memory.buffer,at,count)}
 u32(at:number,count:number){return new Uint32Array(this.x.memory.buffer,at,count)}
 u16(at:number,count:number){return new Uint16Array(this.x.memory.buffer,at,count)}
 u8(at:number,count:number){return new Uint8Array(this.x.memory.buffer,at,count)}
 text(at:number){const b=new Uint8Array(this.x.memory.buffer);return new TextDecoder().decode(b.slice(at,b.indexOf(0,at)))}
 // For something of the engine that script holds, such as a tail: look() takes its arrays, now and whenever memory has
 // grown. When nobody holds it any more, end() gives it back. end must not hold what it ends.
 keep<K extends Looks>(o:K,end:(x:Exports)=>void):K{
  const held=new WeakRef<Looks>(o);this.kept.add(held);this.ends.register(o,()=>{this.kept.delete(held);end(this.x)});o.look();return o
 }
 // Takes that much more from the browser now, so that it does not have to grow later.
 reserve(bytes:number){const b=this.alloc(bytes,'core');b.free()}
 seal(on=true){this.sealed=on}
 get bytes(){return this.x.memory.buffer.byteLength}
 measure(on:boolean){this.x.eq_profile(+on)}
 nextPicture(){this.x.eq_next_picture()}
 report():Report{return JSON.parse(this.text(this.run(x=>x.eq_report())))}
 // For ui.perfetto.dev.
 trace(){return this.text(this.run(x=>x.eq_trace()))}
}

let ready:Engine|undefined,coming:Promise<Engine|undefined>|undefined
// Whether the game may use it. ?engine=off keeps the older ways, to compare the two.
export const engineWanted=()=>typeof location==='undefined'||new URLSearchParams(location.search).get('engine')!=='off'
// The engine, or nothing: not loaded, not wanted, or a browser that cannot run it. Then the older way does the work.
export const engine=()=>ready
export const setEngine=(e:Engine|undefined)=>{ready=e}
export function loadEngine(){
 if(ready||!engineWanted())return Promise.resolve(ready)
 return coming??=fetch('./engine.wasm').then(async r=>{
  if(!r.ok)throw Error('Missing engine.wasm')
  return ready=new Engine(await WebAssembly.compile(await r.arrayBuffer()))
 }).catch(e=>{console.warn('The engine did not start: '+e);return undefined})
}
