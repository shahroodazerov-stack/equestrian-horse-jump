// The page of a rival: a score, two days and a sentence. Read every few weeks
// in four careers: how often one meets Halvard is luck, and in one career he has 2 to 15 sentences.
import {strict as ok} from 'node:assert'
import {between as en} from '../../content/story/en/between'
import {calendar} from '../../content/season-plan'
import {classes} from '../../web/contest'
import {blank,riders,type Fact,type Memory,type Rider,type Round} from '../../web/career/facts'
import {between} from '../../web/career/between'
import {meetings} from '../../web/career/memory'
import {telling} from '../../tools/career/tell'

const start=Date.now(),seen=new Set<string>(),today=new Map<string,Set<string>>()
for(const k of Object.keys(en)){
 for(const s of en[k]){
  ok.ok(!/["'!]/.test(s)&&/^[A-ZÄÖÜ{]/.test(s)&&/[.?]$/.test(s)&&s.length<=90,`${k}: ${s}`)
  // They don't know that you can read it, so nobody says "you".
  if(/^(luana|halvard|valentin)\.(?!.*even)/.test(k))ok.ok(!/\b(you|your|yours)\b/i.test(s.replace(/\{\w+\}/g,'')),`${k} speaks to you: ${s}`)
 }
}
for(const [level,seed] of [['weak',5],['fair',12],['strong',3],['strong',4]] as const){
 let n=0
 telling({level,seed,seasons:5,on:s=>{
  if(n++%3)return
  for(const w of riders){
   const a=between(s.memory,w);seen.add(a.today.key)
   for(const line of [a.score,a.last?.line,a.closest?.line,a.today.line])if(line!==undefined)ok.ok(!/[{}!]|undefined|NaN/.test(line)&&line.length<=110,`${level} ${w}: ${line}`)
   for(const f of [...a.today.facts,...a.last?.facts??[],...a.closest?.facts??[]])ok.ok(s.memory.facts.includes(f),'A sentence without a fact: '+a.today.key)
   ok.deepEqual(between(s.memory,w),a,'Asked twice, said twice the same');if(meetings(s.memory,w).length)(today.get(w)??today.set(w,new Set()).get(w)!).add(a.today.line)
  }
 }})
}
for(const w of riders)ok.ok(today.get(w)!.size>8,w+' says '+today.get(w)!.size+' things in twenty years: '+[...today.get(w)!].join(' | '))
// What fifteen years did not bring is brought about here, week after week until it is said.
const at=(s:number,w:number)=>s*52+w,met=(who:Rider,w:number,v:number,s=1,h=1):Fact[]=>[{k:'round',at:at(s,w),place:'rome',level:3,cls:'grandprix',tall:150,stage:0,h,fresh:90,end:1,faults:0,time:60,limit:70},{k:'result',at:at(s,w),place:'rome',level:3,cls:'grandprix',tall:150,h,pos:v>0?4:6,of:30,prize:0,points:0,cast:[{who,pos:5,s:v}]}]
function brings(key:string,facts:Fact[],from:number){
 for(let i=0;i<10;i++)for(let k=0;k<12;k++){
  const m:Memory={...blank(),ids:{luana:k,halvard:k+1,valentin:k+2},horses:{1:{name:'Paperboat',sex:0,look:0,born:-7,from:'home'}},facts:[...facts,{k:'home',at:from+i}]},who=key.split('.')[0] as Rider,a=between(m,who)
  ok.ok(!/[{}!]|undefined|NaN/.test(a.today.line),a.today.line);seen.add(a.today.key);if(a.today.key===key)return
 }
 ok.fail(key+' is never said')
}
for(const w of riders){brings(w+'.gap.you',met(w,20,.2),at(1,20));brings(w+'.gap.they',met(w,20,-.2),at(1,20));brings(w+'.long',[...met(w,20,1.2),...met(w,20,1.4,5)],at(5,20));brings(w+'.away',met(w,3,.2),at(1,30));for(const [k,v] of [['you',1.2],['they',-1.2]] as const)brings(w+'.'+k,[10,12,14].flatMap(n=>met(w,n,v)),at(1,16))}
// She lives next door and rides the same small classes, so only the first days are without her.
brings('luana.none',[{k:'trade',at:at(1,3),what:'bought',h:1}],at(1,3))
for(const [scene,who,n,key] of [['askme','halvard',0,'true'],['askme','halvard',1,'kind'],['rein','luana',0,'rein'],['rein','luana',1,'bootlace']] as const)brings(who+'.'+key,[...met(who,20,1.2),{k:'said',at:at(1,20),scene,who,answer:n,take:0}],at(1,20))
for(const n of [0,1])brings('valentin.'+(n?'hidden':'told'),[{k:'round',at:at(1,9),place:'rome',level:1,cls:'clock',tall:120,stage:0,h:1,fresh:90,end:1,faults:4,time:60,limit:70,stops:[{n:5,kind:'water'}]},...met('valentin',20,1.2),{k:'said',at:at(1,20),scene:'question',who:'valentin',answer:n,h:1},{k:'trade',at:at(1,21),what:'sold',h:1,price:3e4,to:'valentin'}],at(1,21))
{const [r,q]=met('halvard',20,1.2);brings('halvard.retired',[r,q,{...r,at:at(1,21),end:6} as Fact],at(1,21));brings('halvard.fell',[...met('halvard',20,1.2),{...r,at:at(1,21),end:8,fell:{n:5,kind:'oxer'}} as Fact],at(1,21));brings('halvard.rested',[...met('halvard',20,1.2),{k:'home',at:at(1,22),rested:[1],open:'rome'}],at(1,22))
 brings('halvard.won',[r,q,{...q,at:at(1,22),cls:'grandprix',pos:1,cast:undefined} as Fact],at(1,23))
 brings('halvard.they',[20,22,24].flatMap(w=>met('halvard',w,-1.4)),at(1,24))
 // On courses that stand in the calendar, because what stood there is looked up.
 const real=calendar(1).filter(s=>s.week>7&&s.week<20&&s.level===2).slice(0,3).map(s=>{const c=classes(s)[0];return {...r,at:at(1,s.week),place:s.place,level:s.level,cls:c.kind,tall:c.tall} as Round});ok.equal(real.length,3)
 brings('halvard.healed',[...real.map((q,i)=>i<2?{...q,faults:4,stops:[{n:5,kind:'oxer'}]} as Fact:q as Fact),...met('halvard',20,1.2)],at(1,20));brings('luana.fell',[...met('luana',20,1.2),{...r,at:at(1,21),end:8,fell:{n:5,kind:'oxer'}} as Fact],at(1,21))}
const never=Object.keys(en).filter(k=>/^(luana|halvard|valentin)/.test(k)&&!seen.has(k))
ok.deepEqual(never,[],'Nobody ever says it')
console.log(`Between: ${Object.values(en).flat().length} lines, ${riders.map(w=>w+' '+today.get(w)!.size).join(', ')} different sentences in fifteen seasons. ${Math.round((Date.now()-start)/1000)} s`)
