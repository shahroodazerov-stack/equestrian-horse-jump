// The great day: its pages in the order of the day, and what each leaves out.
// Four careers are ridden for it, and every kind of day is brought about by hand.
import {strict as ok} from 'node:assert'
import {calendar} from '../../content/season-plan'
import {classes} from '../../web/contest'
import {blank,type Memory,type Result} from '../../web/career/facts'
import {day,greatOf,greats,type Asked,type Block} from '../../web/career/day'
import {nationCodes,nationOf} from '../../content/story/nations'
import {play} from '../../tools/career/play'

for(const c of nationCodes)ok.ok(nationOf(c,'en').nation&&nationOf(c,'en').ofnation,c+' has no name')
const order=['eve','walk','gate','after','drive'],left=new Set<Block>()
function read(m:Memory,o:Asked){
 const a=day(m,o,'en')!;ok.deepEqual(day(m,o,'en'),a,'Drawn again, the same');ok.deepEqual(a.pages.map(p=>p.page),order.slice(0,a.pages.length),'In the order of the day')
 for(const p of a.pages){ok.ok(p.head&&p.without.length,p.page);p.without.forEach(w=>left.add(w))}
 return a
}
let days=0
for(const [seed,level] of [[2,'strong'],[3,'strong'],[5,'strong'],[7,'fair']] as const){
 const {memory:m}=play({seed,level,seasons:6})
 greats(m).forEach((q,i)=>{
  const o:Asked={at:q.at,h:q.h,day:q.day,show:{place:q.place,level:q.level},cls:{cls:q.cls,tall:q.tall,stage:0}},before=read({...m,facts:m.facts.filter(f=>f.at<q.at)},o),all=read({...m,facts:m.facts.filter(f=>f.at<=q.at)},o)
  ok.equal(before.pages.length,3,'Nobody knows on Friday how Sunday was');ok.equal(all.pages.length,5);ok.equal(all.nth,i+1);days++
 })
 ok.equal(day(m,{at:52+9,h:1,show:{place:'paris',level:1},cls:{cls:'speed',tall:120,stage:0}}),undefined,'A Thursday is a Thursday')
}
ok.ok(days>20,days+' great days')
// Every kind of day stands in the calendar and leaves out the same things.
const great=[2,3].flatMap(s=>calendar(s).flatMap(q=>classes(q).flatMap(c=>greatOf({cls:c.kind,place:q.place,level:q.level})?[{at:s*52+q.week,place:q.place,level:q.level,cls:c.kind,tall:c.tall,day:c.day}]:[])))
for(const kind of ['final','championship','nations','aachen'] as const){
 const q=great.find(q=>greatOf(q)===kind)!;ok.ok(q,'The calendar has no '+kind);const m=blank();m.horses[1]={name:'Paperboat',sex:0,look:0,born:-7,from:'home'}
 m.facts.push({k:'result',at:q.at,day:q.day,place:q.place,level:q.level,cls:q.cls,tall:q.tall,h:1,pos:4,of:40,prize:0,points:0} as Result)
 const d=read(m,{at:q.at,h:1,day:q.day,show:q,cls:{cls:q.cls,tall:q.tall,stage:0}});ok.equal(d.kind,kind);ok.equal(d.pages.length,5);ok.ok(d.name)
}
ok.deepEqual([...left].sort(),['closing','fee','gives','points','prize','question','race','rail','rank','sums'])
console.log(`Day: ${days} great days in four careers, and what each page leaves out`)
