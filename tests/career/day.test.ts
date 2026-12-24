// The great day: its pages in the order of the day, one thing seen on each, and
// what each leaves out. Three careers are ridden for it and every kind of day,
// and every way it can end, is brought about by hand.
import {strict as ok} from 'node:assert'
import {calendar} from '../../content/season-plan'
import {classes} from '../../web/contest'
import {blank,type Memory,type Result,type Round} from '../../web/career/facts'
import {day,greatOf,greats,type Asked,type Block} from '../../web/career/day'
import {day as en} from '../../content/story/en/day'
import {day as de} from '../../content/story/de/day'
import {nationCodes,nationOf} from '../../content/story/nations'
import {telling} from '../../tools/career/tell'

ok.deepEqual(Object.keys(de.see),Object.keys(en.see));for(const k of Object.keys(en.see)){ok.equal(de.see[k].length,en.see[k].length,k);ok.ok(en.see[k].length>1,k)}
for(const c of nationCodes)for(const l of ['en','de'] as const)ok.ok(nationOf(c,l).nation&&nationOf(c,l).ofnation,c+' has no name in '+l)
const sound=(x:string,l:string)=>ok.ok(!/[{}!'"]|undefined|NaN|  /.test(x)&&/^[A-ZÄÖÜ]/.test(x)&&/[.?”]$/.test(x)&&x.length<=150,`${l} (${x.length}): ${x}`)
const order=['eve','walk','gate','after','drive'],heard=new Set<string>(),left=new Set<Block>()
function read(m:Memory,o:Asked){
 const a=day(m,o,'en')!,b=day(m,o,'de')!;ok.deepEqual(day(m,o,'en'),a,'Drawn again, the same');ok.deepEqual(b.pages.map(p=>[p.page,p.without,!!p.see]),a.pages.map(p=>[p.page,p.without,!!p.see]))
 ok.deepEqual(a.pages.map(p=>p.page),order.slice(0,a.pages.length),'In the order of the day')
 for(const [l,d] of [['en',a],['de',b]] as const)for(const p of d.pages){ok.ok(p.head&&p.without.length,p.page);if(p.see)sound(p.see,l+' '+p.page);p.without.forEach(w=>left.add(w))}
 return a
}
// --- Three careers ----------------------------------------------------------------
let days=0,seen=0,pages=0
for(const [seed,level] of [[2,'strong'],[5,'strong'],[7,'fair']] as const){
 const {memory:m}=telling({seed,level,seasons:6}),once=new Set<string>(),nation=nationCodes[seed]
 for(const q of greats(m)){
  const o:Asked={at:q.at,seed,h:q.h,day:q.day,show:{place:q.place,level:q.level},cls:{cls:q.cls,tall:q.tall,stage:0},nation},before=read({...m,facts:m.facts.filter(f=>f.at<q.at)},o),all=read({...m,facts:m.facts.filter(f=>f.at<=q.at)},o)
  // What the evening says does not change once the round is ridden.
  ok.deepEqual(all.pages.slice(0,3).map(p=>p.see),before.pages.map(p=>p.see),'The evening before is not rewritten');ok.equal(before.pages.length,3,'Nobody knows on Friday how Sunday was');ok.equal(all.pages.length,5)
  days++;for(const p of all.pages){pages++;if(!p.see)continue;seen++;ok.ok(!once.has(p.see),`Seed ${seed} sees twice: ${p.see}`);once.add(p.see)}
 }
 ok.equal(day(m,{at:52+9,seed,h:1,show:{place:'paris',level:1},cls:{cls:'speed',tall:120,stage:0}}),undefined,'A Thursday is a Thursday')
}
ok.ok(days>20&&seen/pages>.6,`${seen} of ${pages} pages on ${days} days`)
// --- Every kind of day, and every way it can end -----------------------------------------
const great=[2,3].flatMap(s=>calendar(s).flatMap(q=>classes(q).flatMap(c=>greatOf({cls:c.kind,place:q.place,level:q.level})?[{at:s*52+q.week,place:q.place,level:q.level,cls:c.kind,tall:c.tall,day:c.day}]:[]))),kinds=['final','championship','nations','aachen'] as const
for(const k of kinds)ok.ok(great.some(q=>greatOf(q)===k),'The calendar has no '+k)
const spot={n:7,kind:'oxer' as const},ends:Record<string,[Partial<Round>,number]>={won:[{},1],placed:[{},3],clear:[{},8],rail:[{faults:4,rails:[spot]},12],rails:[{faults:8,rails:[spot,{n:9,kind:'upright'}]},20],stop:[{faults:4,stops:[spot]},22],out:[{end:2,faults:8,stops:[spot,spot]},0],fell:[{end:8,fell:spot},0],hand:[{end:6,faults:8},0]}
for(const kind of kinds)for(const [end,[more,pos]] of Object.entries(ends))for(let seed=1;seed<7;seed++){
 const q=great.filter(q=>greatOf(q)===kind).at(-1)!,m=blank();m.horses[1]={name:'Paperboat',sex:0,look:0,born:-7,from:'home'}
 const ride=(f:Partial<Round>,pos:number)=>{const r:Round={k:'round',at:60,place:'paris',level:0,cls:'speed',tall:110,stage:0,h:1,fresh:90,end:1,faults:0,time:60,limit:70,...f};m.facts.push(r,{k:'result',at:r.at,day:r.day,place:r.place,level:r.level,cls:r.cls,tall:r.tall,h:1,pos,of:40,prize:0,points:0,...(r.cls==='nations'?{team:pos}:{})} as Result)}
 ride({},9);ride({...q,...more},pos);const d=read(m,{at:q.at,seed,h:1,day:q.day,show:q,cls:{cls:q.cls,tall:q.tall,stage:0},nation:'NOR'});ok.equal(d.kind,kind);ok.ok(d.pages[3].see,kind+' '+end+' says nothing');for(const p of d.pages)heard.add(p.see)
}
ok.deepEqual([...left].sort(),['closing','fee','gives','points','prize','question','race','rail','rank','sums'])
console.log(`Day: ${Object.values(en.see).flat().length} things to see in each language, ${days} great days in three careers, ${seen} of ${pages} pages with something on them, none twice`)
