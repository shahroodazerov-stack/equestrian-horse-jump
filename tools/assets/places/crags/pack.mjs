// The cliffs of a place in one file: corners of sixteen bytes and triangles, packed as the models of the game are.
//   node tools/assets/places/crags/pack.mjs RAW OUT      RAW.json and RAW.bin come from bake.py
import {readFileSync,writeFileSync} from 'node:fs'
import {MeshoptEncoder as E} from 'meshoptimizer'
await E.ready
const [raw,out]=process.argv.slice(2),head=JSON.parse(readFileSync(raw+'.json','utf8')),b=readFileSync(raw+'.bin'),blobs=[],list=[];let o=0
for(const {n,t,at,s} of head){
 const v=new Uint8Array(b.buffer.slice(b.byteOffset+o,b.byteOffset+(o+=16*n))),i=new Uint32Array(b.buffer.slice(b.byteOffset+o,b.byteOffset+(o+=12*t)))
 const [remap,unique]=E.reorderMesh(i,true,true),w=new Uint8Array(16*unique);for(let k=0;k<n;k++)if(remap[k]!==0xffffffff)w.set(v.subarray(16*k,16*k+16),16*remap[k])
 const p=[E.encodeVertexBuffer(w,unique,16),E.encodeIndexBuffer(new Uint8Array(i.buffer),i.length,4)];blobs.push(...p);list.push({n:unique,t,at,s,a:p[0].length,b:p[1].length})
}
const text=Buffer.from(JSON.stringify(list)),size=Buffer.alloc(4);size.writeUInt32LE(text.length);writeFileSync(out,Buffer.concat([size,text,...blobs]));console.log(out,list.reduce((a,q)=>a+q.t,0),'triangles',(o/1024|0)+' KB raw',(blobs.reduce((a,q)=>a+q.length,0)/1024|0)+' KB')
