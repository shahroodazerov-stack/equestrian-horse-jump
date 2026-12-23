// node near.mjs VERTICES FACES OUT TRIANGLES
// Fewer triangles over the same vertices. Position, normal and bark
// coordinates count; twigs too small to matter fall away.
import {readFileSync,writeFileSync} from 'node:fs'
import {MeshoptSimplifier} from 'meshoptimizer'
await MeshoptSimplifier.ready
MeshoptSimplifier.useExperimentalFeatures=true
const [vf,ff,out,want]=process.argv.slice(2),raw=readFileSync(vf),v=new Float32Array(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length)),rf=readFileSync(ff),f=new Uint32Array(rf.buffer.slice(rf.byteOffset,rf.byteOffset+rf.length)),n=v.length/8,p=new Float32Array(n*3),a=new Float32Array(n*5)
for(let i=0;i<n;i++){p.set(v.subarray(8*i,8*i+3),3*i);a.set(v.subarray(8*i+3,8*i+8),5*i)}
let [q,e]=MeshoptSimplifier.simplifyWithAttributes(f,p,3,a,5,[.12,.12,.12,.02,.02],null,Math.min(f.length,3*want),.02,['Prune'])
for(const loose of [.05,.12,.3])if(q.length>3.6*want)[q,e]=MeshoptSimplifier.simplify(q,p,3,3*want,loose,['Prune'])
writeFileSync(out,Buffer.from(q.buffer,q.byteOffset,q.byteLength))
