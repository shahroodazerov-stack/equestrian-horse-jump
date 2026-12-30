// BINARY VENUE MEGA-PACKS (EQMP) AND MULTI-LAYER PERSISTENT CACHE (MEMORY -> OPFS -> CACHESTORAGE).
//
// Zero Three.js dependencies so early.ts, kept-worker.ts, blocks-worker.ts, and tools/pack.mjs
// can pack, slice, decompress (via C++ WASM eq_lz / eq_unlz), and cache pre-transcoded GPU
// texture blocks and pre-parsed binary geometry with <50 ms warm loads.
//
// EQMP v1 binary container layout (little-endian, 8-byte aligned data payloads):
//   Header (24 bytes):
//     [0..3]   Magic 'EQMP' (0x504d5145)
//     [4..7]   Version (1)
//     [8..11]  Entry count N
//     [12..15] TOC byte length
//     [16..19] Data section offset (8-byte aligned)
//     [20..23] CRC32 of TOC bytes
//   TOC (starting at offset 24, N variable-length records):
//     [0..1]   uint16 nameLen
//     [2]      uint8  codec (0 = raw, 1 = eq_lz)
//     [3]      uint8  flags
//     [4..7]   uint32 dataOffset (relative to dataStart, 8-byte aligned)
//     [8..11]  uint32 packedSize
//     [12..15] uint32 rawSize
//     [16..19] uint32 crc32 (of raw uncompressed bytes)
//     [20..]   UTF-8 entry name (nameLen bytes)
//   Data section (starting at dataStart):
//     Each payload padded to 8-byte alignment for zero-copy typed-array views and HTTP Range slicing.
import type {Engine,Exports} from './engine'

type LzExports=Exports&{
 eq_lz_room(size:number):number
 eq_lz(from:number,size:number,to:number,effort:number):number
 eq_unlz(from:number,size:number,to:number,whole:number):number
}

export const MEGAPACK_MAGIC=0x504d5145 // 'EQMP' LE
export const MEGAPACK_VERSION=1
export const MEGAPACK_HEADER=24
export const CODEC_RAW=0
export const CODEC_LZ=1

export type PackEntry={
 name:string
 codec:0|1
 flags:number
 offset:number
 packedSize:number
 rawSize:number
 crc32:number
}

export type PackToc={
 version:number
 count:number
 tocBytes:number
 dataStart:number
 entries:Map<string,PackEntry>
}

const enc=new TextEncoder()
const dec=new TextDecoder()

// Fast table-driven IEEE CRC32 for integrity validation without 256-bit crypto overhead.
const crcTable=new Uint32Array(256)
for(let i=0;i<256;i++){
 let c=i
 for(let k=0;k<8;k++)c=(c&1)?(0xedb88320^(c>>>1)):(c>>>1)
 crcTable[i]=c>>>0
}
export function crc32(bytes:Uint8Array,from=0,length=bytes.length-from):number{
 let c=0xffffffff
 for(let i=from,end=from+length;i<end;i++)c=crcTable[(c^bytes[i])&0xff]^(c>>>8)
 return (c^0xffffffff)>>>0
}

export function isMegaPack(bytes:Uint8Array):boolean{
 if(bytes.byteLength<MEGAPACK_HEADER)return false
 const v=new DataView(bytes.buffer,bytes.byteOffset,MEGAPACK_HEADER)
 return v.getUint32(0,true)===MEGAPACK_MAGIC&&v.getUint32(4,true)===MEGAPACK_VERSION
}

// Parse header + binary TOC (works on either a full container or just the initial Range prefix).
export function readMegaPackToc(bytes:Uint8Array):PackToc|undefined{
 if(!isMegaPack(bytes))return undefined
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
 const version=v.getUint32(4,true)
 const count=v.getUint32(8,true)
 const tocBytes=v.getUint32(12,true)
 const dataStart=v.getUint32(16,true)
 const tocCrc=v.getUint32(20,true)
 if(MEGAPACK_HEADER+tocBytes>bytes.byteLength||dataStart<MEGAPACK_HEADER+tocBytes)return undefined
 if(crc32(bytes,MEGAPACK_HEADER,tocBytes)!==tocCrc)return undefined
 const entries=new Map<string,PackEntry>()
 let at=MEGAPACK_HEADER
 const tocEnd=MEGAPACK_HEADER+tocBytes
 for(let i=0;i<count;i++){
  if(at+20>tocEnd)return undefined
  const nameLen=v.getUint16(at,true)
  const codec=bytes[at+2] as 0|1
  const flags=bytes[at+3]
  const offset=v.getUint32(at+4,true)
  const packedSize=v.getUint32(at+8,true)
  const rawSize=v.getUint32(at+12,true)
  const entryCrc=v.getUint32(at+16,true)
  at+=20
  if(at+nameLen>tocEnd)return undefined
  const name=dec.decode(bytes.subarray(at,at+nameLen))
  at+=nameLen
  entries.set(name,{name,codec,flags,offset,packedSize,rawSize,crc32:entryCrc})
 }
 return {version,count,tocBytes,dataStart,entries}
}

