// "Again from here" gives back the very same horse at that tick, with the ride
// so far in the book, and from there on it is a new ride.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {neutral} from '../../content/horse'
import {schooling} from '../../content/courses'
import {traitsOf} from '../../content/horses'
import {packAssists} from '../../content/ride-events'
import {Rider,skills} from '../../tools/riding/players'
import {again,Run} from '../../web/run'
const wasm=new WebAssembly.Module(readFileSync('public/ride25.wasm')),help=packAssists(skills.good.help)
const run=new Run(wasm,schooling,4,help,.2,3,undefined,{version:25,mount:{...neutral,...traitsOf(4)!},ground:{grip:.8,deep:.2,seed:9}}),rider=new Rider(schooling,skills.good,5)
let seen:Float32Array|undefined
while(!run.finished){run.step(rider.ride(run.s));if(run.s[0]===2345)seen=run.s.slice()}
const ride=JSON.parse(JSON.stringify(run.finish())),twice=again(wasm,ride,2345)
assert.deepEqual(twice.s,seen);assert.equal(twice.from,2345);assert.ok(!twice.replaying)
assert.deepEqual(twice.rec.steps,ride.steps.filter((q:{tick:number})=>q.tick<=2345))
assert.deepEqual(JSON.parse(JSON.stringify(twice.rec.events)),ride.events.filter((e:{tick:number})=>e.tick<=2345))
while(!twice.finished&&twice.s[0]<2345+6000)twice.step([.3,0,0,0,0,0,help,0])
assert.notDeepEqual(twice.s,run.s)
console.log('A ride taken up again at one tick is the same to the last bit')
