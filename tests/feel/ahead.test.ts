// The page after a ride is counted while the horse still canters on, a small piece in every
// picture, so that the press for it is answered at once. It has to come to the same numbers.
import {quickest} from '../cpu'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {packAssists,presets} from '../../content/ride-events'
import {trails} from '../../content/country'
import {firstNight} from '../../web/interface/first-class'
import {ahead,trace} from '../../web/interface/trace'
import {newest} from '../../web/riding-core'
import {Run} from '../../web/run'
import {Rider,skills} from '../../tools/riding/players'
import type {Course} from '../../content/courses'
function ridden(c:Course){
 const version=newest(c.mode),wasm=new WebAssembly.Module(readFileSync(`public/ride${version}.wasm`)),help=packAssists(presets.club,version),run=new Run(wasm,c,0,help,0,0,undefined,{version}),who=new Rider(c,skills.good,3)
 while(!run.finished&&run.s[0]<60000){const m=who.ride(run.s);m[6]=help;while(m.length<10)m.push(0);run.step(m)}
 return {ride:run.finish(),wasm,end:[...run.s]}
}
for(const c of [firstNight(),trails[0]!]){
 const {ride,wasm,end}=ridden(c),twin=structuredClone(ride)
 let t=performance.now();const whole=trace(ride,ride.c,wasm);const all=performance.now()-t
 // The short way without poles and water is the same ride to the last number.
 const bare=new Run(wasm,twin.c,twin.horse,twin.help,twin.fatigue,twin.start,twin);bare.bare=true
 while(bare.s[0]<twin.ticks&&!bare.finished)bare.step([0,0,0,0,0,0,0,0])
 assert.deepEqual([...bare.s],end)
 // In pieces, and with the press in the middle.
 let n=0,longest=0;for(;;){t=performance.now();const done=ahead(twin,3,wasm);longest=Math.max(longest,performance.now()-t);n++;if(done)break}
 assert.deepEqual(trace(twin),whole);assert.ok(quickest(()=>trace(twin))<1,'It is ready')
 const third=structuredClone(ride);ahead(third,2,wasm);assert.deepEqual(trace(third),whole)
 assert.ok(whole.line.length>100&&whole.room.size>5&&n>3)
 console.log(`${c.name}: ${(ride.ticks/120).toFixed(0)} s of riding in ${all.toFixed(0)} ms, or in ${n} pieces of ${longest.toFixed(1)} ms at the most`)
}
