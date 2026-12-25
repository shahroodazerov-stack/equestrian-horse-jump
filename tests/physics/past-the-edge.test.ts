// Whoever jumps past the edge of a fence has refused it, and stops. He goes on from how fast he is by
// then: he used to have the pace of the landing again and went from a walk to a canter in one tick.
//   npx tsx tests/physics/past-the-edge.test.ts
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {coursesAt,stops,visit} from '../../content/circuit'
import {raised} from '../../content/classes'
import {neutral} from '../../content/horse'
import {packAssists} from '../../content/ride-events'
import {Rider,skills} from '../../tools/riding/players'
import {setWorld} from '../../web/physics/module'
import {coreFile,newest} from '../../web/riding-core'
import {Run} from '../../web/run'
setWorld(new WebAssembly.Module(readFileSync('public/world.wasm')))
const version=newest(0),wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(version)));let stopped=0
for(const [who,site,tall,courage] of [['keyboard',3,140,5],['keyboard',5,110,60],['beginner',5,110,60],['good',3,140,5]] as const){
 const c=visit(raised(coursesAt(site)[0],tall),site,0,stops[site].sand),run=new Run(wasm,c,0,packAssists(skills[who].help),0,3,undefined,{version,mount:{...neutral,courage,trust:15}}),rider=new Rider(c,skills[who],5)
 let was=0,air=-1,most=0,at=0
 while(!run.finished&&run.s[0]<9000){
  // At every third fence somebody hangs on the left rein until he leaves the ground.
  const q=rider.ride(run.s);if(run.s[24]%3===2&&run.s[21]<9&&run.s[21]>1)q[0]=-1
  run.step(q);const s=run.s,by=Math.abs(s[4]-was)
  if(air>=0&&s[19]<0&&s[5]===0)stopped++
  if(s[0]>2&&s[19]<0&&air<0&&by>most){most=by;at=s[0]}was=s[4];air=s[19]
 }
 assert(most<.6,`${who}, ${site}: ${most.toFixed(2)} m/s faster or slower in one tick, ${at}`)
}
console.log(`Four riders who pull before a fence: ${stopped} landings that end in a halt, and no jump in the speed`);assert(stopped>0,'Nobody jumps past an edge')
