import {engine} from './engine'
declare module './engine'{interface Exports{
 eq_hall(how:number,count:number,left:number,right:number):void
}}
// The answer of a hall, see roomOf in web/reflections.ts. False without an engine.
export function hallInto(left:Float32Array,right:Float32Array,o:{step:number,low:number,high:number,thin:number,fall:readonly number[],start:readonly number[],fade:number}){
 const e=engine();if(!e)return false
 const n=left.length,how=e.alloc(72,'stream'),a=e.alloc(4*n,'stream'),b=e.alloc(4*n,'stream')
 try{
  const u=how.u8;new Float64Array(u.buffer,u.byteOffset,7).set([o.step,o.low,o.high,o.thin,...o.fall]);how.u32.set([...o.start,o.fade],14)
  e.run(x=>x.eq_hall(how.at,n,a.at,b.at));left.set(a.f32);right.set(b.f32);return true
 }finally{b.free();a.free();how.free()}
}
