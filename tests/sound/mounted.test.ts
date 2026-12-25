// Whoever rides hears the horse before the hall and before the two at the microphone, more so from
// the saddle, and whoever watches hears the round as it is broadcast.
import assert from 'node:assert/strict'
import {heardFrom,weight} from '../../web/audio'
const {stand,mounted,saddle}=heardFrom
assert.ok(Object.values(stand).every(v=>v===1)&&weight.stand===0)
for(const [far,near] of [[stand,mounted],[mounted,saddle]]){
 for(const k of ['ground','horse'] as const){
  assert.ok(near[k]>far[k],k);assert.ok(near[k]/near.voice>far[k]/far.voice);assert.ok(near[k]/near.space>far[k]/far.space)
 }
 assert.ok(near.cue===1,'a call to the rider is as loud as ever')
}
assert.ok(20*Math.log10(mounted.ground/mounted.voice)>5,'the voices lay five decibels above him')
assert.ok(mounted.voice>.5&&saddle.voice>.5,'and can still be understood')
assert.ok(weight.saddle>weight.mounted&&weight.mounted>2)
console.log('mounted ok')
