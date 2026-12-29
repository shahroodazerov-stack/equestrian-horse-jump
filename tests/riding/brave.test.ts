// The straight way across the country is worth a risk: at every question of all eight courses the
// longer way costs four to seven seconds, and the game says so. On the courses of before it cost a
// third of a second at most questions, and there nothing is promised.
import assert from 'node:assert/strict'
import {trails,trailOf} from '../../content/country'
import {trailsBefore} from '../../content/country-before'
import {longer,won} from '../../web/ride/brave'

let questions=0
for(const c of trails){
 const asked=new Set(c.g.filter(g=>g.alt).map(g=>g.num));let sum=0,loops=0
 c.g.forEach((g,i)=>{
  const s=won(c,i);if(!s)return
  assert.ok(s>=4&&s<=7,`${c.land} ${g.num}: ${s} s`);assert.ok(!g.alt&&asked.has(g.num),`${c.land} ${g.num} asks nothing`)
  assert.ok(!c.g.some((o,k)=>k>i+1&&o.num===g.num&&o.alt),`${c.land} ${g.num}: said before the question is over`);sum+=s;loops++
 })
 // At Burghley one loop goes round the water at 7 and what stands behind it at 8.
 assert.equal(loops,asked.size-(c.land==='autumn'?1:0),c.land);assert.ok(Math.abs(longer(c)-sum)<=4,`${c.land}: ${longer(c)} s in all, ${sum} s one by one`);questions+=loops
 // The course of the career and of the rides before is another one, with a name of its own.
 const was=trailOf(c.land!)!;assert.notEqual(was.id,c.id);assert.ok(longer(was)<=4&&was.g.every((_,i)=>won(was,i)<=1),c.land+' as it was')
 assert.equal(new Set(trailsBefore().filter(o=>o.land===c.land).map(o=>o.id)).size,trailsBefore().filter(o=>o.land===c.land).length)
}
console.log(`brave: ${questions} questions, each worth four to seven seconds`)
