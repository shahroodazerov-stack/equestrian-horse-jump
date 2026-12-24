// The blades before a hoof stand where the hoof stands, and only as long as it does.
import assert from 'node:assert/strict'
import {schooling} from '../../content/courses'
import {covers,footIn,noFeet,soles,treadAt} from '../../web/light/footed'

const course=schooling,s=new Float32Array(64)
footIn(course)
assert.equal(soles.soleIn.value.x,covers.ring)
s[1]=12;s[2]=-7;s[3]=.6
for(let i=0;i<4;i++){s[48+4*i]=i%2?.7:-.6;s[49+4*i]=i===2?.11:0;s[50+4*i]=i<2?-.15:.15}
treadAt(course,s)
const at=soles.soleAt.value.map(v=>v.toArray())
// Turned with the horse, on the ground of the ring.
assert.ok(Math.abs(Math.hypot(at[1][0]-12,at[1][2]-7)-Math.hypot(.7,.15))<1e-5)
assert.ok(at.every(v=>v[1]===0))
assert.deepEqual(at.map(v=>v[3]),[1,1,0,1],'a lifted hoof closes nothing')
// The same moment gives the same blades.
s[1]=3;treadAt(course,s);s[1]=12;treadAt(course,s)
assert.deepEqual(soles.soleAt.value.map(v=>v.toArray()),at)
// Never higher than the coronet, some eight centimetres up.
assert.ok(Math.max(...Object.values(covers))*1.1<.08)
noFeet();assert.ok(soles.soleAt.value.every(v=>v.y<-50&&!v.w))
console.log('hoofs stand in the ground')
