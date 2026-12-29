// One level more for the scanned people, for the shadow alone: of a shadow one sees the outline, so two or three hundred triangles do.
//
//   node tools/assets/people/shade.mjs public/crowd/public.bin [another.bin ...]
//
// It goes behind the levels that are there. A file that has it already gets it made again.
import {readFileSync,writeFileSync} from 'node:fs'
import {MeshoptSimplifier as S} from 'meshoptimizer'
await S.ready;S.useExperimentalFeatures=true
const W=200,H=300,scale=140
function outline(V,I,ax){const m=new Uint8Array(W*H);for(let t=0;t<I.length;t+=3){const x=[],y=[];for(let k=0;k<3;k++){x.push(V[3*I[t+k]+ax]*scale+W/2);y.push(H-12-V[3*I[t+k]+1]*scale)}
 const x0=Math.max(0,Math.floor(Math.min(...x))),x1=Math.min(W-1,Math.ceil(Math.max(...x))),y0=Math.max(0,Math.floor(Math.min(...y))),y1=Math.min(H-1,Math.ceil(Math.max(...y))),d=(x[1]-x[0])*(y[2]-y[0])-(x[2]-x[0])*(y[1]-y[0]);if(Math.abs(d)<1e-6)continue
 for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const px=i+.5,py=j+.5,u=((x[1]-px)*(y[2]-py)-(x[2]-px)*(y[1]-py))/d,v=((x[2]-px)*(y[0]-py)-(x[0]-px)*(y[2]-py))/d;if(u>=-.02&&v>=-.02&&u+v<=1.02)m[j*W+i]=1}}return m}
for(const file of process.argv.slice(2)){
 const b=readFileSync(file),n=b.readUInt32LE(0),h=JSON.parse(b.subarray(4,4+n)),from=b.byteOffset+4+n,old=h.shade??b.length-4-n,data=[b.subarray(4+n,4+n+old)];let at=old,sum=[0,0,0]
 for(const r of h.people){
  const get=(T,[a,c])=>new T(b.buffer.slice(from+a,from+a+c*T.BYTES_PER_ELEMENT));if(h.shade)r.levels.pop()
  const P=get(Int16Array,r.shape[0]),m=r.corners,w=P.length/m,V=new Float32Array(3*m);for(let i=0;i<m;i++)for(let c=0;c<3;c++)V[3*i+c]=P[w*i+c]/h.unit
  const L=r.levels.map(l=>Uint32Array.from(get(Uint16Array,l))),both=I=>[0,2].map(ax=>outline(V,I,ax)),whole=both(L[1]),far=(I)=>Math.max(...both(I).map((q,k)=>{let a=0,l=0;for(let i=0;i<q.length;i++){if(whole[k][i]!==q[i])l++;a+=whole[k][i]}return 100*l/a}))
  // Corners at one place are one here, so that the seams of the pictures do not hold anything. The best of a few ways to the same number.
  const at_=new Map(),one=Uint32Array.from({length:m},(_,i)=>{const k=`${P[w*i]},${P[w*i+1]},${P[w*i+2]}`;const q=at_.get(k);if(q===undefined){at_.set(k,i);return i}return q}),weld=I=>I.map(i=>one[i])
  // Loose sheets of hair and hems keep the simplifier from going on. So all corners in one small box may become the one nearest to their middle.
  const boxes=(I,c,up)=>{const cell=new Map();for(const i of new Set(I)){const k=[Math.round(V[3*i]/c),Math.round(V[3*i+1]/up),Math.round(V[3*i+2]/c)].join();(cell.get(k)??cell.set(k,[]).get(k)).push(i)}
   const to=new Map();for(const l of cell.values()){const q=[0,1,2].map(e=>l.reduce((x,i)=>x+V[3*i+e],0)/l.length),d=i=>Math.hypot(V[3*i]-q[0],V[3*i+1]-q[1],V[3*i+2]-q[2]);const o=l.reduce((x,i)=>d(i)<d(x)?i:x,l[0]);for(const i of l)to.set(i,o)}
   const seen=new Set(),out=[];for(let t=0;t<I.length;t+=3){const q=[to.get(I[t]),to.get(I[t+1]),to.get(I[t+2])];if(q[0]===q[1]||q[1]===q[2]||q[2]===q[0])continue;const k=[...q].sort((x,y)=>x-y).join();if(seen.has(k))continue;seen.add(k);out.push(...q)}return Uint32Array.from(out)}
  let best,loss=1e9;const ask=q=>{if(!q.length)return;const l=far(q)+q.length*.011;if(l<loss){best=q;loss=l}}
  for(const I of [weld(L[2]),weld(L[1])]){for(const t of [200,260,330,420,540,700])ask(S.simplify(I,V,3,Math.min(I.length,3*t),1,['Prune'])[0]);for(const c of [.05,.06,.07,.085,.10])for(const up of [1.4,2,2.8]){const q=boxes(I,c,c*up);ask(q);if(q.length)for(const t of [.55,.75])ask(S.simplify(q,V,3,3*Math.round(q.length*t/3),1,['Prune'])[0])}}
  const u=Uint16Array.from(best),bytes=Buffer.from(u.buffer),pad=(4-bytes.length%4)%4;r.levels.push([at,u.length]);at+=bytes.length+pad;data.push(bytes,Buffer.alloc(pad));sum[0]+=L[2].length/3;sum[1]+=u.length/3;sum[2]+=far(u)
  if(process.env.SHOW)console.log(r.name??r.who,L[2].length/3,'->',u.length/3,far(u).toFixed(0)+'%')
 }
 h.shade=old;const text=Buffer.from(JSON.stringify(h)),pad=(4-(4+text.length)%4)%4,size=Buffer.alloc(4);size.writeUInt32LE(text.length+pad);writeFileSync(process.env.OUT??file,Buffer.concat([size,text,Buffer.alloc(pad,32),...data]))
 console.log(file,sum.map(x=>Math.round(x/h.people.length)).join(' '),'triangles in the third level, in the shadow, percent of the outline lost')
}
