// The second core for what a new place needs worked out: it cuts one heavy mesh after the other into pieces that are
// drawn as fine as they have to be (engine/render/pieces.h), and finds what stands in the way of the lamps
// (engine/render/rays.h). It has an engine of its own and knows nothing of the page.
import {Engine,engineVersion} from '../engine'
import {decodePiece,encodePiece,fingerprintHeavy,keyOf,open,PIECES_VERSION,writeFast} from './disk'
import {floats} from './module'
// One row of numbers for each corner, as three.js keeps it. `scale` turns whole numbers into those the shader sees.
export type Row={array:Float32Array|Uint8Array|Int8Array|Uint16Array|Int16Array|Uint32Array|Int32Array,size:number,from:number,step:number,scale:number,half?:boolean}
export type Heavy={id:number,key?:string,count:number,position:Row,normal?:Row,uv?:Row,more:Row[],index?:Uint16Array|Uint32Array,prune:boolean}
export type Peek={id:number,peek:true,key:string}
export type Fine={id:number,pieces:ArrayBuffer,index:Uint16Array|Uint32Array,report:{pieces:number,levels:number,triangles:number,coarsest:number,ms:number},failed?:undefined,miss?:undefined}|{id:number,miss:true,failed?:undefined}|{id:number,failed:string}
export type Init={wasmModule?:WebAssembly.Module,at?:string,tag?:string}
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
// A place for the light that comes back, as web/engine/render/bounced.ts writes it down. `numbers` are those of render_bounced_build.
export type Gather={id:number,corners:Float32Array,surfaces:Float32Array,sky:Float32Array,beams:Float32Array,numbers:Float32Array,lamps?:{lamps:Float32Array,small:boolean,box:readonly number[]}}
export type BouncedReport={points:number,traced:number,hidden:number,mean:number[],way:number[],up:number[],tall:number[],darkest:number,brightest:number,ms:number}
export type Gathered={id:number,rows:Uint16Array,report:BouncedReport,failed?:undefined}|{id:number,failed:string}
export function gathered(e:Engine,g:Gather):[Gathered,Transferable[]]{
 const x=e.x,from=performance.now()
 let place=0
 if(g.lamps?.lamps.length){
  const {lamps,small,box:[a,b,c,d,f,h]}=g.lamps,n=lamps.length/19
  floats(x,x.render_lamps_things(g.corners.length/9),g.corners.length).set(g.corners);floats(x,x.render_lamps_room(n),lamps.length).set(lamps);place=e.run(x=>x.render_lamps_build(n,+small,a,b,c,d,f,h))
 }
 for(const [k,[list,each]] of ([[g.corners,9],[g.surfaces,4],[g.sky,3],[g.beams,7]] as const).entries()){const n=list.length/each,at=x.render_bounced_room(k,n);if(n)floats(x,at,list.length).set(list)}
 const numbers=e.alloc(80,'tools')
 try{
  numbers.f32.set(g.numbers)
  const at=e.run(x=>x.render_bounced_build(numbers.at,place)),[rows,count,points,traced,hidden]=e.u32(at,5),r=e.f32(at+20,14)
  const own=new Uint16Array(e.x.memory.buffer.slice(rows,rows+2*count))
  return [{id:g.id,rows:own,report:{points,traced,hidden,mean:[...r.subarray(0,3)],way:[...r.subarray(3,6)],up:[...r.subarray(6,9)],tall:[...r.subarray(9,12)],darkest:r[12],brightest:r[13],ms:performance.now()-from}},[own.buffer]]
 }finally{numbers.free();if(place)x.render_lamps_free(place)}
}
const page=globalThis as unknown as {onmessage:((e:MessageEvent<Heavy|Peek|Shade|Gather|Init|string>)=>void)|null,postMessage(m:Fine|Shaded|Gathered,give?:Transferable[]):void}
const fromHalf=(h:number)=>{const s=h&0x8000?-1:1,e=(h>>10)&0x1f,m=h&0x3ff;return !e?s*6.103515625e-5*(m/1024):e===31?(m?NaN:s*Infinity):s*(2**(e-15))*(1+m/1024)}
const put=(to:Float32Array,r:Row,count:number,size:number,at=0,width=size)=>{
 if(r.half){for(let i=0;i<count;i++)for(let k=0;k<size;k++)to[i*width+at+k]=fromHalf(r.array[r.from+i*r.step+k]);return}
 if(r.from===0&&r.step===size&&at===0&&width===size&&r.scale===1&&r.array instanceof Float32Array){to.set(r.array.subarray(0,count*size));return}
 for(let i=0;i<count;i++)for(let k=0;k<size;k++)to[i*width+at+k]=r.array[r.from+i*r.step+k]*r.scale
}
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
// The page says first where the engine lies, or sends the single already-compiled WebAssembly.Module.
// Deferred gates ensure jobs posted while sendEngineModule() is still resolving await bootstrap cleanly.
type Store=Awaited<ReturnType<typeof open>>
let readyEngine!:(p:Engine|Promise<Engine>)=>void
let readyDisk!:(p:Store|Promise<Store>)=>void
const engine=new Promise<Engine>(r=>{readyEngine=r})
const disk=new Promise<Store>(r=>{readyDisk=r})
let started=false,name=''
const transfers=(o:object):Transferable[]=>Object.values(o).flatMap(v=>v instanceof ArrayBuffer?[v]:ArrayBuffer.isView(v)?[v.buffer as ArrayBuffer]:[])
const defaultTag=()=>`eq${engineVersion}_p${PIECES_VERSION}`
function bootstrap(msg:Init|string){
 if(started)return
 if(typeof msg==='string'){
  started=true
  readyEngine(fetch(msg).then(r=>r.arrayBuffer()).then(async b=>new Engine(await WebAssembly.compile(b))))
  readyDisk(open(name=defaultTag()).catch(()=>undefined))
  return
 }
 if(msg.wasmModule){
  started=true
  readyEngine(new Engine(msg.wasmModule))
  readyDisk(open(name=msg.tag||defaultTag()).catch(()=>undefined))
  return
 }
 if(msg.at){
  started=true
  const url=new URL('./engine.wasm',msg.at).href
  readyEngine(fetch(url).then(r=>r.arrayBuffer()).then(async b=>new Engine(await WebAssembly.compile(b))))
  readyDisk(open(name=msg.tag||defaultTag()).catch(()=>undefined))
 }
}
page.onmessage=async({data})=>{
 if(typeof data==='string'||!('id' in data)){bootstrap(data as Init|string);return}
 try{
  const store=await disk
  if('peek' in data){
   const raw=store&&await store.getRaw('p_'+data.key),had=raw&&decodePiece(raw)
   if(had){page.postMessage({id:data.id,...had},[had.pieces,had.index.buffer as ArrayBuffer]);return}
   page.postMessage({id:data.id,miss:true});return
  }
  if('position' in data){
   const pieceKey='p_'+(data.key??fingerprintHeavy(data)[2])
   const raw=store&&await store.getRaw(pieceKey),had=raw&&decodePiece(raw)
   if(had){page.postMessage({id:data.id,...had},[had.pieces,had.index.buffer as ArrayBuffer]);return}
   const e=await engine,from=performance.now(),[answer,give]=fine(e,data)
   const file=store&&answer.failed===undefined&&!('miss' in answer)&&performance.now()-from>15?encodePiece(answer):undefined
   page.postMessage(answer,give);if(file)await store!.put(pieceKey,file)
   return
  }
  const {id,...question}=data,key=store&&await keyOf(question,name),had=key&&await store.get(key) as Shaded|Gathered|undefined
  // As long as it took back then says nothing about today.
  if(had){page.postMessage({...had,id} as Shaded,transfers(had));return}
  const e=await engine,from=performance.now(),[answer,give]='corners' in data?gathered(e,data):shaded(e,data)
  // What takes less than a picture is not worth a file. Written down before it is handed over, because then it is gone from here.
  const file=key&&answer.failed===undefined&&performance.now()-from>15?writeFast(answer):undefined
  page.postMessage(answer,give);if(file)await store!.put(key!,file)
 }catch(e){page.postMessage({id:data.id,failed:(e as Error).message})}
}
