// node tools/assets/thin.mjs FILE.glb ...
// Take out the triangles that nobody can see: where a surface is flat, large ones do the same.
// The surface moves by a fifth of a millimetre at most, less than a seam is wide. Run it after a
// builder and before lite.mjs. KEEP=REGEX names parts that stay as they are, ERROR is in metres,
// ORDER=1 leaves every vertex in its place, for files whose vertices are counted elsewhere.
// EVEN=1 turns needles into broader triangles afterwards.
import {readFileSync,writeFileSync} from 'node:fs'
import {MeshoptSimplifier} from 'meshoptimizer'
import {even} from './even.mjs'
await MeshoptSimplifier.ready
MeshoptSimplifier.useExperimentalFeatures=true
const ERROR=Number(process.env.ERROR||.0002),keep=process.env.KEEP&&new RegExp(process.env.KEEP),still=process.env.ORDER==='1'
const kinds={5120:[Int8Array,127],5121:[Uint8Array,255],5122:[Int16Array,32767],5123:[Uint16Array,65535],5125:[Uint32Array,1],5126:[Float32Array,1]},width={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16}
for(const file of process.argv.slice(2)){
 const data=readFileSync(file),n=data.readUInt32LE(12),doc=JSON.parse(data.toString('utf8',20,20+n)),bin=data.subarray(28+n)
 if(doc.extras?.full){doc.bufferViews.length=doc.extras.full.views;doc.accessors.length=doc.extras.full.accessors;delete doc.extras.full}
 const read=i=>{
  const a=doc.accessors[i],v=doc.bufferViews[a.bufferView],[Type,top]=kinds[a.componentType],w=width[a.type],size=Type.BYTES_PER_ELEMENT
  const step=(v.byteStride??w*size)/size,from=(v.byteOffset??0)+(a.byteOffset??0),raw=new Type(bin.buffer.slice(bin.byteOffset+from,bin.byteOffset+from+((a.count-1)*step+w)*size)),out=new Float32Array(a.count*w)
  for(let k=0;k<a.count;k++)for(let c=0;c<w;c++)out[k*w+c]=raw[k*step+c]/(a.normalized?top:1)
  return {out,w,count:a.count,raw,step,Type}
 }
 // A rim is narrow, so its triangles weigh little, and the light on it would run out over the
 // whole piece. Where the surface turns by more than 40 degrees within one triangle, all points stay.
 const sharp=(list,p)=>{
  const n=read(p.attributes.NORMAL),lock=new Uint8Array(n.count),dot=(a,b)=>n.out[a*3]*n.out[b*3]+n.out[a*3+1]*n.out[b*3+1]+n.out[a*3+2]*n.out[b*3+2]
  for(let i=0;i<list.length;i+=3)for(let k=0;k<3;k++){const a=list[i+k],b=list[i+(k+1)%3];if(dot(a,b)<.76)lock[a]=lock[b]=1}
  return lock
 }
 // A strap is lined with stitches at a fixed way from its edge. That way grows up to the middle of the strap and falls
 // again, so an edge that goes across the middle pulls the seam out of its line. Where one does, the points around it stay.
 const across=(short,list,edge,uv,lock)=>{
  const bad=[],way=i=>edge.out[i*edge.w]*.1,v=i=>uv[i*2+1]
  for(let f=0;f<short.length;f+=3)for(let k=0;k<3;k++){const a=short[f+k],b=short[f+(k+1)%3];if(v(a)*v(b)<0&&edge.out[a*edge.w+1]>.5&&Math.abs(v(a)+v(b))/2-(Math.abs(v(a))+Math.abs(v(b)))/2<-.0004)bad.push([(uv[a*2]+uv[b*2])/2,Math.abs(uv[a*2]-uv[b*2])/2+.007])}
  bad.sort((a,b)=>a[0]-b[0]);let more=0
  for(const i of new Set(list))if(!lock[i]&&Math.abs(v(i))<1e-4&&edge.out[i*edge.w+1]>.5&&bad.some(([u,w])=>Math.abs(uv[i*2]-u)<w)){lock[i]=1;more++}
  return more
 }
 const views=[],accessors=[],chunks=[];let length=0,before=0,after=0
 const put=(a,list,stride)=>{while(length&3){chunks.push(Buffer.alloc(1));length++}const b=Buffer.from(list.buffer,list.byteOffset,list.byteLength),v=doc.bufferViews[a.bufferView];views.push({...v,byteOffset:length,byteLength:b.length,...(stride?{byteStride:stride}:{})});chunks.push(b);length+=b.length;const {byteOffset,...rest}=a;return accessors.push({...rest,bufferView:views.length-1})-1}
 for(const mesh of doc.meshes)for(const p of mesh.primitives){
  const part=p.extras?.part??'',index=Uint32Array.from(read(p.indices).raw),position=read(p.attributes.POSITION),count=position.count;before+=index.length/3
  delete p.extras?.lite;delete p.extras?.liteBase;delete p.extras?.litePieces
  let pieces=p.extras?.pieces??[['',0,p.extras?.base??index.length],...(p.extras?.base&&p.extras.base<index.length?[['',p.extras.base,index.length-p.extras.base]]:[])],lists
  if(keep?.test(part))lists=pieces.map(([,from,c])=>index.slice(from,from+c))
  else{
   const fields=[],weights=[],field=(name,weight)=>{if(p.attributes[name]!==undefined){const f=read(p.attributes[name]);fields.push(f);for(let c=0;c<f.w;c++)weights.push(weight[c]??weight)}}
   field('NORMAL',.0035);field('TEXCOORD_0',.05);// The first colour of leather is the way to its edge, 1 for 10 cm. The stitches are drawn along it, so it has to be right. The same with the hem of the bonnet.
   field('COLOR_0',part==='leather'?[.20,.0030,.0030,.0030]:part==='knit'?[.20,.04,.0030,.0030]:.0030);field('TEXCOORD_1',.02)
   // The blocks of the body protector are drawn on its flat pattern: half a millimetre there counts as much as the shape.
   if(part==='vest')field('_REST',.8)
   if(p.attributes.JOINTS_0!==undefined){
    const j=read(p.attributes.JOINTS_0),w=read(p.attributes.WEIGHTS_0),out=new Float32Array(count*3)
    for(let k=0;k<count;k++)for(let c=0;c<4;c++)for(let d=0;d<3;d++)out[k*3+d]+=w.out[k*4+c]*Math.sin(j.out[k*4+c]*(12.9898+31.7*d)+d)
    fields.push({out,w:3});weights.push(.004,.004,.004)
   }
   const stride=weights.length,all=new Float32Array(count*stride);for(let k=0;k<count;k++){let c=0;for(const f of fields)for(let d=0;d<f.w;d++)all[k*stride+c++]=f.out[k*f.w+d]}
   const flat=p.attributes.TEXCOORD_0!==undefined?read(p.attributes.TEXCOORD_0).out:undefined
   lists=pieces.map(([name,from,c])=>{
    const list=index.slice(from,from+c);if(name==='wool'||c<300)return list
    const lock=sharp(list,p),less=()=>MeshoptSimplifier.simplifyWithAttributes(list,position.out,3,all,stride,weights,lock,0,ERROR,['ErrorAbsolute'])[0]
    let short=less();if(part==='leather'&&flat){const edge=read(p.attributes.COLOR_0);for(let k=0;k<4&&across(short,list,edge,flat,lock);k++)short=less()}
    const turned=process.env.EVEN==='1'?even(short,position.out,flat):0
    if(turned&&process.env.SAY)console.log('  ',name||part,turned,'needles turned');return short
   })
  }
  const short=new Uint32Array(lists.reduce((s,l)=>s+l.length,0));let at=0;const runs=lists.map((l,i)=>{short.set(l,at);const r=[pieces[i][0],at,l.length];at+=l.length;return r});after+=short.length/3
  // What no triangle uses goes, except the little keepers, which worn.ts finds by their number.
  let of=null,used=count
  if(!still){
   const on=new Uint8Array(count);for(const i of short)on[i]=1
   const u=p.attributes.TEXCOORD_0!==undefined&&read(p.attributes.TEXCOORD_0),c=p.attributes.COLOR_0!==undefined&&read(p.attributes.COLOR_0);if(u&&c)for(let i=0;i<count;i++)if(!u.out[2*i]&&!u.out[2*i+1]&&Math.abs(c.out[4*i]-.04)<.012&&c.out[4*i+1]<.01)on[i]=1
   of=new Int32Array(count).fill(-1);used=0;for(let i=0;i<count;i++)if(on[i])of[i]=used++;for(let i=0;i<short.length;i++)short[i]=of[short[i]]
  }
  for(const [name,i] of Object.entries(p.attributes)){
   const a=doc.accessors[i],f=read(i),pad=f.step,out=new f.Type(used*pad);for(let k=0;k<count;k++){const t=of?of[k]:k;if(t>=0)for(let c=0;c<f.w;c++)out[t*pad+c]=f.raw[k*f.step+c]}
   p.attributes[name]=put({...a,count:used},out,pad!==f.w?pad*f.Type.BYTES_PER_ELEMENT:0)
  }
  const wide=used>65535;p.indices=put({...doc.accessors[p.indices],componentType:wide?5125:5123,count:short.length},wide?short:Uint16Array.from(short))
  p.extras={...p.extras};if(p.extras.pieces)p.extras.pieces=runs
  if(p.extras.base!==undefined)p.extras.base=p.extras.base>=index.length?short.length:p.extras.pieces?runs.reduce((s,r,i)=>pieces[i][1]<p.extras.base?s+r[2]:s,0):runs[0][2]
  if(process.env.SAY)console.log(' ',part,index.length/3,'to',short.length/3,'vertices',count,'to',used)
 }
 for(const s of doc.skins??[])if(s.inverseBindMatrices!==undefined){const f=read(s.inverseBindMatrices);s.inverseBindMatrices=put(doc.accessors[s.inverseBindMatrices],f.raw)}
 doc.bufferViews=views;doc.accessors=accessors;while(length&3){chunks.push(Buffer.alloc(1));length++}doc.buffers[0].byteLength=length
 let text=Buffer.from(JSON.stringify(doc));text=Buffer.concat([text,Buffer.alloc(-text.length&3,32)])
 const head=Buffer.alloc(20);head.write('glTF');[2,28+text.length+length,text.length,0x4e4f534a].forEach((v,i)=>head.writeUInt32LE(v,4+4*i))
 const mid=Buffer.alloc(8);mid.writeUInt32LE(length,0);mid.writeUInt32LE(0x004e4942,4);writeFileSync(file,Buffer.concat([head,text,mid,...chunks]))
 console.log(file,before,'to',after,'triangles,',Math.round((text.length+length)/1024),'KB')
}
