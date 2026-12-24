// The page of the winter: six to ten sentences on one thread, all of them
// true, the same ones in both languages, and still the same ones years later.
import assert from 'node:assert/strict'
import {fork} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {year as en} from '../../content/story/en/year'
import {year as de} from '../../content/story/de/year'
import {en as said} from '../../content/story/en'
import {answers} from '../../content/story/answers'
import {results,rounds,seasonOf} from '../../web/career/memory'
import {year,type YearPage} from '../../web/career/year'
import type {Memory} from '../../web/career/facts'
import type {Level} from '../../tools/career/play'
import {telling} from '../../tools/career/tell'

type Row={level:Level,seed:number,seasons:number,pages:YearPage[],used:string[],ms:number}
const count=(l:string)=>(l.match(/[.?!](?=\s|$)/g)??[]).length
function career(level:Level,seed:number,seasons:number):Row{
 const pages:YearPage[]=[],told:string[]=[];let ms=0
 const look=(m:Memory,s:number)=>{const t=performance.now(),a=year(m,s,'en'),b=year(m,s,'de');ms+=performance.now()-t;return {a,b}}
 const run=telling({level,seed,seasons,winter:(m,now)=>{
  const s=seasonOf(now)-1,{a,b}=look(m,s);assert.ok(a&&b,`${level} ${seed}: a year without a page`)
  const n=a.lines.reduce((n,l)=>n+count(l.line),0),all=a.lines.map(l=>l.line).join(' ')
  assert.ok(n>=6&&n<=10,`${level} ${seed} year ${s}: ${n} sentences. ${all}`)
  assert.deepEqual(b.lines.map(l=>l.key+l.take),a.lines.map(l=>l.key+l.take),'both languages tell the same')
  for(const l of [...a.lines.map(l=>l.line),...b.lines.map(l=>l.line),a.head,b.head]){assert.ok(!/[{}!]|undefined|NaN/.test(l),l);assert.ok(l.length<180,l);assert.match(l,/^[A-ZÄÖÜŻ0-9„“]/u,l)}
  assert.ok(a.lines[0].facts.length&&a.lines.at(-1)!.key.includes('.end'),'it begins with something and it ends')
  assert.equal(new Set(a.lines.map(l=>l.line)).size,a.lines.length,'nothing twice on one page: '+all)
  // True: every fact is in the memory, and none of it lies ahead.
  const known=new Set(m.facts);for(const l of a.lines)for(const f of l.facts){assert.ok(known.has(f),l.key+': a fact that is not remembered');assert.ok(f.at<=now,l.key+': tomorrow')}
  // In the order in which it happened.
  const dated=a.lines.filter(l=>l.at>s*52+1&&!/\.end|\.half|\.other/.test(l.key));for(const [i,l] of dated.entries())if(i)assert.ok(l.at>=dated[i-1].at-1,`${l.key} comes before ${dated[i-1].key}`)
  for(const p of pages)assert.notEqual(p.lines.map(l=>l.line).join(),a.lines.map(l=>l.line).join())
  pages.push(a);told.push(all)
 }})
 // Forgetting changes nothing about a year that has been told.
 for(const [i,p] of pages.entries()){const now=year(run.memory,seasonOf(rounds(run.memory)[0].at)+i,'en');assert.equal(now?.lines.map(l=>l.line).join('\n'),p.lines.map(l=>l.line).join('\n'),`${level} ${seed}: year ${i+1} is told differently later`)}
 void results
 return {level,seed,seasons,pages,used:pages.flatMap(p=>[...p.lines.map(l=>l.key+'#'+l.take),p.thread]),ms}
}

const lists:[Level,number,number][][]=[[['fair',7,8],['weak',21,5],['fair',30,3]],[['strong',3,8],['fair',12,5],['weak',2,3]],[['weak',5,8],['strong',8,5],['strong',14,3]]]
if(process.send){process.send(lists[+process.argv[2]].map(j=>career(...j)),()=>process.exit(0));await new Promise(()=>{})}
const start=performance.now(),slots=(s:string)=>[...new Set([...s.matchAll(/\{(\w+)\}/g)].map(q=>q[1].toLowerCase()))]
assert.deepEqual(Object.keys(de),Object.keys(en),'the same kinds of day in both languages')
for(const k of Object.keys(en)){
 assert.equal(de[k].length,en[k].length,k+': as many ways to say it');assert.ok(en[k].length,k)
 const [,scene,take,answer]=k.startsWith('said.')?k.split('.'):[]
 if(scene&&/^\d$/.test(take))assert.ok(said[scene]?.[+take],k+': nobody says that');if(answer&&/^\d$/.test(answer))assert.ok(answers[scene]?.[+answer],k)
 for(const [i,l] of en[k].entries()){
  for(const t of [l,de[k][i]]){assert.ok(!/["'!]|\bchampion|\bjourney|\bReise\b/i.test(t),`${k}: ${t}`);assert.ok(k.startsWith('head.')||/[.?]$/.test(t),`${k}: ${t}`)}
  assert.ok(k.startsWith('head.')||slots(l).filter(s=>['place','inplace','when','horse','n','tall','gap'].includes(s)).length===0||slots(de[k][i]).length>0,k)
 }
}
const others=Promise.all([1,2].map(i=>new Promise<Row[]>((yes,no)=>{const c=fork(fileURLToPath(import.meta.url),[String(i)],{execArgv:process.execArgv});c.once('message',m=>yes(m as Row[]));c.once('error',no);c.once('exit',n=>n&&no(new Error('Part '+i+' failed')))})))
others.catch(()=>{});const rows=[...lists[0].map(j=>career(...j)),...(await others).flat()]
const kinds=new Map<string,number>(),pages=rows.flatMap(r=>r.pages);for(const p of pages)kinds.set(p.thread,(kinds.get(p.thread)??0)+1)
for(const r of rows)for(const [i,p] of r.pages.entries())if(i)assert.notEqual(p.head,r.pages[i-1].head,'two years with one name')
assert.ok(kinds.size>6,'too few threads: '+[...kinds]);assert.ok((kinds.get('plain')??0)<=pages.length*.1,'too many years without a thread')
const lines=pages.flatMap(p=>p.lines.map(l=>l.line)),used=new Set(rows.flatMap(r=>r.used)),never=Object.keys(en).filter(k=>!k.startsWith('head.')&&!en[k].some((_,i)=>used.has(k+'#'+i)))
if(process.argv.includes('-v'))console.log(never.join(' '))
console.log(`Year: ${pages.length} winters, ${(lines.length/pages.length).toFixed(1)} lines each, ${[...kinds].sort((a,b)=>b[1]-a[1]).map(([k,n])=>k+' '+n).join(', ')}; ${never.length} of ${Object.keys(en).length} kinds not seen here, ${Math.round(Math.max(...rows.map(r=>r.ms/r.seasons)))} ms a page. ${Math.round((performance.now()-start)/1000)} s`)
