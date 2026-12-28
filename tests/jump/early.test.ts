// Who leaves the ground before the spot and hardly prepared. What he had gathered for the fence, the limit that keeps his croup off
// the ground at the canter and the neck of the last stride were all let go in the tick of the take-off: croup and head jumped by two
// to three centimetres. Two such jumps, each on the body of its own horse.
import assert from 'node:assert/strict'
import {Happens} from '../../content/ride-events'
import {skeleton} from '../../tools/jump/joints'
import {ridden} from '../../tools/shoot/scripted'

// The moments below were found on riding 34, so it is ridden here. How he is drawn is the same for both.
for(const {horse,tall,seed,most} of [{horse:1,tall:90,seed:2,most:6200},{horse:4,tall:150,seed:7,most:6400}]){
 const run=ridden({rider:'near',horse,seed,site:5,tall,most,version:34}),bodies=await skeleton(run,horse),early=run.rec.events.filter(e=>e.type===Happens.TakeOff&&(e.jump?.off??0)>.6)
 assert(early.length,'nobody takes off too early in this round any more: look for another one')
 for(const e of early){
  const rows:ReturnType<typeof bodies.at>[]=[];for(let i=-60;i<=12;i++){const j=bodies.at(e.tick+i,i/120);if(i>=-6)rows.push(j)}
  const steps=(['withers','croup','seat','poll'] as const).map(k=>1000*Math.max(...rows.slice(2).map((r,i)=>Math.abs(r[k].y-2*rows[i+1][k].y+rows[i][k].y))))
  console.log(`horse ${horse}, ${tall} cm, ${(100*e.jump!.off!).toFixed(0)} cm too early: no part changes its speed by more than ${Math.max(...steps).toFixed(1)} mm in a tick`)
  assert(Math.max(...steps)<10,'he jolts as he leaves the ground')
 }
}

// Off again within a third of a second behind the last landing, in a double: the end of that landing was cut off in the tick of the take-off, and he tipped
// over by seven to ten degrees and dropped his croup by 12 to 16 cm. His head, which hurried to get ready for the next fence, was stopped by 55 mm.
{
 const run=ridden({rider:'near',horse:2,seed:9,site:5,tall:150,most:6040,version:34}),bodies=await skeleton(run,2),lands=run.rec.events.filter(e=>e.type===Happens.Landing)
 const quick=run.rec.events.filter(e=>e.type===Happens.TakeOff&&lands.some(l=>l.tick<e.tick&&e.tick-l.tick<40))
 assert(quick.length,'nobody goes off again so soon in this round any more: look for another one')
 for(const e of quick){
  const rows:ReturnType<typeof bodies.at>[]=[];for(let i=-60;i<=12;i++){const j=bodies.at(e.tick+i,i/120);if(i>=-6)rows.push(j)}
  const jolts=(['withers','croup','poll'] as const).map(k=>1000*Math.max(...rows.slice(2).map((r,i)=>Math.abs(r[k].y-2*rows[i+1][k].y+rows[i][k].y))))
  console.log(`off again after ${((e.tick-lands.filter(l=>l.tick<e.tick).at(-1)!.tick)/120).toFixed(2)} s: withers, croup and poll change their speed by ${jolts.map(x=>x.toFixed(1)).join(', ')} mm in a tick`)
  assert(Math.max(jolts[0],jolts[1])<14&&jolts[2]<28,'the end of the last landing is cut off as he leaves the ground')
 }
}
