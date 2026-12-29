// The second half of posed.py: from each scan three levels of detail, and from all of them two books, for warm days and for cool ones.
//
//   node tools/assets/people/posed.mjs WORK
//   node tools/assets/compress.mjs crowd/posed-warm crowd/posed-cool
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {tmpdir} from 'node:os'
import {MeshoptSimplifier as S,MeshoptEncoder as E} from 'meshoptimizer'
await S.ready;await E.ready;S.useExperimentalFeatures=true
const work=process.argv[2],unit=15000
// Who comes on a warm day, who on a cool one. What they do: `phone` looks down at it, `films` holds it up, `cup`, `calls`, `waves`,
// `folded` arms, `points`, `walks` on the way past, and the rest just stands.
export const books={
 warm:{'0015-049':'films','0015-054':'walks','0015-069':'films','0015-070':'films','0023-042':'stands','0023-052':'calls','0023-053':'cup','0023-054':'cup','0023-060':'holds','0023-071':'films','0027-048':'films','0027-053':'stands',
  '0028-052':'phone','0028-053':'phone','0028-055':'films','0028-058':'stands','0028-062':'points','0028-028':'phone','0040-074':'stands','0040-086':'stands','0042-018':'stands','0081-014':'stands','0081-020':'walks','0081-033':'points','0081-034':'waves','0081-050':'waves','0081-054':'stands',
  '0102-034':'stands','0102-040':'films','0102-042':'stands','0102-043':'stands','0102-052':'stands','0112-074':'phone','0112-036':'walks','0112-045':'stands','0112-018':'stands','0040-023':'folded','0040-031':'films','0040-037':'stands','0023-029':'stands'},
 cool:{'0015-023':'stands','0015-032':'stands','0015-035':'stands','0015-009':'phone','0015-015':'stands','0023-017':'stands','0023-029':'stands','0027-025':'walks','0027-029':'films','0027-038':'stands','0027-039':'waves','0027-004':'stands','0027-006':'folded','0027-015':'stands',
  '0028-021':'phone','0028-010':'phone','0028-016':'stands','0040-023':'folded','0040-027':'phone','0040-031':'films','0040-032':'phone','0040-037':'stands','0040-039':'waves','0040-004':'folded','0040-012':'calls','0042-018':'stands','0081-014':'stands','0081-020':'walks','0081-004':'stands','0081-010':'films','0081-011':'phone',
  '0102-019':'phone','0102-020':'phone','0102-022':'films','0112-018':'stands','0112-023':'calls','0112-036':'walks','0112-044':'walks','0112-045':'stands','0112-007':'phone','0112-062':'stands','0112-065':'cup','0161-002':'folded','0161-007':'phone','0161-009':'calls','0161-011':'films'}}
