// OFFLINE CLUSTER-DAG PRE-BAKER (tools/assets/bake-pieces.mjs)
//
// Pre-bakes engine/render/pieces.h cluster LOD DAGs offline using public/engine.wasm
// and writes compact binary EQPK (.pieces) packs (LZ-compressed via eq_lz) that
// web/engine/render/pieces.ts streams straight into WASM memory in milliseconds on
// load — eliminating the 10-17 s runtime pieces-core worker build stall!
//
// Usage:
//   node tools/assets/bake-pieces.mjs                       # bake public/ GLBs -> dist/pieces/models.pieces
//   node tools/assets/bake-pieces.mjs --in=dist --out=dist/pieces
//   node tools/assets/bake-pieces.mjs --force               # ignore mtime cache
import {existsSync,mkdirSync,readFileSync,readdirSync,statSync,writeFileSync} from 'node:fs'
import {dirname,join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {MeshoptDecoder} from 'meshoptimizer'

const PIECES_MAGIC=0x43505145 // 'EQPC'
const PACK_MAGIC=0x4b505145   // 'EQPK'
const PIECES_VERSION=1
const PIECE_HEAD=40
const LINES_VERSION=1         // matches `lines` in web/engine/render/disk.ts
const LEAST_TRIS=4000         // matches `detail.least` in web/engine/render/pieces.ts

const kinds={
 5120:[Int8Array,127],
 5121:[Uint8Array,255],
 5122:[Int16Array,32767],
 5123:[Uint16Array,65535],
 5125:[Uint32Array,1],
 5126:[Float32Array,1]
}
const widths={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}
const f32Tmp=new Float32Array(1),u32Tmp=new Uint32Array(f32Tmp.buffer)
const f32Bits=v=>{f32Tmp[0]=v;const w=u32Tmp[0];return w===0x80000000?0:w}
const kindTag=a=>a instanceof Float32Array?1:a instanceof Uint16Array?2:a instanceof Int16Array?3:a instanceof Uint8Array?4:a instanceof Int8Array?5:a instanceof Uint32Array?6:7

// Exact mirror of Hash64 / fingerprintHeavy in web/engine/render/disk.ts so hashes match bit-for-bit.
class Hash64{
 constructor(){this.lo=0x811c9dc5|0;this.hi=0x9e3779b9|0}
 add(w){
  let a=(this.lo^(w|0))|0,b=(this.hi^((w>>>16)|((w&0xffff)<<16)))|0
  a=Math.imul(a,0x85ebca6b);b=Math.imul(b,0xc2b2ae35)
  a^=b>>>13;b^=a>>>15
  this.lo=(a+0x165667b1)|0;this.hi=(b+0x27d4eb2f)|0
 }
 hex(){return ((this.hi>>>0).toString(16).padStart(8,'0'))+((this.lo>>>0).toString(16).padStart(8,'0'))}
}

function hashRow(h,r,count,size){
 const a=r.array,tag=kindTag(a)
 h.add(tag|(size<<4)|(r.half?0x100:0));h.add(count);h.add(f32Bits(r.scale))
 const total=count*size,contiguous=r.from===0&&r.step===size
 if(contiguous){
  if(a instanceof Float32Array&&a.byteOffset%4===0){
   const u=new Uint32Array(a.buffer,a.byteOffset,total)
   for(let i=0;i<total;i++){const w=u[i];h.add(w===0x80000000?0:w)}
   return
  }
  if((a instanceof Uint32Array||a instanceof Int32Array)&&a.byteOffset%4===0){
   const u=new Uint32Array(a.buffer,a.byteOffset,total)
   for(let i=0;i<total;i++)h.add(u[i])
   return
  }
  if(a instanceof Uint16Array||a instanceof Int16Array){
   let i=0;for(;i+1<total;i+=2)h.add((a[i]&0xffff)|((a[i+1]&0xffff)<<16))
   if(i<total)h.add(a[i]&0xffff)
   return
  }
  if(a instanceof Uint8Array||a instanceof Int8Array){
   let i=0;for(;i+3<total;i+=4)h.add((a[i]&255)|((a[i+1]&255)<<8)|((a[i+2]&255)<<16)|((a[i+3]&255)<<24))
   if(i<total){let w=0,s=0;for(;i<total;i++,s+=8)w|=(a[i]&255)<<s;h.add(w)}
   return
  }
 }
 if(a instanceof Float32Array){
  for(let i=0;i<count;i++){const base=r.from+i*r.step;for(let k=0;k<size;k++)h.add(f32Bits(a[base+k]))}
 }else if(a instanceof Uint32Array||a instanceof Int32Array){
  for(let i=0;i<count;i++){const base=r.from+i*r.step;for(let k=0;k<size;k++)h.add(a[base+k])}
 }else if(a instanceof Uint16Array||a instanceof Int16Array){
  let acc=0,n=0
  for(let i=0;i<count;i++){const base=r.from+i*r.step;for(let k=0;k<size;k++){acc|=(a[base+k]&0xffff)<<(n*16);if(++n===2){h.add(acc);acc=0;n=0}}}
  if(n)h.add(acc)
 }else{
  let acc=0,n=0
  for(let i=0;i<count;i++){const base=r.from+i*r.step;for(let k=0;k<size;k++){acc|=(a[base+k]&255)<<(n*8);if(++n===4){h.add(acc);acc=0;n=0}}}
  if(n)h.add(acc)
 }
}

function fingerprintHeavy(q){
 const h=new Hash64()
 h.add(LINES_VERSION);h.add(q.count);h.add(q.prune?1:0)
 hashRow(h,q.position,q.count,3)
 h.add(q.normal?1:0);if(q.normal)hashRow(h,q.normal,q.count,3)
 h.add(q.uv?1:0);if(q.uv)hashRow(h,q.uv,q.count,2)
 h.add(q.more.length)
 for(const r of q.more)hashRow(h,r,q.count,r.size)
 if(q.index){
  const from=q.indexStart??0,end=q.indexEnd??q.index.length
  h.add(end-from)
  for(let i=from;i<end;i++)h.add(q.index[i])
 }else h.add(0)
 return [h.lo>>>0,h.hi>>>0,h.hex()]
}

function encodePiece(record,lz){
 const piecesBytes=new Uint8Array(record.pieces),fours=piecesBytes.byteLength/320
 const indexIsU32=record.index instanceof Uint32Array?1:0
 const indexBytes=new Uint8Array(record.index.buffer,record.index.byteOffset,record.index.byteLength)
 const rawLen=piecesBytes.byteLength+indexBytes.byteLength
 let payload,flags=indexIsU32
 if(lz){
  const raw=new Uint8Array(rawLen);raw.set(piecesBytes,0);raw.set(indexBytes,piecesBytes.byteLength)
  const shrunk=lz(raw)
  if(shrunk&&shrunk.byteLength+16<rawLen){payload=shrunk;flags|=2}
 }
 const payloadLen=payload?payload.byteLength:rawLen
 const out=new Uint8Array(PIECE_HEAD+payloadLen),dv=new DataView(out.buffer)
 dv.setUint32(0,PIECES_MAGIC,true);dv.setUint32(4,PIECES_VERSION,true);dv.setUint32(8,flags,true)
 dv.setUint32(12,fours,true);dv.setUint32(16,record.index.length,true)
 dv.setUint32(20,record.report.pieces,true);dv.setUint32(24,record.report.triangles,true)
 dv.setUint32(28,record.report.levels,true);dv.setUint32(32,record.report.coarsest,true)
 dv.setUint32(36,payloadLen,true)
 if(payload)out.set(payload,PIECE_HEAD)
 else{out.set(piecesBytes,PIECE_HEAD);out.set(indexBytes,PIECE_HEAD+piecesBytes.byteLength)}
 return out
}

function encodePiecesPack(entries){
 const tocLen=16+entries.length*16
 let total=(tocLen+7)&~7
 const offsets=[]
 for(const e of entries){offsets.push(total);total=(total+e.data.byteLength+7)&~7}
 const out=new Uint8Array(total),dv=new DataView(out.buffer)
 dv.setUint32(0,PACK_MAGIC,true);dv.setUint32(4,PIECES_VERSION,true);dv.setUint32(8,entries.length,true);dv.setUint32(12,0,true)
 for(let i=0;i<entries.length;i++){
  const e=entries[i],at=16+i*16
  dv.setUint32(at,e.lo>>>0,true);dv.setUint32(at+4,e.hi>>>0,true);dv.setUint32(at+8,offsets[i],true);dv.setUint32(at+12,e.data.byteLength,true)
  out.set(e.data,offsets[i])
 }
 return out
}

// Minimal standalone Node wrapper around public/engine.wasm (zero Three.js or TypeScript dependency).
function openWasmEngine(wasmPath){
 const mod=new WebAssembly.Module(readFileSync(wasmPath))
 let x
 const wasi={
  fd_write:(_,__,___,done)=>{new DataView(x.memory.buffer).setUint32(done,0,true);return 0},
  fd_close:()=>0,fd_seek:()=>70,fd_read:()=>8,
  clock_time_get:(_,__,to)=>{new DataView(x.memory.buffer).setBigUint64(to,BigInt(Math.round(performance.now()*1e6)),true);return 0},
  proc_exit:code=>{throw Error('engine.wasm exited with '+code)},
  environ_sizes_get:(n,b)=>{const v=new DataView(x.memory.buffer);v.setUint32(n,0,true);v.setUint32(b,0,true);return 0},
  environ_get:()=>0
 }
 x=new WebAssembly.Instance(mod,{wasi_snapshot_preview1:wasi,env:{emscripten_notify_memory_growth:()=>{},emscripten_get_now:()=>performance.now()}}).exports
 x._initialize();x.eq_start(0)
 const PART_STREAM=8,PART_TOOLS=10
 const alloc=(bytes,part=PART_TOOLS)=>x.eq_alloc(bytes,part)
 const free=(at,bytes,part=PART_TOOLS)=>x.eq_free(at,bytes,part)
 const lz=(raw,effort=12)=>{
  if(!x.eq_lz||!x.eq_lz_room)return undefined
  const room=x.eq_lz_room(raw.byteLength),a=alloc(raw.byteLength,PART_STREAM),b=alloc(room,PART_STREAM)
  try{
   new Uint8Array(x.memory.buffer,a,raw.byteLength).set(raw)
   const n=x.eq_lz(a,raw.byteLength,b,effort)
   return n>0&&n<raw.byteLength?new Uint8Array(x.memory.buffer,b,n).slice():undefined
  }finally{free(b,room,PART_STREAM);free(a,raw.byteLength,PART_STREAM)}
 }
 const build=(h)=>{
  const n=h.count,extras=h.more.reduce((s,r)=>s+r.size,0),triangles=h.index?.length??n
  const sizesBytes=[n*12,h.normal?n*12:0,h.uv?n*8:0,extras*n*4,64,triangles*4]
  const ptrs=sizesBytes.map(b=>b?alloc(b,PART_TOOLS):0)
  const [pAt,nAt,uAt,mAt,wAt,iAt]=ptrs
  const put=(ptr,r,size,at=0,width=size)=>{
   const to=new Float32Array(x.memory.buffer,ptr,n*width)
   if(r.from===0&&r.step===size&&at===0&&width===size&&r.scale===1&&r.array instanceof Float32Array){to.set(r.array.subarray(0,n*size));return}
   for(let i=0;i<n;i++)for(let k=0;k<size;k++)to[i*width+at+k]=r.array[r.from+i*r.step+k]*r.scale
  }
  try{
   put(pAt,h.position,3)
   if(h.normal)put(nAt,h.normal,3)
   if(h.uv)put(uAt,h.uv,2)
   let at=0
   for(const r of h.more){
    put(mAt,r,r.size,at,extras)
    const m=new Float32Array(x.memory.buffer,mAt,n*extras),w=new Float32Array(x.memory.buffer,wAt,16)
    for(let k=0;k<r.size;k++){let lo=Infinity,hi=-Infinity;for(let i=0;i<n;i++){const v=m[i*extras+at+k];if(v<lo)lo=v;if(v>hi)hi=v}w[at+k]=1/Math.max(1,hi-lo)}
    at+=r.size
   }
   const idxView=new Uint32Array(x.memory.buffer,iAt,triangles)
   if(h.index)idxView.set(h.index);else for(let k=0;k<triangles;k++)idxView[k]=k
   const outPtr=x.render_pieces_build(pAt,nAt,uAt,mAt,wAt,extras,n,iAt,triangles,h.prune?1:0)
   const [piecesPtr,fours,allPtr,count,a,levels,tris,coarsest]=new Uint32Array(x.memory.buffer,outPtr,8)
   const pieces=x.memory.buffer.slice(piecesPtr,piecesPtr+fours*320)
   const list=new Uint32Array(x.memory.buffer,allPtr,count)
   const index=n>65535?list.slice():Uint16Array.from(list)
   return {pieces,index,report:{pieces:a,levels,triangles:tris,coarsest,ms:0}}
  }finally{
   for(let i=ptrs.length-1;i>=0;i--)if(ptrs[i])free(ptrs[i],sizesBytes[i],PART_TOOLS)
  }
 }
 return {build,lz}
}

// Parse a GLB (supporting both plain and EXT_meshopt_compression) and return decoded bufferViews.
function parseGlb(buf){
 const jLen=buf.readUInt32LE(12),j=JSON.parse(buf.toString('utf8',20,20+jLen))
 const bin=buf.subarray(28+jLen,28+jLen+buf.readUInt32LE(20+jLen))
 const views=j.bufferViews.map(v=>{
  const ext=v.extensions?.EXT_meshopt_compression
  if(ext){
   const src=bin.subarray(ext.byteOffset??0,(ext.byteOffset??0)+ext.byteLength)
   const dst=new Uint8Array(ext.count*ext.byteStride)
   MeshoptDecoder.decodeGltfBuffer(dst,ext.count,ext.byteStride,src,ext.mode,ext.filter??'NONE')
   return Buffer.from(dst.buffer,dst.byteOffset,dst.byteLength)
  }
  const from=v.byteOffset??0
  return bin.subarray(from,from+v.byteLength)
 })
 const readRaw=(viewIdx,byteOff,compType,w,count)=>{
  const v=j.bufferViews[viewIdx],raw=views[viewIdx],[Type]=kinds[compType],el=Type.BYTES_PER_ELEMENT
  const stride=(v.byteStride??w*el)/el,off=byteOff??0,len=(count-1)*stride+w
  const slice=raw.subarray(off,off+len*el)
  const arr=(raw.byteOffset+off)%el===0?new Type(raw.buffer,raw.byteOffset+off,len):new Type(slice.buffer.slice(slice.byteOffset,slice.byteOffset+slice.byteLength))
  return {arr,stride}
 }
 const accessorRow=accIdx=>{
  const a=j.accessors[accIdx],[Type,top]=kinds[a.componentType],w=widths[a.type]
  let array,step=w
  if(a.bufferView!==undefined){
   const r=readRaw(a.bufferView,a.byteOffset,a.componentType,w,a.count)
   array=r.arr;step=r.stride
  }else{
   array=new Type(a.count*w)
  }
  if(a.sparse){
   const {count:sc,indices:si,values:sv}=a.sparse
   if(a.bufferView!==undefined){
    // Clone before applying sparse overrides so shared bufferViews stay untouched.
    const out=new Type(a.count*w)
    for(let i=0;i<a.count;i++)for(let c=0;c<w;c++)out[i*w+c]=array[i*step+c]
    array=out;step=w
   }
   const idxR=readRaw(si.bufferView,si.byteOffset,si.componentType,1,sc)
   const valR=readRaw(sv.bufferView,sv.byteOffset,a.componentType,w,sc)
   for(let i=0;i<sc;i++){const to=idxR.arr[i*idxR.stride];for(let c=0;c<w;c++)array[to*w+c]=valR.arr[i*valR.stride+c]}
  }
  return {array,size:w,from:0,step,scale:a.normalized?1/top:1,count:a.count}
 }
 return {j,accessorRow}
}

// Match GLTFLoader attribute naming and web/engine/render/pieces.ts refine() attribute selection exactly.
const gltfAttrName=k=>k==='POSITION'?'position':k==='NORMAL'?'normal':k==='TEXCOORD_0'?'uv':k==='TEXCOORD_1'?'uv1':k==='COLOR_0'?'color':k==='TANGENT'?'tangent':k==='JOINTS_0'?'skinIndex':k==='WEIGHTS_0'?'skinWeight':k.toLowerCase()

// flora/* are rendered as InstancedMesh/BatchedMesh (skipped by pieces.ts heavy()),
// and rider/*-suit.glb are merged into a new Suit geometry by web/people/suit.ts sew() before refine().
const defaultIncluded=rel=>!/^flora\//.test(rel)&&!/^rider\/.*-suit\.glb$/.test(rel)

export async function bakePieces(folder,{inDir=folder,outDir=join(folder,'pieces'),wasmPath='public/engine.wasm',force=false,all=false,quiet=false}={}){
 await MeshoptDecoder.ready
 const resolvedWasm=existsSync(wasmPath)?wasmPath:join(folder,'engine.wasm')
 if(!existsSync(resolvedWasm))return {entries:0,bytes:0,skipped:true}
 const outFile=join(outDir,'models.pieces')
 const glbs=readdirSync(inDir,{recursive:true}).map(f=>String(f).replaceAll('\\','/')).filter(f=>f.endsWith('.glb')&&(all||defaultIncluded(f))).sort()
 if(!force&&existsSync(outFile)){
  const outMtime=statSync(outFile).mtimeMs
  const wasmMtime=statSync(resolvedWasm).mtimeMs
  const newest=glbs.reduce((m,f)=>Math.max(m,statSync(join(inDir,f)).mtimeMs),wasmMtime)
  if(outMtime>=newest)return {entries:0,bytes:statSync(outFile).size,cached:true}
 }
 const t0=performance.now()
 const wasm=openWasmEngine(resolvedWasm)
 const entries=[],seen=new Set()
 let rawTotal=0
 for(const rel of glbs){
  const {j,accessorRow}=parseGlb(readFileSync(join(inDir,rel)))
  const skinnedMeshes=new Set((j.nodes??[]).filter(n=>n.skin!==undefined&&n.mesh!==undefined).map(n=>n.mesh))
  for(const [meshIdx,mesh] of (j.meshes??[]).entries())for(const p of mesh.primitives){
   if(p.mode!==undefined&&p.mode!==4)continue
   if(p.indices===undefined||p.attributes.POSITION===undefined)continue
   const idxRow=accessorRow(p.indices),tris=idxRow.count/3
   if(tris<LEAST_TRIS||tris>2e6)continue
   const mat=p.material!==undefined?j.materials?.[p.material]:undefined
   if(mat?.alphaMode==='BLEND')continue
   const leafy=mat?.alphaMode==='MASK'||'LEAF' in p.attributes||'_LEAF' in p.attributes
   const bends=skinnedMeshes.has(meshIdx)
   if(!bends&&p.targets?.length)continue
   const attrs={}
   for(const [k,id] of Object.entries(p.attributes)){
    const name=gltfAttrName(k)
    if(name==='skinIndex'||(bends&&/^(_|rest$|tangent$|skinWeight$)/.test(name)))continue
    attrs[name]=accessorRow(id)
   }
   const {position,normal,uv,...others}=attrs
   const more=[];let room=15
   for(const [,r] of Object.entries(others)){
    const sz=Math.min(4,r.size);if(sz>room)continue
    room-=sz;more.push({...r,size:sz})
   }
   if(normal?.size===4&&room)more.push({...normal,from:normal.from+3,size:1})
   const posRow={...position,size:3},norRow=normal&&{...normal,size:3},uvRow=uv&&{...uv,size:2}
   const indexArr=idxRow.array
   // Bake both full drawRange and optional extras.base sub-range (used when parts are hidden in a discipline).
   const ranges=[[0,indexArr.length]]
   if(p.extras?.base>0&&p.extras.base<indexArr.length&&p.extras.base/3>=LEAST_TRIS)ranges.push([0,p.extras.base])
   for(const [start,end] of ranges){
    const [lo,hi,hex]=fingerprintHeavy({count:position.count,position:posRow,normal:norRow,uv:uvRow,more,index:indexArr,indexStart:start,indexEnd:end,prune:!leafy})
    if(seen.has(hex))continue
    seen.add(hex)
    const subIdx=start===0&&end===indexArr.length?indexArr:indexArr.subarray(start,end)
    const rec=wasm.build({count:position.count,position:posRow,normal:norRow,uv:uvRow,more,index:subIdx,prune:!leafy})
    rawTotal+=rec.pieces.byteLength+rec.index.byteLength
    const encoded=encodePiece(rec,wasm.lz)
    entries.push({lo,hi,data:encoded})
   }
  }
 }
 mkdirSync(dirname(outFile),{recursive:true})
 const pack=encodePiecesPack(entries)
 writeFileSync(outFile,pack)
 const ms=Math.round(performance.now()-t0)
 if(!quiet)console.log(`bake-pieces: ${entries.length} DAGs from ${glbs.length} GLBs -> ${(pack.byteLength/1048576).toFixed(2)} MB (raw ${(rawTotal/1048576).toFixed(2)} MB) in ${ms} ms`)
 return {entries:entries.length,bytes:pack.byteLength,rawBytes:rawTotal,ms}
}

// Bake a custom list of Heavy-shaped geometries (e.g. captured procedural venue meshes) into an EQPK .pieces pack.
export function bakeHeavyList(list,outFile,{wasmPath='public/engine.wasm'}={}){
 const wasm=openWasmEngine(wasmPath),entries=[],seen=new Set();let rawTotal=0
 for(const h of list){
  const [lo,hi,hex]=fingerprintHeavy(h);if(seen.has(hex))continue;seen.add(hex)
  const rec=wasm.build(h);rawTotal+=rec.pieces.byteLength+rec.index.byteLength
  entries.push({lo,hi,data:encodePiece(rec,wasm.lz)})
 }
 mkdirSync(dirname(outFile),{recursive:true})
 const pack=encodePiecesPack(entries);writeFileSync(outFile,pack)
 return {entries:entries.length,bytes:pack.byteLength,rawBytes:rawTotal}
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const args=process.argv.slice(2),val=(k,d)=>args.find(a=>a.startsWith('--'+k+'='))?.slice(k.length+3)??d
 const inDir=val('in','public'),outDir=val('out','dist/pieces'),wasmPath=val('wasm','public/engine.wasm'),force=args.includes('--force'),all=args.includes('--all')
 await bakePieces(inDir,{inDir,outDir,wasmPath,force,all})
}
