// The menu opens without what only a ring needs. Nothing counts as there until all of it is,
// everybody waits for one and the same fetch, and a line that broke is tried again.
import assert from 'node:assert/strict'
import {forRing,loadRing,owed,ringHere} from '../../web/view/ring-files'
let asked=0,broken=true,open=()=>{}
forRing(async()=>{asked++;if(broken)throw Error('no line')})
forRing(()=>new Promise<void>(go=>{open=go}))
// Whoever has no menu, as a test of a single page, owes nothing.
assert.equal(ringHere(),true);await loadRing();assert.equal(asked,0)
owed();assert.equal(ringHere(),false)
await assert.rejects(loadRing());assert.equal(ringHere(),false);assert.equal(asked,1)
broken=false
const one=loadRing(),two=loadRing();assert.equal(one,two);assert.equal(asked,2)
await Promise.resolve();assert.equal(ringHere(),false)
open();await one;assert.equal(ringHere(),true)
await loadRing();assert.equal(asked,2)
console.log('ring files: ok')
