import assert from 'node:assert/strict'
import {FrameBudget,parts,relief} from '../web/budget'

const b=new FrameBudget()
let time=1
function step(ms:number,n:number,capped=false,protect=false){
 const changes=[]
 while(n--){
  const next=b.frame(time+=ms,capped,protect)
  if(next)changes.push({time,...next})
 }
 return changes
}
b.reset(1.23,false)
assert.equal(step(16.67,10).length,0)
step(311,1)
step(16.67,80)
assert.equal(b.level,0,'A single slow draw should not affect detail')
assert.equal(b.part,1,'A single slow draw should not cost points')
b.skip()
step(98,9)
assert.equal(b.part,1,'Warm-up and first view should be excluded')
b.skip()
step(88,22,false,true)
assert.equal(b.part,1,'Changed detail during flight or recovery')
step(88,1)
assert.equal(b.part,parts.at(-1),'A machine five times too slow should go all the way at once')
assert.equal(relief.part,b.part,'The lens did not hear of it')
assert.equal(b.scale,1.23,'The finished picture changed its size')
b.reset(1.23,false)
step(33.333,250,true)
assert.deepEqual([b.level,b.part],[0,1],'The cap counted as a slow ride')
b.reset(1.23,false)
step(14,18);step(999,1);step(14,18)
assert.equal(b.part,1,'A pause counted as a slow ride')

