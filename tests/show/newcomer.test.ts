// The first rounds of somebody who has never watched this: what a thing costs is said when it
// happens, it is true, never twice in an evening, and never so often that it becomes a lesson.
import {strict as assert} from 'node:assert'
import {trails} from '../../content/country'
import {empty} from '../../web/sim'
import {field} from '../../web/show'
import {comment,fresh,nextClass} from '../../web/show/commentary'
import {fromSingle} from '../../web/show/from-single'
import {fromTrail} from '../../web/show/from-trail'
import {en} from '../../web/show/lines/en'
import {number} from '../../web/show/lines/en/words'
import {read,type Reader} from '../../web/show/moments'
import type {Course} from '../../content/courses'
import type {Situation} from '../../web/show/situation'
import {again,klass} from './rides'
import {trail} from './trails'

const you={name:'Shahrad Test',team:'CAN',horse:'Thalia'},used=new Set<string>(),wrong:string[]=[],ok=(good:boolean,what:string)=>{if(!good)wrong.push(what)}
let rounds=0,told=0,priced=0
function check(c:Course,sit:Situation,reader:Reader,memory:ReturnType<typeof fresh>,seed:number,where:string,heard:Set<string>){
 const talk=comment(en,c,{...sit,learner:true},seed,reader.moments,memory,sit.show.sand===false&&c.land?5:9,10),list=talk.said.filter(s=>s.group==='rule'),end=reader.moments.at(-1)!
 rounds++;told+=list.length
 if(process.env.SAY){console.log('\n== '+where+' '+sit.class.stage+' '+end.kind+' '+end.faults);for(const s of talk.said)console.log((s.at/120).toFixed(1).padStart(7),s.group==='rule'?'*':' ',s.voice==='caller'?'F':'  I',s.text,`[${s.id}]`)}
 ok(list.length<=6,`${where}: ${list.length} explanations in one round`)
 ok(!comment(en,c,sit,seed,reader.moments,fresh(),9,10).said.some(s=>s.group==='rule'),`${where}: explained to somebody who knows`)
 // The first pole of somebody's life is called with its price, if there is time for a word at all.
 const cost=talk.said.filter(s=>s.group==='cost'),pole=talk.said.find(s=>s.group==='rail')
 if(pole&&!heard.has('pole')&&pole.until-pole.at>280)ok(cost.some(s=>/Pole down/.test(s.text)&&s.at<=pole.at),`${where}: ${pole.text} comes before what it costs`)
 for(const s of cost){
  const j=reader.jumps.filter(j=>j.land&&j.land<=s.at).at(-1),at=`${where}: ${s.text}`;priced++
  if(/Pole down/.test(s.text)){ok(!!j?.down,at);heard.add('pole')}
  if(/^Two down/.test(s.text))ok(reader.jumps.filter(j=>j.down&&j.land<=s.at).length>=2,at)
  if(/stays up/.test(s.text))ok(!!j?.touched&&!j.down,at)
  if(/^Stopped/.test(s.text))ok(reader.moments.some(m=>m.kind==='stop'&&s.at-m.tick>=0&&s.at-m.tick<240),at)
 }
 for(const s of list){
  const k=s.id.slice(6),at=`${where}, ${(s.at/120).toFixed(1)} s: ${s.text} [${s.id}]`,over=s.on==='after',jumps=reader.jumps.filter(j=>j.land&&j.land<=s.at),last=jumps.at(-1),before=reader.moments.filter(m=>m.tick<=s.at),stops=before.filter(m=>m.kind==='stop'||m.kind==='runout').length,down=jumps.filter(j=>j.down),stage=sit.class.stage
  used.add(k);ok(!heard.has(s.text),'twice, '+at);heard.add(s.text)
  const ahead=c.g.map((g,i)=>({g,i})).filter(q=>q.g.k&&!q.g.alt&&q.i>(last?.gate??-1))[0]?.g,parts=ahead&&c.g.filter(g=>g.k&&!g.alt&&g.num===ahead.num).length
  if(['n10','n11','n12'].includes(k))ok(!!last?.down,at)
  if(k==='n12')ok(stage==='first'&&down.length===1,at)
  if(k==='n13')ok(!!last?.touched&&!last.down,at)
  if(k==='n14'||k==='u2')ok(stops===1,at)
  if(k==='n15')ok(before.at(-1)!.pace>0,at)
  if(k==='n16')ok(+(number(s.text.split(' ')[0])??0)===c.limit&&stage==='first',at)
  if(k==='n20')ok(parts===2,at)
  if(k==='n21')ok(parts===3,at)
  if(k==='n22')ok(parts===1&&ahead!.l>.01&&ahead!.k===1,at)
  if(k==='n23')ok(parts===1&&!(ahead!.l>.01),at)
  if(k==='n24')ok(ahead?.k===2,at)
  if(['n17','n30','n31','n32'].includes(k))ok(!down.length&&!stops&&!jumps.some(j=>j.wet),at)
  if(k==='n32')ok(!sit.went.some(q=>!q.out&&!q.faults),at)
  if(k==='n31')ok(sit.went.some(q=>!q.out&&!q.faults),at)
  if(k==='n40'||k==='u8')ok(over&&end.kind==='finish'&&!end.faults,at)
  if(k==='n41')ok(over&&end.faults>0&&stage==='first',at)
  if(k==='n42'||k==='u9')ok(over&&!down.length&&!stops&&end.clock>c.limit,at)
  const best=sit.went.filter(q=>!q.out).sort((a,b)=>a.faults-b.faults||a.time-b.time)[0]
  if(k==='n43')ok(over&&best.faults===end.faults&&best.time<end.clock,at)
  if(k==='n44')ok(over&&(!best||best.faults>end.faults),at)
  if(k==='u4')ok(!!c.g[c.g.indexOf(ahead!)+1]?.alt,at)
 }
}
for(const site of [0,2,4,6,8,10,12,14,16,18,20,24,26,30]){
 let memory=fresh();const heard=new Set<string>()
 for(const [i,r] of klass(site,site%2+1,5,site+5).entries()){
  const stage=(['first','only','jumpoff'] as const)[i%3],sit=fromSingle(r.c,r.horse,you,field(r.c,r.horse,1),stage)!;check(r.c,sit,read(again(r),empty),memory,site*7+i,`${r.c.name} ${i}`,heard)
   memory=nextClass(memory)
 }
}
for(const [k,course] of trails.entries()){const {c,reader}=trail(course.land!,k%2?'beginner':'good',!!(k%3),k+1,'plain');check(c,fromTrail(c,k%3,you,field(c,k%3,1))!,reader,fresh(),k+3,c.land!,new Set())}
console.log([...used].sort().join(' '))
assert.deepEqual(wrong,[]);assert.ok(used.size>=18,`only ${used.size} of them were said`);assert.ok(priced>=5,`${priced} calls with what it costs`)
console.log(`newcomer ok, ${rounds} rounds, ${(told/rounds).toFixed(1)} explanations in each`)
