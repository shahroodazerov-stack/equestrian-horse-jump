// At the gate: three fences that decide, every reason true for its course.
import assert from 'node:assert/strict'
import {coursesAt,stops} from '../../content/circuit'
import {advice,deciders} from '../../web/interface/gate'
let count=0;const heard:string[]=[],sentences=new Set<string>();let reasons=new Map<string,number>()
for(let site=0;site<stops.length;site++)for(const c of coursesAt(site)){
 if(c.mode!==0&&c.mode!==3)continue
 const list=deciders(c,3.6),jumps=c.g.filter(g=>g.k&&!g.alt),name=stops[site].city+' '+c.id;count++
 assert.equal(list.length,3,name);assert.deepEqual(list.map(q=>q.index),[...new Set(list.map(q=>q.index))].sort((a,b)=>a-b),name)
 for(const q of list){
  const g=c.g[q.index];reasons.set(q.reason,(reasons.get(q.reason)??0)+1)
  assert.ok(g.k&&!g.alt&&g.part<2,name);assert.ok(q.why.split('. ').length<=2&&q.why.length<80,q.why)
  if(q.reason==='water')assert.equal(g.k,2)
  if(q.reason==='double')assert.ok(jumps.filter(k=>k.num===g.num).length>1)
  if(q.reason==='height')assert.equal(g.h.toFixed(2),Math.max(...jumps.map(k=>k.h)).toFixed(2))
  if(q.reason==='distance'){const p=c.g[q.index-1];assert.ok(p.k);assert.equal(Number(q.why.split(' ')[0]),Math.round(Math.hypot(g.p[0]-p.p[0],g.p[1]-p.p[1])))}
 }
 const {id,text:said}=advice(list,'Thalia',heard);assert.ok(!heard.slice(-1).includes(id),'Twice the same words');heard.push(id);assert.ok(said.split('. ').length===1&&/number \d+|water/.test(said),said);sentences.add(said.replace(/\d+/g,'n'))
}
assert.ok(reasons.size>=4,'Always the same reasons')
console.log(count+' courses: '+[...reasons].map(([r,n])=>n+' '+r).join(', '))
