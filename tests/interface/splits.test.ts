// The times of a rival at the fences come out of his final time. They have to
// end on it exactly, stay the same every time, and never run backwards. And
// they have to look like a round: a real one, ridden in the simulation, may
// not lie far away from the same model.
import assert from 'node:assert/strict'
import {coursesAt,stops,visit} from '../../content/circuit'
import {trails} from '../../content/country'
import {intro,xc,type Course} from '../../content/courses'
import {gatesOf,points,splitsIn,splitsOf} from '../../web/interface/splits'
import {field} from '../../web/show'
import {ride} from './rider'
const arenas=stops.flatMap((_,site)=>[0,1,2,3].map(t=>visit(coursesAt(site)[t],site,site%6,false)))
let count=0,least=Infinity
for(const c of [...arenas,...trails,xc] as Course[]){
 const lines=c.circuit?field(c,c.circuit.mount%3).slice(0,8):[{name:'Clara Heller',time:c.limit*.97}],gates=gatesOf(c)
 for(const {name,time} of lines){
  const a=splitsOf(c,{name,time}),b=splitsOf(c,{name,time})
  assert.deepEqual(a,b,'The same rider rides the same round')
  assert.equal(a.length,gates.length);assert.equal(a.at(-1)!.at,time,'The last time is the final time')
  assert.ok(Math.abs(a.reduce((n,q)=>n+q.section,0)-time)<1e-9,'The sections add up to it')
  for(const q of a){assert.ok(q.section>0,`${c.name}: ${q.section}`);least=Math.min(least,q.section)}
  count++
 }
 const p=points(c)
 assert.ok(p.length>=2&&p.length<=4&&p.every((g,i)=>c.g[g].k&&c.g[g].part<2&&(!i||g>p[i-1])),c.name+': '+p)
}
// Two riders are never apart by the same number all the way.
const c=arenas[0],a=splitsOf(c,{name:'Iris Vos',time:70}),b=splitsOf(c,{name:'Jo Vale',time:70})
assert.ok(a.some((q,i)=>Math.abs(q.at-b[i].at)>.05)&&a.at(-1)!.at===b.at(-1)!.at)
assert.deepEqual(points(intro),[]);assert.deepEqual(splitsOf(c,{name:'x',time:0}),[])
// Against real rounds.
let far=0,worst='',n=0,sum=0
for(const c of [0,1,8,14,20].flatMap(site=>[0,3].map(t=>visit(coursesAt(site)[t],site,site%3,false)))){
 const r=ride(c,c.circuit!.mount%3);if(r.result.status!==1)continue
 const mine=splitsIn(r),his=splitsOf(c,{name:'Iris Vos',time:r.result.time})
 assert.ok(Math.abs(mine.at(-1)!.at-r.result.time)<.02)
 for(const g of points(c)){
  const d=Math.abs(mine.find(q=>q.gate===g)!.at-his.find(q=>q.gate===g)!.at);sum+=d;n++
  if(d>far){far=d;worst=c.name+' fence '+c.g[g].num}
 }
}
assert.ok(far<4.5&&sum/n<1.6,`${far.toFixed(2)} s at ${worst}, mean ${(sum/n).toFixed(2)}`)
console.log(`${count} rounds end on their final time, shortest section ${least.toFixed(2)} s, against real rounds ${(sum/n).toFixed(2)} s on average and ${far.toFixed(2)} s at most (${worst})`)
