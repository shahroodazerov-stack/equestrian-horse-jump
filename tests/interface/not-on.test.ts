// A clear last round and still not in the final: the page keeps the result and does not
// call it an elimination. Run: npx tsx tests/interface/not-on.test.ts
import {strict as ok} from 'node:assert'
import {advance,create} from '../../web/competition'
import {roundRows} from '../../web/interface/finish-words'
const home=(score:number,time:number)=>({status:1,score,time}),me=(q:ReturnType<typeof create>)=>roundRows(q,'Paperboat').find(r=>r.you)!
const q=create('event',0);advance(q,home(60,250),0);ok.equal(q.ended,false);advance(q,home(120,800),0);advance(q,home(0,65.32),0)
ok.equal(q.ended,true);ok.equal(q.reason,'Outside the top 25');const mine=me(q);ok.equal(mine.place,0);ok.equal(mine.faults,q.field.find(r=>r.player)!.total);ok.equal(mine.time,65.32)
ok.ok(roundRows(q,'').filter(r=>r.place).length===25,'The others ride on')
const out=create('event',0);advance(out,home(60,250),0);advance(out,{status:2,score:40,time:300},0);const gone=me(out);ok.equal(out.reason,'Eliminated');ok.equal(gone.faults,undefined);ok.equal(gone.time,undefined)
console.log('Not in the final is not eliminated')