// A machine takes cpu milliseconds for the script and points for a full scene, of which a
// tenth does not depend on its size. A display of sixty shows a picture at the next beat,
// and what is left over counts for the one after it.
type Seen={time:number,part:number,level:number,shown:number}
function ride(o:{cpu:number,points:number,beat?:number,seconds?:number,peak?:(t:number)=>number,jump?:(t:number)=>boolean,soft?:boolean,tells?:(work:number)=>number}){
 const {beat=16.667,seconds=90,peak=()=>0}=o,seen:Seen[]=[]
 b.reset(1,!!o.soft);let t=1000,shown=1000,n=0,heard:number[]=[],asked:[number,number][]=[]
 // Every fifth picture is asked for, every other one at first, the answer comes three later, and the clock gives the middle of the last five (web/view/card.ts).
 const clock={get ms(){const l=[...heard].sort((a,b)=>a-b);return l.length<3?undefined:l[l.length>>1]},forget(){heard=[];asked=[]}}
 while(t<1000+seconds*1000){
  const work=o.points*(.1+.9*b.part**2);t+=Math.max(o.cpu,work)+peak(t-1000)
  if(t<shown)t=shown
  const next=beat?Math.max(shown+beat,Math.ceil((t-1000)/beat)*beat+1000):t
  b.frame(next,false,!!o.jump?.(next-1000),o.tells&&(()=>{n++;if(n%(heard.length<3?2:5)===0)asked.push([n,o.tells!(work+peak(next-1000))]);if(asked[0]&&n-asked[0][0]>=3){heard.push(asked.shift()![1]);if(heard.length>5)heard.shift()}return clock})());seen.push({time:next-1000,part:b.part,level:b.level,shown:next-shown});shown=next;if(!beat)t=next
 }
 const steps=seen.filter((q,i)=>i&&q.part!==seen[i-1].part),after=seen.filter(q=>q.time>1000)
 const late=after.filter(q=>q.shown>21).length/after.length
 return {seen,steps,late,first:steps[0]?.time??Infinity,settled:steps.find((q,i)=>!steps[i+1]||steps[i+1].time-q.time>2000)?.time??0,least:Math.min(...seen.map(q=>q.part)),most:Math.max(...after.map(q=>q.part)),levels:Math.max(...seen.map(q=>q.level))}
}
const said=(name:string,r:ReturnType<typeof ride>)=>console.log(name.padEnd(34),'first step',(r.first/1000).toFixed(2)+' s, at rest',(r.settled/1000).toFixed(2)+' s, steps',String(r.steps.length).padStart(2)+', scene',r.least+' to '+r.most+', late after the first second',(100*r.late).toFixed(1)+' %, level',r.levels)
for(const beat of [16.667,0]){
 const on=beat?' at 60 Hz':' unlocked'
 const slow=ride({cpu:6,points:24,beat});said('24 ms'+on,slow)
 assert.ok(slow.first<500,'24 ms: too long before the first step')
 assert.ok(slow.steps.length<=14,'24 ms: it swings')
 assert.ok(slow.late<.03,'24 ms: still late')
 const peaks=ride({cpu:6,points:12,beat,peak:t=>t%2000<13?55:0});said('12 ms and a peak every 2 s'+on,peaks)
 assert.equal(peaks.steps.length,0,'A peak every two seconds cost points')
 assert.equal(peaks.levels,0)
 const heavy=ride({cpu:8,points:40,beat});said('40 ms'+on,heavy)
 assert.ok(heavy.first<500,'40 ms: too long before the first step')
 assert.ok(heavy.settled<1200,'40 ms: too long until it rests')
 assert.ok(heavy.steps.length<=14,'40 ms: it swings')
 assert.ok(heavy.late<.05,'40 ms: still late')
 const script=ride({cpu:30,points:10,beat});said('30 ms of script'+on,script)
if(process.env.SHOW)console.log(script.steps.map(q=>[Math.round(q.time),q.part,q.level].join()).join(' '))
 assert.equal(script.seen.at(-1)!.level,2,'Late by the script: the crowd should move less often')
 assert.ok(script.seen.filter(q=>q.part<1).length/script.seen.length<.1,'Late by the script: it gave points away for nothing')
}
// The same machines, where the browser says how long the card works. Nothing may get worse, and what is late by the
// script no longer costs a single point: one look at the card says that points are not to blame.
const true_=(w:number)=>w
for(const beat of [16.667,0]){
 const on=beat?', card tells':', unlocked, card tells'
 const script=ride({cpu:30,points:10,beat,tells:true_});said('30 ms of script'+on,script)
 assert.equal(script.least,1,'Late by the script, and the card said so: it blurred the picture all the same');assert.equal(script.seen.at(-1)!.level,2)
 for(const points of [24,40]){
  const guess=ride({cpu:6,points,beat}),told=ride({cpu:6,points,beat,tells:true_});said(points+' ms'+on,told)
  assert.ok(told.first<500&&told.late<=guess.late+.005&&told.steps.length<=guess.steps.length,points+' ms: worse than without the times')
  assert.ok(told.seen.at(-1)!.part>=guess.seen.at(-1)!.part-.07,points+' ms: blurred more than it has to')
 }
}
// A card that saves power while there is little to do seems to need nearly the whole beat. The full picture comes back.
const lazy=ride({cpu:6,points:11,peak:t=>t>20000&&t<30000?11:0,seconds:150,tells:w=>Math.max(w,15.5)});said('a corner, a card that saves power',lazy);assert.equal(lazy.seen.at(-1)!.part,1)
const quick=ride({cpu:6,points:9,peak:t=>t>20000&&t<30000?14:0,tells:true_}),before=ride({cpu:6,points:9,peak:t=>t>20000&&t<30000?14:0}),back=(q:typeof quick)=>q.seen.find(x=>x.time>30000&&x.part===1)!.time-30000;said('a corner, a quick card that tells',quick)
console.log('Whole picture back after',(back(quick)/1000).toFixed(1)+' s, without the times',(back(before)/1000).toFixed(1)+' s');assert.ok(back(quick)<back(before))
// A heavy corner of the ring for ten seconds: down for it, and the whole picture back afterwards.
const corner=ride({cpu:6,points:11,peak:t=>t>20000&&t<30000?11:0});said('a heavy corner, 20 to 30 s',corner)
assert.ok(corner.seen.filter(q=>q.time<20000).every(q=>q.part===1))
assert.ok(corner.seen.find(q=>q.time>20000&&q.part<1)!.time<20500)
assert.equal(corner.seen.at(-1)!.part,1,'The whole picture did not come back')
// Nothing changes in the air.
const jumps=ride({cpu:6,points:24,seconds:12,jump:t=>t>150&&t<900});said('24 ms, in the air at first',jumps)
assert.ok(jumps.first>=900&&jumps.first<1000)
// Without a graphics card the picture keeps its size and only the crowd and the trees wait.
const none=ride({cpu:20,points:190,beat:0,seconds:30,soft:true});said('without a card',none)
assert.equal(none.least,1);assert.equal(none.levels,2)
console.log('Auto takes points from the scene within half a second, gives them back without swinging, leaves peaks, jumps, pauses and the cap alone, and never changes the size of the picture.')
