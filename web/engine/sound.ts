// Recordings that wait, packed by engine/sound in C++. The packed bytes belong to script; the engine only has the room to work in.
import type {Block,Engine} from './engine'
declare module './engine'{interface Exports{
 eq_sound_pack(pcm:number,count:number,steps:number,quiet:number,past:number,to:number,room:number):number
 eq_sound_unpack(from:number,bytes:number,scale:number,past:number,pcm:number,count:number):number
}}
// So many samples at a time, in whole blocks of 512 that take up to 2080 bytes each (engine/sound/sound.h).
const piece=1<<15,most=piece/512*2080,rooms=new WeakMap<Engine,Block>()
const room=(e:Engine)=>{let b=rooms.get(e);if(!b)rooms.set(e,b=e.alloc(16+4*piece+most,'audio'));return b}
export type Packed={bytes:Uint8Array,length:number,steps:number}
// steps: what 1.0 is in whole numbers of 16 bits. quiet: how many decibels the loss has to lie below the sound, 0 for none.
export function packSound(e:Engine,pcm:Float32Array,steps:number,quiet:number):Packed{
 const b=room(e),found:Uint8Array[]=[],to=16+4*piece;let bytes=0;b.u32.fill(0,0,4)
 for(let i=0;i<pcm.length;i+=piece){
  const some=pcm.subarray(i,i+piece);b.f32.set(some,4)
  const n=e.x.eq_sound_pack(b.at+16,some.length,steps,quiet,b.at,b.at+to,most);found.push(b.u8.slice(to,to+n));bytes+=n
 }
 const all=new Uint8Array(bytes);let at=0;for(const f of found){all.set(f,at);at+=f.length}
 return {bytes:all,length:pcm.length,steps}
}
// Piece by piece: whoever has other work to do in between may do it.
export function* unpacking(e:Engine,p:Packed,out:Float32Array):Generator<undefined,void>{
 const b=room(e),from=16+4*piece,past=new Uint32Array(4);let at=0
 for(let i=0;i<p.length;i+=piece){
  if(i)yield
  const n=Math.min(piece,p.length-i),some=p.bytes.subarray(at,at+most);b.u8.set(some,from);b.u32.set(past)
  at+=e.x.eq_sound_unpack(b.at+from,some.length,1/p.steps,b.at,b.at+16,n);out.set(b.f32.subarray(4,4+n),i);past.set(b.u32.subarray(0,4))
 }
}
export function unpackSound(e:Engine,p:Packed,out:Float32Array){for(const _ of unpacking(e,p,out));}
