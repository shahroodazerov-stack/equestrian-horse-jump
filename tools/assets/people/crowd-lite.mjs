// Shorten the lists of triangles of a near spectator. Called by crowd_near.py:
//   node crowd-lite.mjs JOB OUT
// JOB: for each part four numbers (vertices, attributes, triangles wanted,
// triangles) after their count, then weights, positions, attributes, indices.
import {readFileSync,writeFileSync} from 'node:fs'
import {MeshoptSimplifier} from 'meshoptimizer'
await MeshoptSimplifier.ready
MeshoptSimplifier.useExperimentalFeatures=true
const data=readFileSync(process.argv[2]),all=data.buffer.slice(data.byteOffset,data.byteOffset+data.length);let at=0
const ints=n=>{const a=new Uint32Array(all,at,n);at+=4*n;return a},floats=n=>{const a=new Float32Array(all,at,n);at+=4*n;return a}
const [parts]=ints(1),out=[]
for(let p=0;p<parts;p++){
 const [n,w,want,tris,prune]=ints(5),weights=[...floats(w)],position=floats(3*n),fields=floats(w*n),index=ints(3*tris).slice()
 const list=tris>want?MeshoptSimplifier.simplifyWithAttributes(index,position,3,fields,w,weights,null,want*3,Number(process.env.ERR||1),prune?['Prune']:[])[0]:index
 out.push(Buffer.from(Uint32Array.of(list.length/3).buffer),Buffer.from(list.buffer,list.byteOffset,list.byteLength))
}
writeFileSync(process.argv[3],Buffer.concat(out))
