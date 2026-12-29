// The skin in front of the elbow does not tear when a foreleg reaches for the ground
// (web/jump/elbow.ts). The same horse in the same pose, with the shares as they lie on the disk and as
// they are now: where the skin folds over itself, and how far the shares may jump within a centimetre.
import assert from 'node:assert/strict'
import {Matrix4,Vector3,type SkinnedMesh} from 'three'
import {mare} from '../rig-canvas'
import {Happens} from '../../content/ride-events'
import {limber,supple} from '../../web/horse/rig-bend'
import {elbows,fold,near,over} from '../../web/jump/elbow'
import {skeleton} from '../../tools/jump/joints'
import {ridden} from '../../tools/shoot/scripted'

assert(near(fold.x,fold.y,.2)===1&&near(fold.x,fold.y,.016)===0&&near(fold.x+fold.reach,fold.y,.2)===0)
const body=async(low:boolean)=>{let m!:SkinnedMesh;const model=await mare(low);model.updateMatrixWorld(true);model.traverse(o=>{if(o.name==='Thalia')m=o as SkinnedMesh});limber(m.skeleton);supple(m);return m}
const names=(m:SkinnedMesh)=>m.skeleton.bones.map(b=>b.name)
type Shares=Map<number,number>[]
const sharesOf=(m:SkinnedMesh):Shares=>{const {skinIndex:j,skinWeight:w}=m.geometry.attributes;return Array.from({length:w.count},(_,i)=>{const s=new Map<number,number>();for(let k=0;k<4;k++){const v=w.getComponent(i,k);if(v>0)s.set(j.getComponent(i,k),(s.get(j.getComponent(i,k))??0)+v)}return s})}
const run=ridden({rider:'near',seed:1,site:5,tall:150,most:3000}),{actor,at}=await skeleton(run),land=run.rec.events.find(e=>e.type===Happens.Landing)!.tick
for(const low of [false,true]){
 const mesh=await body(low),was=sharesOf(mesh),p=mesh.geometry.attributes.position,index=mesh.geometry.index!.array
 elbows(mesh);const now=sharesOf(mesh);let moved=0
 for(let i=0;i<p.count;i++){
  const apart=[...new Set([...was[i].keys(),...now[i].keys()])].reduce((s,k)=>s+Math.abs((was[i].get(k)??0)-(now[i].get(k)??0)),0),sum=[...now[i].values()].reduce((a,b)=>a+b,0)
  if(Math.max(near(p.getX(i),p.getY(i),p.getZ(i)),over(p.getX(i),p.getY(i),p.getZ(i)))<=0)assert(apart<1e-6,'skin far from the fold has changed');else{moved=Math.max(moved,apart);assert(Math.abs(sum-1)<1e-3)}
 }
 assert(moved>.3);const before=mesh.geometry.attributes.skinWeight.array.slice();elbows(mesh);assert.deepEqual(mesh.geometry.attributes.skinWeight.array,before,'done twice')
 // The outside of both forelegs, where the camera sees it. Points in one place count as one.
 const place=new Map<string,number>(),one=Array.from({length:p.count},(_,i)=>{const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*1e5)).join();if(!place.has(k))place.set(k,i);return place.get(k)!})
 const seen=(i:number)=>Math.hypot(p.getX(i)-fold.x,p.getY(i)-fold.y)<.13&&Math.abs(p.getZ(i))>.12,faces:number[][]=[],sides=new Map<string,number[]>()
 for(let t=0;t<index.length;t+=3){const f=[index[t],index[t+1],index[t+2]].map(i=>one[i]);if(!f.every(seen))continue;faces.push(f);for(let k=0;k<3;k++){const e=[f[k],f[(k+1)%3]].sort((a,b)=>a-b).join();sides.set(e,[...sides.get(e)??[],faces.length-1])}}
 const pairs=[...sides.values()].filter(q=>q.length===2),edges=[...sides.keys()].map(k=>k.split(',').map(Number)),order=names(mesh)
 const drawn=(shares:Shares)=>{
  const bones=actor.horse.skeleton.bones,inverse=actor.horse.skeleton.boneInverses,all=order.map(n=>{const k=bones.findIndex(b=>b.name===n);return new Matrix4().multiplyMatrices(bones[k].matrixWorld,inverse[k])})
  const at=new Map<number,Vector3>(),point=(i:number)=>{let v=at.get(i);if(!v){v=new Vector3();const r=new Vector3(p.getX(i),p.getY(i),p.getZ(i));for(const [b,w] of shares[i])v.addScaledVector(r.clone().applyMatrix4(all[b]),w);at.set(i,v)}return v}
  const ways=faces.map(([a,b,c])=>point(b).clone().sub(point(a)).cross(point(c).clone().sub(point(a))).normalize())
  return {over:pairs.filter(([a,b])=>ways[a].dot(ways[b])<0).length/pairs.length,long:Math.max(...edges.map(([a,b])=>point(a).distanceTo(point(b))))}
 }
 for(const t of [-.06,-.02,-.45]){
  at(land+Math.round(t*120),t);const a=drawn(was),b=drawn(now)
  console.log(`${low?'light':'fine '} body, ${t} s: ${(100*a.over).toFixed(1)} -> ${(100*b.over).toFixed(1)} % of the edges fold over, longest edge ${(1e3*a.long).toFixed(0)} -> ${(1e3*b.long).toFixed(0)} mm`)
  // Most of the tear is gone before this now: rig-bend.ts no longer cuts a joint off there. What the flesh does on top is in tests/horse/shoulder.test.ts.
  assert(b.over<(low?.03:.01),'the skin tears in front of the elbow');assert(b.long<=a.long+1e-3)
 }
}
