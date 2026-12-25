// What was learned is ridden at once: which lessons lead into the short course of Rome, what the
// page says there, and that the lessons go on from it.
// Run: npx tsx tests/interface/use-it.test.ts
import {strict as ok} from 'node:assert'
import {lessons} from '../../content/lessons'
import {presetAids,aidsOf,presetOf} from '../../web/interface/aids'
import {defaults,type Settings} from '../../web/controls'
import {board,clockCourse} from '../../web/interface/clock'
import {asNovice} from '../../web/interface/first-friday'
import {nextShow} from '../../web/interface/morning'
import {pausing,useIt} from '../../web/interface/use-it'
import {newest} from '../../web/riding-core'
import {fresh,type Disk,type Ride} from '../../web/vault'
const rome=clockCourse(0,nextShow),ride=(c:{id:string},time=40,score=0)=>({c,version:newest(0),steps:[[1,1]],events:[],result:{status:1,score,time}}) as unknown as Ride
const disk=(...rides:Ride[]):Disk=>({...fresh(),rides})
const rival=board(rome)[9],night={rival:{name:rival.name}} as unknown as Disk['night']
const first=useIt({...disk(ride(lessons[1])),night},1,0)!
ok.equal(first.act,'morning-show');ok.ok(first.said.includes(rival.name)&&first.said.includes(rival.time.toFixed(2))&&/you steer/.test(first.said),first.said)
ok.ok(useIt(disk(ride(lessons[1])),1,0)&&!/undefined/.test(useIt(disk(ride(lessons[1])),1,0)!.said),'Without a first evening')
// His own time stands in the sentence once there is one.
for(const n of [2,3]){const q=useIt({...disk(ride(lessons[n])),pacers:[ride(rome,41.27)]},n,0)!;ok.ok(q.said.includes('41.27'),q.said)}
for(const n of [0,4,5,6,7,8])ok.equal(useIt(disk(ride(lessons[n])),n,0),undefined,'Lesson '+(n+1)+' leads to the next one')
ok.equal(useIt(disk(ride(lessons[2]),ride(lessons[2])),2,0),undefined,'Once for each lesson')
ok.ok(useIt(disk(ride(lessons[2]),ride(lessons[2],50,4)),2,0),'A try with a rail is not a second time')
ok.equal(useIt({...disk(ride(lessons[1])),career:{state:{}} as Disk['career']},1,0),undefined,'A career has its own next ride')
// In Rome the next lesson waits, until he has ridden other things for a while.
ok.ok(pausing(disk(ride(rome),ride(lessons[1]))));ok.ok(!pausing(disk(ride(rome),ride(rome))));ok.ok(!pausing(disk(ride(lessons[1]))));ok.ok(!pausing(disk()))
// The reins are his, and what he has not learned is still helped.
const best=(n:number)=>({...disk(),best:Object.fromEntries(lessons.slice(0,n).map(c=>[c.id+'-1-0',50]))}),cfg=():Settings=>({...defaults})
const mine=cfg();ok.equal(asNovice(best(2),mine,true),true);ok.equal(presetOf(aidsOf(mine)),'novice');ok.equal(aidsOf(mine).line,false)
ok.equal(asNovice(best(4),cfg(),true),false);ok.equal(asNovice(best(2),{...cfg(),aids:{...presetAids.expert}},true),false,'Whoever has chosen keeps it')
console.log('Lessons 2, 3 and 4 are ridden in Rome at once:',first.said)
