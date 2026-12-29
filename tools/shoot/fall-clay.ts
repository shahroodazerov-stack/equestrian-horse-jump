// A whole pair in clay while it falls, without a browser: skin, tack, reins, mane, tail and rider, each picture after the last one as
// in the game, so that whatever swings has its way behind it.
//   npx tsx tools/shoot/fall-clay.ts OUT.png '{"land":202,"fence":2,"times":[0.2,0.6,1,2,3],"from":"side"}'
//   npx tsx tools/shoot/fall-clay.ts OUT.png '{"land":203,"seed":1,"horse":3,"version":37,"event":"Stumble","times":[-.1,.1,.3]}'
// The second is a ride in which it really happens (a name of content/ride-events.ts, nth for a later one), and the times count from there. rider, site, tall: as in scripted.ts.
// off: he comes off so many seconds after it, though in that ride he stayed on, and to: on which side. After its last tick he goes on by himself.
// fence: which one he falls at. near: metres from the bone `on`, or all of him. before: how many seconds before the first picture of the fall he is followed. from: side, off, front, above.
import {readFileSync,writeFileSync} from 'node:fs'
import {deflateSync} from 'node:zlib'
import * as T from 'three'
import {mare} from '../../tests/rig-canvas'
import {follow} from '../../web/horse/life'
import {lookOf} from '../../web/wardrobe'
import {pair} from '../../web/pair'
import {standOn} from '../../web/wild-relief'
import {Engine,setEngine} from '../../web/engine/engine'
import {setWorld} from '../../web/physics/module'
import {Happens as Told,St} from '../../content/ride-events'
import {newest} from '../../web/riding-core'
import {ridden} from './scripted'
const [out='fall.png',more='{}']=process.argv.slice(2)
const o={land:202,fence:2,times:[.1,.4,.7,1,1.4,2,3,4],from:'side',before:.8,rate:60,mane:'long',W:480,H:320,cols:4,fov:26,near:0,...JSON.parse(more)}
setWorld(new WebAssembly.Module(readFileSync('public/world.wasm')));if(!o.script)setEngine(new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm'))))
const version=o.version??newest(2),run=ridden({rider:o.rider??'good',seed:o.seed??1,...o.site===undefined?{land:o.land}:{site:o.site,tall:o.tall},horse:o.horse,most:o.most??(o.event?undefined:6000),version} as never),c=run.course
const real=o.event&&run.rec.events.filter((e:{type:number})=>e.type===(Told as Record<string,number>)[o.event])[o.nth??0]
if(o.event)console.log('at',real?.tick,run.rec.events.map((e:{type:number,tick:number})=>e.type+'@'+e.tick).slice(-8).join(' '),'ends',run.rec.ticks)
const at=real?real.tick+Math.round((o.times[0]-.05)*120):run.rec.events.filter((e:{type:number})=>e.type===3)[o.fence].tick+(o.late??14)
const own=lookOf(0),p=pair(await mare(false),0,c.mode,false,c,false,{...own,horse:{...own.horse,mane:o.mane,bonnet:'none'}} as never)
let s=run.s
// "off":0.3 is a ride in which he comes off so many seconds after it, though in that ride he stayed on.
const falls_=real&&o.off!==undefined?real.tick+Math.round(o.off*120):Infinity
function comes(){
 if(s[0]<falls_)return
 if(!run.rec.events.some((e:{type:number})=>e.type===Told.RiderFall)){(run.rec as {events:unknown[]}).events=[...run.rec.events.filter((e:{tick:number})=>e.tick<falls_),{type:Told.RiderFall,tick:falls_,side:o.to??1,approach:[s[1],s[2],s[3],s[4],s[33],0,1]}]}
 s=s.slice();s[St.Down]=(s[0]-falls_+1)/120;s[St.DownSide]=o.to??1
}
const pose=(t:number)=>{(p.way as {footed?:unknown}).footed=run.footing;follow(p.way,{events:run.rec.events,c,version,steps:run.rec.steps} as never,s,t);p.pose(s,t,0,run.sinceTouchdown(s),false,run.prepared,run.leanAt(),run.lookAt(),version,run.shoesAt());p.root.updateMatrixWorld(true)}
for(let t=at-Math.round(o.before*120);t<=at;t+=t<at-4?2:1){run.seek(t);s=run.s;comes();pose(t/120)}
if(!real){s=s.slice();const kept=run.rec.events;s[29]=5
;(run.rec as {events:unknown[]}).events=[...kept.filter((e:{tick:number})=>e.tick<=at),{type:14,tick:at,index:s[24],limb:3,value:0}]}
const {W,H,cols}=o,rows=Math.ceil(o.times.length/cols),img=new Uint8Array(W*cols*H*rows*3),cam=new T.PerspectiveCamera(o.fov,W/H,.1,100)
for(let i=0;i<img.length;i+=3)img.set([150,160,170],i)
const v=new T.Vector3(),a=v.clone(),b=v.clone(),q=v.clone(),sun=new T.Vector3(.25,.8,.55).normalize()
const paint:[RegExp,number[]][]=[[/Thalia|whisk/,[215,170,130]],[/Tack|Leather|^$/,[120,75,50]],[/Rein/,[40,40,45]],[/Rider|sleeve/,[95,120,175]],[/plaits|wisps/,[70,50,40]],[/Tail/,[60,45,40]]]
let clock=at/120,done=0,tick=at
const shoot=(k:number)=>{
 const X=k%cols*W,Y=Math.floor(k/cols)*H,deep=new Float32Array(W*H).fill(1e9)
 const spots={Nape:[.95,1.8,0],Poll:[1.2,1.8,0],Pelvis:[-.8,1.5,0],Spine:[0,1.3,0],Rider:[.15,2.0,0]} as Record<string,number[]>,on=o.on??'Nape',mid=o.near?new T.Vector3(...spots[on]).applyMatrix4(p.horse.skeleton.getBoneByName(on==='Rider'?'Spine':on)!.matrix).applyMatrix4(p.root.matrixWorld):new T.Box3().setFromPoints([p.root.localToWorld(v.set(0,1.0,0)).clone()]).getCenter(new T.Vector3()),yaw=p.root.rotation.y,r=o.near||9
 const ground=standOn(c,mid.x,-mid.z);if(!o.near)mid.y=ground+.95
 const dir=({side:[.05,.12,1],off:[.05,.12,-1],front:[1,.18,.1],behind:[-1,.18,.1],above:[.02,1,.1],quarter:[.6,.4,.7],low:[.5,.03,.9]} as Record<string,number[]>)[o.from]
 cam.position.copy(v.set(dir[0],dir[1],dir[2]).normalize().multiplyScalar(r).applyAxisAngle(T.Object3D.DEFAULT_UP,yaw).add(mid));cam.position.y=Math.max(cam.position.y,standOn(c,cam.position.x,-cam.position.z)+.15);cam.lookAt(mid);cam.updateMatrixWorld();cam.updateProjectionMatrix()
 const dot=(x:number,y:number,z:number,c0:number,c1:number,c2:number)=>{if(x<0||y<0||x>=W||y>=H||deep[y*W+x]<=z)return;deep[y*W+x]=z;const i=((Y+y)*W*cols+X+x)*3;img[i]=c0;img[i+1]=c1;img[i+2]=c2}
 const see=(p:T.Vector3)=>{const z=-a.copy(p).applyMatrix4(cam.matrixWorldInverse).z;p.project(cam);return [(p.x+1)/2*W,(1-p.y)/2*H,z] as const}
 p.root.traverse(m=>{
  const e=m as T.SkinnedMesh;if(!e.geometry)return;for(let o:T.Object3D|null=m;o;o=o.parent)if(o.userData.saddle)return
  if(e.userData.curves){
   if(!e.visible)return
   const locks=e.parent!.getObjectByName('Mane locks') as T.Mesh|undefined
   lines(e.userData.curves as Float32Array,e.name.startsWith('Tail')?44:2*((locks!.geometry.userData.blocks as number[][])[0][1]/6+1),e.matrixWorld);return
  }
  if(!e.visible||!e.geometry.index||/depth|ends|Short|single|strands|locks|eye|Mouth/.test(e.name)||e.name==='Tail')return
  const g=e.geometry,n=g.attributes.position.count,index=g.index!.array,end=Math.min(index.length,g.drawRange.start+g.drawRange.count),at=new Float32Array(3*n),seen=new Float32Array(3*n),up=new Float32Array(3*n),col=paint.find(([r])=>r.test(e.name))?.[1]??[160,160,160]
  if(e.isSkinnedMesh)e.skeleton.update()
  for(let i=0;i<n;i++){if(e.isSkinnedMesh)e.getVertexPosition(i,v);else v.fromBufferAttribute(g.attributes.position,i);v.applyMatrix4(e.matrixWorld).toArray(at,3*i);seen.set(see(v),3*i)}
  for(let i=g.drawRange.start;i<end;i+=3){const l=[index[i]*3,index[i+1]*3,index[i+2]*3];v.fromArray(at,l[0]);q.crossVectors(a.fromArray(at,l[1]).sub(v),b.fromArray(at,l[2]).sub(v));for(const j of l){up[j]+=q.x;up[j+1]+=q.y;up[j+2]+=q.z}}
  for(let i=0;i<up.length;i+=3)v.fromArray(up,i).normalize().toArray(up,i)
  for(let i=g.drawRange.start;i<end;i+=3){
   const p0=index[i]*3,p1=index[i+1]*3,p2=index[i+2]*3,x0=seen[p0],y0=seen[p0+1],x1=seen[p1],y1=seen[p1+1],x2=seen[p2],y2=seen[p2+1],area=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0);if(Math.abs(area)<1e-9)continue
   for(let y=Math.max(0,Math.ceil(Math.min(y0,y1,y2)));y<=Math.min(H-1,Math.max(y0,y1,y2));y++)for(let x=Math.max(0,Math.ceil(Math.min(x0,x1,x2)));x<=Math.min(W-1,Math.max(x0,x1,x2));x++){
    const w0=((x1-x)*(y2-y)-(x2-x)*(y1-y))/area,w1=((x2-x)*(y0-y)-(x0-x)*(y2-y))/area,w2=1-w0-w1;if(w0<0||w1<0||w2<0)continue
    const l=.3+.7*Math.max(0,(up[p0]*w0+up[p1]*w1+up[p2]*w2)*sun.x+(up[p0+1]*w0+up[p1+1]*w1+up[p2+1]*w2)*sun.y+(up[p0+2]*w0+up[p1+2]*w1+up[p2+2]*w2)*sun.z)
    dot(x,y,w0*seen[p0+2]+w1*seen[p1+2]+w2*seen[p2+2],col[0]*l,col[1]*l,col[2]*l)
   }
  }
 })
 function lines(d:Float32Array,wide:number,world:T.Matrix4){
  const n=wide/2;let low=9,under=0,all=0
  for(let r=0;r<d.length/4/wide;r++){
   let was:readonly [number,number,number]|undefined
   for(let j=0;j<n;j++){
    const i=4*(r*wide+j);v.set(d[i],d[i+1],d[i+2]).applyMatrix4(world);const h=v.y-standOn(c,v.x,-v.z);low=Math.min(low,h);all++;if(h<0)under++
    const is=see(v);if(was){const n=Math.ceil(Math.hypot(is[0]-was[0],is[1]-was[1]))+1;if(n<400)for(let k=0;k<=n;k++){const f=k/n,sh=r%7*5;for(const w of [0,1])dot(Math.round(was[0]+(is[0]-was[0])*f)+w,Math.round(was[1]+(is[1]-was[1])*f),was[2]+(is[2]-was[2])*f-.01,60+sh,45+sh,38+sh)}}
    was=is
   }
  }
  if(o.says)console.log(o.times[k],n+' joints','lowest',low.toFixed(3),'under',(100*under/all).toFixed(1)+'%')
 }
 // The ground, a line every half metre.
 for(let i=-8;i<=8;i++)for(let k=-400;k<=400;k++)for(const [x,z] of [[i/2,k/100],[k/100,i/2]]){v.set(Math.round(mid.x)+x,0,Math.round(mid.z)+z);v.y=standOn(c,v.x,-v.z);const [px,py,pz]=see(v);dot(Math.round(px),Math.round(py),pz,70,105,60)}
}
for(const [k,t] of o.times.entries()){if(real)for(let to=real.tick+Math.round(t*120);tick<to;){tick+=o.step??2;const on=Math.min(tick,run.rec.ticks);if(run.s[0]!==on)run.seek(on);s=run.s;comes();pose(tick/120)}else for(;done<Math.round(t*o.rate);done++)clock+=1/o.rate,pose(clock);shoot(k)}
const crc=(d:Uint8Array)=>{let h=-1;for(const x of d){h^=x;for(let i=0;i<8;i++)h=h>>>1^(h&1?0xedb88320:0)}return (h^-1)>>>0}
const part=(name:string,data:Buffer)=>{const body=Buffer.concat([Buffer.from(name),data]),size=Buffer.alloc(4),sum=Buffer.alloc(4);size.writeUInt32BE(data.length);sum.writeUInt32BE(crc(body));return Buffer.concat([size,body,sum])}
const top=Buffer.alloc(13);top.writeUInt32BE(W*cols,0);top.writeUInt32BE(H*rows,4);top.set([8,2,0,0,0],8)
const lines_=Buffer.alloc((W*cols*3+1)*H*rows);for(let y=0;y<H*rows;y++)lines_.set(img.subarray(y*W*cols*3,(y+1)*W*cols*3),y*(W*cols*3+1)+1)
writeFileSync(out,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),part('IHDR',top),part('IDAT',deflateSync(lines_)),part('IEND',Buffer.alloc(0))]))
