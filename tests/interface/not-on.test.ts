// A clear last round and still not in the final: the page keeps the result and does not
// call it an elimination. Run: npx tsx tests/interface/not-on.test.ts
import {strict as ok} from 'node:assert'
import {advance,create} from '../../web/competition'
import {ended,meaning,roundRows} from '../../web/interface/finish-words'
const home=(score:number,time:number)=>({status:1,score,time}),me=(q:ReturnType<typeof create>)=>roundRows(q,'Paperboat').find(r=>r.you)!
const q=create('event',0);advance(q,home(60,250),0);ok.equal(q.ended,false);advance(q,home(120,800),0);advance(q,home(0,65.32),0)
ok.equal(q.ended,true);ok.equal(q.reason,'Outside the top 25');const mine=me(q);ok.equal(mine.place,0);ok.equal(mine.faults,q.field.find(r=>r.player)!.total);ok.equal(mine.time,65.32)
ok.ok(roundRows(q,'').filter(r=>r.place).length===25,'The others ride on')
const out=create('event',0);advance(out,home(60,250),0);advance(out,{status:2,score:40,time:300},0);const gone=me(out);ok.equal(out.reason,'Eliminated');ok.equal(gone.faults,undefined);ok.equal(gone.time,undefined)
// A dressage test has no time, neither in its own championship nor in the three-day event,
// and more percent is better: the second is behind, the first ahead.
{const e=create('event',0);advance(e,home(94,104),0);ok.ok(roundRows(e,'').every(r=>r.time===undefined));advance(e,home(0,560),0);ok.equal(me(e).time,560)}
for(const [score,say] of [[60,/^\d+(\.\d+)? behind /],[95,/^\d+(\.\d+)? ahead of /]] as const){
 const d=create('dress',0);advance(d,home(score,340),0);const rows=roundRows(d,'');ok.ok(rows.every(r=>r.time===undefined))
 ok.match(meaning({score,time:340,limit:0,standing:{rows,open:true,points:true,high:true}}),say)}
// The second stop puts out in a ring, the third across the country.
ok.equal(ended(2,false),'Eliminated, second stop');ok.equal(ended(2,true),'Eliminated, third stop');ok.equal(ended(1,true),'')
console.log('Not in the final is not eliminated')
