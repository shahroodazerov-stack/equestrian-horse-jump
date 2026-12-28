// The animation of the game in C++: engine/anim, compiled to public/anim.wasm. Whoever uses a part of it
// (a tail, a coat, a set of flags) takes an instance of his own, fills it, seals it and lays his arrays over its
// memory: three.js uploads straight from there. Without the file, and with ?engine=off, everything is drawn as before
// by the script. Both ways give the same picture, tests/engine/ compares them.
let ready:WebAssembly.Module|undefined,coming:Promise<void>|undefined
const off=typeof location!=='undefined'&&new URLSearchParams(location.search).get('engine')==='off'
export const setAnim=(m:WebAssembly.Module|undefined)=>{ready=m}
export const animModule=()=>ready
// Nobody waits in vain: without it the script does the work.
export function loadAnim():Promise<void>{
 if(ready||off)return Promise.resolve()
 return coming??=fetch('./anim.wasm').then(async r=>{if(!r.ok)throw Error('Missing anim.wasm');ready=await WebAssembly.compile(await r.arrayBuffer())}).catch(e=>{coming=undefined;console.warn('The animation runs without its engine: '+(e as Error).message)})
}
export type Calls=Record<string,(...a:number[])=>number>
export class Anim{
 readonly call:Calls;private memory:WebAssembly.Memory;private sealed=false
 // grows: more may be asked for later. Then the arrays have to be taken anew after each time.
 constructor(module:WebAssembly.Module,private grows=false){const e=new WebAssembly.Instance(module,{}).exports;this.call=e as unknown as Calls;this.memory=e.memory as WebAssembly.Memory}
 // Only after all that is needed was asked for: the memory may still grow before, and then the arrays would be gone.
 seal(){if(!this.sealed){this.sealed=true;if(!this.call.anim_seal())throw Error('No memory for the animation')}return this}
 private at<A>(kind:new(b:ArrayBufferLike,at:number,n:number)=>A,p:number,n:number){if(!this.sealed&&!this.grows)throw Error('Seal it first');return new kind(this.memory.buffer,p,n)}
 floats(p:number,n:number){return this.at(Float32Array,p,n)}
 ints(p:number,n:number){return this.at(Int32Array,p,n)}
 bytes(p:number,n:number){return this.at(Uint8Array,p,n)}
 signed(p:number,n:number){return this.at(Int8Array,p,n)}
 shorts(p:number,n:number){return this.at(Uint16Array,p,n)}
}
