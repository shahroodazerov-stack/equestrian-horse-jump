// Records: every class with one round has one, by a rider with a year. It is
// inside the time allowed and slower than a round the tests can ride.
import assert from 'node:assert/strict'
import {coursesAt,stops} from '../../content/circuit'
import {goldTime} from '../../content/pace'
import {beats,recordOf} from '../../web/interface/records'
const who=new Map<string,number>()
stops.forEach((q,site)=>{for(const k of [1,3]){
 const c=coursesAt(site)[k],r=recordOf(c);assert.ok(r,'No record: '+q.city+' '+c.id)
 assert.ok(r.time<c.limit&&r.year>2015&&r.year<2026&&r.name&&r.horse);assert.equal(recordOf(c),r,'It stands')
 assert.ok(!beats(c,r.time)&&beats(c,r.time-.01))
 // A good round on a quick horse can take it: the pace that the course is
 // measured with is one that the tests ride (tests/challenge.ts).
 if(k===3)assert.ok(goldTime(c,1)<=r.time&&r.time<goldTime(c,1)*1.04,`${q.city} ${r.time} against ${goldTime(c,1)}`)
 who.set(r.name,(who.get(r.name)??0)+1)
}})
assert.ok(who.size>3,'More than a few hold them')
console.log([...who].map(([n,k])=>n+' '+k).join(', '))
