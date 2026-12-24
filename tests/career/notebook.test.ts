// Tomek's notebook and the year of the rider. Careers are played, their books
// are read, and every line is held against the facts it was made from.
import {strict as ok} from 'node:assert'
import {fork} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {notebook as en} from '../../content/story/en/notebook'
import {notebook as de} from '../../content/story/de/notebook'
import type {Line,Note} from '../../content/story/text'
import {keep,rounds,seasonOf} from '../../web/career/memory'
import {entries,pages,type Page} from '../../web/career/notebook'
import {stamp} from '../../web/rivals'
import type {Memory} from '../../web/career/facts'
import {telling} from '../../tools/career/tell'
import type {Level} from '../../tools/career/play'

const started=Date.now(),text=(l:Line)=>typeof l==='string'?l:l.see,lineOf=(n:Note):Line=>typeof n==='object'&&'after' in n?n.line:n
// --- The words ----------------------------------------------------------------
ok.deepEqual(Object.keys(de),Object.keys(en),'Both books know the same days')
for(const k of Object.keys(en)){
 ok.equal(de[k].length,en[k].length,k+' has as many lines in both languages')
 en[k].forEach((n,i)=>{
  const other=de[k][i],after=(x:Note)=>typeof x==='object'&&'after' in x?x.after:''
  ok.equal(after(n),after(other),`${k}#${i} comes back to the same line in both languages`);ok.equal(typeof lineOf(n),typeof lineOf(other),`${k}#${i} is drawn in both or in none`)
  if(after(n)){const [key,at]=after(n).split('#');ok.ok(en[key]?.[+at],`${k}#${i} comes back to a line that exists: ${after(n)}`)}
 })
 for(const [l,book] of [['en',en],['de',de]] as const)for(const n of book[k]){
  const s=text(lineOf(n)),bare=s.replace(/\{\w+\}/g,'')
  ok.ok(!/[!"']/.test(s),`${l} ${k}: ${s}`);ok.ok(s.length<=125,`${l} ${k} is long: ${s}`);ok.ok(/^[A-ZÄÖÜ{0-9„“]/.test(s)&&/[.?”“}]$/.test(s),`${l} ${k}: ${s}`)
  // About the horse. Never about himself, and never about you.
  ok.ok(!(l==='en'?/\b(I|me|my|mine|you|your|yours|we|us|our)\b/:/\b(ich|mir|mich|mein\w*|du|dir|dich|dein\w*|wir|uns|unser\w*)\b/i).test(bare),`${l} ${k} is not about the horse: ${s}`)
  ok.ok(!/champion|journey|believe|dream|\bReise\b/i.test(s),`${l} ${k}: ${s}`)
 }
}
// --- The books --------------------------------------------------------------------
const heard=new Set<string>(),counts:number[]=[];let twice=0,all=0
function check(m:Memory,o:{seed:number,level:string}){
 for(const h of Object.keys(m.horses).map(Number).filter(h=>h>0)){
  const book=pages(m,h,'en'),german=pages(m,h,'de'),of=`${o.level} ${o.seed}, horse ${h}`
  ok.deepEqual(book.map(p=>[p.at,p.key,p.take]),german.map(p=>[p.at,p.key,p.take]),of+': the same book in both languages')
  ok.equal(new Set(book.map(p=>p.at)).size,book.length,of+': one line a week');ok.ok(book.every((p,i)=>!i||p.at>book[i-1].at),of+': in the order in which it happened')
  if(book.length)ok.ok(book[0].key.startsWith('came'),of+' begins at the beginning')
  const seen=new Set<string>(),years=new Map<number,number>()
  for(const p of book){
   heard.add(p.key+'#'+p.take);years.set(seasonOf(p.at),(years.get(seasonOf(p.at))??0)+1)
   ok.ok(p.facts.length&&p.facts.every(f=>f&&m.facts.includes(f)&&f.at<=p.at),`${of}: ${p.key} is made of facts of that day or before`)
   const s=JSON.stringify(p.line);all++;if(seen.has(s))twice++;seen.add(s)
  }
  for(const p of german){const s=text(p.line);ok.ok(s.length<150&&!/[{}]|undefined|NaN/.test(s),`${of}: ${s}`)}
  for(const p of book){const s=text(p.line);ok.ok(s.length<150&&!/[{}]|undefined|NaN/.test(s),`${of}: ${s}`)}
  for(const [y,n] of years){ok.ok(n<=22,`${of} has ${n} lines in year ${y}`);if(rounds(m,{h,from:y*52,to:y*52+51}).length>25)counts.push(n)}
 }
}
const line=(p:Page)=>[p.at,p.key,p.take,text(p.line)].join(' ')
function careers(list:[Level,number,number][]){
 for(const [level,seed,seasons] of list){
  // What is written stays written: every winter the memory forgets, and the
  // book reads the same afterwards.
  const books=new Map<number,string[]>(),run=telling({seed,level,seasons,forget:true,winter(m,now){
   for(const h of Object.keys(m.horses).map(Number).filter(h=>h>0)){
    const list=pages(m,h,'en').map(line),old=books.get(h)??[];ok.deepEqual(list.slice(0,old.length),old,`${level} ${seed}, horse ${h}: an old page has changed`);books.set(h,list)
    const kept=keep(m,now);ok.deepEqual(pages(kept,h,'en').map(line),list,`${level} ${seed}, horse ${h}: forgetting has torn out a page`)
   }
  }})
  check(run.memory,{seed,level})
 }
}
type Part={heard:string[],counts:number[],twice:number,all:number}
const lists:[Level,number,number][][]=[[['weak',4,10],['strong',5,6]],[['fair',7,10],['weak',9,6]],[['strong',3,10],['fair',12,6]]]
if(process.send){careers(lists[+process.argv[2]]);process.send({heard:[...heard],counts,twice,all} satisfies Part,()=>process.exit(0));await new Promise(()=>{})}
const others=Promise.all([1,2].map(i=>new Promise<Part>((yes,no)=>{const c=fork(fileURLToPath(import.meta.url),[String(i)],{execArgv:process.execArgv});c.once('message',m=>yes(m as Part));c.once('error',no);c.once('exit',n=>n&&no(new Error('Part '+i+' failed')))})))
others.catch(()=>{});careers(lists[0])
for(const p of await others){p.heard.forEach(x=>heard.add(x));counts.push(...p.counts);twice+=p.twice;all+=p.all}
const mean=counts.reduce((a,b)=>a+b,0)/counts.length
ok.ok(mean>14&&mean<20,'About eighteen lines a year: '+mean)
ok.ok(twice<all*.03,`${twice} of ${all} lines stand twice in one book`)
const never=Object.keys(en).flatMap(k=>en[k].map((_,i)=>k+'#'+i)).filter(x=>!heard.has(x))
console.log(`Notebook: ${Object.values(en).flat().length} lines in each language, ${all} written in six careers, ${mean.toFixed(1)} a year for a horse that goes out, ${twice} twice, ${never.length} not seen here. ${Math.round((Date.now()-started)/1000)} s`)
export {entries,stamp}
