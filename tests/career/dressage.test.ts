// The dressage championship of the main menu on the schooled horse of version 31: his own aids
// win it, a guided ride without a fault ends in the middle, and whoever asks late or forgets half
// of the figures is behind that. One that was begun before is finished as it was begun.
// Run: npx tsx tests/career/dressage.test.ts
import {strict as ok} from 'node:assert'
import {advance,create,mean,order,placeOf,programs,ridingOf,rivalResult} from '../../web/competition'
import {older,tested} from '../../web/career/riding'
import {checked,fresh} from '../../web/vault'
import {aids,asks,keyed,module31,rideTest,type Hand} from '../../tools/riding/dressage'

const plan=programs.find(p=>p.id==='dress')!,wasm=module31(),n=300
const again=(s:object)=>checked(JSON.parse(JSON.stringify({...fresh(),session:s}))).session!
// Asks for a figure so many seconds after it begins, and forgets some.
const late=(delay:number,forgets=0):Hand=>{
 const own=asks();let at=-1,from=0,r=9,gone=false
 return (s,j,m,x,core)=>{
  own(s,j,m,x,core)
  if(j.index!==at){at=j.index;from=s[0];r=r*16807%2147483647;gone=r/2147483647<forgets}
  if(s[0]-from<delay*120||gone&&m.special){x[2]=x[4]=x[7]=0;if(m.gait)x[3]=0}
 }
}
// A test goes this way or that by a stride, so a rider with small errors of his own is measured over five of them.
const ride=(hand:(k:number)=>Hand,times:number)=>plan.stages.map(c=>mean(Array.from({length:times},(_,k)=>{const r=rideTest(wasm,c.id,hand(k));ok.ok(r.done||times>1,'Rides '+c.id+' to its end');return {status:1,score:r.score,time:0}})))
const places=(scores:number[])=>Array.from({length:n},(_,k)=>{
 const s=create('dress',k%3,700+k*13)
 for(const score of scores)if(!s.ended)advance(s,{status:1,score,time:400},0)
 return placeOf(s,order(s),s.field.find(q=>q.player)!)
}).sort((a,b)=>a-b)
const riders:Record<string,(k:number)=>Hand>={aids:k=>aids(.06,(k+1)*7919),asks,keys:()=>keyed(),late:()=>late(1),lost:()=>late(2,.5)},at:Record<string,number>={},won:Record<string,number>={}
for(const [who,hand] of Object.entries(riders)){
 const scores=ride(hand,who==='aids'?5:1),all=places(scores);at[who]=all[n/2];won[who]=all.filter(p=>p===1).length/n
 console.log(`${who}: ${mean(scores.map(score=>({status:1,score,time:0}))).toFixed(1)} %, middle place ${at[who]} of 72, wins ${Math.round(100*won[who])} %, a medal ${Math.round(100*all.filter(p=>p<=3).length/n)} %`)
}
ok.ok(at.aids<=5&&won.aids>.05&&won.aids<.5,'Clean aids can win and do not always')
ok.ok(at.keys>at.aids&&at.keys<30,'Clean aids on keys are in the better half')
ok.ok(!won.asks&&at.asks>at.keys&&at.asks<40,'A guided ride without a fault is in the middle and never wins')
ok.ok(at.late>at.asks+10&&at.lost>at.late+5&&at.lost<72,'Whoever asks late is behind it, and whoever forgets half of the figures behind that')
// --- What was begun before -----------------------------------------------------------------
const now=create('dress',0);ok.equal(ridingOf(now,plan.stages[0]),tested);ok.equal(again(now).flat,tested)
ok.throws(()=>again({...now,flat:21}),'A test is judged only on a schooled horse')
const was=create('dress',0);delete was.flat
const old=again(was),q=old.field.find(q=>!q.player)!;ok.equal(ridingOf(old,plan.stages[0]),older)
ok.deepEqual(rivalResult(q,plan.stages[0],old.seed,ridingOf(old,plan.stages[0])),rivalResult(q,plan.stages[0],old.seed))
advance(old,{status:1,score:90,time:340},0);ok.deepEqual(old.field.find(p=>p.bib===q.bib)!.results[0],rivalResult(q,plan.stages[0],old.seed))
