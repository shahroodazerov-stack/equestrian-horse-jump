// The two heads that stand carved from oak on the lawn of Dublin: neck and head of the horse of the game, raised to the bearing
// a carver gives them, with a mane in thick locks. Writes public/places/carved-head.bin, near and far form.
//   npx tsx tools/assets/places/carved-head.mts
import {readFileSync,writeFileSync} from 'node:fs'
import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {MeshoptSimplifier} from 'meshoptimizer'
const nothing:any=new Proxy(function(){},{get:(_,k)=>k===Symbol.toPrimitive?()=>0:k==='then'?undefined:nothing,apply:()=>nothing,set:()=>true,construct:()=>nothing})
Object.assign(globalThis,{self:globalThis,document:{createElement:()=>nothing,createElementNS:()=>nothing,querySelector:()=>null}})
const {hypot,sin,cos,PI,abs,min,max}=Math,file=readFileSync('public/horse/body-lite.glb')
const model=(await new GLTFLoader().parseAsync(file.buffer.slice(file.byteOffset,file.byteOffset+file.length) as ArrayBuffer,'')).scene
let body:T.Mesh|undefined;model.traverse(o=>{const m=o as T.Mesh;if(m.isMesh)body??=m})
type P=[number,number,number]
const p=body!.geometry.attributes.position,raw=[...body!.geometry.index!.array],V:P[]=[],key=new Map<string,number>(),same:number[]=[]
// Turned back about the foot of the neck until the neck stands and the head is carried nearly level.
const foot=[.46,1.40],turn=.70
for(let i=0;i<p.count;i++){
 const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=[x,y,z].map(v=>Math.round(v*4000)).join();let o=key.get(k)
 if(o===undefined){o=V.length;key.set(k,o);const a=x-foot[0],b=y-foot[1];V.push([a*cos(turn)-b*sin(turn),a*sin(turn)+b*cos(turn),z])}
 same.push(o)
}
// What lies below the cut goes; a triangle on the cut is divided.
const cut=.02,own=new Map<string,number>(),faces:number[]=[],keep=(i:number)=>V[i][1]>cut
const between=(a:number,b:number)=>{const k=min(a,b)+','+max(a,b);let o=own.get(k);if(o===undefined){const t=(cut-V[a][1])/(V[b][1]-V[a][1]);o=V.length;V.push([0,1,2].map(c=>V[a][c]+(V[b][c]-V[a][c])*t) as P);own.set(k,o)}return o}
const front=(i:number)=>p.getX(i)>.18
for(let t=0;t<raw.length;t+=3){
 if(![0,1,2].every(c=>front(raw[t+c])))continue
 const q=[0,1,2].map(c=>same[raw[t+c]]);if(new Set(q).size<3)continue
 const n=q.filter(keep).length;if(n===3){faces.push(...q);continue}if(!n)continue
 for(let c=0;c<3;c++){const [a,b,d]=[q[c],q[(c+1)%3],q[(c+2)%3]]
  if(n===1&&keep(a)){faces.push(a,between(a,b),between(a,d));break}
  if(n===2&&!keep(a)){const e=between(a,b),f=between(a,d);faces.push(e,b,d,e,d,f);break}}
}
// Only the piece the head is part of.
const root=V.map((_,i)=>i),find=(i:number):number=>{while(root[i]!==i)i=root[i]=root[root[i]];return i};for(let t=0;t<faces.length;t+=3){root[find(faces[t])]=find(faces[t+1]);root[find(faces[t+1])]=find(faces[t+2])}
let top=0;V.forEach((v,i)=>{if(faces.includes(i)&&v[1]>V[top][1])top=i})
let F=faces.filter((_,i)=>find(faces[i-i%3])===find(top))
// The edge of the cut, walked round, goes down as the block the carver left: a little wider at its foot.
const edges=new Map<number,number>();{const seen=new Set<string>();for(let t=0;t<F.length;t+=3)for(let c=0;c<3;c++)seen.add(F[t+c]+','+F[t+(c+1)%3]);for(const e of seen){const [a,b]=e.split(',').map(Number);if(!seen.has(b+','+a)&&abs(V[a][1]-cut)<1e-4&&abs(V[b][1]-cut)<1e-4)edges.set(b,a)}}
{const ring:number[]=[];let at=[...edges.keys()][0];for(let i=0;i<edges.size;i++){ring.push(at);const n=edges.get(at);if(n===undefined||n===ring[0])break;at=n}
 console.log('edge',edges.size,'walked',ring.length)
 const mid=[0,2].map(c=>ring.reduce((a,i)=>a+V[i][c],0)/ring.length);let was=ring
 for(const [d,w] of [[.12,1.0],[.30,1.03],[.42,1.09]] as const){const now=ring.map(i=>{V.push([mid[0]+(V[i][0]-mid[0])*w,cut-d,mid[1]+(V[i][2]-mid[1])*w]);return V.length-1});ring.forEach((_,i)=>{const j=(i+1)%ring.length;F.push(was[i],was[j],now[j],was[i],now[j],now[i])});was=now}}
