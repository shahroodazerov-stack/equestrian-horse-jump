// One level more for the scanned people, for the shadow and for whoever is thirty metres off: there one sees the outline and the colours, so
// two or three hundred triangles do.
//
//   node tools/assets/people/shade.mjs public/crowd/public.bin [another.bin ...]
//
// It goes behind the levels that are there. A file that has it already gets it made again.
//
// The outline is thinned with the seams of the pictures closed, or they would hold every second corner. A coarse triangle then had one corner on
// the shirt and one on a shoe, and from the ring the public wore rags. So each triangle is laid on the piece of the picture that lies nearest to it,
// with corners of its own where two pieces meet.
import {readFileSync,writeFileSync} from 'node:fs'
import {MeshoptSimplifier as S} from 'meshoptimizer'
await S.ready;S.useExperimentalFeatures=true
const W=200,H=300,scale=140
function outline(V,I,ax){const m=new Uint8Array(W*H);for(let t=0;t<I.length;t+=3){const x=[],y=[];for(let k=0;k<3;k++){x.push(V[3*I[t+k]+ax]*scale+W/2);y.push(H-12-V[3*I[t+k]+1]*scale)}
 const x0=Math.max(0,Math.floor(Math.min(...x))),x1=Math.min(W-1,Math.ceil(Math.max(...x))),y0=Math.max(0,Math.floor(Math.min(...y))),y1=Math.min(H-1,Math.ceil(Math.max(...y))),d=(x[1]-x[0])*(y[2]-y[0])-(x[2]-x[0])*(y[1]-y[0]);if(Math.abs(d)<1e-6)continue
 for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const px=i+.5,py=j+.5,u=((x[1]-px)*(y[2]-py)-(x[2]-px)*(y[1]-py))/d,v=((x[2]-px)*(y[0]-py)-(x[0]-px)*(y[2]-py))/d;if(u>=-.02&&v>=-.02&&u+v<=1.02)m[j*W+i]=1}}return m}
