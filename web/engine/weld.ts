// A SHAPE FROM LOOSE TRIANGLES SAYS EVERY CORNER THREE TIMES AND MORE. Here corners that agree in every bit of all that is
// said of them become one (engine/stream/weld.h). The picture is the same to the last point. The card holds a third less of
// it and moves each corner once.
import * as T from 'three'
import {engine} from './engine'
declare module './engine'{interface Exports{
 eq_weld_cells(count:number):number
 eq_weld(lanes:number,many:number,count:number,corners:number,room:number):number
}}
// Gives the same shape back, changed, or as it was where nothing is won by it: a list costs two or four bytes a corner.
export function welded<G extends T.BufferGeometry>(g:G):G{
 const e=engine(),all=Object.entries(g.attributes),n=g.attributes.position?.count??0
 if(!e||g.index||n<3||n%3||Object.keys(g.morphAttributes).length||g.drawRange.start||g.drawRange.count!==Infinity)return g
 // Four bytes at a time is how the engine looks at them. Whoever keeps other rows, or shares them, keeps his shape.
 if(all.some(([,a])=>!(a instanceof T.BufferAttribute)||a instanceof T.InstancedBufferAttribute||a.count!==n||a.array.length!==n*a.itemSize||a.itemSize*a.array.BYTES_PER_ELEMENT%4||a.usage!==T.StaticDrawUsage))return g
 const lanes=all.map(([,a])=>{const from=(a as T.BufferAttribute).array,b=e.alloc(from.byteLength,'stream');b.u8.set(new Uint8Array(from.buffer,from.byteOffset,from.byteLength));return b}),row=e.alloc(8*all.length,'stream'),corners=e.alloc(4*n,'stream'),room=e.alloc(8*e.x.eq_weld_cells(n),'stream')
 try{
  row.u32.set(all.flatMap(([,a],i)=>[lanes[i].at,a.itemSize*a.array.BYTES_PER_ELEMENT]))
  const left=e.run(x=>x.eq_weld(row.at,all.length,n,corners.at,room.at)),step=all.reduce((s,[,a])=>s+a.itemSize*a.array.BYTES_PER_ELEMENT,0)
  if((n-left)*step<=n*(left>65535?4:2))return g
  for(const [i,[k,a]] of all.entries()){
   const old=a as T.BufferAttribute,size=left*old.itemSize,own=new (old.array.constructor as Float32ArrayConstructor)(size);new Uint8Array(own.buffer).set(lanes[i].u8.subarray(0,own.byteLength))
   const next=new T.BufferAttribute(own,old.itemSize,old.normalized);next.name=old.name;next.gpuType=old.gpuType;g.setAttribute(k,next)
  }
  // Groups count corners, and those have kept their places.
  g.setIndex(new T.BufferAttribute(left>65535?corners.u32.slice(0,n):Uint16Array.from(corners.u32.subarray(0,n)),1))
  return g
 }finally{for(const b of [...lanes,row,corners,room])b.free()}
}
// Everything loose of a place that stands and has not been on the card yet. Small things gain nothing that anybody would
// notice, and whoever shares his numbers with somebody else keeps them.
export function* weldPlace(sc:T.Object3D):Generator<undefined,void,undefined>{
 if(!engine())return
 const loose=new Set<T.BufferGeometry>(),users=new Map<unknown,Set<T.BufferGeometry>>()
 sc.traverse(o=>{const m=o as T.Mesh,g=m.geometry;if(!g)return;for(const a of Object.values(g.attributes)){let u=users.get(a);if(!u)users.set(a,u=new Set());u.add(g)}if(m.isMesh&&!g.index&&g.attributes.position?.count>1200)loose.add(g)})
 for(const g of loose)if(Object.values(g.attributes).every(a=>users.get(a)!.size===1)){welded(g);yield}
}
