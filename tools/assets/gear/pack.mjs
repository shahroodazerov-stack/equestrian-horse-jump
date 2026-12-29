// The things of tools/assets/gear/build.py in one file. What comes with more faces than list.json allows is made lighter here.
//   node tools/assets/gear/pack.mjs RAW public/gear/gear.bin      RAW is the folder build.py wrote to
// A corner takes 16 bytes: place 3 x 16 bits, what it is 8, one byte free, slope 3 x 8 and one free, place on the sheet 2 x 16.
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {dirname} from 'node:path'
import {MeshoptEncoder as E,MeshoptSimplifier as S} from 'meshoptimizer'
await Promise.all([E.ready,S.ready])
S.useExperimentalFeatures=true
const [raw,out]=process.argv.slice(2),head=JSON.parse(readFileSync(raw+'/gear.json','utf8')),b=readFileSync(raw+'/gear.raw'),blobs=[],list=[];let o=0
const take=(T,n)=>{const v=new T(b.buffer.slice(b.byteOffset+o,b.byteOffset+o+4*n));o+=4*n;return v}
for(const {name,n,t,far,most} of head){
 const P=take(Float32Array,3*n),N=take(Float32Array,3*n),U=take(Float32Array,2*n),K=take(Float32Array,n),I=take(Uint32Array,3*t)
 const size=[0,1,2].map(k=>{let a=Infinity,c=-Infinity;for(let i=k;i<P.length;i+=3){a=Math.min(a,P[i]);c=Math.max(c,P[i])}return [a,c]}),least=size.map(q=>q[0]),wide=Math.max(...size.map(q=>q[1]-q[0]))
 const extra=new Float32Array(5*n);for(let i=0;i<n;i++)extra.set([N[3*i],N[3*i+1],N[3*i+2],U[2*i]*12,U[2*i+1]*12],5*i)
 // The seams of the pictures are kept as long as that leads anywhere.
 let index=I;if(t>most){index=S.simplifyWithAttributes(I,P,3,extra,5,[.12,.12,.12,.5,.5],null,3*most,.02,['Prune'])[0];if(index.length>3.3*most)index=S.simplify(index,P,3,3*most,.06,['Prune'])[0]}
 const i=index.slice(),v=new Uint8Array(16*n),d=new DataView(v.buffer)
  for(let c=0;c<n;c++){for(let j=0;j<3;j++)d.setUint16(16*c+2*j,Math.round((P[3*c+j]-least[j])/wide*65535),true);v[16*c+6]=K[c];for(let j=0;j<3;j++)d.setInt8(16*c+8+j,Math.round(127*Math.max(-1,Math.min(1,N[3*c+j]))));for(let j=0;j<2;j++)d.setUint16(16*c+12+2*j,Math.round(65535*U[2*c+j]),true)}
  const [remap,unique]=E.reorderMesh(i,true,true),w=new Uint8Array(16*unique);for(let c=0;c<n;c++)if(remap[c]!==0xffffffff)w.set(v.subarray(16*c,16*c+16),16*remap[c])
  const p=[E.encodeVertexBuffer(w,unique,16),E.encodeIndexBuffer(new Uint8Array(i.buffer),i.length,4)];blobs.push(...p);list.push({name,far,n:unique,t:i.length/3,at:least.map(x=>+x.toFixed(4)),s:+wide.toFixed(5),a:p[0].length,b:p[1].length})
}
const text=Buffer.from(JSON.stringify(list)),size=Buffer.alloc(4);size.writeUInt32LE(text.length);mkdirSync(dirname(out),{recursive:true});writeFileSync(out,Buffer.concat([size,text,...blobs]))
console.log(list.map(q=>q.name+(q.far?' far ':' ')+q.t).join(', '),Math.round((4+text.length+blobs.reduce((s,a)=>s+a.length,0))/1024)+' kB')
