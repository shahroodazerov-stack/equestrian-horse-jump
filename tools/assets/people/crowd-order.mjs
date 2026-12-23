// Triangles in an order in which each shares points with the last. Called by
// crowd_pack.py: a list of indices in, the same triangles out.
import {readFileSync,writeFileSync} from 'node:fs'
import {MeshoptEncoder} from 'meshoptimizer'
await MeshoptEncoder.ready
const data=readFileSync(process.argv[2]),all=new Uint32Array(data.buffer.slice(data.byteOffset,data.byteOffset+data.length)),out=[];let at=1
for(let p=0;p<all[0];p++){
 const n=all[at++],list=all.slice(at,at+n);at+=n
 const [remap]=MeshoptEncoder.reorderMesh(list,true,true),back=new Uint32Array(remap.length);remap.forEach((to,from)=>{if(to!==0xffffffff)back[to]=from})
 out.push(Buffer.from(Uint32Array.from(list,i=>back[i]).buffer))
}
writeFileSync(process.argv[3],Buffer.concat(out))
