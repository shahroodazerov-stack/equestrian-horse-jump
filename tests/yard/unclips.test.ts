// The rope comes off in his box: one movement after the other, nothing jumps, and it ends with free hands.
import assert from 'node:assert/strict'
import test from 'node:test'
import {headshake,unclips,undoing} from '../../web/yard/homecoming/unclips'

test('The hand is at the snap before it opens, and gone before he turns away',()=>{
 assert.equal(unclips(undoing.click-.01).grip,1);assert.equal(unclips(undoing.click-.01).off,false);assert.equal(unclips(undoing.click).off,true)
 assert.equal(unclips(undoing.click).draws,0);assert.ok(unclips(undoing.click).press>.5);assert.ok(unclips(undoing.gone).gone>.99&&unclips(undoing.gone).draws===1)
})
test('Neither the hand nor his head jumps from one picture to the next',()=>{
 let was=unclips(0),head=headshake(-undoing.shakes);assert.deepEqual([was.grip,was.draws,was.gone,was.press],[0,0,0,0])
 for(let u=1/60;u<4;u+=1/60){
  const now=unclips(u),h=headshake(u-undoing.shakes);for(const k of ['grip','draws','gone'] as const)assert.ok(now[k]>=was[k]-1e-9&&now[k]-was[k]<.08,`${k} at ${u.toFixed(2)}`)
  h.bend.forEach((v,i)=>assert.ok(Math.abs(v-head.bend[i])<.19,`the head at ${u.toFixed(2)}`));was=now;head=h
 }
 assert.ok(head.bend.every(v=>Math.abs(v)<1e-9))
})
