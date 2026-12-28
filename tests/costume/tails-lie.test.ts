// The tails of the dressage coat lie on the back of the horse and not in it, at every tick of halt, walk, trot
// and canter. In the trot the hem comes up by a hand's width in every stride and falls back.
//   npx tsx tests/costume/tails-lie.test.ts     WHO=1 for another rider, ENGINE=1 by their own weight
import assert from 'node:assert/strict'
import {Vector3,type SkinnedMesh} from 'three'
import {ride} from '../people/seat-kit'
import {pieces} from '../../web/people/suit'
import {loadRider} from '../../web/rider'
import {readFileSync} from 'node:fs'
import {Engine,setEngine} from '../../web/engine/engine'
if(process.env.ENGINE)setEngine(new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm'))))
const who=+(process.env.WHO??0),nx=60,nz=50,X0=-1.15,Z0=-.5,cell=.02
await loadRider(who)
for(const gait of ['halt','walk','trot','canter'] as const){
 const r=await ride(who,gait,true,1),{person,horse,root}=r.actor;let suit!:SkinnedMesh
 person.root.traverse(o=>{if(o.name==='Rider suit')suit=o as SkinnedMesh})
 const rest=suit.geometry.attributes._rest,tails:number[]=[];for(let i=0;i<rest.count;i++)if(pieces[Math.round(rest.getW(i)*32.767)]==='tails'&&rest.getY(i)*2>.4)tails.push(i)
 const skin=horse.geometry.attributes.position,ix=horse.geometry.index!.array,faces:number[]=[],at=new Map<number,Vector3>()
 for(let i=0;i<ix.length;i+=3){const f=[ix[i],ix[i+1],ix[i+2]];if(f.every(v=>skin.getX(v)<-.15&&skin.getY(v)>1.3)){faces.push(...f);for(const v of f)if(!at.has(v))at.set(v,new Vector3())}}
 // How high the back of the horse is, seen from above, in a grid of 2 cm.
 const back=new Float32Array(nx*nz),p=new Vector3(),hems:number[]=[];let n=0,sunk=0,all=0
 r.each(()=>{
  if(n++%5)return
  root.updateMatrixWorld(true);suit.skeleton.update();horse.skeleton.update();back.fill(-9);const inverse=root.matrixWorld.clone().invert()
  for(const [v,q] of at){horse.getVertexPosition(v,q);q.applyMatrix4(horse.matrixWorld).applyMatrix4(inverse);q.set((q.x-X0)/cell,q.y,(q.z-Z0)/cell)}
  for(let i=0;i<faces.length;i+=3){
   const [a,b,c]=[at.get(faces[i])!,at.get(faces[i+1])!,at.get(faces[i+2])!],area=(b.x-a.x)*(c.z-a.z)-(c.x-a.x)*(b.z-a.z);if(Math.abs(area)<1e-9)continue
   for(let v=Math.max(0,Math.ceil(Math.min(a.z,b.z,c.z)));v<=Math.min(nz-1,Math.max(a.z,b.z,c.z));v++)for(let u=Math.max(0,Math.ceil(Math.min(a.x,b.x,c.x)));u<=Math.min(nx-1,Math.max(a.x,b.x,c.x));u++){
    const s=((u-a.x)*(c.z-a.z)-(c.x-a.x)*(v-a.z))/area,t=((b.x-a.x)*(v-a.z)-(u-a.x)*(b.z-a.z))/area
    if(s>-1e-5&&t>-1e-5&&s+t<1.00001)back[v*nx+u]=Math.max(back[v*nx+u],a.y*(1-s-t)+b.y*s+c.y*t)
   }
  }
  let hem=0,k=0
  for(const i of tails){
   suit.getVertexPosition(i,p);p.applyMatrix4(suit.matrixWorld).applyMatrix4(inverse)
   const u=(p.x-X0)/cell,v=(p.z-Z0)/cell,a=Math.floor(u),b=Math.floor(v);if(a<0||b<0||a>=nx-1||b>=nz-1)continue
   const h=[back[b*nx+a],back[b*nx+a+1],back[(b+1)*nx+a],back[(b+1)*nx+a+1]],s=u-a,t=v-b;if(Math.min(...h)<0)continue
   const mm=(p.y-(h[0]*(1-s)+h[1]*s)*(1-t)-(h[2]*(1-s)+h[3]*s)*t)*1000;all++;if(mm<2)sunk++;if(rest.getY(i)*2>.66){hem+=mm;k++}
  }
  hems.push(hem/k)
 })
 const low=Math.min(...hems),high=Math.max(...hems)
 console.log(who,gait,(100*sunk/all).toFixed(1)+'% in the coat of the horse, the hem',low.toFixed(0),'to',high.toFixed(0),'mm above it')
 assert(all>1000);assert(sunk/all<.01,'the tails sink into the horse');assert(low<(process.env.ENGINE?36:30),'the hem comes down')
 // With the engine (ENGINE=1) they come up as far as weight and air let them, and that is less than the formula had.
 if(gait==='trot')assert(high-low>(process.env.ENGINE?25:40)&&high-low<110,'a hand\'s width in the trot')
}
