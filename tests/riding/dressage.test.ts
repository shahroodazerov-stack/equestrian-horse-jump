// A dressage test always comes to its end. Whoever rides past the halt at X, or
// away from the line, gets nothing for that movement and is judged on.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {dressage,len} from '../../content/courses'
import {Judge,judging} from '../../web/dressage'
import {Run} from '../../web/run'
import {empty} from '../../web/sim'
const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm'))
// He follows the line in the right gait and never halts. `away` lets go of it.
function ride(id:string,o:{halts?:boolean,away?:[number,number],judging?:number}={}){
 const run=new Run(wasm,dressage(id,id),0,0),s=run.s;run.follow=true
 if(o.judging)run.judge=new Judge(run.course.id,o.judging)
 while(!run.finished&&s[0]<120*1200){
  const m=empty(),j=run.judge!,want=j.m.gait||(o.halts?0:2),next=j.moves[j.index+1]
  if(s[5]<want)m[5]|=1
  else if(s[5]>want)m[5]|=2
  if(o.halts){
   if(j.still&&j.hold>=j.holdGoal)m[5]|=8
   if(!j.still&&next?.gait===0&&len(j.m.path.at(-1)!,[s[1],s[2]])<1.52)m[5]=4
  }
  if(j.m.special===6)m[2]=1
  run.follow=!(o.away&&j.index===o.away[0]&&s[0]%2400<o.away[1])
  if(!run.follow)m[0]=.6
  run.step(m)
 }
 return run
}
const missed=ride('test'),sheet=missed.judge!.marks
assert.ok(missed.judge!.done,'The test never ended')
assert.equal(sheet[1].name,'X · Halt and salute');assert.equal(sheet[1].mark,0,'Nothing for a halt that was not ridden')
assert.ok(sheet[2].mark>3,'The next movement is judged as usual')
console.log('Past X in trot: 0 for the halt, '+sheet[2].mark.toFixed(1)+' for the next, '+(missed.s[0]/120).toFixed(0)+' s in all')

const lost=ride('test',{away:[2,1200]})
assert.ok(lost.judge!.done);console.log('Ten seconds of circles after X: '+lost.judge!.marks.map(m=>m.mark.toFixed(0)).join(' '))

// Who rides the test as it is written gets the same marks as before.
const [now,then]=[judging,2].map(judging=>ride('test',{halts:true,judging}).judge!.marks)
assert.deepEqual(now,then,'The marks have changed');assert.ok(now.every(m=>m.reason!=='Omitted'))
console.log('A test without mistakes has the same '+now.length+' marks as before: '+now.map(m=>m.mark.toFixed(1)).join(' '))
