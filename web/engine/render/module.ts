// The drawing side of the engine (engine/render), compiled, once for the whole page. It is loaded
// with the renderer, so whoever builds a place finds it there. Views into its memory are asked for
// anew each time, because growing the memory leaves the old ones empty.
export type Render={
 memory:WebAssembly.Memory
 render_lamps_room(lamps:number):number
 render_lamps_layout(small:number):number
 render_lamps_build(lamps:number,small:number,x0:number,y0:number,z0:number,x1:number,y1:number,z1:number):number
 render_lamps_rows(place:number):number
 render_lamps_report():number
 render_lamps_dim(place:number,share:number):void
 render_lamps_move(place:number,slot:number,on:number):void
 render_lamps_free(place:number):void
 render_lamps_irradiance(place:number,x:number,y:number,z:number,nx:number,ny:number,nz:number):number
}
let ready:Render|undefined,coming:Promise<Render>|undefined
export const engine=()=>ready
export function start(module:WebAssembly.Module){
 const made=new WebAssembly.Instance(module,{env:{emscripten_notify_memory_growth(){}}}).exports as unknown as Render&{_initialize?():void}
 made._initialize?.();return ready=made
}
export function loadEngine(){
 if(ready)return Promise.resolve(ready)
 return coming??=fetch('./render.wasm').then(async r=>{
  if(!r.ok)throw Error('Missing render.wasm')
  return start(await WebAssembly.compile(await r.arrayBuffer()))
 }).catch(e=>{coming=undefined;throw e})
}
export const floats=(e:Render,at:number,n:number)=>new Float32Array(e.memory.buffer,at,n)
export const words=(e:Render,at:number,n:number)=>new Uint32Array(e.memory.buffer,at,n)
