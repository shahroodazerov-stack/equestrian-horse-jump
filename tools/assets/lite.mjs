// node tools/assets/lite.mjs FILE.glb ...
// Give every mesh a second, shorter list of triangles over the same
// vertices. Shadows, reflections, motion and distant shots draw that one.
// The surface moves by about two millimetres at most.
import {readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {MeshoptEncoder,MeshoptSimplifier} from 'meshoptimizer'
await Promise.all([MeshoptSimplifier.ready,MeshoptEncoder.ready])
MeshoptSimplifier.useExperimentalFeatures=true
const ERROR=Number(process.env.ERROR||.0022),SHARE=Number(process.env.SHARE||.2)
const kinds={5120:[Int8Array,127],5121:[Uint8Array,255],5122:[Int16Array,32767],5123:[Uint16Array,65535],5125:[Uint32Array,1],5126:[Float32Array,1]},width={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}

// Reorder a triangle index run in-place for GPU post-transform vertex cache locality without altering vertex indices.
export function reorderTriangles(list){
 if(list.length>=6)MeshoptEncoder.reorderMesh(list,true,false)
 return list
}

export function addLiteToGlb(data,{error=ERROR,share=SHARE,say=!!process.env.SAY}={}){
 const n=data.readUInt32LE(12),doc=JSON.parse(data.toString('utf8',20,20+n))
 let bin=data.subarray(28+n,28+n+doc.buffers[0].byteLength)
 // Start again from the full lists if the file already has short ones.
 if(doc.extras?.full){
  const {views,accessors,bytes}=doc.extras.full
  doc.bufferViews.length=views;doc.accessors.length=accessors;bin=bin.subarray(0,bytes)
 }
 doc.extras={...doc.extras,full:{views:doc.bufferViews.length,accessors:doc.accessors.length,bytes:bin.length}}
 const read=i=>{
  const a=doc.accessors[i],v=doc.bufferViews[a.bufferView],[Type,top]=kinds[a.componentType],w=width[a.type],size=Type.BYTES_PER_ELEMENT
  const step=(v.byteStride??w*size)/size,from=(v.byteOffset??0)+(a.byteOffset??0)
  const raw=new Type(bin.buffer.slice(bin.byteOffset+from,bin.byteOffset+from+((a.count-1)*step+w)*size)),out=new Float32Array(a.count*w)
  for(let k=0;k<a.count;k++)for(let c=0;c<w;c++)out[k*w+c]=raw[k*step+c]/(a.normalized?top:1)
  return {out,w,count:a.count,raw}
 }
 const chunks=[bin];let length=bin.length,before=0,after=0
 const push=bytes=>{const pad=-length&3;if(pad){chunks.push(Buffer.alloc(pad));length+=pad}const at=length;chunks.push(bytes);length+=bytes.length;return at}
 for(const mesh of doc.meshes)for(const p of mesh.primitives){
  delete p.extras?.lite;delete p.extras?.liteBase;delete p.extras?.litePieces
  if(p.indices===undefined)continue
  const index=Uint32Array.from(read(p.indices).raw),position=read(p.attributes.POSITION);before+=index.length/3
  if(index.length<3*400){after+=index.length/3;continue}
  // Keep shading, texture and the pull of the joints in place too.
  const fields=[],weights=[]
  const field=(name,weight)=>{if(p.attributes[name]!==undefined){const f=read(p.attributes[name]);fields.push(f);for(let c=0;c<f.w;c++)weights.push(weight)}}
  field('NORMAL',.02);field('TEXCOORD_0',.1);field('COLOR_0',.006)
  if(p.attributes.JOINTS_0!==undefined){
   const j=read(p.attributes.JOINTS_0),w=read(p.attributes.WEIGHTS_0),out=new Float32Array(position.count*3)
   for(let k=0;k<position.count;k++)for(let c=0;c<4;c++)for(let d=0;d<3;d++)out[k*3+d]+=w.out[k*4+c]*Math.sin(j.out[k*4+c]*(12.9898+31.7*d)+d)
   fields.push({out,w:3});weights.push(.012,.012,.012)
  }
  const stride=weights.length,all=new Float32Array(position.count*stride)
  for(let k=0;k<position.count;k++){let c=0;for(const f of fields)for(let d=0;d<f.w;d++)all[k*stride+c++]=f.out[k*f.w+d]}
  // Parts left off in some disciplines sit at the end of the list. They
  // stay at the end of the short one.
  const cut=p.extras?.base>0&&p.extras.base<index.length?p.extras.base:index.length
  const shrink=list=>list.length?reorderTriangles(MeshoptSimplifier.simplifyWithAttributes(list,position.out,3,all,stride,weights,null,Math.floor(list.length*share/3)*3,error,['ErrorAbsolute'])[0]):list
  // Pieces that can be worn one by one are shortened one by one.
  const runs=p.extras?.pieces?.map(([name,from,count])=>[name,shrink(index.slice(from,from+count))])??[['',shrink(index.slice(0,cut))],['',shrink(index.slice(cut))]]
  const short=new Uint32Array(runs.reduce((n,[,list])=>n+list.length,0)),litePieces=[]
  let base=0;{let at=0;for(const [name,list] of runs){short.set(list,at);litePieces.push([name,at,list.length]);at+=list.length}}
  if(p.extras?.pieces)for(const [i,[,from]] of p.extras.pieces.entries()){if(from<cut)base+=runs[i][1].length}
  else base=runs[0][1].length
  after+=short.length/3
  if(short.length>.8*index.length)continue
  const wide=position.count>65535,list=wide?short:Uint16Array.from(short),at=push(Buffer.from(list.buffer,list.byteOffset,list.byteLength))
  doc.bufferViews.push({buffer:0,byteOffset:at,byteLength:list.byteLength,target:34963})
  doc.accessors.push({bufferView:doc.bufferViews.length-1,componentType:wide?5125:5123,count:list.length,type:'SCALAR'})
  p.extras={...p.extras,lite:doc.accessors.length-1,liteBase:base,...(p.extras?.pieces?{litePieces}:{})}
  if(say)console.log(' ',p.extras.part??mesh.name??'',index.length/3,'to',short.length/3)
 }
 push(Buffer.alloc(0));doc.buffers[0].byteLength=length
 let text=Buffer.from(JSON.stringify(doc));text=Buffer.concat([text,Buffer.alloc(-text.length&3,32)])
 const head=Buffer.alloc(20);head.write('glTF');[2,28+text.length+length,text.length,0x4e4f534a].forEach((v,i)=>head.writeUInt32LE(v,4+4*i))
 const mid=Buffer.alloc(8);mid.writeUInt32LE(length,0);mid.writeUInt32LE(0x004e4942,4)
 return {glb:Buffer.concat([head,text,mid,...chunks]),before,after,addedBytes:length-doc.extras.full.bytes}
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 for(const file of process.argv.slice(2)){
  const {glb,before,after,addedBytes}=addLiteToGlb(readFileSync(file))
  writeFileSync(file,glb)
  console.log(file,before,'to',after,'triangles,',Math.round(addedBytes/1024),'KB more')
 }
}
