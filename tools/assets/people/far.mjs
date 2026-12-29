// The third level of the public again. The simplifier may leave out loose sheets of hair, and for the women it left out half of the coat, the
// legs or the back of the head: from twenty metres they were rags. Here head and body are thinned apart, each as far as its outline allows.
//
//   node tools/assets/people/far.mjs public/crowd/public.bin
import {readFileSync,writeFileSync} from 'node:fs'
import {MeshoptSimplifier as S} from 'meshoptimizer'
await S.ready;S.useExperimentalFeatures=true
const file=process.argv[2],b=readFileSync(file),n=b.readUInt32LE(0),h=JSON.parse(b.subarray(4,4+n)),ab=b.buffer,from=b.byteOffset+4+n,HEAD=5
// The outline from the front and from the side, five millimetres to the point.
const W=260,H=400,scale=190
function outline(V,I,ax){const m=new Uint8Array(W*H);for(let t=0;t<I.length;t+=3){const x=[],y=[];for(let k=0;k<3;k++){x.push(V[3*I[t+k]+ax]*scale+W/2);y.push(H/2-V[3*I[t+k]+1]*scale)}
 const x0=Math.max(0,Math.floor(Math.min(...x))),x1=Math.min(W-1,Math.ceil(Math.max(...x))),y0=Math.max(0,Math.floor(Math.min(...y))),y1=Math.min(H-1,Math.ceil(Math.max(...y))),d=(x[1]-x[0])*(y[2]-y[0])-(x[2]-x[0])*(y[1]-y[0]);if(Math.abs(d)<1e-6)continue
 for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const px=i+.5,py=j+.5,u=((x[1]-px)*(y[2]-py)-(x[2]-px)*(y[1]-py))/d,v=((x[2]-px)*(y[0]-py)-(x[0]-px)*(y[2]-py))/d;if(u>=-.02&&v>=-.02&&u+v<=1.02)m[j*W+i]=1}}return m}
const other=(V,p,I)=>Math.max(...[0,2].map((ax,k)=>{const q=outline(V,I,ax);let n=0,l=0;for(let i=0;i<q.length;i++){if(p[k][i]!==q[i])l++;n+=p[k][i]}return 100*l/n}))
const data=[];let at=0;const put=a=>{const q=Buffer.from(a.buffer,a.byteOffset,a.byteLength),pad=(4-q.length%4)%4;data.push(q,Buffer.alloc(pad));const r=[at,a.length];at+=q.length+pad;return r}
let sum=[0,0]
for(const r of h.people){
 const get=(T,[a,c])=>new T(ab.slice(from+a,from+a+c*T.BYTES_PER_ELEMENT)),[P,N,U,J,K]=[Int16Array,Int8Array,Uint16Array,Uint8Array,Uint8Array].map((T,i)=>get(T,r.shape[i])),L=r.levels.map(l=>get(Uint16Array,l)),m=r.corners
 const V=new Float32Array(3*m),A=new Float32Array(5*m),head=new Float32Array(m);for(let i=0;i<m;i++){for(let c=0;c<3;c++){V[3*i+c]=P[4*i+c]/h.unit;A[5*i+c]=N[4*i+c]/127}for(let c=0;c<2;c++)A[5*i+3+c]=U[2*i+c]/65535;for(let c=0;c<4;c++)if(J[4*i+c]===HEAD)head[i]+=K[4*i+c]/255}
 const both=I=>[0,2].map(ax=>outline(V,I,ax)),whole=both(L[0]),was=other(V,whole,L[2]);let far=L[2]
 if(was>9){
  const up=[],low=[];for(let i=0;i<L[1].length;i+=3)(head[L[1][i]]+head[L[1][i+1]]+head[L[1][i+2]]>1.8?up:low).push(L[1][i],L[1][i+1],L[1][i+2])
  // The fewest triangles whose outline is still that of the part.
  const thin=(I,wants,errs,most)=>{const p=both(I);let best=Uint32Array.from(I),gave=0;for(const t of wants)for(const e of errs)for(const how of [[],['Prune']]){const q=S.simplifyWithAttributes(Uint32Array.from(I),V,3,A,5,[.1,.1,.1,.25,.25],null,Math.min(I.length,3*t),e,how)[0];if(q.length>=best.length)continue;const l=other(V,p,q);if(l<=most){best=q;gave=l}}return [best,gave]}
  const [a,la]=thin(low,[420,460,520,600,700,850,1000,1150],[1,.03,.01],7),[c,lc]=thin(up,[120,160,220,300,420,600],[1,.06,.04,.02,.01],13);far=Uint16Array.from([...a,...c])
  console.log(r.name,'was',L[2].length/3,was.toFixed(0)+'%','now',far.length/3,other(V,whole,far).toFixed(0)+'%','body',a.length/3,la.toFixed(0),'head',c.length/3,'of',up.length/3,lc.toFixed(0))
 }
 sum[0]+=L[2].length/3;sum[1]+=far.length/3;r.shape=[P,N,U,J,K].map(put);r.levels=[L[0],L[1],far].map(put)
}
const text=Buffer.from(JSON.stringify(h)),pad=(4-(4+text.length)%4)%4,size=Buffer.alloc(4);size.writeUInt32LE(text.length+pad)
writeFileSync(process.argv[3]??file,Buffer.concat([size,text,Buffer.alloc(pad,32),...data]));console.log(sum.map(x=>Math.round(x/h.people.length)).join(' -> '),'triangles each')
