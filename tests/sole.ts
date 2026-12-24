import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {challengeBefore} from './fixtures/earlier/challenge'
import {Pace,paceSections} from '../content/pace'
import {Run} from '../web/run'
import {empty} from '../web/sim'

// At the first Athens rail the two hind feet present different angles
// to the rear camera.
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
const course=challengeBefore(0,0,false),zones=paceSections(course)
const run=new Run(wasm,course,0,0),angles:number[]=[]
for(let tick=1;tick<=638;tick++){
 const cmd=empty();cmd[6]=0;cmd[2]=Number(zones[run.j]===Pace.Extend)
 if(tick<=3)cmd[5]=1
 if(tick===638)cmd[5]=16
 run.step(cmd)
}
// The extended hind pair presents a steeper toe before recovery.
// Inspect both the current motion and the same input at revision 20.
const ride=run.finish()
for(const version of [20,21]){
 const replay=new Run(wasm,course,0,0,0,0,{...ride,version})
 const pair:number[]=[]
 for(const tick of [604,638]){
  replay.seek(tick)
  for(const i of [0,2]){
   assert.equal(replay.shoesAt(replay.s)[i],0)
   pair.push(replay.s[51+4*i])
  }
 }
 assert.deepEqual(pair.map(a=>Math.round(a*180/Math.PI)),version===20?[56,59,49,43]:[60,62,49,43])
 angles.push(...pair)
}
console.log('Hind toe angles at the first Athens rail',angles.map(a=>Math.round(a*180/Math.PI)))
