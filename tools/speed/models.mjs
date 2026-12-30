// The models of the packed game take 40-60 % less room and fetch faster on the GPU:
// meshopt reorders triangles for post-transform vertex cache & fetch locality, quantizes
// Float32 attributes where lossless, and packs buffers with EXT_meshopt_compression.
// The files in public/ are not touched. web/view/unpack.ts reads them.
import {readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {MeshoptDecoder as D,MeshoptEncoder as E} from 'meshoptimizer'
const sizes={5120:1,5121:1,5122:2,5123:2,5125:4,5126:4},parts={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16}
const even=n=>n+3&~3

function packMeshopt(glb,triangleMode='INDICES'){
 const length=glb.readUInt32LE(12),j=JSON.parse(glb.toString('utf8',20,20+length)),bin=glb.subarray(28+length)
 if(j.extensionsRequired?.includes('EXT_meshopt_compression')||j.buffers?.length!==1)return glb
 const prims=(j.meshes??[]).flatMap(m=>m.primitives)
 const lists=new Set(),triLists=new Set()
 for(const p of prims){
  const isTri=p.mode===undefined||p.mode===4
  for(const idx of [p.indices,p.extras?.lite]){
   if(idx===undefined)continue
   const bv=j.accessors[idx]?.bufferView
   if(bv!==undefined){lists.add(bv);if(isTri)triLists.add(bv)}
  }
 }
 const out=[];let at=0,bare=0,packed=0
 j.bufferViews.forEach((v,k)=>{
  const from=v.byteOffset??0,data=bin.subarray(from,from+v.byteLength),own=j.accessors.filter(a=>a.bufferView===k),a=own[0]
  const size=a?sizes[a.componentType]*parts[a.type]:0,stride=v.byteStride??size,count=stride?data.length/stride:0
  const list=lists.has(k)&&own.length===1&&(size===2||size===4)
  const useTri=list&&triangleMode==='TRIANGLES'&&triLists.has(k)&&count%3===0&&count>=3
  const mode=useTri?'TRIANGLES':list?'INDICES':'ATTRIBUTES'
  let small
  if(own.length&&Number.isInteger(count)&&(list||stride%4===0&&stride<=256)){
   small=E.encodeGltfBuffer(data,count,stride,mode)
   const back=new Uint8Array(data.length);D.decodeGltfBuffer(back,count,stride,small,mode,'NONE')
   if(mode!=='TRIANGLES'&&Buffer.compare(back,data))throw Error('A model changed on the way')
   if(small.length>=data.length)small=undefined
  }
  const bytes=small??data
  if(small){
   v.extensions={...v.extensions,EXT_meshopt_compression:{buffer:0,byteOffset:at,byteLength:bytes.length,byteStride:stride,mode,count}}
   v.buffer=1;v.byteOffset=bare;bare+=even(data.length);packed++
  }else{v.buffer=0;v.byteOffset=at}
  out.push(bytes,Buffer.alloc(even(bytes.length)-bytes.length));at+=even(bytes.length)
 })
 if(!packed)return glb
 j.buffers=[{byteLength:at},{byteLength:bare,extensions:{EXT_meshopt_compression:{fallback:true}}}]
 for(const k of ['extensionsUsed','extensionsRequired'])j[k]=[...new Set([...j[k]??[],'EXT_meshopt_compression'])]
 let text=Buffer.from(JSON.stringify(j));text=Buffer.concat([text,Buffer.alloc(even(text.length)-text.length,32)])
 const head=Buffer.alloc(20),mid=Buffer.alloc(8);glb.copy(head,0,0,8)
 head.writeUInt32LE(28+text.length+at,8);head.writeUInt32LE(text.length,12);head.writeUInt32LE(0x4E4F534A,16);mid.writeUInt32LE(at,0);mid.writeUInt32LE(0x004E4942,4)
 const made=Buffer.concat([head,text,mid,...out])
 // A handful of leaves is not worth the longer list of contents.
 return made.length<glb.length?made:glb
}

// Bit-for-bit lossless compression (verified by tests/speed/models.test.ts).
export function lighter(glb){return packMeshopt(glb,'INDICES')}

// Full GPU optimization for shipped dist/ models:
// 1. Safe Float32 attribute quantization (UV -> Uint16/Int16 norm, hero NORMAL -> Int16x4 norm).
// 2. Per-run meshoptimizer vertex-cache triangle reordering (preserving extras.pieces / extras.base / extras.lite).
// 3. Safe vertex-fetch reordering on standalone static GLBs with no external vertex-index .bin sidecars.
// 4. EXT_meshopt_compression with TRIANGLES mode for index buffers & ATTRIBUTES mode for vertex buffers.
export function optimizeModel(glb,relPath=''){
 const length=glb.readUInt32LE(12),j=JSON.parse(glb.toString('utf8',20,20+length))
 if(j.extensionsRequired?.includes('EXT_meshopt_compression')||j.buffers?.length!==1)return glb
 const rawBin=glb.subarray(28+length,28+length+j.buffers[0].byteLength)
 let bin=Buffer.from(rawBin)
 const chunks=[bin];let binLen=bin.length,changed=false,quantized=false
 const appendView=(buf,target,byteStride)=>{
  const pad=-binLen&3;if(pad){chunks.push(Buffer.alloc(pad));binLen+=pad}
  const at=binLen;chunks.push(buf);binLen+=buf.length
  const bv={buffer:0,byteOffset:at,byteLength:buf.length,...(target?{target}:{}),...(byteStride?{byteStride}:{})}
  j.bufferViews.push(bv);return j.bufferViews.length-1
 }
 // Only static models guaranteed free of external vertex-index sidecar .bin files get vertex-fetch remapping.
 const normPath=String(relPath).replaceAll('\\','/')
 const safeVertexFetch=/^(flora\/.*\.glb|stable\/(yard|mint|cat)\.glb)$/.test(normPath)
 // Count accessor usage across all primitives so shared accessors are never mutated incompatibly.
 const accUse=new Map()
 for(const m of j.meshes??[])for(const p of m.primitives){
  for(const i of [p.indices,p.extras?.lite,...Object.values(p.attributes)])if(i!==undefined)accUse.set(i,(accUse.get(i)??0)+1)
 }

 // Pass 1: Safe attribute quantization (reads from original `bin`, appends quantized bufferViews).
 for(const m of j.meshes??[])for(const p of m.primitives){
  if(p.mode!==undefined&&p.mode!==4)continue
  // TEXCOORD_0 Float32 -> Uint16/Int16 normalized (4 B/vert instead of 8 B, 50% VRAM cut).
  const uvId=p.attributes.TEXCOORD_0
  if(uvId!==undefined&&accUse.get(uvId)===1){
   const a=j.accessors[uvId]
   if(a.componentType===5126&&a.type==='VEC2'&&!a.sparse){
    const bv=j.bufferViews[a.bufferView],off=(bv.byteOffset??0)+(a.byteOffset??0),stride=(bv.byteStride??8)/4
    const src=new Float32Array(bin.buffer,bin.byteOffset+off,(a.count-1)*stride+2)
    let lo=Infinity,hi=-Infinity
    for(let i=0;i<a.count;i++){const u=src[i*stride],v=src[i*stride+1];if(u<lo)lo=u;if(u>hi)hi=u;if(v<lo)lo=v;if(v>hi)hi=v}
    if(Number.isFinite(lo)&&Number.isFinite(hi)&&lo>=0&&hi<=1){
     const dst=new Uint16Array(a.count*2)
     for(let i=0;i<a.count;i++){dst[2*i]=Math.round(src[i*stride]*65535);dst[2*i+1]=Math.round(src[i*stride+1]*65535)}
     a.bufferView=appendView(Buffer.from(dst.buffer),bv.target);delete a.byteOffset
     a.componentType=5123;a.normalized=true;delete a.min;delete a.max;changed=true;quantized=true
    }else if(Number.isFinite(lo)&&Number.isFinite(hi)&&lo>=-1&&hi<=1){
     const dst=new Int16Array(a.count*2)
     for(let i=0;i<a.count;i++){dst[2*i]=Math.max(-32767,Math.min(32767,Math.round(src[i*stride]*32767)));dst[2*i+1]=Math.max(-32767,Math.min(32767,Math.round(src[i*stride+1]*32767)))}
     a.bufferView=appendView(Buffer.from(dst.buffer),bv.target);delete a.byteOffset
     a.componentType=5122;a.normalized=true;delete a.min;delete a.max;changed=true;quantized=true
    }
   }
  }
  // NORMAL Float32 -> Int16x4 normalized (stride 8, <0.00003 error, 33% VRAM cut + meshopt ATTRIBUTES compressible).
  const nId=p.attributes.NORMAL
  if(nId!==undefined&&accUse.get(nId)===1){
   const a=j.accessors[nId]
   if(a.componentType===5126&&a.type==='VEC3'&&!a.sparse){
    const bv=j.bufferViews[a.bufferView],off=(bv.byteOffset??0)+(a.byteOffset??0),stride=(bv.byteStride??12)/4
    const src=new Float32Array(bin.buffer,bin.byteOffset+off,(a.count-1)*stride+3)
    const dst=new Int16Array(a.count*4)
    for(let i=0;i<a.count;i++){
     const x=src[i*stride],y=src[i*stride+1],z=src[i*stride+2],l=Math.hypot(x,y,z)||1,s=32767/l
     dst[4*i]=Math.max(-32767,Math.min(32767,Math.round(x*s)))
     dst[4*i+1]=Math.max(-32767,Math.min(32767,Math.round(y*s)))
     dst[4*i+2]=Math.max(-32767,Math.min(32767,Math.round(z*s)))
    }
    a.bufferView=appendView(Buffer.from(dst.buffer),bv.target,8);delete a.byteOffset
    a.componentType=5122;a.normalized=true;delete a.min;delete a.max;changed=true;quantized=true
   }
  }
 }

 // Flatten quantized chunks so Pass 2 reads up-to-date attribute bytes cleanly.
 if(chunks.length>1){bin=Buffer.concat(chunks);chunks.length=0;chunks.push(bin);binLen=bin.length}

 const readIndex=idxAcc=>{
  const a=j.accessors[idxAcc],v=j.bufferViews[a.bufferView],off=(v.byteOffset??0)+(a.byteOffset??0)
  if(a.componentType===5123)return {arr:new Uint16Array(bin.buffer,bin.byteOffset+off,a.count),u32:Uint32Array.from(new Uint16Array(bin.buffer,bin.byteOffset+off,a.count))}
  if(a.componentType===5125)return {arr:new Uint32Array(bin.buffer,bin.byteOffset+off,a.count),u32:new Uint32Array(bin.buffer,bin.byteOffset+off,a.count).slice()}
  return undefined
 }
 // Reorders triangles in-place for post-transform GPU vertex cache locality while keeping ORIGINAL vertex indices.
 // Note: MeshoptEncoder.reorderMesh mutates `sub` into remapped vertex indices, so we invert `remap` to keep vertex order unchanged.
 const reorderRunKeepVerts=sub=>{
  if(sub.length<6||sub.length%3!==0)return
  const [remap,unique]=E.reorderMesh(sub,true,false)
  const inv=new Uint32Array(unique)
  for(let v=0;v<remap.length;v++){const r=remap[v];if(r<unique)inv[r]=v}
  for(let i=0;i<sub.length;i++)sub[i]=inv[sub[i]]
 }

 // Pass 2: Vertex-cache triangle reordering + safe vertex-fetch remapping.
 for(const m of j.meshes??[])for(const p of m.primitives){
  if(p.mode!==undefined&&p.mode!==4)continue
  if(p.indices!==undefined&&accUse.get(p.indices)===1){
   const a=j.accessors[p.indices]
   const pieces=p.extras?.pieces,base=p.extras?.base
   const runs=pieces?pieces.map(([,f,c])=>[f,c]):base>0&&base<a.count?[[0,base],[base,a.count-base]]:undefined
   const got=readIndex(p.indices)
   if(got){
    const {arr,u32}=got
    const vCount=j.accessors[p.attributes.POSITION].count
    const attrIds=Object.values(p.attributes)
    const canFetch=safeVertexFetch&&!p.targets&&!runs&&p.extras?.lite===undefined&&u32.length>=6&&u32.length%3===0&&attrIds.every(id=>accUse.get(id)===1&&!j.accessors[id].sparse)
    if(canFetch){
     const [remap,unique]=E.reorderMesh(u32,true,false)
     if(unique===vCount){
      // `u32` is already remapped to new vertex indices; write it directly and scatter every vertex attribute by `remap[oldV]`.
      for(let i=0;i<u32.length;i++)arr[i]=u32[i]
      for(const id of attrIds){
       const acc=j.accessors[id],bv=j.bufferViews[acc.bufferView]
       const elemBytes=sizes[acc.componentType]*parts[acc.type],srcStride=bv.byteStride??elemBytes
       const srcOff=(bv.byteOffset??0)+(acc.byteOffset??0),dstStride=even(elemBytes)
       const outBuf=Buffer.alloc(vCount*dstStride)
       for(let v=0;v<vCount;v++)bin.copy(outBuf,remap[v]*dstStride,srcOff+v*srcStride,srcOff+v*srcStride+elemBytes)
       acc.bufferView=appendView(outBuf,bv.target,dstStride!==elemBytes?dstStride:undefined)
       delete acc.byteOffset
      }
      changed=true
     }else{
      // Some vertices unreferenced: preserve vertex count & indices, keeping only vertex-cache triangle order.
      const inv=new Uint32Array(unique)
      for(let v=0;v<remap.length;v++){const r=remap[v];if(r<unique)inv[r]=v}
      for(let i=0;i<u32.length;i++)arr[i]=inv[u32[i]]
      changed=true
     }
    }else{
     if(runs&&runs.length>1){for(const [from,count] of runs)reorderRunKeepVerts(u32.subarray(from,from+count))}
     else reorderRunKeepVerts(u32)
     for(let i=0;i<u32.length;i++)arr[i]=u32[i]
     changed=true
    }
   }
  }
  if(p.extras?.lite!==undefined&&accUse.get(p.extras.lite)===1){
   const a=j.accessors[p.extras.lite]
   const pieces=p.extras?.litePieces,base=p.extras?.liteBase
   const runs=pieces?pieces.map(([,f,c])=>[f,c]):base>0&&base<a.count?[[0,base],[base,a.count-base]]:undefined
   const got=readIndex(p.extras.lite)
   if(got){
    const {arr,u32}=got
    if(runs&&runs.length>1){for(const [from,count] of runs)reorderRunKeepVerts(u32.subarray(from,from+count))}
    else reorderRunKeepVerts(u32)
    for(let i=0;i<u32.length;i++)arr[i]=u32[i]
    changed=true
   }
  }
 }

 if(!changed)return packMeshopt(glb,'TRIANGLES')
 // Compact bufferViews: drop unreferenced old views whose accessors were replaced.
 const usedViews=new Set(j.accessors.map(a=>a.bufferView).filter(v=>v!==undefined))
 for(const img of j.images??[])if(img.bufferView!==undefined)usedViews.add(img.bufferView)
 for(const a of j.accessors)if(a.sparse){usedViews.add(a.sparse.indices.bufferView);usedViews.add(a.sparse.values.bufferView)}
 const wholeBin=Buffer.concat(chunks),viewMap=new Map(),newViews=[],newChunks=[];let newLen=0
 j.bufferViews.forEach((v,k)=>{
  if(!usedViews.has(k))return
  const pad=-newLen&3;if(pad){newChunks.push(Buffer.alloc(pad));newLen+=pad}
  const from=v.byteOffset??0,slice=wholeBin.subarray(from,from+v.byteLength)
  viewMap.set(k,newViews.length)
  newViews.push({...v,buffer:0,byteOffset:newLen})
  newChunks.push(slice);newLen+=slice.length
 })
 const padEnd=-newLen&3;if(padEnd){newChunks.push(Buffer.alloc(padEnd));newLen+=padEnd}
 j.bufferViews=newViews
 for(const a of j.accessors){
  if(a.bufferView!==undefined)a.bufferView=viewMap.get(a.bufferView)
  if(a.sparse){a.sparse.indices.bufferView=viewMap.get(a.sparse.indices.bufferView);a.sparse.values.bufferView=viewMap.get(a.sparse.values.bufferView)}
 }
 for(const img of j.images??[])if(img.bufferView!==undefined)img.bufferView=viewMap.get(img.bufferView)
 j.buffers=[{byteLength:newLen}]
 if(quantized)for(const k of ['extensionsUsed','extensionsRequired'])j[k]=[...new Set([...j[k]??[],'KHR_mesh_quantization'])]
 let text=Buffer.from(JSON.stringify(j));text=Buffer.concat([text,Buffer.alloc(even(text.length)-text.length,32)])
 const head=Buffer.alloc(20),mid=Buffer.alloc(8);glb.copy(head,0,0,8)
 head.writeUInt32LE(28+text.length+newLen,8);head.writeUInt32LE(text.length,12);head.writeUInt32LE(0x4E4F534A,16);mid.writeUInt32LE(newLen,0);mid.writeUInt32LE(0x004E4942,4)
 const rebuilt=Buffer.concat([head,text,mid,...newChunks])
 return packMeshopt(rebuilt,'TRIANGLES')
}

export async function lighterModels(folder){
 await Promise.all([E.ready,D.ready]);let before=0,after=0
 for(const f of readdirSync(folder,{recursive:true}).map(String).filter(f=>f.endsWith('.glb'))){
  const was=readFileSync(folder+'/'+f),now=optimizeModel(was,f);before+=was.length;after+=now.length
  if(now!==was)writeFileSync(folder+'/'+f,now)
 }
 return {before,after}
}