// Pack named binary payloads into an indexed EQMP container, optionally compressing compressible
// entries with C++ WASM eq_lz (effort=0 stores raw; non-compressible entries automatically stay raw).
export function buildMegaPack(
 items:Iterable<readonly [name:string,bytes:Uint8Array,compress?:boolean]>,
 engine?:Engine,
 effort=32
):Uint8Array<ArrayBuffer>{
 const lz=engine&&effort>0?(engine.x as LzExports):undefined
 const prepared:{name:string,nameBytes:Uint8Array,codec:0|1,data:Uint8Array,rawSize:number,crc:number}[]=[]
 for(const [name,raw,wantCompress=true] of items){
  const nameBytes=enc.encode(name)
  const rawCrc=crc32(raw)
  let codec:0|1=CODEC_RAW
  let data=raw
  if(lz&&wantCompress&&raw.byteLength>=256){
   const room=lz.eq_lz_room(raw.byteLength)
   const src=engine!.alloc(raw.byteLength,'stream')
   const dst=engine!.alloc(room,'stream')
   try{
    src.u8.set(raw)
    const n=engine!.run(()=>lz.eq_lz(src.at,raw.byteLength,dst.at,effort))
    // Keep compressed only when it saves meaningful bytes (>5% or >64 bytes).
    if(n>0&&n+64<raw.byteLength&&n<raw.byteLength*0.95){
     data=dst.u8.slice(0,n)
     codec=CODEC_LZ
    }
   }finally{dst.free();src.free()}
  }
  prepared.push({name,nameBytes,codec,data,rawSize:raw.byteLength,crc:rawCrc})
 }
 let tocBytes=0
 for(const p of prepared)tocBytes+=20+p.nameBytes.byteLength
 const dataStart=(MEGAPACK_HEADER+tocBytes+7)&~7
 let dataLen=0
 const offsets:number[]=[]
 for(const p of prepared){
  dataLen=(dataLen+7)&~7
  offsets.push(dataLen)
  dataLen+=p.data.byteLength
 }
 const out=new Uint8Array(dataStart+dataLen)
 const v=new DataView(out.buffer)
 let at=MEGAPACK_HEADER
 for(let i=0;i<prepared.length;i++){
  const p=prepared[i]
  v.setUint16(at,p.nameBytes.byteLength,true)
  out[at+2]=p.codec
  out[at+3]=0
  v.setUint32(at+4,offsets[i],true)
  v.setUint32(at+8,p.data.byteLength,true)
  v.setUint32(at+12,p.rawSize,true)
  v.setUint32(at+16,p.crc,true)
  out.set(p.nameBytes,at+20)
  at+=20+p.nameBytes.byteLength
  out.set(p.data,dataStart+offsets[i])
 }
 v.setUint32(0,MEGAPACK_MAGIC,true)
 v.setUint32(4,MEGAPACK_VERSION,true)
 v.setUint32(8,prepared.length,true)
 v.setUint32(12,tocBytes,true)
 v.setUint32(16,dataStart,true)
 v.setUint32(20,crc32(out,MEGAPACK_HEADER,tocBytes),true)
 return out
}

