// Samples of a sound to whole numbers of two bytes and back, engine/stream/steps.h in C++. web/sound/pack.ts asks for it and
// has the same in script. A piece at a time: a long take would otherwise need four times itself in the engine's memory.
import {engine} from './engine'
declare module './engine'{interface Exports{
 eq_steps_reach(samples:number,count:number,ends:number):void
 eq_steps_scale(low:number,high:number):number
 eq_steps_to(samples:number,count:number,scale:number,steps:number):void
 eq_steps_from(steps:number,count:number,scale:number,samples:number):void
}}
const piece=1<<15
function pieces(count:number,each:(at:number,n:number)=>void){for(let i=0;i<count;i+=piece)each(i,Math.min(piece,count-i))}
// Nothing without an engine.
export function toSteps(pcm:Float32Array):{small:Int16Array,scale:number}|undefined{
 const e=engine();if(!e)return
 const from=e.alloc(4*piece,'stream'),to=e.alloc(2*piece,'stream'),ends=e.alloc(8,'stream')
 try{
  ends.f32.fill(0);pieces(pcm.length,(i,n)=>{from.f32.set(pcm.subarray(i,i+n));e.run(x=>x.eq_steps_reach(from.at,n,ends.at))})
  const scale=e.run(x=>x.eq_steps_scale(ends.f32[0],ends.f32[1])),small=new Int16Array(pcm.length),bits=new Uint16Array(small.buffer)
  pieces(pcm.length,(i,n)=>{from.f32.set(pcm.subarray(i,i+n));e.run(x=>x.eq_steps_to(from.at,n,scale,to.at));bits.set(to.u16.subarray(0,n),i)})
  return {small,scale}
 }finally{ends.free();to.free();from.free()}
}
export function fromSteps(small:Int16Array,scale:number,to:Float32Array){
 const e=engine();if(!e)return false
 const from=e.alloc(2*piece,'stream'),out=e.alloc(4*piece,'stream'),bits=new Uint16Array(small.buffer,small.byteOffset,small.length)
 try{pieces(small.length,(i,n)=>{from.u16.set(bits.subarray(i,i+n));e.run(x=>x.eq_steps_from(from.at,n,scale,out.at));to.set(out.f32.subarray(0,n),i)});return true}
 finally{out.free();from.free()}
}
