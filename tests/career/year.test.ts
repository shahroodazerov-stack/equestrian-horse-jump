// The page of the winter: a list of dates, all of them true, in the order in
// which they happened, and still the same ones years later.
import assert from 'node:assert/strict'
import {year as en} from '../../content/story/en/year'
import {results,rounds,seasonOf} from '../../web/career/memory'
import {year,type YearPage} from '../../web/career/year'
import type {Memory} from '../../web/career/facts'
import type {Level} from '../../tools/career/play'
import {telling} from '../../tools/career/tell'

const start=performance.now(),used=new Set<string>(),sizes:number[]=[]
for(const [k,t] of Object.entries(en)){assert.ok(!/["'!]|\bchampion|\bjourney/i.test(t),`${k}: ${t}`);assert.ok(k==='head'||/\.$/.test(t),`${k}: ${t}`)}
function check(m:Memory,s:number,now:number,of:string):YearPage{
 const p=year(m,s,'en');assert.ok(p,of+': a year without a page');const known=new Set(m.facts)
 assert.ok(p.lines.length>1&&p.lines.length<11,`${of}: ${p.lines.length} lines`);assert.equal(new Set(p.lines.map(l=>l.line)).size,p.lines.length,of+': nothing twice on one page')
 for(const l of [p.head,...p.lines.map(l=>l.line)]){assert.ok(!/[{}!]|undefined|NaN/.test(l),l);assert.ok(l.length<=90,l);assert.match(l,/^[A-Z0-9]/u,l)}
 // True: every fact is in the memory, and none of it lies ahead or in another year.
 for(const l of p.lines){used.add(l.key);for(const f of l.facts){assert.ok(known.has(f),l.key+': a fact that is not remembered');assert.ok(f.at<=now,l.key+': tomorrow')}assert.ok(l.facts.some(f=>seasonOf(f.at)===s),l.key+' is of another year')}
 p.lines.forEach((l,i)=>assert.ok(!i||l.at>=p.lines[i-1].at,`${l.key} comes before ${p.lines[i-1]?.key}`))
 assert.equal(p.head,`${rounds(m,{from:s*52,to:s*52+51,stage:0}).filter(r=>r.h>0).length} starts, ${results(m,{from:s*52,to:s*52+51}).filter(q=>q.pos===1&&q.cls!=='nations'&&q.h>0).length} won`)
 sizes.push(p.lines.length);return p
}
for(const [level,seed,seasons] of [['fair',7,6],['strong',3,7],['weak',5,6]] as [Level,number,number][]){
 const pages=new Map<number,string>()
 const run=telling({level,seed,seasons,forget:true,winter:(m,now)=>{const s=seasonOf(now)-1,p=check(m,s,now,`${level} ${seed} year ${s}`);pages.set(s,p.lines.map(l=>l.line).join('\n'))}})
 for(const [s,text] of pages)assert.equal(year(run.memory,s)?.lines.map(l=>l.line).join('\n'),text,`${level} ${seed}: year ${s} is told differently later`)
 const list=[...pages.values()];list.forEach((t,i)=>assert.ok(!list.slice(0,i).includes(t),'Two years with one list'))
}
const never=Object.keys(en).filter(k=>k!=='head'&&!used.has(k))
if(process.argv.includes('-v'))console.log(never.join(' '))
assert.ok(used.size>15,'Too few kinds of day: '+[...used])
console.log(`Year: ${sizes.length} winters, ${(sizes.reduce((a,b)=>a+b,0)/sizes.length).toFixed(1)} lines each, ${used.size} kinds of day, not seen here: ${never.join(' ')||'none'}. ${Math.round((performance.now()-start)/1000)} s`)
