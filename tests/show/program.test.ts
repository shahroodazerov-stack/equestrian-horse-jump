// The championships of the main menu: from the start list to the last round nobody rides in
// silence, and what is said of the rounds before agrees with the standings.
import {strict as assert} from 'node:assert'
import {ring,schooling,xc} from '../../content/courses'
import {practice,programs} from '../../web/competition'
import {across,inAthens} from '../../web/show/from-program'
import {evening} from '../../tools/show/program'

// All of it is in Athens, but for the day across the country of the three-day event, which is ridden in one of the lands.
for(const c of [...ring,xc,...programs.flatMap(p=>p.stages.filter(c=>c.mode!==1&&!c.land))])assert.ok(inAthens(c),c.name)
assert.deepEqual(programs.flatMap(p=>p.stages.filter(c=>c.land).map(c=>[p.id,across(c)])),[['event',true]])
for(const c of [schooling,...practice.filter(c=>c!==xc)])assert.ok(!inAthens(c),`${c.name} is practice`)
let rounds=0,told=0
for(const [id,dice,who] of [['jump',0,'keyboard'],['jump',4,'near'],['jump',7,'good'],['short',1,'keyboard'],['short',5,'near'],['team',2,'keyboard'],['team',4,'near'],['event',0,'near']] as const)for(const t of evening(id,who,dice)){
 rounds++;const {said,s}=t,where=`${id} ${s.stage} of ${who} ${dice}`,me=s.field.find(q=>q.player)!,end=t.reader.moments.find(m=>m.kind==='finish')
 assert.equal(said[0]?.group,'who',`${where}: no introduction`);assert.equal(new Set(said.map(q=>q.id)).size,said.length,`${where}: a line twice`)
 for(const q of said)assert.ok(!/[{}]|undefined|NaN/.test(q.text),q.text)
 if(!end)continue
 assert.ok(said.some(q=>q.group==='end'),`${where}: ends in silence`)
 // Twenty seconds without a word is a dead line.
 const gap=Math.max(...said.slice(1).map((q,i)=>(q.at-said[i].until)/120));assert.ok(gap<(t.c.mode===2?25:21),`${where}: silent for ${gap.toFixed(0)} s`)
 const carry=me.total,now=end.faults!
 for(const q of said){
  const is=(ok:boolean)=>{told++;assert.ok(ok,`${where}: ${q.text} (${carry} before, ${now} now)`)}
  if(/everybody home|wins it|the winner is/.test(q.text))is(q.at>=end.tick)
  if(/wins it|leads with|into the lead/.test(q.text)&&t.c.mode!==2)is(false)
  if(/^Not one fault so far|whole championship|^The first faults of/.test(q.text))is(me.results.every(r=>!r.score)&&id!=='event')
  if(/whole championship|Two clear rounds in a final/.test(q.text))is(!now&&!carry)
  if(/^The score so far/.test(q.text))is(carry>=4)
  if(/so it stays at/.test(q.text))is(!now&&carry>0)
  if(/that makes/.test(q.text)&&q.group==='end')is(now>0&&carry>0)
  if(/in the lead before|lead’s gone|still be in front/.test(q.text))is(s.field.every(r=>r.out||r===me||r.total>me.total))
  if(/Nobody has fewer/.test(q.text))is(s.field.every(r=>r.out||r.total>=me.total))
  if(/start again from nothing|Two rounds for the title/.test(q.text))is(id==='jump'&&s.stage===3||id==='short'&&!s.stage)
  if(/^The last round of the championship/.test(q.text))is(id==='jump'&&s.stage===4||id==='short'&&s.stage===1)
 }
}
assert.ok(rounds>=20&&told>=12,`${told} words about the championship in ${rounds} rounds`);console.log(`championships ok, ${rounds} rounds, ${told} words about where they stand`)