// The mane: from the poll down the crest every lock falls to the left, twisted like a rope, the last ones lying on the shoulder.
const used=[...new Set(F)],crest=(y:number)=>{let x=9;for(const i of used)if(abs(V[i][1]-y)<.035&&abs(V[i][2])<.045)x=min(x,V[i][0]);return x},side=(x:number,y:number)=>{let best=9,z=.05;for(const i of used){if(V[i][2]<.012)continue;const d=hypot(V[i][0]-x,V[i][1]-y);if(d<best){best=d;z=V[i][2]}}return z}
const topY=V[top][1],poll=topY-.17,locks:number[][]=[[],[]]
for(let i=0;i<13;i++){
 const y=poll-i*(poll-.0)/12.6,x=crest(y);if(x>5)continue;const w=.060+.012*sin(i*2.1),path:P[]=[]
 for(let j=0;j<=9;j++){const t=j/9,X=x-.020+.135*t**.75+.016*sin(i*1.7+t*6),Y=y+.045*(1-t)**2-.05*t-.23*t*t;path.push([X,Y,t<.1?.01:side(X,Y)+.018*(1-t)])}
 // The part of it that lies on the crest reaches over to the other side.
 path.unshift([x+.02,y+.035,-side(x+.05,y)*.42])
 for(const [far,n,line] of [[0,7,path],[1,4,path.filter((_,j)=>j%3===0||j===path.length-1)]] as const){
  const base=V.length
  line.forEach((q,j)=>{const t=j/(line.length-1),r=w*(1-.86*t**3)*(j?1:.7),a=line[max(0,j-1)],b=line[min(line.length-1,j+1)],D=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(),A=new T.Vector3(1,0,0).cross(D).normalize(),B=D.clone().cross(A);for(let k=0;k<n;k++){const e=2*PI*k/n+t*4.4,c=cos(e)*r,s=sin(e)*r*.62;V.push([q[0]+A.x*c+B.x*s,q[1]+A.y*c+B.y*s,q[2]+A.z*c+B.z*s])}})
  for(let j=0;j+1<line.length;j++)for(let k=0;k<n;k++){const a=base+j*n+k,b=base+j*n+(k+1)%n;locks[far].push(a,b+n,b,a,a+n,b+n)}
 }
}
await MeshoptSimplifier.ready
const list=[...new Set([...F,...locks[0],...locks[1]])],to=new Map(list.map((o,i)=>[o,i])),pos=new Float32Array(list.flatMap(i=>V[i])),idx=new Uint32Array(F.map(i=>to.get(i)!))
// The locks are small already: they stay as they are, twisted, and only the skin is thinned out.
const form=(want:number,err:number,far:0|1)=>{
 const [thin]=MeshoptSimplifier.simplify(idx,pos,3,want*3,err,['LockBorder']),q=[...thin,...locks[far].map(i=>to.get(i)!)],g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos.slice(),3));g.setIndex([...q]);g.computeVertexNormals()
 const all=[...new Set(q)],at=new Map(all.map((o,i)=>[o,i])),n=g.attributes.normal;console.log(all.length,'points',q.length/3,'triangles')
 const N=all.length,I=q.length,b=Buffer.alloc(8+N*6+N*4+I*2+(N*10+I*2)%4);let o=b.writeUInt32LE(N,0);o=b.writeUInt32LE(I,o)
 for(const i of all)for(let c=0;c<3;c++)o=b.writeInt16LE(Math.round(pos[3*i+c]*8192),o)
 for(const i of all){for(const c of [n.getX(i),n.getY(i),n.getZ(i)])o=b.writeInt8(Math.round(c*127),o);o=b.writeInt8(0,o)}
 for(const i of q)o=b.writeUInt16LE(at.get(i)!,o);return b
}
const out=Buffer.concat([form(4400,.004,0),form(620,.05,1)]);writeFileSync('public/places/carved-head.bin',out);console.log(out.length,'bytes, top',topY.toFixed(2))
