// The statues of bake.py in one file:  node tools/assets/statues/pack.mjs OUT public/arena/statues.bin
// A corner takes 12 bytes: place 3 x 16 bits, two free, slope 3 x 8 and how light it is, 255 for 1.3.
import {readFileSync,writeFileSync} from 'node:fs'
import {MeshoptEncoder as E} from 'meshoptimizer'
await E.ready
const [raw,out]=process.argv.slice(2),head=JSON.parse(readFileSync(raw+'/statues.json','utf8')),b=readFileSync(raw+'/statues.raw'),blobs=[],list=[];let o=0
const take=(T,n)=>{const v=new T(b.buffer.slice(b.byteOffset+o,b.byteOffset+o+4*n));o+=4*n;return v}
for(const {name,far,n,t} of head){
 const P=take(Float32Array,3*n),N=take(Float32Array,3*n),S=take(Float32Array,n),i=take(Uint32Array,3*t),least=[0,1,2].map(k=>{let a=Infinity;for(let j=k;j<P.length;j+=3)a=Math.min(a,P[j]);return a}),wide=Math.max(...[0,1,2].map(k=>{let a=-Infinity;for(let j=k;j<P.length;j+=3)a=Math.max(a,P[j]);return a-least[k]}))
 const v=new Uint8Array(12*n),d=new DataView(v.buffer);for(let c=0;c<n;c++){for(let j=0;j<3;j++){d.setUint16(12*c+2*j,Math.round((P[3*c+j]-least[j])/wide*65535),true);d.setInt8(12*c+8+j,Math.round(127*Math.max(-1,Math.min(1,N[3*c+j]))))}v[12*c+11]=Math.round(Math.min(1,S[c]/1.3)*255)}
 const [remap,unique]=E.reorderMesh(i,true,true),w=new Uint8Array(12*unique);for(let c=0;c<n;c++)if(remap[c]!==0xffffffff)w.set(v.subarray(12*c,12*c+12),12*remap[c])
 const p=[E.encodeVertexBuffer(w,unique,12),E.encodeIndexBuffer(new Uint8Array(i.buffer),i.length,4)];blobs.push(...p);list.push({name,far,n:unique,t,at:least.map(x=>+x.toFixed(4)),s:+wide.toFixed(5),a:p[0].length,b:p[1].length})
}
const text=Buffer.from(JSON.stringify(list)),size=Buffer.alloc(4);size.writeUInt32LE(text.length);writeFileSync(out,Buffer.concat([size,text,...blobs]))
console.log(list.map(q=>q.name+(q.far?' far ':' ')+q.t).join(', '),Math.round((4+text.length+blobs.reduce((s,a)=>s+a.length,0))/1024)+' kB')
