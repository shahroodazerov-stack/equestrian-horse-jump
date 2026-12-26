// The menu opens without what only a ring needs. Nothing counts as there until all of it is,
// everybody waits for one and the same fetch, and a line that broke is tried again. The ring at
// home needs a part of it, gets it first, and then doesn't wait for the rest.
import assert from 'node:assert/strict'
import {forRider,forRing,loadRing,owed,ringHere} from '../../web/view/ring-files'
const asked:string[]=[],open:Record<string,()=>void>={};let broken=true
const slow=(name:string)=>()=>{asked.push(name);return new Promise<void>(go=>{open[name]=go})},turn=()=>new Promise(go=>setTimeout(go))
forRider(who=>slow('rider'+who)())
forRing(async()=>{asked.push('trainer');if(broken)throw Error('no line')},true)
forRing(slow('stand'))
// Whoever has no menu, as a test of a single page, owes nothing.
assert.equal(ringHere(),true);await loadRing();assert.deepEqual(asked,[])
owed(1);assert.equal(ringHere(),false);assert.equal(ringHere(true,1),false)
await assert.rejects(loadRing());assert.equal(ringHere(true,1),false);assert.deepEqual(asked,['rider1','trainer'])
broken=false
// The menu asks for everything, and the lesson for its own part meanwhile.
let all=false,home=false;const rest=loadRing().then(()=>{all=true}),lesson=loadRing(true,1).then(()=>{home=true})
await turn();assert.deepEqual(asked,['rider1','trainer','trainer'],'The stand waits, and nothing is asked for twice')
open.rider1();await turn();await lesson
assert.equal(home,true);assert.equal(ringHere(true,1),true);assert.equal(ringHere(true,2),false,'Somebody else would sit there');assert.equal(ringHere(),false);assert.equal(all,false)
assert.deepEqual(asked.slice(3).sort(),['rider0','rider2','stand'])
open.stand();open.rider0();await turn();assert.equal(ringHere(),false)
open.rider2();await rest;assert.equal(ringHere(),true);const n=asked.length
await loadRing();assert.equal(asked.length,n)
console.log('ring files: ok')
