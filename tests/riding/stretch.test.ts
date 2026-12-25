// The school in the open: ten questions out of the eight courses, each to be ridden by itself,
// and the three-day event on the friendliest of them. What was begun in Attica ends there.
import assert from 'node:assert/strict'
import {len,suggested,xc} from '../../content/courses'
import {parts,stretches,wholeOf} from '../../content/stretch'
import {trails} from '../../content/country'
import {create,park,practice,ridingOf,rivalResult,stagesOf} from '../../web/competition'
import {galloped} from '../../web/career/riding'
import {relief} from '../../web/wild-relief'
import {longer} from '../../web/ride/brave'
import {ridden} from '../../tools/shoot/scripted'

assert.equal(new Set(parts.map(c=>c.id)).size,10);assert.equal(new Set(parts.map(c=>c.land)).size,8,'Every landscape is seen')
for(const [k,c] of parts.entries()){
 const whole=wholeOf(c),q=stretches[k],fences=c.g.filter(g=>g.k),easy=suggested(c,true)
 assert.ok(whole!==c&&trails.includes(whole)&&whole.land===c.land);assert.equal(relief(c),relief(whole),'The same landscape')
 assert.deepEqual([...new Set(fences.map(g=>g.num))],Array.from({length:q.to-q.from+1},(_,i)=>q.from+i),c.id)
 assert.ok(fences.every(g=>whole.g.includes(g))&&c.route.every(p=>whole.route.includes(p)),'Nothing was moved')
 // Room to get going and to pull up, and no other fence of the course on the way.
 const at=(p:readonly number[])=>Math.min(...c.route.map((r,i)=>len(r,p as [number,number])<1.2?i:1e9))
 assert.ok(at(fences[0].p)*.6>30,c.id+' begins too close');assert.ok(!whole.g.some(g=>g.k&&!g.alt&&!fences.includes(g)&&at(g.p)<1e9),c.id+' goes through another fence')
 assert.ok(len(easy.at(-1)!,c.route.at(-1)!)<.1&&len(easy[0],c.route[0])<2,c.id+': the longer way comes back')
 assert.ok(!c.g.some(g=>g.alt)||longer(c)>=4,c.id+' asks nothing')
 let home=0,clear=0;for(const seed of [1,2,3]){const run=ridden({rider:'near',seed,land:300+k}),r=run.rec.result;home+=+(r.status===1);clear+=+(r.status===1&&!r.score)}
 console.log(c.id.padEnd(24),c.name.padEnd(17),c.len.toFixed(0)+' m',home+' of 3 home',clear+' clear');assert.ok(home>=2&&clear>=1,c.id)
}
assert.ok(practice.includes(parts[3])&&practice.includes(parts[6])&&practice[4]===park&&park.land==='bluegrass')
// The three-day event.
const s=create('event',0);assert.equal(stagesOf(s)[1],park);assert.equal(ridingOf(s,park),galloped)
// The others keep their share of clear rounds and of those who are late, whatever time a course allows.
for(const c of [xc,park]){let late=0,n=0;for(const seed of [1,2,3])for(const q of create('event',0,seed).field){n++;late+=+(rivalResult(q,c,seed*99).time>c.limit)}console.log(c.id,late,'of',n,'late');assert.ok(late/n>.4&&late/n<.7,c.id)}
const {open,...before}=s;assert.equal(open,galloped);assert.equal(stagesOf(before)[1],xc,'What was begun in Attica');assert.equal(ridingOf({...before,v:25},xc),21);assert.equal(stagesOf({...before,v:22})[1],xc)
console.log('stretch ok')
