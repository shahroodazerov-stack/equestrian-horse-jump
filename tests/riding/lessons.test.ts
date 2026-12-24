// A new player who sets off in canter and presses Jump when the mark says so,
// and nothing else, comes home clear in every lesson. He may be slow: up to
// three eighths of a second behind the mark.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {neutral} from '../../content/horse'
import {schoolmaster} from '../../content/horses'
import {lessons} from '../../content/lessons'
import {packAssists,presets} from '../../content/ride-events'
import {approach} from '../../web/stride'
import {Run} from '../../web/run'
import {empty} from '../../web/sim'
const wasm=new WebAssembly.Module(readFileSync('public/ride25.wasm')),help=packAssists(presets.club)
for(const [n,course] of lessons.entries())for(const late of [0,9,18,27,36,45])for(const go of [4,60,117]){
 const run=new Run(wasm,course,0,help,0,3,undefined,{version:25,mount:{...neutral,...schoolmaster}});run.follow=true
 let on=false,ask=-1
 while(!run.finished&&run.s[0]<9000){
  const m=empty(),a=approach(course,run.s),ready=!!(a?.ready&&a.last);m[6]=help
  if(ready&&!on)ask=run.s[0]+late
  on=ready
  if(run.s[0]===go)m[5]|=1
  if(run.s[0]===ask)m[5]|=8
  run.step(m)
 }
 assert.deepEqual([run.s[29],run.s[27]],[1,0],`Lesson ${n+1}, ${late} ticks late, off at ${go}`)
}
console.log('Eight lessons are clear for a player who only follows the marks')