// Decompress or slice a single entry from a full in-memory EQMP buffer (or a byte-ranged payload).
export function decodeMegaPackPayload(
 payload:Uint8Array,
 entry:PackEntry,
 engine?:Engine,
 verifyCrc=false
):Uint8Array<ArrayBuffer>|undefined{
 if(payload.byteLength<entry.packedSize)return undefined
 let raw:Uint8Array<ArrayBuffer>
 if(entry.codec===CODEC_RAW){
  raw=payload.slice(0,entry.rawSize) as Uint8Array<ArrayBuffer>
 }else if(entry.codec===CODEC_LZ){
  if(!engine)return undefined
  const x=engine.x as LzExports
  const src=engine.alloc(entry.packedSize,'stream')
  const dst=engine.alloc(entry.rawSize,'stream')
  try{
   src.u8.set(payload.subarray(0,entry.packedSize))
   if(!engine.run(()=>x.eq_unlz(src.at,entry.packedSize,dst.at,entry.rawSize)))return undefined
   raw=dst.u8.slice(0,entry.rawSize) as Uint8Array<ArrayBuffer>
  }finally{dst.free();src.free()}
 }else return undefined
 if(verifyCrc&&crc32(raw)!==entry.crc32)return undefined
 return raw
}

export function extractMegaPackEntry(
 container:Uint8Array,
 toc:PackToc,
 name:string,
 engine?:Engine,
 verifyCrc=false
):Uint8Array<ArrayBuffer>|undefined{
 const entry=toc.entries.get(name)
 if(!entry)return undefined
 const start=toc.dataStart+entry.offset
 if(start+entry.packedSize>container.byteLength)return undefined
 return decodeMegaPackPayload(container.subarray(start,start+entry.packedSize),entry,engine,verifyCrc)
}

export function unpackMegaPack(
 container:Uint8Array,
 engine?:Engine,
 verifyCrc=false
):Map<string,Uint8Array<ArrayBuffer>>|undefined{
 const toc=readMegaPackToc(container)
 if(!toc)return undefined
 const out=new Map<string,Uint8Array<ArrayBuffer>>()
 for(const [name,entry] of toc.entries){
  const start=toc.dataStart+entry.offset
  if(start+entry.packedSize>container.byteLength)return undefined
  const raw=decodeMegaPackPayload(container.subarray(start,start+entry.packedSize),entry,engine,verifyCrc)
  if(!raw)return undefined
  out.set(name,raw)
 }
 return out
}

// Fetch only the TOC via HTTP Range (first probeBytes), then fetch individual entries via Range
// or read the full pack once if small. Falls back transparently when Range isn't supported (200 OK).
export class RemoteMegaPack{
 private toc?:PackToc
 private full?:Uint8Array<ArrayBuffer>
 private opening?:Promise<PackToc|undefined>

 constructor(readonly url:string,private readonly engine?:Engine){}

 async open(probeBytes=16384):Promise<PackToc|undefined>{
  if(this.toc)return this.toc
  return this.opening??=(async()=>{
   try{
    const res=await fetch(this.url,{headers:{Range:`bytes=0-${probeBytes-1}`}})
    if(!res.ok)return undefined
    const buf=new Uint8Array(await res.arrayBuffer())
    if(res.status===200){
     this.full=buf
     return this.toc=readMegaPackToc(buf)
    }
    if(!isMegaPack(buf))return undefined
    const v=new DataView(buf.buffer,buf.byteOffset,MEGAPACK_HEADER)
    const need=MEGAPACK_HEADER+v.getUint32(12,true)
    if(need<=buf.byteLength)return this.toc=readMegaPackToc(buf)
    const res2=await fetch(this.url,{headers:{Range:`bytes=0-${need-1}`}})
    if(!res2.ok)return undefined
    const fullHeader=new Uint8Array(await res2.arrayBuffer())
    if(res2.status===200)this.full=fullHeader
    return this.toc=readMegaPackToc(fullHeader)
   }catch{return undefined}
  })()
 }

 async get(name:string,engine=this.engine):Promise<Uint8Array<ArrayBuffer>|undefined>{
  const toc=await this.open()
  if(!toc)return undefined
  const entry=toc.entries.get(name)
  if(!entry)return undefined
  if(this.full)return extractMegaPackEntry(this.full,toc,name,engine)
  const start=toc.dataStart+entry.offset
  const end=start+entry.packedSize-1
  try{
   const res=await fetch(this.url,{headers:{Range:`bytes=${start}-${end}`}})
   if(!res.ok)return undefined
   const buf=new Uint8Array(await res.arrayBuffer())
   if(res.status===200){
    this.full=buf
    return extractMegaPackEntry(buf,toc,name,engine)
   }
   return decodeMegaPackPayload(buf,entry,engine)
  }catch{return undefined}
 }
}