const {hypot,min,max,abs}=Math
// The point of a triangle nearest to p, as the shares of its corners.
function nearest(p,a,b,c){
 const s=(x,y)=>[x[0]-y[0],x[1]-y[1],x[2]-y[2]],d=(x,y)=>x[0]*y[0]+x[1]*y[1]+x[2]*y[2],ab=s(b,a),ac=s(c,a),ap=s(p,a),d1=d(ab,ap),d2=d(ac,ap);if(d1<=0&&d2<=0)return [1,0,0]
 const bp=s(p,b),d3=d(ab,bp),d4=d(ac,bp);if(d3>=0&&d4<=d3)return [0,1,0];const vc=d1*d4-d3*d2;if(vc<=0&&d1>=0&&d3<=0){const v=d1/(d1-d3);return [1-v,v,0]}
 const cp=s(p,c),d5=d(ab,cp),d6=d(ac,cp);if(d6>=0&&d5<=d6)return [0,0,1];const vb=d5*d2-d1*d6;if(vb<=0&&d2>=0&&d6<=0){const w=d2/(d2-d6);return [1-w,0,w]}
 const va=d3*d6-d5*d4;if(va<=0&&d4-d3>=0&&d5-d6>=0){const w=(d4-d3)/((d4-d3)+(d5-d6));return [0,1-w,w]}
 const q=va+vb+vc;return q?[va/q,vb/q,vc/q]:[1,0,0]
}
// `V`, `N`, `U` of the corners, the fine triangles, the coarse ones. Gives the coarse ones with new corners: which old one each stands on, its slope and its place in the picture.
function dressed(V,N,U,fine,coarse,m){
 const v=i=>[V[3*i],V[3*i+1],V[3*i+2]],root=Int32Array.from({length:m},(_,i)=>i),find=i=>{while(root[i]!==i)i=root[i]=root[root[i]];return i},join=(a,b)=>{root[find(a)]=find(b)}
 for(let t=0;t<fine.length;t+=3){join(fine[t],fine[t+1]);join(fine[t],fine[t+2])}
 const at=new Map();for(const i of new Set(fine)){const k=[0,1,2].map(e=>Math.round(V[3*i+e]*4e3)).join();for(const o of at.get(k)??at.set(k,[]).get(k))if(hypot(U[2*i]-U[2*o],U[2*i+1]-U[2*o+1])<.003)join(i,o);at.get(k).push(i)}
 const n=fine.length/3,tri=[],of=new Int32Array(n),mid=new Float32Array(4*n),names=new Map();for(let t=0;t<n;t++){const q=[0,1,2].map(e=>v(fine[3*t+e]));tri.push(q);const k=find(fine[3*t]);if(!names.has(k))names.set(k,names.size);of[t]=names.get(k);const c=[0,1,2].map(e=>(q[0][e]+q[1][e]+q[2][e])/3);mid.set([...c,max(...q.map(x=>hypot(x[0]-c[0],x[1]-c[1],x[2]-c[2])))],4*t)}
 const face=(a,b,c)=>{const x=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],y=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],q=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],l=hypot(...q)||1;return q.map(e=>e/l)},ways=tri.map(q=>face(...q))
 // For each piece of the picture how far it is from p, and where.
 const reach=p=>{const best=Array(names.size).fill(null).map(()=>({d:1e9}));for(let t=0;t<n;t++){const o=best[of[t]];if(hypot(mid[4*t]-p[0],mid[4*t+1]-p[1],mid[4*t+2]-p[2])-mid[4*t+3]>=o.d)continue;const q=tri[t],w=nearest(p,...q),d=hypot(...[0,1,2].map(e=>w[0]*q[0][e]+w[1]*q[1][e]+w[2]*q[2][e]-p[e]));if(d<o.d){o.d=d;o.t=t;o.w=w}}return best}
 const mix=(A,k,o)=>Array.from({length:k},(_,e)=>[0,1,2].reduce((x,c)=>x+o.w[c]*A[k*fine[3*o.t+c]+e],0)),known=new Map(),made=[],out=[],near=new Map();let odd=0
 for(let t=0;t<coarse.length;t+=3){
  const id=[coarse[t],coarse[t+1],coarse[t+2]],P=id.map(v),c=[0,1,2].map(e=>(P[0][e]+P[1][e]+P[2][e])/3),way=face(...P),K=id.map(i=>near.get(i)??near.set(i,reach(v(i))).get(i)),C=reach(c);let best=0,cost=1e9
  for(let k=0;k<names.size;k++){const w=ways[C[k].t],l=K.reduce((x,q)=>x+q[k].d**2,0)+2*C[k].d**2+(w[0]*way[0]+w[1]*way[1]+w[2]*way[2]<0?.0012:0);if(l<cost){cost=l;best=k}}
  const u=K.map(q=>mix(U,2,q[best])),s=K.map(q=>mix(N,3,q[best])),uc=mix(U,2,C[best]),off=hypot((u[0][0]+u[1][0]+u[2][0])/3-uc[0],(u[0][1]+u[1][1]+u[2][1])/3-uc[1]),flat=off>.03;if(flat)odd++
  for(const e of [0,1,2]){
   // Where the piece bends round a gap, the triangle would lie across what is painted in the gap. It takes the colour of its middle.
   const q=flat?[uc[0]+.2*(u[e][0]-uc[0]),uc[1]+.2*(u[e][1]-uc[1])]:u[e],k=id[e]+' '+(flat?'f'+t:best);let i=known.get(k);if(i===undefined){i=m+made.length;known.set(k,i);const l=hypot(...s[e])||1;made.push({on:id[e],slope:s[e].map(x=>x/l),uv:q})}out.push(i)}
 }
 return {made,index:Uint16Array.from(out),odd}
}
for(const file of process.argv.slice(2)){
 const b=readFileSync(file),n=b.readUInt32LE(0),h=JSON.parse(b.subarray(4,4+n)),from=b.byteOffset+4+n,data=[];let at=0,sum=[0,0,0,0,0]
 const put=a=>{const q=Buffer.from(a.buffer,a.byteOffset,a.byteLength),pad=(4-q.length%4)%4;data.push(q,Buffer.alloc(pad));const r=[at,a.length];at+=q.length+pad;return r}
 for(const r of h.people){
  const get=(T,[a,c])=>new T(b.buffer.slice(from+a,from+a+c*T.BYTES_PER_ELEMENT));if(h.shade)r.levels.pop()
  const kinds=[Int16Array,Int8Array,Uint16Array,Uint8Array,Uint8Array],m=r.first??r.corners,S_=r.shape.map((s,i)=>{const a=get(kinds[i],s);return a.slice(0,a.length/r.corners*m)}),P=S_[0],w=P.length/m,V=new Float32Array(3*m);for(let i=0;i<m;i++)for(let c=0;c<3;c++)V[3*i+c]=P[w*i+c]/h.unit
  const L=r.levels.map(l=>Uint32Array.from(get(Uint16Array,l))),both=I=>[0,2].map(ax=>outline(V,I,ax)),whole=both(L[1]),far=(I)=>Math.max(...both(I).map((q,k)=>{let a=0,l=0;for(let i=0;i<q.length;i++){if(whole[k][i]!==q[i])l++;a+=whole[k][i]}return 100*l/a}))
  // Corners at one place are one here, so that the seams of the pictures do not hold anything. The best of a few ways to the same number.
  const at_=new Map(),one=Uint32Array.from({length:m},(_,i)=>{const k=`${P[w*i]},${P[w*i+1]},${P[w*i+2]}`;const q=at_.get(k);if(q===undefined){at_.set(k,i);return i}return q}),weld=I=>I.map(i=>one[i])
  // Loose sheets of hair and hems keep the simplifier from going on. So all corners in one small box may become the one nearest to their middle.
  const boxes=(I,c,up)=>{const cell=new Map();for(const i of new Set(I)){const k=[Math.round(V[3*i]/c),Math.round(V[3*i+1]/up),Math.round(V[3*i+2]/c)].join();(cell.get(k)??cell.set(k,[]).get(k)).push(i)}
   const to=new Map();for(const l of cell.values()){const q=[0,1,2].map(e=>l.reduce((x,i)=>x+V[3*i+e],0)/l.length),d=i=>Math.hypot(V[3*i]-q[0],V[3*i+1]-q[1],V[3*i+2]-q[2]);const o=l.reduce((x,i)=>d(i)<d(x)?i:x,l[0]);for(const i of l)to.set(i,o)}
   const seen=new Set(),out=[];for(let t=0;t<I.length;t+=3){const q=[to.get(I[t]),to.get(I[t+1]),to.get(I[t+2])];if(q[0]===q[1]||q[1]===q[2]||q[2]===q[0])continue;const k=[...q].sort((x,y)=>x-y).join();if(seen.has(k))continue;seen.add(k);out.push(...q)}return Uint32Array.from(out)}
  let best,loss=1e9;const ask=q=>{if(!q.length)return;const l=far(q)+q.length*.011;if(l<loss){best=q;loss=l}}
  for(const I of [weld(L[2]),weld(L[1])]){for(const t of [200,260,330,420,540,700])ask(S.simplify(I,V,3,Math.min(I.length,3*t),1,['Prune'])[0]);for(const c of [.05,.06,.07,.085,.10])for(const up of [1.4,2,2.8]){const q=boxes(I,c,c*up);ask(q);if(q.length)for(const t of [.55,.75])ask(S.simplify(q,V,3,3*Math.round(q.length*t/3),1,['Prune'])[0])}}
  const g=S_[1].length/m,N=new Float32Array(3*m),U=Float32Array.from(S_[2],x=>x/65535);for(let i=0;i<m;i++)for(let c=0;c<3;c++)N[3*i+c]=S_[1][g*i+c]/127
  const {made,index:u,odd}=dressed(V,N,U,L[0],best,m),grown=S_.map((a,i)=>{const k=a.length/m,q=new kinds[i](k*(m+made.length));q.set(a);made.forEach((o,j)=>{const e=k*(m+j);q.set(a.subarray(k*o.on,k*o.on+k),e);if(i===1)o.slope.forEach((x,c)=>{q[e+c]=Math.round(127*x)});if(i===2)o.uv.forEach((x,c)=>{q[e+c]=Math.round(65535*min(1,max(0,x)))})});return q})
  r.first=m;r.corners=m+made.length;r.shape=grown.map(put);r.levels=[...L.map(l=>put(Uint16Array.from(l))),put(u)];sum[0]+=L[2].length/3;sum[1]+=u.length/3;sum[2]+=far(best);sum[3]+=made.length;sum[4]+=odd
  if(process.env.SHOW)console.log(r.name??r.who,L[2].length/3,'->',u.length/3,far(best).toFixed(0)+'%',made.length,'corners more',odd,'plain')
 }
 h.shade=1;const text=Buffer.from(JSON.stringify(h)),pad=(4-(4+text.length)%4)%4,size=Buffer.alloc(4);size.writeUInt32LE(text.length+pad);writeFileSync(process.env.OUT??file,Buffer.concat([size,text,Buffer.alloc(pad,32),...data]))
 console.log(file,sum.map(x=>Math.round(x/h.people.length)).join(' '),'triangles in the third level, in this one, percent of the outline lost, corners more, triangles of one colour')
}
