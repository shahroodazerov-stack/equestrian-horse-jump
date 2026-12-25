// Check what ships in public/: the simulation module, every model and every
// picture. Models are read straight from their bytes, so a broken export is
// caught before a browser sees it. Run after changing anything in tools/assets.
import {readFileSync,readdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {credit} from './credits.mjs'
import {sets} from './assets/compress-sets.mjs'
const load=name=>readFileSync('public/'+name)
for(const name of ['ride25.wasm','ride22.wasm','ride.wasm','ride-v4.wasm']){
 const wasm=new WebAssembly.Module(load(name))
 assert.deepEqual(WebAssembly.Module.imports(wasm),[])
 assert.ok(new WebAssembly.Instance(wasm).exports.memory.buffer.byteLength<=2097152)
}
console.log('Simulations have no host imports and use at most 2 MiB')

const files=readdirSync('public',{recursive:true,withFileTypes:true}).filter(f=>f.isFile()).map(f=>(f.parentPath+'/'+f.name).slice(7)).sort()
const kinds={5120:[Int8Array,127],5121:[Uint8Array,255],5122:[Int16Array,32767],5123:[Uint16Array,65535],5125:[Uint32Array,1],5126:[Float32Array,1]}
const width={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16}
function model(name){
 const file=load(name),u=k=>file.readUInt32LE(k)
 assert.equal(file.toString('ascii',0,4),'glTF');assert.equal(u(4),2);assert.equal(u(8),file.length);assert.equal(u(16),0x4e4f534a)
 const off=20+u(12),meta=JSON.parse(file.toString('utf8',20,off))
 assert.equal(u(off+4),0x004e4942)
 // Whole-number normals and coordinates load without a decoder.
 assert.deepEqual(meta.extensionsRequired,['KHR_mesh_quantization'],name+' needs a loader extension')
 const bin=file.subarray(off+8)
 const take=(v,offset,type,n,count)=>{
  const [T]=kinds[type],size=T.BYTES_PER_ELEMENT,stride=(v.byteStride??size*n)/size,start=(v.byteOffset??0)+offset
  assert.equal(stride%1,0)
  const raw=bin.buffer.slice(bin.byteOffset+start,bin.byteOffset+start+size*(stride*(count-1)+n)),src=new T(raw)
  return (i,j)=>src[i*stride+j]
 }
 const read=index=>{
  const a=meta.accessors[index],max=a.normalized?kinds[a.componentType][1]:1,n=width[a.type],out=new Float64Array(a.count*n)
  if(a.bufferView!==undefined){const at=take(meta.bufferViews[a.bufferView],a.byteOffset??0,a.componentType,n,a.count);for(let i=0;i<a.count;i++)for(let j=0;j<n;j++)out[i*n+j]=at(i,j)/max}
  // Most of it nought, and a list of the places that are not.
  else assert.ok(a.sparse,'an accessor with nothing in it')
  if(a.sparse){
   const {count,indices:k,values:q}=a.sparse,place=take(meta.bufferViews[k.bufferView],k.byteOffset??0,k.componentType,1,count),at=take(meta.bufferViews[q.bufferView],q.byteOffset??0,a.componentType,n,count)
   for(let i=0,last=-1;i<count;i++){const to=place(i,0);assert.ok(to>last&&to<a.count,'a sparse list goes upwards');last=to;for(let j=0;j<n;j++)out[to*n+j]=at(i,j)/max}
  }
  return Object.assign(out,{n,count:a.count})
 }
 return {meta,read,bytes:file.length}
}
let triangles=0
for(const name of files.filter(f=>f.endsWith('.glb'))){
 const {meta,read,bytes}=model(name)
 let faces=0,worst=0,sum=0
 const names=meta.nodes.map(n=>n.name).filter(Boolean)
 assert.equal(new Set(names).size,names.length,name+' repeats a node name')
 for(const mesh of meta.meshes)for(const [part,prim] of mesh.primitives.entries()){
  const where=[name,mesh.name,part].filter(v=>v!==undefined).join(' '),a=Object.fromEntries(Object.entries(prim.attributes).map(([k,i])=>[k,read(i)]))
  const index=read(prim.indices),count=a.POSITION.count
  assert.equal(index.length%3,0)
  assert.ok(index.every(i=>i<count),where+' index out of range')
  const {lite,liteBase,base}=prim.extras??{}
  if(lite!==undefined){
   // The short list for shadows and distance uses the same vertices.
   const short=read(lite),used=new Set(index)
   assert.ok(short.length%3===0&&short.length<index.length&&short.every(i=>used.has(i)),where+' short list')
   assert.ok(liteBase%3===0&&liteBase<=short.length&&(base===index.length||!base)===(liteBase===short.length),where+' short list split')
  }else assert.ok(!/horse\/(body|hair|tack)\.glb|rider\//.test(name)||index.length<3*800,where+' has no short list. Run tools/assets/lite.mjs')
  for(const [k,v] of Object.entries(a)){assert.equal(v.count,count,where+' '+k);assert.ok(v.every(Number.isFinite),where+' '+k)}
  // Unit normals. A short one turns black, or white after the lens blur.
  const used=new Uint8Array(count);for(const i of index)used[i]=1
  for(let i=0;i<count;i++)if(used[i]){
   const e=Math.abs(Math.hypot(...a.NORMAL.subarray(3*i,3*i+3))-1);worst=Math.max(worst,e)
   if(a.TANGENT)worst=Math.max(worst,Math.abs(Math.hypot(...a.TANGENT.subarray(4*i,4*i+3))-1))
  }
  assert.ok(worst<.03,where+' normal '+worst)
  if(a.WEIGHTS_0){
   const bones=meta.skins?.[0].joints.length??64
   assert.ok(a.JOINTS_0.every(j=>j<bones),where+' joint')
   for(let i=0;i<count;i++){let w=0;for(let j=0;j<4;j++)w+=a.WEIGHTS_0[4*i+j];sum=Math.max(sum,Math.abs(w-1))}
   assert.ok(sum<.02,where+' weights '+sum)
   if(name.startsWith('horse/body')){
    // Points that lie on one another must move together, or the hide opens.
    const at=new Map()
    for(let i=0;i<count;i++){
     const key=[0,1,2].map(k=>Math.round(a.POSITION[3*i+k]*4000)).join(),carried=new Float64Array(bones)
     for(let j=0;j<4;j++)carried[a.JOINTS_0[4*i+j]]+=a.WEIGHTS_0[4*i+j]
     const twin=at.get(key);if(!twin){at.set(key,carried);continue}
     assert.ok(twin.every((v,k)=>Math.abs(v-carried[k])<.02),where+' parts at '+key)
    }
   }
  }
  faces+=index.length/3
 }
 for(const skin of meta.skins??[]){
  assert.equal(skin.joints.length,48)
  assert.equal(new Set(skin.joints).size,48)
 }
 triangles+=faces
 console.log(name,{faces,bytes,normal:+worst.toFixed(4),weights:+sum.toFixed(4)})
}
// The coat, the tack and the hair must hang from one and the same skeleton.
const rig=name=>{const {meta}=model(name);return meta.skins[0].joints.map(i=>meta.nodes[i].name)}
for(const part of ['body-lite','tack','hair'])assert.deepEqual(rig('horse/'+part+'.glb'),rig('horse/body.glb'),part+' has another skeleton')

// Decoded size of each picture, and what all of them take with mipmaps.
const layersOf=name=>{for(const [names,{layers}] of Object.entries(sets)){const at=names.lastIndexOf('/');if(layers&&name.slice(0,at+1)===names.slice(0,at+1)&&new RegExp('^('+names.slice(at+1)+')\\.webp$').test(name.slice(at+1)))return layers}return 0}
let texels=0
for(const name of files.filter(f=>f.endsWith('.webp'))){
 const b=load(name)
 assert.equal(b.toString('latin1',0,4)+b.toString('latin1',8,12),'RIFFWEBP',name)
 assert.equal(b.readUInt32LE(4)+8,b.length,name+' is cut short')
 const kind=b.toString('latin1',12,16)
 const [w,h]=kind==='VP8X'?[1+b.readUIntLE(24,3),1+b.readUIntLE(27,3)]:kind==='VP8L'?[1+(b.readUInt32LE(21)&16383),1+(b.readUInt32LE(21)>>>14&16383)]:[b.readUInt16LE(26)&16383,b.readUInt16LE(28)&16383]
 // A sheet of squares, four side by side, never gets onto the card in one piece: web/view/textures.ts cuts it into
 // the layers that tools/assets/compress-sets.mjs names, and each of these has to fit.
 const layers=layersOf(name),tall=layers?h/Math.ceil(layers/4):h,wide=layers?w/4:w
 assert.ok(w>0&&h>0&&Math.max(wide,tall)<=8192&&Number.isInteger(wide)&&Number.isInteger(tall),name+' '+[wide,tall])
 texels+=w*h
}
// Everything that came from elsewhere names its author and licence.
for(const name of files)if(/^(sky|footing|country|trees|flora|wear|cloth|land|horse|rider|crowd|stable|venues)\//.test(name)){
 const c=credit(name)
 assert.ok(c?.author&&c.source&&c.rights,'Missing credit '+name)
}
console.log({files:files.length,triangles,megapixels:Math.round(texels/1e6)})
