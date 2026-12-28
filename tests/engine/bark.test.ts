import {readFileSync} from 'node:fs'
import {expect,test} from 'vitest'
import {once} from '../../web/near-trees'

test('each bark of a tree lies on the card once, and every piece of the wood finds its own',()=>{
 const told=JSON.parse(readFileSync('public/trees/near/near.json','utf8')) as Record<string,{barks:[string,number,number,number][],over?:number}>
 for(const [name,t] of Object.entries(told)){
  if(t.over!==undefined)continue
  const {barks,of}=once(t.barks)
  t.barks.forEach((b,i)=>expect(barks[of[i]],name).toEqual(b))
  expect(new Set(barks.map(b=>b.join())).size).toBe(barks.length)
 }
 expect(once(told.birch0.barks).barks).toHaveLength(2)
})
