// What builds a ring faster gives the ring of before: the noise and the tracks of a whole
// row, the sky counted from a lattice, and where a horse with bones begins and ends.
import assert from 'node:assert/strict'
import * as T from 'three'
import '../rig-canvas'
import {beforeSphere} from '../../web/view/plain'
import {noise,noiseRow} from '../../web/weather'
import {harrow} from '../../web/harrow'
import {openness} from '../../web/people/crowd-light'
import {countSky,block} from '../../web/light/nooks'
let seed=7;const r=()=>(seed=(seed*16807)%2147483647)/2147483647
// Noise: to the bit, on both sides of zero.
{
 const xs=Float64Array.from({length:700},(_,i)=>(i+.5)/7-50),one=noise(4711),row=noiseRow(4711,xs)
 for(let y=-300;y<300;y+=7.31)assert.deepEqual([...row(y)],Array.from(xs,x=>one(x,y)))
}
// The harrow: a wave over the ring out of one along it and one across.
for(const site of [5,8,24]){
 const h=harrow(site),xs=Float64Array.from({length:180},(_,i)=>i/2-45),row=h.drift(xs)
 for(let z=-60;z<60;z+=3.7){
  const d=row(z);xs.forEach((x,i)=>{const a=[r()-.5,r()-.5,r()-.5,r()] as const
   assert.ok(Math.abs(h.tracks(x,z,...a)-h.tracks(x,z,...a,d[i]))<1e-10)})
 }
}
// A hall of random boards. The second time the building is remembered, and a board that moved is not.
{
 const sc=new T.Scene();for(let i=0;i<160;i++){const o=new T.Mesh(new T.BoxGeometry(1+14*r(),.3+r(),1+14*r()));o.position.set(150*r()-75,3+24*r(),180*r()-90);o.rotation.set(r(),r(),r());sc.add(o)}
 const {step,nx,ny,nz}=block,plain=()=>{const p=[];for(let j=0;j<ny;j++)for(let k=0;k<nz;k++)for(let i=0;i<nx;i++)p.push({x:(i-(nx-1)/2)*step,y:j*step-.8,z:(k-(nz-1)/2)*step,sky:1});const seen=openness(sc,p as never);return {solid:seen.solid,data:p.map(q=>Math.round(255*q.sky))}}
 const first=plain(),again=plain();assert.ok(new Set(first.data).size>20);assert.deepEqual(again,first)
 assert.deepEqual([...countSky(sc)],first.data)
 sc.children[3].position.y+=9;sc.children.splice(9,1)
 const moved=plain(),fresh=new T.Scene();for(const o of sc.children as T.Mesh[]){const q=new T.Mesh(o.geometry);q.position.copy(o.position);q.rotation.copy(o.rotation);fresh.add(q)}
 assert.notDeepEqual(moved.data,first.data);assert.deepEqual([...countSky(fresh)],moved.data)
}
// A body with bones in some pose.
{
 const g=new T.CylinderGeometry(.3,.5,4,9,12),n=g.attributes.position.count,bones=Array.from({length:5},(_,i)=>{const b=new T.Bone();b.position.y=i;b.rotation.set(r(),r(),r());return b})
 g.setAttribute('skinIndex',new T.Uint16BufferAttribute(Array.from({length:4*n},()=>Math.floor(5*r())),4))
 g.setAttribute('skinWeight',new T.Float32BufferAttribute(Array.from({length:n},()=>[.5,.25,.25,0]).flat(),4))
 const o=new T.SkinnedMesh(g),rest=bones.map(()=>new T.Matrix4().makeTranslation(0,-r(),0));o.add(...bones);o.position.set(3,1,-2);o.updateMatrixWorld(true);o.bind(new T.Skeleton(bones,rest),new T.Matrix4().makeRotationX(.2))
 o.computeBoundingSphere();const ours=o.boundingSphere!.clone();beforeSphere.call(o)
 assert.deepEqual(ours,o.boundingSphere);assert.ok(ours.radius>.5)
}
console.log('same place: ok')
