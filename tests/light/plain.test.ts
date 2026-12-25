// The short ways of web/view/plain.ts give what three gives, to the bit.
import assert from 'node:assert/strict'
import * as T from 'three'
import {before} from '../../web/view/plain'
let seed=7;const r=()=>(seed=seed*16807%2147483647)/2147483647
for(const [w,h] of [[9,7],[64,33]]){
 const g=new T.PlaneGeometry(3,2,w,h),p=g.attributes.position.array as Float32Array
 for(let i=0;i<p.length;i++)p[i]+=.2*(r()-.5)
 // A triangle without a surface, as in a tied corner.
 p.set(p.subarray(0,3),3)
 const other=g.clone();g.computeVertexNormals();before.normals.call(other)
 assert.deepEqual(g.attributes.normal.array,other.attributes.normal.array)
 assert.ok(g.attributes.normal.version>0)
}
const loose=new T.PlaneGeometry(1,1,3,3).toNonIndexed(),same=loose.clone();loose.computeVertexNormals();before.normals.call(same)
assert.deepEqual(loose.attributes.normal.array,same.attributes.normal.array)
const lists=[new T.BufferAttribute(new Float32Array(30).map(r),3),new T.BufferAttribute(new Int16Array(30).map(()=>r()*3e4),3,true),new T.BufferAttribute(new Uint16Array(30).map(()=>r()*3e4),3),new T.BufferAttribute(new Float32Array(40).map(r),4)]
const mixed=new T.InterleavedBuffer(new Float32Array(50).map(r),5)
for(const a of [...lists,new T.InterleavedBufferAttribute(mixed,3,1)])for(let i=0;i<10;i++)assert.deepEqual(new T.Vector3().fromBufferAttribute(a,i).toArray(),before.read.call(new T.Vector3(),a,i).toArray())
console.log('plain: the same to the bit')
