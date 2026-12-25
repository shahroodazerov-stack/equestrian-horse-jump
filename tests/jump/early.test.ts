// Who leaves the ground before the spot and hardly prepared. What he had gathered for the fence, the limit that keeps his croup off
// the ground at the canter and the neck of the last stride were all let go in the tick of the take-off: croup and head jumped by two
// to three centimetres. Two such jumps, each on the body of its own horse.
import assert from 'node:assert/strict'
import {Happens} from '../../content/ride-events'
import {skeleton} from '../../tools/jump/joints'
import {ridden} from '../../tools/shoot/scripted'

for(const {horse,tall,seed,most} of [{horse:1,tall:90,seed:2,most:6200},{horse:4,tall:150,seed:3,most:6400}]){
 const run=ridden({rider:'near',horse,seed,site:5,tall,most}),bodies=await skeleton(run,horse),early=run.rec.events.filter(e=>e.type===Happens.TakeOff&&(e.jump?.off??0)>.6)
 assert(early.length,'nobody takes off too early in this round any more: look for another one')
 for(const e of early){
  const rows:ReturnType<typeof bodies.at>[]=[];for(let i=-60;i<=12;i++){const j=bodies.at(e.tick+i,i/120);if(i>=-6)rows.push(j)}
  const steps=(['withers','croup','seat','poll'] as const).map(k=>1000*Math.max(...rows.slice(2).map((r,i)=>Math.abs(r[k].y-2*rows[i+1][k].y+rows[i][k].y))))
  console.log(`horse ${horse}, ${tall} cm, ${(100*e.jump!.off!).toFixed(0)} cm too early: no part changes its speed by more than ${Math.max(...steps).toFixed(1)} mm in a tick`)
  assert(Math.max(...steps)<10,'he jolts as he leaves the ground')
 }
}
