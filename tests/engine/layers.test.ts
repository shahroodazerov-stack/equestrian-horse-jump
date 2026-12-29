// Of a sheet of many people a ring puts only those on the card that it shows.
import test from 'node:test'
import assert from 'node:assert/strict'
import {layersOf} from '../../web/view/textures'
test('the chosen layers follow one another in every level, and nothing else does',()=>{
 const levels=[[8,4*64],[4,4*16],[2,4*16],[1,4*16]].map(([width,bytes])=>({width,height:width,data:Uint8Array.from({length:bytes},(_,i)=>100*Math.floor(i/(bytes/4))%251+i%7)}))
 const some=layersOf(levels,4,[1,3])
 for(const [i,l] of some.entries()){
  const n=levels[i].data.length/4;assert.equal(l.width,levels[i].width);assert.equal(l.data.length,2*n)
  assert.deepEqual(l.data.subarray(0,n),levels[i].data.subarray(n,2*n));assert.deepEqual(l.data.subarray(n),levels[i].data.subarray(3*n))
 }
})
