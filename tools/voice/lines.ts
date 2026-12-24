// Every sentence that is worth a recording, one JSON line for each: voice,
// group, id and text. First all lines whose words are always the same, for each
// pronoun. Then the ones with numbers, as they come up in many rides, the most
// frequent first. A line with a name is left to names.ts.
//   npx --no-install tsx tools/voice/lines.ts OUT.jsonl [rounds of talk for each ride]
import {writeFileSync} from 'node:fs'
import {comment,fill,nextClass,type Line,type Memory} from '../../web/show/commentary'
import {en} from '../../web/show/lines/en'
import {stops} from '../../content/circuit'
import {dice} from '../../content/people'
import {grandPrix,rest} from '../../tests/show/gp'
import {upset} from '../../tests/show/upset'
import type {Situation} from '../../web/show/situation'
import {named} from './slots'

const [out,times='6']=process.argv.slice(2),seen=new Map<string,{voice:string,group:string,id:string,text:string,n:number}>()
const other=(v:string)=>v==='caller'?'expert':'caller',parts=(l:Line)=>l.text.split(' | ').map((text,i)=>({text,voice:i%2?other(l.voice):l.voice,id:l.id+(i?'/'+(i+1):'')}))
const add=(q:{voice:string,group:string,id:string,text:string},n:number)=>{const k=q.voice+q.text,was=seen.get(k);if(was)was.n+=n;else seen.set(k,{...q,n})}
// The player is they until somebody asks. A horse is a mare or it is not.
for(const [who,weight] of [['they',2e6],['she',1e6],['he',1e6]] as const)for(const sex of ['mare','gelding'])for(const l of en.lines)for(const p of parts(l)){
 const words={...en.rider[who],...en.horse(sex)},text=fill(en.before!(p.text,words),{},words,en)
 if(text)add({...p,group:l.group,text},seen.has(p.voice+text)?0:weight)
}
const fixed=seen.size,byId=new Map(en.lines.flatMap(l=>parts(l).map(p=>[p.id,p.text] as const)))
let said=0
if(+times)for(const [k,site] of [...stops.keys()].entries())for(const tall of [120,140,160]){
 const c=grandPrix(en,{site,seed:100+k,tall,count:14,light:(['day','evening','night'] as const)[k%3]}),r=dice('lines',site,tall);let memory:Memory|undefined
 for(let i=0;i<+times;i++){
  const cls=i%3?upset(en,c,site*100+tall+i,i%3===2?.7:.16):c;memory=nextClass(memory)
  for(const q of cls.rounds){
   if(r()<.3)memory=nextClass(memory)
   const {falls,...more}=q.sit,stage=q.sit.class.stage==='jumpoff'?'jumpoff':r()<.4?'only':'first'
   const sit:Situation={...more,...(r()<.15?{falls}:{}),class:{...q.sit.class,tall,stage},rider:{...q.sit.rider,you:true,pronoun:'they'},horse:{...q.sit.horse,sex:r()<.5?'mare':'gelding'},...(r()<.4?{start:{pos:q.sit.went.length+1,of:q.sit.went.length+1}}:{})}
   for(const s of comment(en,q.course,sit,i*1000+q.seed,q.reader.moments,memory,9,rest(sit)).said){said++;if(!named(byId.get(s.id)!))add({voice:s.voice,group:s.group,id:s.id,text:s.text},1)}
  }
 }
 console.error(stops[site].city,tall,seen.size)
}
const list=[...seen.values()].sort((a,b)=>b.n-a.n)
writeFileSync(out,list.map(q=>JSON.stringify(q)).join('\n')+'\n')
console.error(`${fixed} that never change, ${list.length-fixed} with numbers, from ${said} sentences`)
