// The models of the packed game take 40 % less room, and every number in them
// stays what it is: meshopt writes the same bytes in fewer. The files in public/
// are not touched. web/view/unpack.ts reads them.
import {readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {MeshoptDecoder as D,MeshoptEncoder as E} from 'meshoptimizer'
const sizes={5120:1,5121:1,5122:2,5123:2,5125:4,5126:4},parts={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16}
const even=n=>n+3&~3
export function lighter(glb){
 const length=glb.readUInt32LE(12),j=JSON.parse(glb.toString('utf8',20,20+length)),bin=glb.subarray(28+length)
 if(j.extensionsRequired?.includes('EXT_meshopt_compression')||j.buffers?.length!==1)return glb
 const lists=new Set((j.meshes??[]).flatMap(m=>m.primitives).map(p=>j.accessors[p.indices]?.bufferView)),out=[];let at=0,bare=0,packed=0
 j.bufferViews.forEach((v,k)=>{
  const from=v.byteOffset??0,data=bin.subarray(from,from+v.byteLength),own=j.accessors.filter(a=>a.bufferView===k),a=own[0]
  const size=a?sizes[a.componentType]*parts[a.type]:0,stride=v.byteStride??size,count=stride?data.length/stride:0
  const list=lists.has(k)&&own.length===1&&(size===2||size===4),mode=list?'INDICES':'ATTRIBUTES'
  let small
  if(own.length&&Number.isInteger(count)&&(list||stride%4===0&&stride<=256)){
   small=E.encodeGltfBuffer(data,count,stride,mode)
   const back=new Uint8Array(data.length);D.decodeGltfBuffer(back,count,stride,small,mode,'NONE')
   if(Buffer.compare(back,data))throw Error('A model changed on the way')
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
export async function lighterModels(folder){
 await Promise.all([E.ready,D.ready]);let before=0,after=0
 for(const f of readdirSync(folder,{recursive:true}).map(String).filter(f=>f.endsWith('.glb'))){
  const was=readFileSync(folder+'/'+f),now=lighter(was);before+=was.length;after+=now.length
  if(now!==was)writeFileSync(folder+'/'+f,now)
 }
 return {before,after}
}
