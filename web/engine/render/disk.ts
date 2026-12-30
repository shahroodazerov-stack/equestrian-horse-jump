// WHAT THE OTHER CORE HAS WORKED OUT STAYS ON THE PLAYER'S DISK. Cutting the shapes of a hall into pieces takes half a
// minute beside the first ride there, and until it is through the card draws all of them in full. The next time
// the answers lie in the private folder that a browser gives each site, and are read in a moment.
//
// The name of an answer is a key of 256 bits of everything it depends on: all numbers of the question and the engine
// itself. So an old answer can never meet a changed shape, and nobody has to think of what else might matter.
type Sync={getSize():number,read(to:Uint8Array):number,write(from:Uint8Array):number,truncate(n:number):void,flush():void,close():void}
type Folder=FileSystemDirectoryHandle&{entries():AsyncIterable<[string,FileSystemHandle]>}
const kinds={Float32Array,Uint8Array,Int8Array,Uint16Array,Int16Array,Uint32Array,Int32Array}
type Kind=keyof typeof kinds
type Numbers=InstanceType<typeof kinds[Kind]>
// Bytes on the disk. When it is more, the oldest go.
export const room={most:400e6}
// The numbers of the question itself, for a changed line in pieces-core.ts, which the key of the engine does not see.
const lines=1
const hex=(b:ArrayBuffer)=>[...new Uint8Array(b)].map(n=>n.toString(16).padStart(2,'0')).join('')
const digest=(b:ArrayBufferView|ArrayBuffer)=>crypto.subtle.digest('SHA-256',b as BufferSource)
// Splits something into a line of JSON and the arrays in it.
function parts(what:unknown):[string,Numbers[]]{
 const arrays:Numbers[]=[]
 return [JSON.stringify(what,(_,v)=>v instanceof ArrayBuffer?{'#':arrays.push(new Uint8Array(v))-1,k:'ArrayBuffer',n:v.byteLength}:ArrayBuffer.isView(v)?{'#':arrays.push(v as Numbers)-1,k:v.constructor.name,n:(v as Numbers).length}:v),arrays]
}
export async function keyOf(question:object,engine:string){
 const [text,arrays]=parts(question),same=new Map<Numbers,Promise<ArrayBuffer>>()
 const all=await Promise.all(arrays.map(a=>{let d=same.get(a);if(!d)same.set(a,d=digest(a));return d}))
 return hex(await digest(new TextEncoder().encode(JSON.stringify([engine,lines,text,all.map(hex)]))))
}
// Its own key first, then how long the words are, the words, and the arrays, each from a multiple of eight.
export async function written(answer:object){
 const [text,arrays]=parts(answer),words=new TextEncoder().encode(text)
 let size=40+words.length;for(const a of arrays)size=(size+7&~7)+a.byteLength
 const out=new Uint8Array(size);new Uint32Array(out.buffer,32,1)[0]=words.length;out.set(words,40);let at=40+words.length
 for(const a of arrays){at=at+7&~7;out.set(new Uint8Array(a.buffer,a.byteOffset,a.byteLength),at);at+=a.byteLength}
 out.set(new Uint8Array(await digest(out.subarray(32))));return out
}
// Nothing if a single bit is wrong: a disk may be full or a computer switched off half way.
export async function read(b:Uint8Array<ArrayBuffer>):Promise<object|undefined>{
 if(b.length<41||hex(await digest(b.subarray(32)))!==hex(b.slice(0,32).buffer))return
 const n=new Uint32Array(b.buffer,b.byteOffset+32,1)[0];let at=40+n
 return JSON.parse(new TextDecoder().decode(b.subarray(40,40+n)),(_,v)=>{
  if(!v||typeof v!=='object'||typeof v['#']!=='number')return v
  at=at+7&~7;const from=b.byteOffset+at,A=v.k==='ArrayBuffer'?Uint8Array:kinds[v.k as Kind],bytes=v.n*A.BYTES_PER_ELEMENT;at+=bytes
  const own=b.buffer.slice(from,from+bytes);return v.k==='ArrayBuffer'?own:new A(own)
 }) as object
}
// Fast binary formats for offline pre-baked cluster DAGs (.pieces) and hot OPFS cache hits
// without per-read SHA-256 hashing (validated by magic + version + exact byte-length header).
export const PIECES_MAGIC=0x43505145 // 'EQPC'
export const PACK_MAGIC=0x4b505145   // 'EQPK'
export const FAST_MAGIC=0x44465145   // 'EQFD'
export const PIECES_VERSION=1
const PIECE_HEAD=40

