// Everybody of the stand on the grass, in every way of sitting there and on every slope: feet and hands lie on it or on the own legs, no knee bends the wrong way.
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {unpack} from '../../web/people/crowd-pack'
import {posed} from '../../web/people/crowd-reach'
import {grounded,seatHigh,wayAt,waysToSit} from '../../web/people/on-grass'
const raw=readFileSync('public/crowd/near.bin'),{people}=await unpack(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length) as ArrayBuffer),floor=-(.53-seatHigh)
for(let way=0;way<waysToSit;way++)test('way '+way,()=>{
 let feet=0,under=0,hands=0,bodies=0,high=9,low=-9,close=9
 for(const [name,{shape:s}] of people){
  if(!/^seated\d/.test(name))continue;bodies++
  for(const fall of [0,.2,.4])for(const busy of [false,true]){
   const t=grounded(s.turns,s.poses[0]*104,s.joints,way,fall,!busy),p=posed(s.joints,t),ground=(v:number[])=>floor-fall*v[0];for(const v of t)assert.ok(Number.isFinite(v))
   for(let b=0;b<26;b++){assert.ok(Math.abs(Math.hypot(...p.Q[b])-1)<1e-3);under=Math.min(under,p.A[b][1]-ground(p.A[b]))}
   for(const b of [24,25])feet=Math.max(feet,p.A[b][1]-ground(p.A[b]))
   high=Math.min(high,p.A[5][1]);low=Math.max(low,p.A[5][1]);close=Math.min(close,...[12,13].map(h=>Math.hypot(p.A[h][0]-p.A[5][0],p.A[h][1]-p.A[5][1],p.A[h][2]-p.A[5][2])))
   if(!busy&&(way===2||way===4))hands=Math.max(hands,...(way===2?[14,15]:[15]).map(b=>p.A[b][1]-ground(p.A[b])))}}
 console.log(`way ${way}, ${bodies} bodies: ankles at most ${feet.toFixed(2)} m over the grass, nothing deeper in it than ${(-under).toFixed(3)}, head ${high.toFixed(2)} to ${low.toFixed(2)} over the hips, a hand no nearer to it than ${close.toFixed(2)}${hands?`, those behind at ${hands.toFixed(2)}`:''}`)
 assert.ok(feet<.24&&under>-.05&&high>.30&&close>.12&&hands<.10)
})
test('everybody changes now and then, and not all at once',()=>{const n=[0,1,2,3,4].map(()=>0);let moves=0;for(let i=0;i<4000;i++){const w=wayAt(i*.618034%1*6.283,40);n[w.is]++;if(w.e<1)moves++}console.log(n.join(' '),moves);assert.ok(n.every(v=>v>250)&&moves<200)})
