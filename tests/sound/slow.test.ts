// A replay slows down over the fence that decided, and one goes on hearing it: the same feet and the
// same pole as at full speed, each with its picture, deeper, and none of them before its time.
import assert from 'node:assert/strict'
import {Impacts,type Hit} from '../../web/impacts'
import {empty} from '../../web/sim'
import {deeper,SlowClock,slowed} from '../../web/sound/slow'
import {speedAt,type Mark} from '../../web/show/replay/pace'
import {again,klass} from '../show/rides'
const rec=klass(5,0,1,8)[0],first=again(rec),lifts:number[]=[]
while(first.replaying&&!first.finished&&first.s[0]<rec.ticks)first.step(empty(),e=>{if(e.type===3)lifts.push(e.tick)})
const lift=lifts[2],run=again(rec),fx=new Impacts(),c=run.course,s=run.s,clock=new SlowClock()
while(s[0]<lift-90){run.step(empty(),e=>fx.event(e,c,s));fx.step(c,s,run.rails)}
fx.hits.length=0
// As the picture goes: a frame every 60th of a second, and as many ticks in it as the speed allows.
const marks:Mark[]=[[lift-70,1],[lift-26,.46],[lift,.35],[lift+45,.27],[lift+55,.13],[lift+75,.34],[lift+100,.38],[lift+145,.6]],all:{h:Hit,at:number,seen:number,pace:number}[]=[]
let now=0,carry=0
while(s[0]<lift+260){
 const pace=speedAt(marks,s[0]);carry+=2*pace;now+=1/60
 for(;carry>=1;carry--){run.step(empty(),e=>fx.event(e,c,s));fx.step(c,s,run.rails)}
 const list=fx.hits.splice(0),times=clock.times(list,s[0],now,pace);list.forEach((h,i)=>all.push({h,at:times[i],seen:now,pace}))
}
assert.ok(all.length>12,`${all.length} hits over one fence`);assert.ok(all.some(q=>q.pace<.4),'nothing is heard while it is slowest')
for(const [i,q] of all.entries()){
 assert.ok(q.at>=q.seen&&q.at<q.seen+.05,`${q.h.kind} comes ${((q.at-q.seen)*1000).toFixed(0)} ms after its picture`)
 if(i)assert.ok(q.at>all[i-1].at)
}
// Deeper with the picture, never higher and never below what a small loudspeaker plays.
let was=9;for(const pace of [1,.8,.5,.35,.25,.125]){const r=slowed({rate:1.1},pace).rate;assert.ok(r<=was&&r>.45);was=r}
assert.equal(deeper(.05),.46);assert.deepEqual(slowed({rate:1,cut:900},1),{rate:1,cut:900});assert.equal(slowed({rate:1,cut:900},.3).cut,900)
console.log(`slow ok, ${all.length} hits, ${all.filter(q=>q.pace<.5).length} of them in slow motion`)
