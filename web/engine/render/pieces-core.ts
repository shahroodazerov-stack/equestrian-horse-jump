// The second core for what a new place needs worked out: it cuts one heavy mesh after the other into pieces that are
// drawn as fine as they have to be (engine/render/pieces.h), and finds what stands in the way of the lamps
// (engine/render/rays.h). It has an engine of its own and knows nothing of the page.
import {Engine} from '../engine'
import {floats} from './module'
// One row of numbers for each corner, as three.js keeps it. `scale` turns whole numbers into those the shader sees.
export type Row={array:Float32Array|Uint8Array|Int8Array|Uint16Array|Int16Array|Uint32Array|Int32Array,size:number,from:number,step:number,scale:number}
export type Heavy={id:number,count:number,position:Row,normal?:Row,uv?:Row,more:Row[],index?:Uint16Array|Uint32Array,prune:boolean}
export type Fine={id:number,pieces:ArrayBuffer,index:Uint16Array|Uint32Array,report:{pieces:number,levels:number,triangles:number,coarsest:number,ms:number},failed?:undefined}|{id:number,failed:string}
// The lamps of a place, as web/engine/render/lamps.ts writes them, and the triangles that throw shade. Back comes their whole block.
export type Shade={id:number,lamps:Float32Array,small:boolean,box:readonly number[],things:Float32Array}
export type Shaded={id:number,rows:Float32Array,open:number,failed?:undefined}|{id:number,failed:string}
export function shaded(e:Engine,s:Shade):[Shaded,Transferable[]]{
 const x=e.x,n=s.lamps.length/19,[a,b,c,d,f,g]=s.box
 floats(x,x.render_lamps_things(s.things.length/9),s.things.length).set(s.things);floats(x,x.render_lamps_room(Math.max(1,n)),s.lamps.length).set(s.lamps)
 const place=e.run(x=>x.render_lamps_build(n,+s.small,a,b,c,d,f,g));if(!place)return [{id:s.id,failed:'no room for another place'},[]]
 const rows=floats(x,x.render_lamps_rows(place),e.u32(x.render_lamps_layout(+s.small),14)[12]*4).slice(),open=e.f32(x.render_lamps_report()+24,1)[0]
 x.render_lamps_free(place);return [{id:s.id,rows,open},[rows.buffer]]
}
const page=globalThis as unknown as {onmessage:((e:MessageEvent<Heavy|Shade|string>)=>void)|null,postMessage(m:Fine|Shaded,give?:Transferable[]):void}
let engine:Promise<Engine>|undefined
const put=(to:Float32Array,r:Row,count:number,size:number,at=0,width=size)=>{for(let i=0;i<count;i++)for(let k=0;k<size;k++)to[i*width+at+k]=r.array[r.from+i*r.step+k]*r.scale}
export function fine(e:Engine,h:Heavy):[Fine,Transferable[]]{
 const from=performance.now(),n=h.count,extras=h.more.reduce((s,r)=>s+r.size,0),triangles=h.index?.length??n
 const blocks=[n*12,h.normal?n*12:0,h.uv?n*8:0,extras*n*4,64,triangles*4].map(b=>b?e.alloc(b,'tools'):undefined),[position,normal,uv,more,weight,index]=blocks
 try{
  put(position!.f32,h.position,n,3);if(h.normal)put(normal!.f32,h.normal,n,3);if(h.uv)put(uv!.f32,h.uv,n,2)
  let at=0
  for(const r of h.more){
   put(more!.f32,r,n,r.size,at,extras)
   // Nobody knows what these numbers mean to a shader. One that runs through a thousand counts by its whole range.
   for(let k=0;k<r.size;k++){let lo=Infinity,hi=-Infinity;const m=more!.f32;for(let i=0;i<n;i++){const v=m[i*extras+at+k];if(v<lo)lo=v;if(v>hi)hi=v}weight!.f32[at+k]=1/Math.max(1,hi-lo)}
   at+=r.size
  }
  if(h.index)index!.u32.set(h.index);else{const i=index!.u32;for(let k=0;k<triangles;k++)i[k]=k}
  const out=e.run(x=>x.render_pieces_build(position!.at,normal?.at??0,uv?.at??0,more?.at??0,weight!.at,extras,n,index!.at,triangles,h.prune?1:0)),[pieces,fours,all,count,a,levels,tris,coarsest]=e.u32(out,8)
  const rows=e.x.memory.buffer.slice(pieces,pieces+fours*320),list=e.u32(all,count),own=n>65535?list.slice():Uint16Array.from(list)
  return [{id:h.id,pieces:rows,index:own,report:{pieces:a,levels,triangles:tris,coarsest,ms:performance.now()-from}},[rows,own.buffer]]
 }finally{for(const b of blocks)b?.free()}
}
// The page says first where the engine lies.
page.onmessage=async({data})=>{
 if(typeof data==='string'){engine=fetch(data).then(async r=>new Engine(await WebAssembly.compile(await r.arrayBuffer())));return}
 try{const e=await engine!,[answer,give]='things' in data?shaded(e,data):fine(e,data);page.postMessage(answer,give)}catch(e){page.postMessage({id:data.id,failed:(e as Error).message})}
}