// ---- MULTI-LAYER PERSISTENT CACHE (IN-MEMORY LRU -> OPFS -> CACHESTORAGE) ----
// Stores GPU-format-specific transcoded texture blocks, pre-parsed binary geometry, and
// unpacked venue bundles keyed by build + GPU format so warm loads complete in <50 ms.

const CACHE_MAGIC=0x434d5145 // 'EQMC' LE
const CACHE_HEADER=16
const MEM_BUDGET=48*1024*1024 // 48 MB in-memory LRU cap
const OPFS_BUDGET=512*1024*1024 // 512 MB OPFS cap

type Folder=FileSystemDirectoryHandle&{entries():AsyncIterable<[string,FileSystemHandle]>}
type SyncHandle={getSize():number,read(to:Uint8Array):number,write(from:Uint8Array):number,truncate(n:number):void,flush():void,close():void}

const memCache=new Map<string,Uint8Array<ArrayBuffer>>()
let memBytes=0

function memGet(key:string):Uint8Array<ArrayBuffer>|undefined{
 const v=memCache.get(key)
 if(!v)return undefined
 // Touch for LRU order
 memCache.delete(key)
 memCache.set(key,v)
 return v
}

function memPut(key:string,bytes:Uint8Array<ArrayBuffer>):void{
 if(bytes.byteLength>MEM_BUDGET/2)return
 const prev=memCache.get(key)
 if(prev){memBytes-=prev.byteLength;memCache.delete(key)}
 while(memBytes+bytes.byteLength>MEM_BUDGET&&memCache.size){
  const [oldest,oldVal]=memCache.entries().next().value!
  memCache.delete(oldest)
  memBytes-=oldVal.byteLength
 }
 memCache.set(key,bytes)
 memBytes+=bytes.byteLength
}

export function clearMemoryCache():void{
 memCache.clear()
 memBytes=0
}

function safeFileKey(key:string):string{
 return key.replaceAll(/[^a-zA-Z0-9._-]/g,'_').slice(0,180)
}

function wrapRecord(bytes:Uint8Array):Uint8Array<ArrayBuffer>{
 const out=new Uint8Array(CACHE_HEADER+bytes.byteLength)
 const v=new DataView(out.buffer)
 v.setUint32(0,CACHE_MAGIC,true)
 v.setUint32(4,1,true)
 v.setUint32(8,bytes.byteLength,true)
 v.setUint32(12,crc32(bytes),true)
 out.set(bytes,CACHE_HEADER)
 return out
}

function unwrapRecord(buf:Uint8Array,verifyCrc=false):Uint8Array<ArrayBuffer>|undefined{
 if(buf.byteLength<CACHE_HEADER)return undefined
 const v=new DataView(buf.buffer,buf.byteOffset,CACHE_HEADER)
 if(v.getUint32(0,true)!==CACHE_MAGIC||v.getUint32(4,true)!==1)return undefined
 const len=v.getUint32(8,true)
 if(CACHE_HEADER+len!==buf.byteLength)return undefined
 const payload=buf.slice(CACHE_HEADER) as Uint8Array<ArrayBuffer>
 if(verifyCrc&&crc32(payload)!==v.getUint32(12,true))return undefined
 return payload
}

let opfsDirPromise:Promise<Folder|undefined>|undefined
let opfsBuild=''

async function opfsFolder(buildId:string,create:boolean):Promise<Folder|undefined>{
 if(!buildId||typeof navigator==='undefined'||!navigator.storage?.getDirectory)return undefined
 if(opfsBuild===buildId&&opfsDirPromise){
  const existing=await opfsDirPromise
  if(existing||!create)return existing
 }
 opfsBuild=buildId
 opfsDirPromise=(async()=>{
  try{
   const root=await navigator.storage.getDirectory()
   const top=await root.getDirectoryHandle('eq-cache',{create}) as Folder
   if(create){
    // Evict stale build namespaces asynchronously on write.
    for await(const [n] of top.entries())if(n!==buildId)await top.removeEntry(n,{recursive:true}).catch(()=>{})
   }
   return await top.getDirectoryHandle(buildId,{create}) as Folder
  }catch{return undefined}
 })()
 return opfsDirPromise
}

// Unified key helper for GPU-format-specific texture blocks & geometry caches.
export function cacheKey(kind:'tex'|'geom'|'pack'|'misc',name:string,gpuFormat='raw'):string{
 return `${kind}-${gpuFormat}-${name}`
}

