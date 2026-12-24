// The croup of a good round, in centimetres over the ground (web/horse/stride-behind.ts, levelled).
// Standing it is 162. At the canter a real one travels 16 to 24 in a stride, less when he is collected, and does not sit down
// like a dog: too deep, and thigh and stifle vanish in the flank.
import assert from 'node:assert/strict'
import {ridden} from '../../tools/shoot/scripted'
import {tracer} from '../../tools/shoot/trace'
const run=ridden({rider:'good'}),f=await tracer(run)
const strides:number[][]=[];let open:number[]=[],phase=1
for(let t=740;t<1075;t++){const {croup}=f(t);if(run.s[7]<phase-.5){if(open.length>40)strides.push(open);open=[]}phase=run.s[7];open.push(croup)}
const low=strides.map(l=>Math.min(...l)),way=strides.map(l=>Math.max(...l)-Math.min(...l))
console.log('lowest',low.map(x=>x.toFixed(0)).join(' '),'travels',way.map(x=>x.toFixed(0)).join(' '))
assert(strides.length>=3);assert(Math.min(...low)>143,'He sits down like a dog');assert(way.every(x=>x>11&&x<27),'The croup is on a lift, or dead')
let last=f(759).croup,step=0,corner=0;for(let t=760;t<1075;t++){const now=f(t).croup,d=now-last;if(t>760)corner=Math.max(corner,Math.abs(d-step));step=d;last=now}
console.log('sharpest corner',corner.toFixed(2),'cm a tick');assert(corner<.7,'The croup goes round a corner')
