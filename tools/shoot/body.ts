// The horse of engine/horse with the skin of the game on, as a clay model and without a browser. For looking at how he goes.
//   npx tsx tools/shoot/body.ts OUT.png '{"way":[[0,"Canter",5.6,0]],"times":[2,2.1,2.2],"from":"side"}'
// way: from which second on which gait, how fast, and how much he turns. fences: [second, metres]. knock: [second, leg, x, y, z] in N s.
// block: [second, metres in front of him, high, deep]: a fixed fence that he hits there, and from then on he falls.
// from: side, behind, quarter, front. every: with `at` and `many` instead of times. wasm: another engine.
import {readFileSync,writeFileSync} from 'node:fs'
import {deflateSync} from 'node:zlib'
import * as T from 'three'
import {mare} from '../../tests/rig-canvas'
import {Engine} from '../../web/engine/engine'
import {Horse,Gaits} from '../../web/engine/horse'
import {articulate} from '../../web/anatomy'
import {fit} from '../../web/fit'
import {supple} from '../../web/horse/rig-bend'
import {elbows} from '../../web/jump/elbow'
const [out='body.png',more='{}']=process.argv.slice(2)
const o={way:[[0,'Canter',5.6,0]],from:'side',at:2,every:.05,many:12,W:360,H:260,cols:4,...JSON.parse(more)} as {
 way:[number,keyof typeof Gaits,number,number][],from:string,at:number,every:number,many:number,times?:number[],W:number,H:number,cols:number,fences?:[number,number][],knock?:number[][],tips?:number,block?:[number,number,number,number],wasm?:string,seat?:number,says?:boolean}
const times=o.times??Array.from({length:o.many},(_,i)=>o.at+i*o.every)
const model=await mare(false),skin=model.getObjectByName('Thalia') as T.SkinnedMesh,flesh=articulate(skin.skeleton,fit)
supple(skin);elbows(skin)
const e=new Engine(new WebAssembly.Module(readFileSync(o.wasm??'engine/out/wasm/engine.wasm'))),he=new Horse(e)
const now=(t:number)=>o.way.filter(w=>w[0]<=t).at(-1)!
let yaw=0,speed=o.way[0][2],turn=o.way[0][3]
const ask=(t:number)=>{const w=now(t);speed+=Math.max(-3.5/120,Math.min(2.5/120,w[2]-speed));turn+=Math.max(-1/120,Math.min(1/120,w[3]-turn));yaw+=turn/120
 he.ask({gait:Gaits[w[1]],speed,turn,yaw,run:w[1]==='Gallop'?Math.min(1,Math.max(0,(speed-7)/6)):0,seat:o.seat??-1,high:0,ahead:0})
 for(const [at,high] of o.fences??[])if(t>at&&t<at+.6)he.ask({high,ahead:.01})
 for(const [at,leg,x,y,z] of o.knock??[])if(Math.abs(t-at)<.004)he.knock(leg,x,y,z)}
