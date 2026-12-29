// The search for equal corners, engine/stream/weld.h in C++. web/view/corners.ts asks for it and has the same in script.
import {engine} from './engine'
declare module './engine'{interface Exports{
 eq_weld_cells(count:number):number
 eq_weld(lanes:number,many:number,count:number,corners:number,room:number):number
}}
// Rows of numbers with `size` of them for each of `n` corners. Says which of the `count` that are left each corner is, and
// gives their rows. Nothing without an engine.
export function weld(rows:readonly {array:Float32Array,size:number}[],n:number){
 const e=engine();if(!e)return
 const lanes=rows.map(q=>{const b=e.alloc(q.array.byteLength,'stream');b.f32.set(q.array);return b}),row=e.alloc(8*rows.length,'stream'),corners=e.alloc(4*n,'stream'),room=e.alloc(8*e.x.eq_weld_cells(n),'stream')
 try{
  row.u32.set(rows.flatMap((q,i)=>[lanes[i].at,4*q.size]));const count=e.run(x=>x.eq_weld(row.at,rows.length,n,corners.at,room.at))
  return {count,index:corners.u32.slice(0,n) as Uint32Array<ArrayBuffer>,rows:rows.map((q,i)=>lanes[i].f32.slice(0,count*q.size) as Float32Array<ArrayBuffer>)}
 }finally{for(const b of [...lanes,row,corners,room])b.free()}
}
