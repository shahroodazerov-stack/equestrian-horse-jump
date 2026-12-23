// The horse as a clay model, drawn without a browser: a sheet in two seconds and no
// render lock. For judging a pose while working on it; what counts is stride.mjs.
//   npx tsx tools/shoot/clay.ts OUT.png jump side
//   npx tsx tools/shoot/clay.ts OUT.png canter behind '{"style":2,"times":[0,0.1,0.2]}'
// What: walk, trot, canter, jump. Where from: side, behind, top. The rest as JSON:
// times in seconds, form {"deep":1}, style 0 to 5, turn -1 to 1, cols, W, H. The rider
// is drawn as sticks along the joints, the front rail as a blue post.
import {readFileSync,writeFileSync} from 'node:fs'
import {deflateSync} from 'node:zlib'
import * as T from 'three'
import {mare} from '../../tests/rig-canvas'
import {Run} from '../../web/run'
import {schooling} from '../../content/courses'
import {styles} from '../../web/horse/style-table'
import {good} from '../../web/horse/jump-form'

const {pair}=await import('../../web/pair')
const [out='clay.png',what='jump',from='side',more='{}']=process.argv.slice(2),o=JSON.parse(more)
const actor=pair(await mare(false),0,0,true,schooling)
actor.way.form={...good,...o.form};if(o.style!==undefined)actor.way.manner=styles[o.style]
const ride=JSON.parse(readFileSync('public/rounds.json','utf8')).find((r:{id:string})=>r.id==='balanced');ride.c=schooling;ride.version=14
const run=new Run(new WebAssembly.Module(readFileSync('public/ride.wasm')),schooling,0,ride.help,0,0,ride)
// Where the first steady stride of each gait begins in this ride, and how long it is.
const [begin,long]=({jump:[781,0],trot:[230,87],canter:[432,75],walk:[20,100]} as Record<string,[number,number]>)[what]
const times:number[]=o.times??(what==='jump'?[-.17,-.08,.01,.06,.11,.21,.38,.55,.72,.87,1.01,1.14]:Array.from({length:12},(_,i)=>i*long/1440))
const W=o.W??420,H=o.H??300,cols=o.cols??4,rows=Math.ceil(times.length/cols),img=new Uint8Array(W*cols*H*rows*3).fill(120)
const cam=new T.PerspectiveCamera(from==='side'?27:24,W/H,.1,100)
if(from==='side'){cam.position.set(.12,1.35,9);cam.lookAt(.12,1.35,0)}
else if(from==='behind'){cam.position.set(-6.2,1.9,.2);cam.lookAt(0,1.05,0)}
else{cam.position.set(-.2,8,0);cam.up.set(1,0,0);cam.lookAt(-.2,0,0)}
cam.updateMatrixWorld();cam.updateProjectionMatrix()
const g=actor.horse.geometry,n=g.attributes.position.count,index=g.index!.array,end=Math.min(index.length,g.drawRange.count)
const at=new Float32Array(n*3),seen=new Float32Array(n*3),up=new Float32Array(n*3),v=new T.Vector3(),a=v.clone(),b=v.clone(),c=v.clone()
const sun=new T.Vector3(from==='behind'?-.6:.25,.75,from==='behind'?.35:.6).normalize()
times.forEach((t,k)=>{
 run.seek(Math.round(begin+t*120));const s=run.s,X=k%cols*W,Y=Math.floor(k/cols)*H,near=new Float32Array(W*H).fill(1e9)
 actor.pose(s,s[0]/120,0,run.landingAt(s),false,run.prepared,o.turn??run.leanAt(s),run.lookAt(),run.rec.version,run.shoesAt())
 actor.root.position.set(0,0,0);actor.root.rotation.set(0,0,0);actor.root.updateMatrixWorld(true)
 const dot=(x:number,y:number,z:number,r:number,gr:number,bl:number)=>{if(x<0||y<0||x>=W||y>=H||near[y*W+x]<=z)return;near[y*W+x]=z;const i=((Y+y)*W*cols+X+x)*3;img[i]=r;img[i+1]=gr;img[i+2]=bl}
 for(let i=0;i<n;i++){actor.horse.getVertexPosition(i,v).toArray(at,3*i);const z=-a.copy(v).applyMatrix4(cam.matrixWorldInverse).z;v.project(cam);seen[3*i]=(v.x+1)/2*W;seen[3*i+1]=(1-v.y)/2*H;seen[3*i+2]=z}
 up.fill(0)
 for(let i=0;i<end;i+=3){
  const [p,q,r]=[index[i]*3,index[i+1]*3,index[i+2]*3];v.fromArray(at,p);c.crossVectors(a.fromArray(at,q).sub(v),b.fromArray(at,r).sub(v))
  for(const j of [p,q,r]){up[j]+=c.x;up[j+1]+=c.y;up[j+2]+=c.z}
 }
 for(let i=0;i<end;i+=3){
  const [p,q,r]=[index[i]*3,index[i+1]*3,index[i+2]*3],[x0,y0,x1,y1,x2,y2]=[seen[p],seen[p+1],seen[q],seen[q+1],seen[r],seen[r+1]],area=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0)
  if(Math.abs(area)<1e-9)continue
  for(let y=Math.max(0,Math.floor(Math.min(y0,y1,y2)));y<=Math.min(H-1,Math.ceil(Math.max(y0,y1,y2)));y++)for(let x=Math.max(0,Math.floor(Math.min(x0,x1,x2)));x<=Math.min(W-1,Math.ceil(Math.max(x0,x1,x2)));x++){
   const w0=((x1-x)*(y2-y)-(x2-x)*(y1-y))/area,w1=((x2-x)*(y0-y)-(x0-x)*(y2-y))/area,w2=1-w0-w1;if(w0<0||w1<0||w2<0)continue
   const l=.25+.75*Math.max(0,v.set(0,0,0).addScaledVector(a.fromArray(up,p),w0).addScaledVector(b.fromArray(up,q),w1).addScaledVector(c.fromArray(up,r),w2).normalize().dot(sun))
   dot(x,y,w0*seen[p+2]+w1*seen[q+2]+w2*seen[r+2],235*l,190*l,150*l)
  }
 }
 const stick=(p:T.Vector3,q:T.Vector3,thick:number,[r,gr,bl]:number[])=>{
  for(let u=0;u<=1;u+=.01){
   v.lerpVectors(p,q,u);const z=-a.copy(v).applyMatrix4(cam.matrixWorldInverse).z;v.project(cam)
   const x=Math.round((v.x+1)/2*W),y=Math.round((1-v.y)/2*H),e=Math.max(1,Math.round(thick*H/(2*z*Math.tan(cam.fov*Math.PI/360))))
   for(let j=-e;j<=e;j++)for(let i=-e;i<=e;i++)if(i*i+j*j<=e*e)dot(x+i,y+j,z,r,gr,bl)
  }
 }
 const coat=[40,50,110],white=[230,230,225]
 stick(actor.torso.position,actor.face.position,.10,coat)
 for(const l of actor.limbs){stick(l.thigh.position,l.shin.position,.07,white);stick(l.shin.position,l.shoe.position,.05,[20,20,20]);stick(l.arm.position,l.sleeve.position,.04,coat);stick(l.sleeve.position,l.hand.position,.035,coat)}
 if(from!=='top')stick(new T.Vector3(-3,0,0),new T.Vector3(3,0,0),.004,[60,90,50])
 if(what==='jump'&&from==='side')for(const f of [schooling.g[s[46]],schooling.g[s[24]]])if(f?.k){
  const x=Math.sin(s[3])*(f.p[0]-s[1])+Math.cos(s[3])*(f.p[1]-s[2]);if(Math.abs(x)<3)stick(new T.Vector3(x,0,1.2),new T.Vector3(x,f.h,1.2),.03,[40,80,200])
 }
})
// A PNG by hand: one filter byte of nought before every line.
const crc=(d:Uint8Array)=>{let h=-1;for(const x of d){h^=x;for(let i=0;i<8;i++)h=h>>>1^(h&1?0xedb88320:0)}return (h^-1)>>>0}
const part=(name:string,data:Buffer)=>{const body=Buffer.concat([Buffer.from(name),data]),size=Buffer.alloc(4),sum=Buffer.alloc(4);size.writeUInt32BE(data.length);sum.writeUInt32BE(crc(body));return Buffer.concat([size,body,sum])}
const head=Buffer.alloc(13);head.writeUInt32BE(W*cols,0);head.writeUInt32BE(H*rows,4);head.set([8,2,0,0,0],8)
const lines=Buffer.alloc((W*cols*3+1)*H*rows);for(let y=0;y<H*rows;y++)lines.set(img.subarray(y*W*cols*3,(y+1)*W*cols*3),y*(W*cols*3+1)+1)
writeFileSync(out,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),part('IHDR',head),part('IDAT',deflateSync(lines)),part('IEND',Buffer.alloc(0))]))
console.log(out)