ask(0);yaw=0;he.ask({yaw:0,seat:o.seat??-1});he.enter(0,0)
const {W,H,cols}=o,rows=Math.ceil(times.length/cols),img=new Uint8Array(W*cols*H*rows*3).fill(120)
const cam=new T.PerspectiveCamera(o.from==='side'?25:24,W/H,.1,100)
if(o.from==='side'){cam.position.set(.12,1.35,9);cam.lookAt(.12,1.2,0)}
else if(o.from==='behind'){cam.position.set(-7.4,2.4,.2);cam.lookAt(0,1.22,0)}
else if(o.from==='front'){cam.position.set(7.4,1.9,.2);cam.lookAt(0,1.15,0)}
else{cam.position.set(4.9,2.2,4.5);cam.lookAt(.05,1.2,0)}
cam.updateMatrixWorld();cam.updateProjectionMatrix()
const g=skin.geometry,n=g.attributes.position.count,index=g.index!.array,end=Math.min(index.length,g.drawRange.count)
const at=new Float32Array(n*3),seen=new Float32Array(n*3),up=new Float32Array(n*3),v=new T.Vector3(),a=v.clone(),b=v.clone(),c=v.clone(),sun=new T.Vector3(.25,.75,.6).normalize()
let tick=0,start:[number,number]|undefined
const far0=(far:number)=>far+(start![0]-he.x)*Math.sin(he.yaw)-(start![1]-he.z)*Math.cos(he.yaw)
times.forEach((t,k)=>{
 for(;tick<Math.round(t*120);tick++){
  ask(tick/120)
  if(o.block&&tick===Math.round(o.block[0]*120)){
   const [,far,high,deep]=o.block,q=he.tells;he.show(0);he.draw(he,true);he.show(1);he.draw(he);start=[he.x,he.z]
   he.block(he.x+Math.sin(he.yaw)*far,high/2,he.z-Math.cos(he.yaw)*far,he.yaw,1.8,high/2,deep/2);he.take(1/120,q.goes[0],q.goes[1],q.goes[2],o.tips??1.2)
  }
  he.step()
 }
 he.show()
 if(o.says){const q=he.tells;console.log(t.toFixed(2),'v',Math.hypot(q.goes[0],q.goes[2]).toFixed(1),'down',q.down,'off',q.off.toFixed(2),q.hoof.map(h=>h.y.toFixed(2)+':'+h.load.toFixed(0)).join(' '))}
 flesh(he.trunk,he.hips,he.neck,he.head,he.limbs,he.shoulders,{breath:0,jaw:.02,flare:0,blink:0,ears:[new T.Euler(),new T.Euler()]})
 model.updateMatrixWorld(true);skin.skeleton.update()
 const X=k%cols*W,Y=Math.floor(k/cols)*H,near=new Float32Array(W*H).fill(1e9)
 const dot=(x:number,y:number,z:number,q:number[])=>{if(x<0||y<0||x>=W||y>=H||near[y*W+x]<=z)return;near[y*W+x]=z;img.set(q,((Y+y)*W*cols+X+x)*3)}
 for(let i=0;i<n;i++){skin.getVertexPosition(i,v).toArray(at,3*i);const z=-a.copy(v).applyMatrix4(cam.matrixWorldInverse).z;v.project(cam);seen.set([(v.x+1)/2*W,(1-v.y)/2*H,z],3*i)}
 up.fill(0)
 for(let i=0;i<end;i+=3){
  const l=[index[i]*3,index[i+1]*3,index[i+2]*3];v.fromArray(at,l[0]);c.crossVectors(a.fromArray(at,l[1]).sub(v),b.fromArray(at,l[2]).sub(v))
  for(const j of l){up[j]+=c.x;up[j+1]+=c.y;up[j+2]+=c.z}
 }
 for(let i=0;i<end;i+=3){
  const [p,q,r]=[index[i]*3,index[i+1]*3,index[i+2]*3],[x0,y0,x1,y1,x2,y2]=[seen[p],seen[p+1],seen[q],seen[q+1],seen[r],seen[r+1]],area=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0)
  if(Math.abs(area)<1e-9)continue
  for(let y=Math.max(0,Math.floor(Math.min(y0,y1,y2)));y<=Math.min(H-1,Math.max(y0,y1,y2));y++)for(let x=Math.max(0,Math.floor(Math.min(x0,x1,x2)));x<=Math.min(W-1,Math.max(x0,x1,x2));x++){
   const w0=((x1-x)*(y2-y)-(x2-x)*(y1-y))/area,w1=((x2-x)*(y0-y)-(x0-x)*(y2-y))/area,w2=1-w0-w1;if(w0<0||w1<0||w2<0)continue
   const l=.25+.75*Math.max(0,v.set(0,0,0).addScaledVector(a.fromArray(up,p),w0).addScaledVector(b.fromArray(up,q),w1).addScaledVector(c.fromArray(up,r),w2).normalize().dot(sun))
   dot(x,y,w0*seen[p+2]+w1*seen[q+2]+w2*seen[r+2],[235*l,190*l,150*l])
  }
 }
 if(o.block&&t>=o.block[0]){const [,far,high,deep]=o.block;for(let u=-.5;u<=.5;u+=.01)for(const [x,y] of [[far0(far)+u*deep,high],[far0(far)-deep/2,(u+.5)*high],[far0(far)+deep/2,(u+.5)*high]]){v.set(x,y,0).project(cam);dot(Math.round((v.x+1)/2*W),Math.round((1-v.y)/2*H),o.from==='side'?0:50,[70,55,40])}}
 // The ground, with a mark every metre of the world, so that a hoof that slides shows.
 for(let x=-3;x<3;x+=.01){
  v.set(x,0,0).project(cam);const px=Math.round((v.x+1)/2*W),py=Math.round((1-v.y)/2*H);dot(px,py,50,[60,90,50])
  const along=x+Math.sin(he.yaw)*he.x-Math.cos(he.yaw)*he.z;if(Math.abs(along-Math.round(along))<.012)for(let d=0;d<8;d++)dot(px,py+d,50,[30,40,30])
 }
})
const crc=(d:Uint8Array)=>{let h=-1;for(const x of d){h^=x;for(let i=0;i<8;i++)h=h>>>1^(h&1?0xedb88320:0)}return (h^-1)>>>0}
const part=(name:string,data:Buffer)=>{const body=Buffer.concat([Buffer.from(name),data]),size=Buffer.alloc(4),sum=Buffer.alloc(4);size.writeUInt32BE(data.length);sum.writeUInt32BE(crc(body));return Buffer.concat([size,body,sum])}
const top=Buffer.alloc(13);top.writeUInt32BE(W*cols,0);top.writeUInt32BE(H*rows,4);top.set([8,2,0,0,0],8)
const lines=Buffer.alloc((W*cols*3+1)*H*rows);for(let y=0;y<H*rows;y++)lines.set(img.subarray(y*W*cols*3,(y+1)*W*cols*3),y*(W*cols*3+1)+1)
writeFileSync(out,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),part('IHDR',top),part('IDAT',deflateSync(lines)),part('IEND',Buffer.alloc(0))]))
console.log(out)