export async function cacheGet(buildId:string,key:string):Promise<Uint8Array<ArrayBuffer>|undefined>{
 const fullKey=buildId+':'+key
 const hit=memGet(fullKey)
 if(hit)return hit
 const fileName=safeFileKey(key)+'.bin'
 // Layer 2: OPFS (fast sync handle in workers, File.arrayBuffer on main thread).
 const dir=await opfsFolder(buildId,false)
 if(dir){
  try{
   const fh=await dir.getFileHandle(fileName)
   let raw:Uint8Array
   if('createSyncAccessHandle' in fh){
    const s=await (fh as unknown as {createSyncAccessHandle():Promise<SyncHandle>}).createSyncAccessHandle()
    try{raw=new Uint8Array(s.getSize());s.read(raw)}finally{s.close()}
   }else{
    raw=new Uint8Array(await (await fh.getFile()).arrayBuffer())
   }
   const data=unwrapRecord(raw,false)
   if(data){memPut(fullKey,data);return data}
  }catch{/* miss */}
 }
 // Layer 3: CacheStorage fallback.
 if(typeof caches!=='undefined'&&buildId){
  try{
   const box=await caches.open('eq-cache-'+buildId)
   const res=await box.match('/__eq_cache__/'+fileName)
   if(res?.ok){
    const data=unwrapRecord(new Uint8Array(await res.arrayBuffer()),false)
    if(data){memPut(fullKey,data);return data}
   }
  }catch{/* miss */}
 }
 return undefined
}

export async function cachePut(buildId:string,key:string,bytes:Uint8Array):Promise<void>{
 const copy=bytes.slice() as Uint8Array<ArrayBuffer>
 memPut(buildId+':'+key,copy)
 if(!buildId)return
 const fileName=safeFileKey(key)+'.bin'
 const record=wrapRecord(copy)
 // Layer 2: OPFS
 const dir=await opfsFolder(buildId,true)
 if(dir){
  try{
   const fh=await dir.getFileHandle(fileName,{create:true})
   if('createSyncAccessHandle' in fh){
    const s=await (fh as unknown as {createSyncAccessHandle():Promise<SyncHandle>}).createSyncAccessHandle()
    try{s.truncate(0);s.write(record);s.flush()}finally{s.close()}
   }else if('createWritable' in fh){
    const w=await fh.createWritable()
    await w.write(record)
    await w.close()
   }
   // Opportunistic size cap enforcement in workers.
   void trimOpfs(dir)
   return
  }catch{/* fall through to CacheStorage */}
 }
 // Layer 3: CacheStorage fallback
 if(typeof caches!=='undefined'){
  try{
   const box=await caches.open('eq-cache-'+buildId)
   await box.put('/__eq_cache__/'+fileName,new Response(record,{headers:{'content-type':'application/octet-stream'}}))
  }catch{/* ignore quota errors */}
 }
}

let trimming=false
async function trimOpfs(dir:Folder):Promise<void>{
 if(trimming)return
 trimming=true
 try{
  const items:[string,File][]=[]
  for await(const [n,h] of dir.entries()){
   if(h.kind==='file')items.push([n,await (h as FileSystemFileHandle).getFile()])
  }
  let sum=0
  for(const [n,f] of items.sort((a,b)=>b[1].lastModified-a[1].lastModified)){
   if((sum+=f.size)>OPFS_BUDGET)await dir.removeEntry(n).catch(()=>{})
  }
 }catch{}finally{trimming=false}
}

// Active preloaded boot/venue megapack overlay for instant in-memory asset reads.
const preloadedPacks=new Map<string,Uint8Array<ArrayBuffer>>()
const loadingPacks=new Map<string,Promise<void>>()

export function getPreloadedAsset(relPath:string):Uint8Array<ArrayBuffer>|undefined{
 const norm=relPath.replace(/^\.\//,'')
 return preloadedPacks.get(norm)
}

export function loadMegaPackIntoMemory(url:string,engine?:Engine):Promise<void>{
 let p=loadingPacks.get(url)
 if(!p){
  p=(async()=>{
   try{
    const res=await fetch(url)
    if(!res.ok)return
    const bytes=new Uint8Array(await res.arrayBuffer())
    const entries=unpackMegaPack(bytes,engine)
    if(entries)for(const [k,v] of entries)preloadedPacks.set(k,v)
   }catch{}
  })()
  loadingPacks.set(url,p)
 }
 return p
}
