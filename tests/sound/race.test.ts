// The stand and the rider beside you: who is in front, who comes closer, and the last fence. And a
// town is heard within a round of forty seconds, at another moment each time.
import {strict as assert} from 'node:assert'
import {dash} from '../../content/drawn'
import {coursesAt,stops,visit} from '../../content/circuit'
import {Answers} from '../../web/sound/answers'
import {Race} from '../../web/sound/race'
import {eventsOf,worldOf} from '../../web/sound/world'

const ride=(...gaps:number[])=>{const r=new Race();return gaps.map((g,i)=>{const c=r.at(g,i===gaps.length-1);return c?c.kind+' '+c.force.toFixed(2):''})}
assert.deepEqual(ride(1.2,.9,.5,-.1,-.4,2),['','','stir 0.63','cheer 0.50','','gasp 0.60'])
assert.deepEqual(ride(-.3,.2,.4),['','gasp 0.60','cheer 1.00'])
assert.deepEqual(ride(3,2.9,2.8),['','',''],'far apart: nobody minds')

const at=(site:number)=>visit(dash(site)!,site,0,stops[site].sand),c=at(4),crowd=new Answers(),s=new Float32Array(256)
crowd.race({kind:'cheer',force:.5},c,1000);s[0]=1100;crowd.step(c,s);assert.deepEqual(crowd.list.map(q=>q.kind),['cheer'],'the stand shouts')

const towns=Array.from(stops.keys()).filter(n=>dash(n)&&worldOf(at(n))?.events);assert.ok(towns.length>=2)
for(const n of towns){
 const heard=Array.from({length:12},(_,turn)=>eventsOf(at(n),0,42,turn)),when=new Set(heard.map(l=>l[0]?.at.toFixed(1)))
 assert.ok(heard.filter(l=>l.length).length>=9,`${stops[n].city}: silent in ${heard.filter(l=>!l.length).length} of 12 rounds`);assert.ok(when.size>5,`${stops[n].city}: always at the same moment`);assert.ok(heard.every(l=>l.length<=4),stops[n].city)
 // Asked piece by piece, as the game does, it is the same.
 for(const turn of [0,3])assert.deepEqual(Array.from({length:84},(_,i)=>eventsOf(at(n),i/2,(i+1)/2,turn)).flat(),eventsOf(at(n),0,42,turn),stops[n].city)
 // A round of its class has the pace it had, and is the same whenever it is heard.
 const long=coursesAt(n)[0];assert.deepEqual(eventsOf(long,0,90,1),eventsOf(long,0,90,5))
}
console.log(`ok  the rider beside you, and ${towns.map(n=>stops[n].city).join(', ')} within a short round`)
