// The straps of the martingale by their own weight: web/martingale.ts with engine/soft/cord.h. Through a canter and over fences they keep their
// length, stay on the rings, never go through his breast or leap, and swing where the curve only hung. SPEED=1 also says what they cost.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {Engine,setEngine} from '../../web/engine/engine'
import {ridden} from '../../tools/shoot/scripted'
import {mare} from '../rig-canvas'
import {lookOf} from '../../web/wardrobe'
import {sides} from '../../web/horse/rein-strap'
import {haunch,hinds,rested} from '../../web/horse/haunch'
import {byWeight} from '../../web/people/ride-skirts'
setEngine(new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm'))))
const {pair}=await import('../../web/pair'),run=ridden({rider:'good'}),look=lookOf(0),model=await mare(false)
// The skin of his breast in one moment: its points and which way it looks there, from its triangles. How far a place is in front of it.
const skinOf=(horse:T.SkinnedMesh,root:T.Object3D)=>{
 const p=horse.geometry.attributes.position,I=horse.geometry.index!,near:number[]=[],now=hinds(),tris=new Map<number,number[][]>(),to=new T.Matrix4()
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);if(x>.5&&x<1.15&&y>1&&y<1.75&&Math.abs(p.getZ(i))<.2)near.push(i)}
 const at=new Map(near.map((i,h)=>[i,h]));for(let f=0;f<I.count;f+=3){const t=[0,1,2].map(k=>at.get(I.getX(f+k))!);if(t.every(h=>h!==undefined))for(const h of t)tris.set(h,[...tris.get(h)??[],t])}
 return ()=>{
  root.updateMatrixWorld(true);haunch(horse.skeleton,horse.geometry,now);to.copy(root.matrixWorld).invert().multiply(horse.matrixWorld)
  const q=near.map(i=>horse.applyBoneTransform(i,rested(horse.geometry,now,i,new T.Vector3())).applyMatrix4(to))
  return (c:T.Vector3)=>{let far=9,w=0;q.forEach((v,h)=>{const d=v.distanceToSquared(c);if(d<far){far=d;w=h}});if(far>.07**2)return 9
   const n=new T.Vector3();for(const f of tris.get(w)??[]){const [a,b,d]=f.map(h=>q[h]);n.add(b.clone().sub(a).cross(d.clone().sub(a)))}return n.normalize().dot(c.clone().sub(q[w]))}
 }
}
let deep=0,inside=0,asked=0
const film=(weight:boolean)=>{
 byWeight.loose=weight
 const a=pair(model,0,0,false,run.course,false,{...look,horse:{...look.horse,breast:'martingale'}}),fork=a.fork!,rows:{line:T.Vector3[],ring:T.Vector3}[][]=[],backs:T.Matrix4[]=[]
 const rings=fork.arms[0].pos.count/sides;let spent=0;const set=fork.set;fork.set=(...q:Parameters<typeof set>)=>{const t=performance.now();if(backs.length<rows.length+1)backs.push(q[0].clone());set(...q);spent+=performance.now()-t}
 const skin=skinOf(a.horse as T.SkinnedMesh,a.root)
 for(let t=700;t<1700;t+=2){
  run.seek(t);a.pose(run.s,t/120,0,run.landingAt(),false,run.prepared,run.leanAt(run.s))
  rows.push(fork.arms.map(({pos,ring})=>({ring:ring.position.clone(),line:Array.from({length:rings},(_,i)=>{const p=new T.Vector3();for(let j=0;j<sides;j++)p.add(new T.Vector3().fromBufferAttribute(pos,i*sides+j));return p.divideScalar(sides)})})))
  if(weight&&t%6===0){const front=skin();for(const {line} of rows.at(-1)!)for(const c of line){const d=front(c);asked++;deep=Math.min(deep,d);inside+=+(d<-.004)}}
 }
 return {rows,backs,spent:spent/500}
}
const plain=film(false),heavy=film(true),worst={long:0,short:9,off:0,leap:0,apart:0};let slack=0,swing=0
heavy.rows.forEach((row,k)=>row.forEach(({line,ring},side)=>{
 let long=0;for(let i=1;i<line.length;i++)long+=line[i].distanceTo(line[i-1]);worst.long=Math.max(worst.long,long);worst.short=Math.min(worst.short,long)
 worst.off=Math.max(worst.off,line.at(-1)!.distanceTo(ring)-.0125);const mid=line[7],old=plain.rows[k][side].line[7];worst.apart=Math.max(worst.apart,mid.distanceTo(old))
 if(k>1){const a=heavy.rows[k-1][side].line[7],b=heavy.rows[k-2][side].line[7];if(process.env.ROWS){const q=plain.rows,c=q[k-1][side].line[7],d=q[k-2][side].line[7];const o=mid.clone().addScaledVector(a,-2).add(b).length(),v=old.clone().addScaledVector(c,-2).add(d).length();if(o>.02||v>.02)console.log(k,side,'heavy',(o*1000).toFixed(0),'plain',(v*1000).toFixed(0),'span',to.length().toFixed(2),'apart',mid.distanceTo(old).toFixed(2))}
 worst.leap=Math.max(worst.leap,mid.clone().addScaledVector(a,-2).add(b).length());swing+=mid.distanceTo(a);slack+=old.distanceTo(plain.rows[k-1][side].line[7])}
}))
console.log(Object.fromEntries(Object.entries(worst).map(([k,v])=>[k,+(v*1000).toFixed(1)])),'mm; the middle of a strap goes',(swing/slack).toFixed(2),'times as far as on the curve',process.env.SPEED?`; script ${plain.spent.toFixed(3)} ms, engine ${heavy.spent.toFixed(3)} ms`:'')
assert.ok(worst.long<.50&&worst.short>.40&&worst.off<.004&&worst.leap<.09)
console.log('in the breast',inside,'of',asked,'places, at most',(-1000*deep).toFixed(1),'mm')
assert.ok(inside<.004*asked&&deep>-.012,'A strap goes into his breast')
assert.ok(worst.apart>.01&&worst.apart<.32,'It has a way of its own')
