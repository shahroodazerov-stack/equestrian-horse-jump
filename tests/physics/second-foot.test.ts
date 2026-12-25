// Behind a fence the second forefoot is drawn later than the core sets it down (web/jump/landing.ts).
// Its print, its sound and the sand it throws wait for it, and no other step does.
import assert from 'node:assert/strict'
import {Happens} from '../../content/ride-events'
import {ridden} from '../../tools/shoot/scripted'
import {LATER} from '../../web/jump/landing'
import {pressure} from '../../web/footing'
import {Impacts} from '../../web/impacts'
import {empty} from '../../web/sim'
assert.ok(LATER>.02&&LATER<.05)
assert.ok(pressure(-1,true,.8).weight<.2&&pressure(5,true,.8).weight>1,'a print before its foot')
const run=ridden({rider:'near',seed:1,site:5,tall:150,most:5000}),ears=new Impacts();run.seek(0)
let lands=0,late=0,heard=0,steps=0
while(run.s[0]<run.rec.ticks){
 run.step(empty(),e=>{
  if(e.type===Happens.Landing)lands++
  if(e.type===Happens.Step){
   steps++
   const m=e.impression!,second=m.landing&&(e.limb-2)*run.s[8]>0
   assert.equal(m.late??0,second?LATER:0,`step at ${e.tick}`);if(second)late++
  }
  ears.event(e,run.course,run.s)
 })
 heard+=ears.hits.filter(h=>h.limb>=0&&h.late===LATER).length;ears.hits.length=0
}
assert.ok(lands>3&&late>=lands-1&&late<=lands,`${late} second feet in ${lands} landings`)
assert.ok(heard===late,`${heard} of ${late} are heard later`)
console.log(`OK ${late} of ${steps} steps wait ${(LATER*1000).toFixed(0)} ms for the foot, in ${lands} landings`)
