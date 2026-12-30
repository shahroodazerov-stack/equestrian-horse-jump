// Reads picture files beside the page and unfolds them (blocks.ts). A file that is not of the packaged game goes back as it came.
// Accepts the shared compiled WebAssembly.Module from wasm-pool.ts (or streaming-compiles once)
// and caches unfolded GPU blocks in persistent OPFS/CacheStorage when a build id is provided.
import {Engine} from '../engine/engine'
import {cacheGet,cacheKey,cachePut} from '../engine/megapack'
import {ours,unfold,type Blocks,type Level} from './blocks'
export type Asked={id:number,name:string,at:string,build?:string,wasmModule?:WebAssembly.Module}
export type Got={id:number,blocks?:Blocks,file?:ArrayBuffer,failed?:string}
const own=globalThis as unknown as {onmessage:((e:MessageEvent<Asked|{wasmModule:WebAssembly.Module}>)=>void)|null,postMessage(what:Got,give:Transferable[]):void}
let engine:Promise<Engine>|undefined

function ensureEngine(at:string,mod?:WebAssembly.Module):Promise<Engine>{
 if(mod){engine??=Promise.resolve(new Engine(mod));return engine}
 return engine??=(async()=>{
  const url=new URL('./engine.wasm',at)
  const resp=fetch(url)
  if(typeof WebAssembly.compileStreaming==='function'){
   try{return new Engine(await WebAssembly.compileStreaming(resp))}catch{}
  }
  const r=await resp
  return new Engine(await WebAssembly.compile(await r.arrayBuffer()))
 })().catch(e=>{engine=undefined;throw e})
}

function packBlocksCache(b:Blocks):Uint8Array<ArrayBuffer>{
 const headLen=20+b.levels.length*12
 let total=headLen
 for(const l of b.levels)total+=l.data.byteLength
 const out=new Uint8Array(total),v=new DataView(out.buffer)
 v.setUint32(0,b.width,true);v.setUint32(4,b.height,true);v.setUint32(8,b.layers,true)
 v.setUint32(12,b.srgb?1:0,true);v.setUint32(16,b.levels.length,true)
 let meta=20,at=headLen
 for(const l of b.levels){
  v.setUint32(meta,l.width,true);v.setUint32(meta+4,l.height,true);v.setUint32(meta+8,l.data.byteLength,true)
  meta+=12;out.set(l.data,at);at+=l.data.byteLength
 }
 return out
}

function unpackBlocksCache(buf:Uint8Array<ArrayBuffer>):Blocks|undefined{
 if(buf.byteLength<20)return undefined
 const v=new DataView(buf.buffer,buf.byteOffset,buf.byteLength)
 const width=v.getUint32(0,true),height=v.getUint32(4,true),layers=v.getUint32(8,true),srgb=v.getUint32(12,true)===1,n=v.getUint32(16,true)
 let meta=20,at=20+n*12
 if(at>buf.byteLength)return undefined
 const levels:Level[]=[]
 for(let i=0;i<n;i++){
  const w=v.getUint32(meta,true),h=v.getUint32(meta+4,true),len=v.getUint32(meta+8,true)
  meta+=12
  if(at+len>buf.byteLength)return undefined
  levels.push({width:w,height:h,data:buf.slice(at,at+len) as Uint8Array<ArrayBuffer>})
  at+=len
 }
 return {width,height,layers,srgb,levels}
}

own.onmessage=async({data})=>{
 if(!('id' in data)){
  if(data.wasmModule)engine??=Promise.resolve(new Engine(data.wasmModule))
  return
 }
 const {id,name,at,build,wasmModule}=data
 try{
  if(wasmModule)engine??=Promise.resolve(new Engine(wasmModule))
  // Check persistent OPFS/CacheStorage for already-unfolded BC7 blocks on warm loads.
  if(build){
   const cached=await cacheGet(build,cacheKey('tex',name,'bc7'))
   const hit=cached&&unpackBlocksCache(cached)
   if(hit){own.postMessage({id,blocks:hit},hit.levels.map(l=>l.data.buffer));return}
  }
  const ePromise=ensureEngine(at,wasmModule)
  const r=await fetch(new URL('./'+name+'.ktx2',at));if(!r.ok)throw Error('is not there ('+r.status+')')
  const file=new Uint8Array(await r.arrayBuffer());if(!ours(file))return own.postMessage({id,file:file.buffer},[file.buffer])
  const blocks=unfold(await ePromise,file)
  if(build)void cachePut(build,cacheKey('tex',name,'bc7'),packBlocksCache(blocks)).catch(()=>{})
  own.postMessage({id,blocks},blocks.levels.map(l=>l.data.buffer))
 }catch(e){own.postMessage({id,failed:e instanceof Error?e.message:String(e)},[])}
}
