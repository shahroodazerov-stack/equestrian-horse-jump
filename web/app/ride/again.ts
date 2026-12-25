// Back into the saddle with one press. Nobody wants to ride the way to the start again after a
// rail at the last fence: a new ride is made, and the pair rides in the way it rode in before, all
// at once, until it canters a few strides before the start line. There the reins are handed over.
// It is a whole ride like any other: what was done before the line stands in it, and it counts.
import type {Run} from '../../run'
import type {Controls} from '../../sim'
import type {Ride} from '../../vault'
import {onRide} from './listen'
// The last ride over each course since the game was started.
const kept=new Map<string,Ride>()
onRide({end(ride,run){if(!run.from&&ride.steps.length){kept.delete(ride.c.id);kept.set(ride.c.id,ride);if(kept.size>4)kept.delete(kept.keys().next().value!)}}})
export const lastOver=(id:string)=>kept.get(id)
const lead=420        // ticks before the start line where the reins are handed over
const late=60         // this close to it is no use to anybody
const longest=5400    // whoever took longer to come to the start begins from the gate
const canters=4       // metres a second: he is in his canter, and does not only begin with it
const soon=200       // but so many ticks before the line at the latest
// The tick at which that ride crossed the start line.
const startOf=(r:Ride)=>r.events.find(e=>e.type===2)?.tick??0
const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b)
// Only the same horse with the same helps in the same tack comes the same way.
export const mayRoll=(run:Run,last?:Ride)=>{
 const r=run.rec
 if(!last||run.judge||run.course.mode===2)return false
 const at=startOf(last);return at>late&&at<longest&&last.hash===r.hash&&last.horse===r.horse&&last.version===r.version&&last.help===r.help&&last.start===r.start&&last.fatigue===r.fatigue&&same(last.mount,r.mount)&&same(last.tack,r.tack)&&same(last.ground,r.ground)
}
// True when the pair canters towards the start. False: this run has been used up.
export function rollIn(run:Run,last:Ride):boolean{
 const start=startOf(last),s=run.s,own=run.follow,said=run.rec.follow;let k=0,input:Controls|undefined
 run.follow=false
 while(s[0]<start-late&&!run.finished&&s[25]<0){
  if(last.steps[k]?.tick===s[0]+1)input=last.steps[k++].input
  if(!input)return false
  run.step([...input] as Controls)
  if(s[0]>=start-lead&&s[5]>=3&&s[19]<0&&(s[4]>canters||s[0]>=start-soon)){run.follow=own;run.rec.follow=said;return true}
 }
 return false
}
