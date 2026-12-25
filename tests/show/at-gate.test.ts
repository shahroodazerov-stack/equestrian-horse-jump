// Whoever led before you is seen after the replay of a jump-off, and only when it means something for them.
import assert from 'node:assert/strict'
import {meaning,passedFace} from '../../web/show/finish/news'
const led={faults:0,time:42.28}
assert.equal(meaning({score:0,time:41.36},led,true),'passed')
assert.equal(meaning({score:0,time:41.36},led,false),'passed','the lead is lost also when somebody is still to go')
assert.equal(meaning({score:0,time:43},led,true),'wins')
assert.equal(meaning({score:4,time:40},led,true),'wins','a rail counts more than the clock')
assert.equal(meaning({score:4,time:40},led,false),undefined,'they go on waiting')
assert.equal(meaning({score:0,time:42.28},led,true),undefined,'the same time decides nothing')
assert.equal(meaning({score:4,time:45},{faults:8,time:40},true),'passed')
// The mouth is a straight line at the news and half a smile at the end, never more than one of joy.
for(const name of ['Luis Castro','Lina Sund','Iris Vos','Noah Delcourt']){
 const smile=(t:number)=>{const f=passedFace(t,name);return f.smileL+f.smileR}
 assert.ok(smile(1.4)<.15,`${name} smiles at the news`)
 assert.ok(smile(3.4)>.3&&smile(3.4)<.95,`${name}: ${smile(3.4)}`)
}
console.log('at the gate: ok')
