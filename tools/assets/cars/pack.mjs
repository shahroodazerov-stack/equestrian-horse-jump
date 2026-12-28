// The cars of tools/assets/cars/build.py in one file, each in two sizes: as it came, and one of about 900 triangles for the far rows.
//   node tools/assets/cars/pack.mjs RAW public/cars/cars.bin      RAW is the folder build.py wrote to
import {readFileSync,writeFileSync} from 'node:fs'
import {MeshoptEncoder as E,MeshoptSimplifier as S} from 'meshoptimizer'
await Promise.all([E.ready,S.ready])
S.useExperimentalFeatures=true
const [raw,out]=process.argv.slice(2),head=JSON.parse(readFileSync(raw+'/cars.json','utf8')),b=readFileSync(raw+'/cars.raw'),blobs=[],list=[];let o=0
const take=(T,n)=>{const v=new T(b.buffer.slice(b.byteOffset+o,b.byteOffset+o+4*n));o+=4*n;return v},FAR=900
for(const {name,n,t,most} of head){
 const P=take(Float32Array,3*n),N=take(Float32Array,3*n),U=take(Float32Array,2*n),K=take(Float32Array,n),I=take(Uint32Array,3*t)
 const size=[0,1,2].map(k=>{let a=Infinity,c=-Infinity;for(let i=k;i<P.length;i+=3){a=Math.min(a,P[i]);c=Math.max(c,P[i])}return [a,c]}),least=size.map(q=>q[0]),wide=Math.max(...size.map(q=>q[1]-q[0]))
 const extra=new Float32Array(6*n);for(let i=0;i<n;i++)extra.set([N[3*i],N[3*i+1],N[3*i+2],U[2*i]*4,U[2*i+1]*2,K[i]],6*i)
 const small=S.simplifyWithAttributes(I,P,3,extra,6,[.25,.25,.25,.5,.5,1],null,3*FAR,.08,['Prune'])[0],rough=small.length>4.5*FAR?S.simplify(small,P,3,3*FAR,.12,['Prune'])[0]:small
 // `most`: a model that came with more triangles than anybody can see.
 const near=most&&t>most?S.simplifyWithAttributes(I,P,3,extra,6,[.4,.4,.4,0,0,2],null,3*most,.01,['Prune'])[0]:I
 for(const [far,index] of [[0,near],[1,rough]]){
  const i=index.slice(),v=new Uint8Array(16*n),d=new DataView(v.buffer);for(let k=0;k<n;k++){for(let j=0;j<3;j++)d.setUint16(16*k+2*j,Math.round((P[3*k+j]-least[j])/wide*65535),true);v[16*k+6]=K[k];for(let j=0;j<3;j++)d.setInt8(16*k+8+j,Math.round(127*N[3*k+j]));for(let j=0;j<2;j++)d.setUint16(16*k+12+2*j,Math.round(U[2*k+j]*65535),true)}
  const [remap,unique]=E.reorderMesh(i,true,true),w=new Uint8Array(16*unique);for(let k=0;k<n;k++)if(remap[k]!==0xffffffff)w.set(v.subarray(16*k,16*k+16),16*remap[k])
  const p=[E.encodeVertexBuffer(w,unique,16),E.encodeIndexBuffer(new Uint8Array(i.buffer),i.length,4)];blobs.push(...p);list.push({name,far,n:unique,t:i.length/3,at:least,s:wide,a:p[0].length,b:p[1].length})
 }
}
const text=Buffer.from(JSON.stringify(list)),size=Buffer.alloc(4);size.writeUInt32LE(text.length);writeFileSync(out,Buffer.concat([size,text,...blobs]));console.log(list.map(q=>q.name+' '+q.t).join(', '),(blobs.reduce((a,q)=>a+q.length,0)/1024|0)+' KB')