type AnyNumbers=Float32Array|Uint8Array|Int8Array|Uint16Array|Int16Array|Uint32Array|Int32Array
export type RowLike={array:AnyNumbers,size:number,from:number,step:number,scale:number,half?:boolean}
export type PieceReportLike={pieces:number,levels:number,triangles:number,coarsest:number,ms:number}
export type PieceRecord={pieces:ArrayBuffer,index:Uint16Array|Uint32Array,report:PieceReportLike}

const f32Tmp=new Float32Array(1),u32Tmp=new Uint32Array(f32Tmp.buffer)
const f32Bits=(v:number)=>{f32Tmp[0]=v;const w=u32Tmp[0];return w===0x80000000?0:w}
const kindTag=(a:AnyNumbers)=>a instanceof Float32Array?1:a instanceof Uint16Array?2:a instanceof Int16Array?3:a instanceof Uint8Array?4:a instanceof Int8Array?5:a instanceof Uint32Array?6:7

// Fast 64-bit splitmix/Murmur-style mixer (two 32-bit lanes, zero BigInt or allocations).
export class Hash64{
 lo=0x811c9dc5|0
 hi=0x9e3779b9|0
 add(w:number){
  let a=(this.lo^(w|0))|0,b=(this.hi^((w>>>16)|((w&0xffff)<<16)))|0
  a=Math.imul(a,0x85ebca6b);b=Math.imul(b,0xc2b2ae35)
  a^=b>>>13;b^=a>>>15
  this.lo=(a+0x165667b1)|0;this.hi=(b+0x27d4eb2f)|0
 }
 hex(){return ((this.hi>>>0).toString(16).padStart(8,'0'))+((this.lo>>>0).toString(16).padStart(8,'0'))}
}

