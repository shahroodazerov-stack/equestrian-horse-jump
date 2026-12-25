// The times of a rival at the fences come out of his final time. They have to
// end on it exactly, stay the same every time, and never run backwards. And
// they have to look like a round: a real one, ridden in the simulation, may
// not lie far away from the same model.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {coursesAt,stops,visit} from '../../content/circuit'
import {trails} from '../../content/country'
import {raised} from '../../content/classes'
import {cut} from '../../content/jumpoff'
import {intro,xc,type Course} from '../../content/courses'
import {gatesOf,known,modelled,points,sharesOf,splitsIn,splitsOf} from '../../web/interface/splits'
import {field} from '../../web/show'
import {newest} from '../../web/riding-core'
import {neutral} from '../../content/horse'
import {traitsOf} from '../../content/horses'
import {packAssists,presets} from '../../content/ride-events'
import {Rider,skills} from '../../tools/riding/players'
import {Run} from '../../web/run'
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
// Every course of the tour has been ridden for the table, at any height and both
// ways round. What has no row is worked out from its line and still adds up.
let ridden=0
for(const c of arenas){const row=known(c);if(!row)continue;ridden++;assert.equal(sharesOf(row[0]).length,gatesOf(c).length,c.id);assert.equal(row[1].length,c.g.filter(g=>g.k&&!g.alt).length,c.id);assert.ok(sharesOf(row[0]).every((q,i,all)=>q>(all[i-1]??0)),c.id)}
assert.equal(ridden,arenas.length,'A course without a row: run tools/interface/splits.mts')
const grand=coursesAt(3)[0];assert.deepEqual(known(raised(grand,140,true)),known(grand));assert.ok(known(cut(grand)),'The jump-off as well')
assert.equal(known(intro),undefined);assert.ok(Math.abs(modelled(intro).at(-1)!-1)<1e-9)
// How far his own way lies from the common one.
let own=0,m=0
for(const a of arenas.slice(0,60)){const q=sharesOf(known(a)![0]),r=splitsOf(a,{name:'Iris Vos',time:70});for(const p of points(a)){const i=r.findIndex(k=>k.gate===p);own+=Math.abs(r[i].at-q[i]*70);m++}}
assert.ok(own/m>.04&&own/m<.16,`His own way: ${(own/m).toFixed(2)} s`)
// Against real rounds, on the riding that the table was ridden on and that the game rides on.
const now=new WebAssembly.Module(readFileSync(`public/ride${newest(0)}.wasm`))
function round(c:Course){
 const run=new Run(now,c,0,packAssists(presets.club,newest(0)),0,0,undefined,{version:newest(0),mount:{...neutral,...traitsOf(0)}}),man=new Rider(c,skills.good,'1')
 while(!run.finished&&run.s[0]<120*c.limit*1.8)run.step(man.ride(run.s))
 return run.finish()
}
let far=0,worst='',n=0,sum=0
for(const c of [0,1,8,14,20].flatMap(site=>[0,3].map(t=>visit(coursesAt(site)[t],site,site%3,false)))){
 const r=round(c);if(r.result.status!==1)continue
 const mine=splitsIn(r),his=splitsOf(c,{name:'Iris Vos',time:r.result.time})
 assert.ok(Math.abs(mine.at(-1)!.at-r.result.time)<.02)
 for(const g of points(c)){
  const d=Math.abs(mine.find(q=>q.gate===g)!.at-his.find(q=>q.gate===g)!.at);sum+=d;n++
  if(d>far){far=d;worst=c.name+' fence '+c.g[g].num}
 }
}
// A living hand on the reins, up to two and a half minutes long: not the same to the tenth.
assert.ok(far<1.8&&sum/n<.5,`${far.toFixed(2)} s at ${worst}, mean ${(sum/n).toFixed(2)}`)
console.log(`${count} rounds end on their final time, shortest section ${least.toFixed(2)} s, against real rounds ${(sum/n).toFixed(2)} s on average and ${far.toFixed(2)} s at most (${worst}), his own way ${(own/m).toFixed(2)} s`)
