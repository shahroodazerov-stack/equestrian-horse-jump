// Who stands at the gate: the trainer and the groom always, a rival only where he rides,
// and the face says what has happened.
import assert from 'node:assert/strict'
import {play} from '../../tools/career/play'
import {atHome,cast} from '../../web/career/cast'
import {rounds} from '../../web/career/memory'
import {castIds} from '../../web/rivals'
import * as K from '../../web/career'

const seen={classes:0,worry:0,joy:0,rival:0,rode:0,lead:0}
for(const [level,seed] of [['weak',3],['fair',4],['strong',7]] as const)play({level,seed,seasons:2,on:{gate(at,t){
 const c=at.career,y=c.state!,m=at.memory,q=cast(c,m),ids=castIds(y.world),l=y.visit!.live!;seen.classes++
 assert.ok(q.tomek&&q.hanneke)
 const now=K.now(c),last=rounds(m,{from:now,to:now}).at(-1);if(last&&(last.end>1||last.stops?.length)){seen.worry++;assert.equal(q.tomek.look,'worry');assert.equal(q.hanneke.look,'worry')}
 const lead=K.chase(y,t.cls,l,t.stage)
 for(const who of ['luana','halvard','valentin'] as const){
  const s=q[who],id=ids[who];if(!s){assert.ok(id===undefined||!l.rows.some(r=>r.id===id),`${who} rides and is not there`);continue}
  seen.rival++;if(s.rode)seen.rode++
  assert.ok(y.visit!.line.riders.includes(id!)||l.rows.some(r=>r.id===id));if(lead&&lead.id===id){seen.lead++;assert.equal(s.look,'joy');assert.ok(s.rode&&s.horse)}
  if(s.horse)assert.equal(s.horse,l.rows.find(r=>r.id===id)!.h)
 }
 if(q.tomek.look==='joy')seen.joy++
 assert.deepEqual(cast(c,m),q,'Asked twice, the same')
}}})
assert.deepEqual(cast({} as K.Career,{} as never),atHome)
for(const [k,n] of Object.entries(seen))assert.ok(n>0,'Never '+k)
console.log('Cast: '+Object.entries(seen).map(([k,n])=>k+' '+n).join(', '))