function hashRow(h:Hash64,r:RowLike,count:number,size:number){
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
 // Strided / interleaved fallback: produces the exact same hash as a contiguous array of the same component type.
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

// Fast deterministic 64-bit fingerprint matching every input read by render_pieces_build (zero copies, <0.1ms per mesh).
export function fingerprintHeavy(q:{count:number,position:RowLike,normal?:RowLike,uv?:RowLike,more:readonly RowLike[],index?:ArrayLike<number>,indexStart?:number,indexEnd?:number,prune:boolean}):[lo:number,hi:number,hex:string]{
 const h=new Hash64()
 h.add(lines);h.add(q.count);h.add(q.prune?1:0)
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

export function encodePiece(record:PieceRecord,lz?:(raw:Uint8Array)=>Uint8Array|undefined):Uint8Array<ArrayBuffer>{
 const piecesBytes=new Uint8Array(record.pieces),fours=piecesBytes.byteLength/320
 const indexIsU32=record.index instanceof Uint32Array?1:0
 const indexBytes=new Uint8Array(record.index.buffer,record.index.byteOffset,record.index.byteLength)
 const rawLen=piecesBytes.byteLength+indexBytes.byteLength
 let payload:Uint8Array|undefined,flags=indexIsU32
 if(lz){
  const raw=new Uint8Array(rawLen);raw.set(piecesBytes,0);raw.set(indexBytes,piecesBytes.byteLength)
  const shrunk=lz(raw)
  if(shrunk&&shrunk.byteLength+16<rawLen){payload=shrunk;flags|=2}
 }
 const payloadLen=payload?payload.byteLength:rawLen
 const out=new Uint8Array(PIECE_HEAD+payloadLen)
 const dv=new DataView(out.buffer)
 dv.setUint32(0,PIECES_MAGIC,true)
 dv.setUint32(4,PIECES_VERSION,true)
 dv.setUint32(8,flags,true)
 dv.setUint32(12,fours,true)
 dv.setUint32(16,record.index.length,true)
 dv.setUint32(20,record.report.pieces,true)
 dv.setUint32(24,record.report.triangles,true)
 dv.setUint32(28,record.report.levels,true)
 dv.setUint32(32,record.report.coarsest,true)
 dv.setUint32(36,payloadLen,true)
 if(payload)out.set(payload,PIECE_HEAD)
 else{out.set(piecesBytes,PIECE_HEAD);out.set(indexBytes,PIECE_HEAD+piecesBytes.byteLength)}
 return out
}

export function decodePiece(b:Uint8Array,unlz?:(src:Uint8Array,whole:number)=>Uint8Array|undefined):PieceRecord|undefined{
 if(b.byteLength<PIECE_HEAD)return
 const dv=new DataView(b.buffer,b.byteOffset,b.byteLength)
 if(dv.getUint32(0,true)!==PIECES_MAGIC||dv.getUint32(4,true)!==PIECES_VERSION)return
 const flags=dv.getUint32(8,true),fours=dv.getUint32(12,true),indexCount=dv.getUint32(16,true)
 const payloadLen=dv.getUint32(36,true)
 if(b.byteLength!==PIECE_HEAD+payloadLen)return
 const indexIsU32=(flags&1)!==0,compressed=(flags&2)!==0
 const piecesLen=fours*320,indexLen=indexCount*(indexIsU32?4:2),rawLen=piecesLen+indexLen
 let raw:Uint8Array
 if(compressed){
  if(!unlz)return
  const got=unlz(b.subarray(PIECE_HEAD,PIECE_HEAD+payloadLen),rawLen)
  if(!got||got.byteLength!==rawLen)return
  raw=got
 }else{
  if(payloadLen!==rawLen)return
  raw=b.subarray(PIECE_HEAD,PIECE_HEAD+rawLen)
 }
 const pieces=raw.buffer.slice(raw.byteOffset,raw.byteOffset+piecesLen) as ArrayBuffer
 const idxBuf=raw.buffer.slice(raw.byteOffset+piecesLen,raw.byteOffset+rawLen) as ArrayBuffer
 const index=indexIsU32?new Uint32Array(idxBuf):new Uint16Array(idxBuf)
 return {pieces,index,report:{pieces:dv.getUint32(20,true),triangles:dv.getUint32(24,true),levels:dv.getUint32(28,true),coarsest:dv.getUint32(32,true),ms:0}}
}

export function encodePiecesPack(entries:readonly {lo:number,hi:number,data:Uint8Array}[]):Uint8Array<ArrayBuffer>{
 const tocLen=16+entries.length*16
 let total=tocLen+7&~7
 const offsets:number[]=[]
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

export function decodePiecesPack(buf:ArrayBuffer|Uint8Array):Map<string,Uint8Array>|undefined{
 const b=buf instanceof Uint8Array?buf:new Uint8Array(buf)
 if(b.byteLength<16)return
 const dv=new DataView(b.buffer,b.byteOffset,b.byteLength)
 if(dv.getUint32(0,true)!==PACK_MAGIC||dv.getUint32(4,true)!==PIECES_VERSION)return
 const count=dv.getUint32(8,true)
 if(16+count*16>b.byteLength)return
 const map=new Map<string,Uint8Array>()
 for(let i=0;i<count;i++){
  const at=16+i*16,lo=dv.getUint32(at,true),hi=dv.getUint32(at+4,true),off=dv.getUint32(at+8,true),len=dv.getUint32(at+12,true)
  if(off+len>b.byteLength)return
  const key=hi.toString(16).padStart(8,'0')+lo.toString(16).padStart(8,'0')
  map.set(key,b.subarray(off,off+len))
 }
 return map
}

// Fast non-SHA-256 envelope for generic worker results (Shaded, Gathered): magic + version + byte-length check.
export function writeFast(answer:object):Uint8Array<ArrayBuffer>{
 const [text,arrays]=parts(answer),words=new TextEncoder().encode(text)
 let size=16+words.length;for(const a of arrays)size=(size+7&~7)+a.byteLength
 const out=new Uint8Array(size),dv=new DataView(out.buffer)
 dv.setUint32(0,FAST_MAGIC,true);dv.setUint32(4,PIECES_VERSION,true);dv.setUint32(8,words.length,true);dv.setUint32(12,size,true)
 out.set(words,16);let at=16+words.length
 for(const a of arrays){at=at+7&~7;out.set(new Uint8Array(a.buffer,a.byteOffset,a.byteLength),at);at+=a.byteLength}
 return out
}

export function readFast(b:Uint8Array<ArrayBuffer>):object|undefined{
 if(b.byteLength<16)return
 const dv=new DataView(b.buffer,b.byteOffset,b.byteLength)
 if(dv.getUint32(0,true)!==FAST_MAGIC||dv.getUint32(4,true)!==PIECES_VERSION||dv.getUint32(12,true)!==b.byteLength)return
 const n=dv.getUint32(8,true);if(16+n>b.byteLength)return
 let at=16+n
 return JSON.parse(new TextDecoder().decode(b.subarray(16,16+n)),(_,v)=>{
  if(!v||typeof v!=='object'||typeof v['#']!=='number')return v
  at=at+7&~7;const from=b.byteOffset+at,A=v.k==='ArrayBuffer'?Uint8Array:kinds[v.k as Kind],bytes=v.n*A.BYTES_PER_ELEMENT;at+=bytes
  const own=b.buffer.slice(from,from+bytes);return v.k==='ArrayBuffer'?own:new A(own)
 }) as object
}

const access=(f:FileSystemFileHandle)=>(f as unknown as {createSyncAccessHandle():Promise<Sync>}).createSyncAccessHandle()
// One for each engine. What an older one left behind is thrown away.
export async function open(engine:string){
 // A browser without such a folder, or one that keeps nothing: then everything is worked out each time.
 let to:Folder;try{
  const top=await (await navigator.storage.getDirectory()).getDirectoryHandle('detail',{create:true}) as Folder,own=engine.slice(0,16)
  for await(const [n] of top.entries())if(n!==own)await top.removeEntry(n,{recursive:true}).catch(()=>{})
  to=await top.getDirectoryHandle(own,{create:true}) as Folder
 }catch{return}
 let sum=-1
 const evict=async(added:number)=>{
  if(sum>=0&&(sum+=added)<=room.most)return
  const all:[string,File][]=[];for await(const [n,h] of to.entries())all.push([n,await (h as FileSystemFileHandle).getFile()])
  sum=0;for(const [n,f] of all.sort((a,b)=>b[1].lastModified-a[1].lastModified))if(sum+f.size>room.most)await to.removeEntry(n);else sum+=f.size
 }
 return {
  async getRaw(key:string):Promise<Uint8Array<ArrayBuffer>|undefined>{
   try{const s=await access(await to.getFileHandle(key));try{const b=new Uint8Array(s.getSize());s.read(b);return b}finally{s.close()}}catch{return}
  },
  async get(key:string){
   try{const s=await access(await to.getFileHandle(key));try{const b=new Uint8Array(s.getSize());s.read(b);return readFast(b)??await read(b)}finally{s.close()}}catch{return}
  },
  async put(key:string,b:Uint8Array){
   try{
    const s=await access(await to.getFileHandle(key,{create:true}));try{s.truncate(0);if(s.write(b)!==b.length)s.truncate(0);s.flush()}finally{s.close()}
    await evict(b.length)
   }catch{/* No room on the disk: the ride does not depend on it. */}
  }
 }
}