const npz=`
import sys,numpy as np
z=np.load(sys.argv[1]);v,uv,f=z['v'].astype('f4'),z['uv'].astype('f4'),z['f'].astype('u4')
# Normals of the whole skin, across the seams of the picture.
_,one=np.unique(np.round(v*20000).astype('i8'),axis=0,return_inverse=True);one=one.reshape(-1);n=np.zeros((one.max()+1,3))
a,b,c=v[f[:,0]],v[f[:,1]],v[f[:,2]];k=np.cross(b-a,c-a)
for i in range(3):np.add.at(n,one[f[:,i]],k)
n=n[one];n/=np.maximum(np.linalg.norm(n,axis=1),1e-9)[:,None]
sys.stdout.buffer.write(np.array([len(v),len(f)],'u4').tobytes()+v.tobytes()+uv.tobytes()+n.astype('f4').tobytes()+f.tobytes())`
// The last one stops at some fifteen hundred: the seams of the picture hold it there.
const levels=[6000,2900,600],made=new Map(),sum=[0,0,0]
function body(name){
 if(made.has(name))return made.get(name)
 const file=`${work}/HSR${name.replace('-','-Body-')}`,b=execFileSync('python3',['-I','-c',npz,file+'.npz'],{maxBuffer:1e9}),h=b.buffer.slice(b.byteOffset,b.byteOffset+b.length),[n,m]=new Uint32Array(h,0,2)
 let o=8;const V=new Float32Array(h,o,n*3);o+=n*12;const U=new Float32Array(h,o,n*2);o+=n*8;const N=new Float32Array(h,o,n*3);o+=n*12;const F=new Uint32Array(h,o,m*3),about=JSON.parse(readFileSync(file+'.json','utf8'))
 // What the simplifier has to keep: the folds, the place in the picture, and above all the head and the hands.
 const A=new Float32Array(n*5),[nx,ny,nz]=about.neck;for(let i=0;i<n;i++){A.set(N.subarray(i*3,i*3+3),i*5);A[i*5+3]=U[i*2];A[i*5+4]=U[i*2+1]}
 const P=V.slice();for(let i=0;i<n;i++)if(V[i*3+1]>ny-.02&&Math.hypot(V[i*3]-nx,V[i*3+2]-nz)<.26)for(const [k,c] of [[0,nx],[1,ny],[2,nz]])P[i*3+k]=c+(V[i*3+k]-c)*1.7
 const cuts=[];let from=F;for(const want of levels){const [index]=S.simplifyWithAttributes(from,P,3,A,5,[.35,.35,.35,1.2,1.2],null,Math.min(from.length,want*3),1);cuts.push(index);from=index}
 cuts.forEach((c,i)=>sum[i]+=c.length/3)
 const first=cuts[0].slice(),[id,count]=E.reorderMesh(first,true,true),face=[first,...cuts.slice(1).map(c=>c.map(i=>id[i]))]
 const p=new Int16Array(count*3),s=new Int8Array(count*3),u=new Uint16Array(count*2);for(let i=0;i<n;i++){const j=id[i];if(j===0xffffffff)continue;for(let k=0;k<3;k++){p[j*3+k]=Math.round(V[i*3+k]*unit);s[j*3+k]=Math.round(N[i*3+k]*127)}u[j*2]=Math.round(U[i*2]*65535);u[j*2+1]=Math.round(U[i*2+1]*65535)}
 const r={about,count,p,s,u,face};made.set(name,r);return r
}
for(const [book,who] of Object.entries(books)){
 const parts=[],people=[];let at=0;const put=a=>{const r=[at,a.length],b=Buffer.from(a.buffer,a.byteOffset,a.byteLength);parts.push(b);at+=b.length;const pad=-at&3;parts.push(Buffer.alloc(pad));at+=pad;return r}
 for(const [name,does] of Object.entries(who)){
  const {about:a,count,p,s,u,face}=body(name);if(count>65535)throw Error(name)
  people.push({who:name.slice(0,4),pose:name.slice(5),does,neck:[a.neck[0],Math.max(a.neck[1],.852*a.tall),a.neck[2]],tall:a.tall,look:Math.abs(a.look)>1.35?0:a.look,still:a.still||does==='films'||does==='calls'||does==='phone'||does==='cup'?1:0,dyed:a.dyed,shirt:a.shirt?a.shirt.reduce((n,c)=>n*256+c,0):undefined,corners:count,shape:[put(p),put(s),put(u)],levels:face.map(f=>put(Uint16Array.from(f)))})
 }
 let head=Buffer.from(JSON.stringify({unit,people}));head=Buffer.concat([head,Buffer.alloc(-head.length&3,32)]);const size=Buffer.alloc(4);size.writeUInt32LE(head.length)
 writeFileSync(`public/crowd/posed-${book}.bin`,Buffer.concat([size,head,...parts]))
 const list=Object.keys(who).map(n=>`${work}/HSR${n.replace('-','-Body-')}.png`)
 execFileSync('python3',['-I','-c',`
import sys
from PIL import Image
f=sys.argv[2:];s=Image.new('RGBA',(4096,(len(f)+3)//4*1024),(90,90,90,255))
for i,p in enumerate(f):s.paste(Image.open(p),(i%4*1024,i//4*1024))
s.save(sys.argv[1],quality=84,method=4,exact=True)`,`public/crowd/posed-${book}.webp`,...list])
 console.log(book,people.length,'people',(at/1048576).toFixed(1)+' MB of shape')
}
console.log('faces on average',sum.map(n=>Math.round(n/made.size)).join(' '))
