// A tree names its bark for each piece of its wood. On the card each bark lies once.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {once} from '../../web/near-trees'
test('each bark of a tree lies on the card once, and every piece of the wood finds its own',()=>{
 const told=JSON.parse(readFileSync('public/trees/near/near.json','utf8')) as Record<string,{barks:[string,number,number,number][],over?:number}>
 for(const [name,t] of Object.entries(told)){
  const {barks,of}=once(t.barks)
  t.barks.forEach((b,i)=>assert.deepEqual(barks[of[i]],b,name))
  assert.equal(new Set(barks.map(b=>b.join())).size,barks.length)
 }
 assert.equal(once(told.birch0.barks).barks.length,2)
})
