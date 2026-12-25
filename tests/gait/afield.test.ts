// Whole rides across country, at the places where something leapt from one picture to the next: he goes off without having got ready
// (the croup fell by 3 cm), sees a fence again that he had just lost behind a tree (the neck came up by 7), is off again one stride
// after a drop (the neck again, by 9) and lands on the other lead (the tail went over by 20). What one tick may add to a movement
// stands in tools/gait/whole.ts.
//   npx tsx tests/gait/afield.test.ts
import assert from 'node:assert/strict'
import {most,names,whole} from '../../tools/gait/whole'
import {ridden} from '../../tools/shoot/scripted'
const rides=[
 [{rider:'beginner',horse:4,land:203,seed:3,version:30},[[5340,5400],[14540,14600],[22660,22720]]],
 [{rider:'good',horse:5,land:201,seed:1,version:30},[[8040,8110],[18400,18470],[28420,28490]]]
] as const
await Promise.all(rides.map(async([ride,windows])=>{
 const run=ridden(ride as never)
 for(const [from,to] of windows){
  const {steps}=await whole(run,{style:ride.horse,from:from-140,to})
  for(const q of steps)if(q.tick>=from)for(const k of names)assert((q.by[k]??0)<(k==='tail'?6:1.4*most[k]),`${k} makes a step of ${q.by[k]?.toFixed(2)} in tick ${q.tick} of horse ${ride.horse} on ${ride.land}`)
  console.log(`horse ${ride.horse} on ${ride.land}, ticks ${from} to ${to}: no leap`)
 }
}))
