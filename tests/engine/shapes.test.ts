import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import {quickShapes} from '../../web/engine/shapes'
// The same work by Three.js and by the bare loops. Nothing may differ, not even the last bit.
const say=(g:T.BufferGeometry)=>[...Object.values(g.attributes).map(a=>[...a.array as Float32Array]),g.boundingBox!.min.toArray(),g.boundingBox!.max.toArray(),g.boundingSphere!.center.toArray(),[g.boundingSphere!.radius]]
function work(){
 let seed=7;const r=()=>(seed=Math.imul(seed,1664525)+1013904223|0)/2**31
 const out:number[][][]=[]
 for(const make of [()=>new T.TorusKnotGeometry(1,.3,90,9),()=>new T.IcosahedronGeometry(2,3),()=>new T.CylinderGeometry(0,1,2,7),()=>new T.BoxGeometry(1,2,3).toNonIndexed(),()=>new T.PlaneGeometry(3,3,9,9)])for(let k=0;k<4;k++){
  const g=make(),p=g.attributes.position
  for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i)+.1*r(),p.getY(i)+.1*r(),p.getZ(i)+.1*r())
  // One corner twice in a triangle, and one on its own.
  if(g.index)g.index.setX(1,g.index.getX(0))
  if(k===1)g.deleteAttribute('normal')
  if(k===2)g.setAttribute('position',new T.BufferAttribute(Float64Array.from(p.array),3))
  g.computeVertexNormals();if(k!==3)g.setAttribute('tangent',new T.BufferAttribute(new Float32Array(p.count*4).fill(.5),4))
  g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(r(),r(),r()),new T.Quaternion(r(),r(),r(),r()).normalize(),new T.Vector3(1+r()*.5,-1,2)))
  g.computeBoundingBox();g.computeBoundingSphere();out.push(say(g))
 }
 return out
}
test('bare loops give what Three.js gives, to the last bit',()=>{const was=work();quickShapes();assert.deepEqual(work(),was)})
function batches(){
 let seed=11;const r=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/2**32
 const shape=(n:number,Row:typeof Uint16Array|typeof Uint32Array)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(Float32Array.from({length:3*n},r),3));g.setIndex(new T.BufferAttribute((Row as typeof Uint16Array).from({length:3*n},()=>Math.floor(r()*n)),1));return g}
 return [Uint16Array,Uint32Array].map(Row=>{
  const m=new T.BatchedMesh(9,4000,9000,new T.MeshBasicMaterial()),ids=[60,11,200].map(n=>m.addGeometry(shape(n,Row),n+7,3*n+20)),index=m.geometry.index!,late=shape(12,Row)
  // Smaller than the room it has, from the other kind of row, and one for which there is no room.
  m.setGeometryAt(ids[1],shape(9,Row===Uint16Array?Uint32Array:Uint16Array));assert.throws(()=>m.setGeometryAt(ids[1],shape(400,Row)));m.setGeometryAt(ids[0],late)
  assert.ok(!Object.hasOwn(late.index!,'getX')&&!Object.hasOwn(index,'setX'))
  return [[...index.array],index.updateRanges,index.version,(m as unknown as {_geometryInfo:unknown})._geometryInfo,[...m.geometry.attributes.position.array as Float32Array]]
 })
}
const byThree=batches()
test('a batch has the list of triangles that Three.js gives it',()=>{quickShapes();assert.deepEqual(batches(),byThree)})
