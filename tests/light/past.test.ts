// The lenses beside him (Trackside and Grandstand) in Rome, over whole rounds: how long a tree, a wing or a rail that he
// passes stands between the lens and two of chest, head and rider, or right around the lens. The fences and all that is
// planted are the triangles that are drawn. The way past them is planned in web/view/flank.ts.
//   npx tsx tests/light/past.test.ts 5 0   Paris, its first course
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {backlot} from '../rig-canvas'
import {coursesAt,visit,stops} from '../../content/circuit'
import type {Course} from '../../content/courses'
import {packAssists} from '../../content/ride-events'
import {neutral} from '../../content/horse'
import {survey} from '../../web/show/ground'
import {Run} from '../../web/run'
import {coreFile,newest} from '../../web/riding-core'
import {obstacle} from '../../web/venue'
import {withDetail} from '../../web/mesh'
import {cameraman,type Take} from '../../web/view/cameras'
import {build,seenAt,wayPast} from '../../web/view/flank'
import {Rider,skills} from '../../tools/riding/players'
import {ringLot} from '../../web/arena/planters-lot'
const pen=new Proxy({},{get:(_,k)=>k==='measureText'?()=>({width:10}):k==='createImageData'||k==='getImageData'?(w:number,h:number)=>({data:new Uint8ClampedArray(4*(w||1)*(h||1))}):()=>({addColorStop(){}}),set:()=>true})
;(globalThis as unknown as {document:unknown}).document??={createElement:()=>({getContext:()=>pen,width:1,height:1})}
const {borders}=await import('../../web/borders'),{dressRing}=await import('../../web/arena/ring-dress')
await backlot()
const wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(newest(0)))),V=T.Vector3
// A cube of twenty centimetres is full where a triangle passes through it. The poles that he jumps count for nothing.
function solids(course:Course){
 const sc=new T.Scene(),enamel=new T.MeshStandardMaterial();withDetail(true,()=>course.g.forEach((g,i)=>{obstacle(sc,course,g,i,true,undefined,enamel)}))
 borders(sc,course,false);dressRing(sc,course,false);survey(course,sc)
 const lot=ringLot(sc),bed=new T.Group();bed.name='Flower border';sc.add(bed)
 if(lot)for(const k of [lot.craft,lot.leaves]){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(k.pos,3));g.setIndex(k.idx);bed.add(new T.Mesh(g))}
 const t=performance.now();build(sc,course);const way=wayPast(course),took=performance.now()-t
 const all=new Map<number,number>(),a=new V(),b=new V(),c=new V(),p=new V(),key=(x:number,z:number)=>Math.floor((x+80)*5)*65536+Math.floor((z+150)*5)
 const put=()=>{if(p.y<.35||p.y>6.3)return;const k=key(p.x,p.z);all.set(k,(all.get(k)??0)|1<<Math.floor(p.y*5))}
 for(const o of sc.children)if(o.userData.fence||o.name==='Flower border')for(const part of o.children)if(!part.userData.jumpingPole)part.traverse(m=>{
  if(!(m instanceof T.Mesh)||m instanceof T.InstancedMesh)return
  m.updateWorldMatrix(true,false);const at=m.geometry.attributes.position,index=m.geometry.index,n=index?.count??at.count,q=(i:number)=>index?index.getX(i):i
  for(let i=0;i<n;i+=3){
   a.fromBufferAttribute(at,q(i)).applyMatrix4(m.matrixWorld);b.fromBufferAttribute(at,q(i+1)).applyMatrix4(m.matrixWorld);c.fromBufferAttribute(at,q(i+2)).applyMatrix4(m.matrixWorld)
   const k=Math.min(60,Math.ceil(Math.max(a.distanceTo(b),b.distanceTo(c),c.distanceTo(a))*6))||1
   for(let u=0;u<=k;u++)for(let v=0;u+v<=k;v++){p.copy(a).multiplyScalar(1-(u+v)/k).addScaledVector(b,u/k).addScaledVector(c,v/k);put()}
  }
 })
 return {way,took,full:(x:number,y:number,z:number)=>y>.35&&y<6.3&&((all.get(key(x,z))??0)>>>Math.floor(y*5)&1)>0}
}
const [,,site,track]=process.argv
for(const [at,plan] of site?[[+site,+(track??0)]]:[[4,0],[4,1],[4,2]]){
 const course=visit(coursesAt(at)[plan],at,0,stops[at].sand,false,false),{way,took,full}=solids(course),skill=skills.near
 assert(way,'the way is planned before the round')
 const run=new Run(wasm,course,0,packAssists(skill.help),0,3,undefined,{version:newest(0),mount:neutral}),man=new Rider(course,skill,7)
 const lenses=([['Trackside',3],['Grandstand',7]] as const).map(([name,cam])=>({name,cam,crew:cameraman(new T.PerspectiveCamera(47,16/9,.05,2000),()=>({blur:1,shake:.6,speed:1,depth:1,side:0})),hidden:0,run:0,most:0,when:0,leaves:0,through:0,longest:0,near:99,wide:0}))
 while(!run.finished&&run.s[0]<120*course.limit*1.8){
  run.step(man.ride(run.s));const s=run.s,dx=Math.sin(s[3]),dz=-Math.cos(s[3])
  for(const l of lenses){
   const {pos:p,fov}=l.crew.frame(course,undefined as any,{s,dt:1/120,time:s[0]/120,cam:l.cam,comfort:false,dist:6.1,fov:47,bottomInset:0,touchdown:run.sinceTouchdown(),hindLens:false,turn:s[32],look:{head:0,eye:0}} as Take)
   l.near=Math.min(l.near,Math.hypot(p.x-s[1],p.z+s[2]));l.wide=Math.max(l.wide,fov);if(s[0]%6)continue
   const gone=seenAt.filter(([a,h])=>{const x=s[1]+dx*a-p.x,y=s[33]+s[17]+h-p.y,z=-s[2]+dz*a-p.z,far=Math.hypot(x,y,z);for(let k=0;k<far-.7;k+=.1)if(full(p.x+x*k/far,p.y+y*k/far,p.z+z*k/far))return true;return false}).length>1
   l.run=gone?l.run+.05:0;if(gone)l.hidden+=.05;if(l.run>l.most){l.most=l.run;l.when=s[0]}
   const inside=[-.35,0,.35].some(a=>[-.3,0,.3].some(b=>[-.35,0,.35].some(c=>full(p.x+a,p.y+b,p.z+c))));l.through=inside?l.through+.05:0;if(inside)l.leaves+=.05;l.longest=Math.max(l.longest,l.through)
  }
 }
 for(const l of lenses){
  console.log(`${stops[at].city} ${plan}, ${l.name}: hidden ${l.hidden.toFixed(2)} s of the round, at most ${l.most.toFixed(2)} at ${l.when}; something within a foot of the lens ${l.leaves.toFixed(2)} s, at most ${l.longest.toFixed(2)}; ${l.near.toFixed(1)} m near, lens ${l.wide.toFixed(0)} degrees, plan ${took.toFixed(0)} ms`)
  assert(l.most<=.5+1e-6&&l.hidden<1.5,`${l.name}: he is hidden for ${l.most.toFixed(2)} s at ${l.when}`);assert(l.longest<.75,l.name+': it goes through a tree');assert(l.near>3.1&&l.wide<56,l.name+': the lens keeps its distance')
 }
}
console.log('past: ok')
