// What a horse has learned from his riders goes into the recording of a ride. Whether one feels it: habit-*.test.ts.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Core} from '../../web/ride/core'
import {Run} from '../../web/run'
import {coreFile,newest} from '../../web/riding-core'
import {packAssists,presets} from '../../content/ride-events'
import {neutral} from '../../content/horse'
import {rounds} from '../../tools/riding/round'
import {Rider,skills} from '../../tools/riding/players'
const wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(newest(0))))
// The ride keeps what he had learned: played again it is the same, and without a habit nothing of it is written down.
const course=rounds(120,1)[0]!.course
for(const taught of [undefined,[0,0,0,0],[.6,-.5,-1,.3]]){
 const run=new Run(wasm,course,0,packAssists(presets.expert),0,3,undefined,{version:newest(0),mount:neutral,taught}),man=new Rider(course,skills.good,'3')
 while(!run.finished&&run.s[0]!<120*90)run.step(man.ride(run.s))
 const ride=run.finish(run.finished?0:6),again=new Core(wasm,course,{traits:{...neutral},ground:ride.ground,seed:ride.ground?.seed,start:3,built:ride.built,floor:ride.floor,nature:1,taught})
 assert.deepEqual(ride.taught,taught?.some(v=>v)?taught:undefined);assert.ok(again.version===newest(0))
}
console.log('What his riders taught him: ok')
