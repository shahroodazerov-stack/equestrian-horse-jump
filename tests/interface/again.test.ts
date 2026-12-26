// One press after a rail and he is in the saddle again: the same way in, all at once, and the
// reins a few strides in front of the start line. What comes out is a ride like any other.
import {busy} from '../cpu'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {neutral} from '../../content/horse'
import {packAssists,presets} from '../../content/ride-events'
import {mayRoll,rollIn} from '../../web/app/ride/again'
import {firstNight} from '../../web/interface/first-class'
import {newest} from '../../web/riding-core'
import {Run} from '../../web/run'
import {empty} from '../../web/sim'
import {Rider,skills} from '../../tools/riding/players'
const course=firstNight(),version=newest(0),wasm=new WebAssembly.Module(readFileSync(`public/ride${version}.wasm`)),help=packAssists(presets.guided,version)
const make=(o:{help?:number,mount?:typeof neutral}={})=>new Run(wasm,course,course.circuit!.mount,o.help??help,0,0,undefined,{version,mount:o.mount??neutral})
const ride=(run:Run,seed:number)=>{const who=new Rider(course,skills.good,seed);while(!run.finished&&run.s[0]<30000){const c=who.ride(run.s);c[6]=help;while(c.length<10)c.push(0);run.step(c)}return run.finish()}
const first=ride(make(),1),start=first.events.find(e=>e.type===2)!.tick
assert.equal(first.result.status,1)
const run=make();assert.ok(mayRoll(run,first))
const from=busy();assert.ok(rollIn(run,first));const took=busy()-from
assert.ok(run.s[5]>=3,'in canter');assert.ok(run.s[25]<0,'the clock stands');const left=(start-run.s[0])/120
assert.ok(left<=3.5&&left>=.5,'seconds to the start line: '+left);assert.ok(took<400,'at once: '+took)
// It is ridden to the end with other hands, and the recording gives the same result.
const second=ride(run,4),again=new Run(wasm,course,second.horse,second.help,0,0,structuredClone(second),{version});again.seek(second.ticks)
assert.deepEqual([...again.s],[...run.s]);assert.equal(run.from,0,'It counts')
assert.notEqual(second.result.time,first.result.time)
// Pressed again before the line: there is nothing to come back to, so it begins at the gate.
const early=make();for(let i=0;i<240;i++){const c=empty();c[6]=help;early.step(c)}
assert.ok(!mayRoll(make(),early.rec));assert.ok(!mayRoll(make(),undefined))
// Another horse or other helps do not come the same way.
assert.ok(!mayRoll(make({help:packAssists(presets.expert,version)}),first));assert.ok(!mayRoll(make({mount:{...neutral,stride:(neutral as Record<string,number>).stride*1.02} as typeof neutral}),first))
console.log(`Back in canter ${left.toFixed(1)} s in front of the start line, ${took.toFixed(0)} ms after the press`)
