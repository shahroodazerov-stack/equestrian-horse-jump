// Tomek with the broom: he comes on some mornings and never at noon or at night, and he
// is not there every morning, or nobody would look up any more.
import assert from 'node:assert/strict'
import {pace,sweeps} from '../../web/yard/barn/sweeper'
let some=0;for(let w=0;w<104;w++){if(sweeps(8.2,w))some++;for(const at of [2,5,10.5,13,17.6,22])assert.ok(!sweeps(at,w),`Nobody sweeps at ${at}`)}
assert.ok(some>104*.4&&some<104*.8,'Not every morning: '+some);assert.ok(pace>.8&&pace<1.6)
console.log(`Sweeper: on ${some} of 104 mornings`)
