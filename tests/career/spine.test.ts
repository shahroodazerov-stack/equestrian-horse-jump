// The long thread of a season. Each ending is brought about once by hand, and
// six careers are listened to: a thread begins only on something that happened,
// ends in the same season or the next, and never says the same sentence twice.
import {strict as ok} from 'node:assert'
import {calendar} from '../../content/season-plan'
import {classes} from '../../web/contest'
import {blank,type Fact,type Memory,type Result,type Round,type Spot} from '../../web/career/facts'
import {all,checkedMemory,has,seasonOf} from '../../web/career/memory'
import {chain,runs,standing,thread,type SpineKind} from '../../web/career/spine'
import {settle} from '../../web/career/story'
import {spine as en} from '../../content/story/en/spine'
import {spine as de} from '../../content/story/de/spine'
import {threads} from '../../content/story/threads'
import {telling} from '../../tools/career/tell'

const langs={en,de}
ok.deepEqual(Object.keys(de).sort(),Object.keys(en).sort(),'Both languages know the same turns')
for(const l of ['en','de'] as const)for(const [k,list] of Object.entries(langs[l])){
 ok.equal(list.length,en[k].length,k+' has as many ways in both languages');ok.equal(new Set(list.map(t=>t.at(-1))).size,list.length,k+' repeats itself')
 for(const t of list)for(const s of t)ok.ok(!/[!'"]/.test(s)&&!/champion|journey|believe|\bReise\b/i.test(s),`${l} ${k}: ${s}`)
}
for(const k of ['fear','young','old'])ok.ok(new Set(Object.keys(en).filter(q=>q.startsWith(k+'.')&&q.includes('end.')).map(q=>q.split('end.')[1])).size>=3,k+' can end in three ways')

// --- By hand -----------------------------------------------------------------------
type More=Partial<Round>
const at=(s:number,w:number)=>s*52+w
// Real shows of a season with an upright and an oxer in the class, three weeks apart.
const seen=new Map<number,{at:number,place:string,level:number,cls:Round['cls'],tall:number,day:number}[]>()
function shows(s:number){
 if(!seen.has(s))seen.set(s,calendar(s).filter(q=>q.level<2).flatMap(q=>{const c=classes(q).find(c=>!['ride','combined'].includes(c.kind));return c?[{at:at(s,q.week),place:q.place,level:q.level,cls:c.kind,tall:c.tall,day:c.day}]:[]}).filter(q=>has(q,'upright').length&&has(q,'oxer').length).reduce((l,q)=>l.length&&q.at-l.at(-1)!.at<3?l:[...l,q],[] as {at:number,place:string,level:number,cls:Round['cls'],tall:number,day:number}[]))
 return seen.get(s)!
}
const upright:Spot={n:4,kind:'upright'},no={stops:[upright],faults:4},home=(m:Memory,s:number,from:number,to:number)=>{for(let w=from;w<=to;w++)m.facts.push({k:'home',at:at(s,w)})}
const memory=(born:number):Memory=>{const m=blank();m.horses[1]={name:'Paperboat',sex:0,look:0,born,from:'market'};m.horses[2]={name:'Quiet Lantern',sex:1,look:2,born:-4,from:'home'};return m}
function ride(m:Memory,s:number,i:number,more:More={},pos=5){const q=shows(s)[i],r:Round={k:'round',stage:0,h:1,fresh:90,end:1,faults:0,time:60,limit:70,...q,...more};m.facts.push(r,{k:'result',at:r.at,day:r.day,place:r.place,level:r.level,cls:r.cls,tall:r.tall,h:r.h,pos,of:20,prize:0,points:0} as Result);return r}
const sold=(m:Memory,a:number,more={})=>m.facts.push({k:'trade',at:a,what:'sold',h:1,price:9000,...more})
const put=(m:Memory,...f:Fact[])=>{m.facts.push(...f)}
const twice=()=>{const m=memory(-9);ride(m,1,0,no);ride(m,1,1,no);return m}
const young=()=>{const m=memory(-4);put(m,{k:'trade',at:at(1,2),what:'bought',h:1,price:9000});return m}
// Fifteen in the third season, and a winner in the second.
const old=()=>{const m=memory(-12);ride(m,2,2,{tall:140},1);return m}
const named=(place?:string,until=0)=>{const m=old();ride(m,3,0);put(m,{k:'vow',at:shows(3)[0].at+1,id:1,to:'tomek',what:'last',h:1,until,...(place?{place}:{})});m.next=2;return m}
const natter=(answer:number,pos=20)=>{const m=memory(-9);put(m,{k:'said',at:at(1,30),scene:'askme',who:'halvard',answer,take:0},{k:'theirs',at:at(1,38),who:'halvard',horse:'Nattergal',place:'rome',level:4,cls:'grandprix',tall:155,pos,of:40});home(m,2,1,30);return m}
const s3=shows(3)
const endings:Record<string,()=>Memory>={
 'fear.end.over':()=>{const m=twice();for(const i of [3,4,5])ride(m,1,i);return m},
 'fear.end.won':()=>{const m=twice();for(const i of [3,4,5])ride(m,1,i,{},i===4?1:6);return m},
 'fear.end.sold':()=>{const m=twice();sold(m,shows(1)[2].at);return m},
 'fear.end.told':()=>{const m=twice(),a=shows(1)[2].at;put(m,{k:'said',at:a,scene:'question',who:'valentin',answer:0,h:1});sold(m,a,{to:'valentin'});return m},
 'fear.end.hid':()=>{const m=twice(),a=shows(1)[2].at;put(m,{k:'said',at:a,scene:'question',who:'valentin',answer:1,h:1});sold(m,a,{to:'valentin'});return m},
 'fear.end.field':()=>{const m=twice();put(m,{k:'trade',at:shows(1)[2].at,what:'retired',h:1});return m},
 'fear.end.still':()=>{const m=twice();home(m,2,47,49);return m},
 'fear.end.half':()=>{const m=twice();ride(m,1,3);home(m,2,47,49);return m},
 'young.end.ready':()=>{const m=young();for(const i of [0,2,4])ride(m,1,i,{tall:110});for(const i of [0,3])ride(m,2,i,{tall:125});home(m,2,47,49);return m},
 'young.end.slow':()=>{const m=young();for(const i of [0,2,4,6])ride(m,1,i,{tall:110});home(m,2,47,49);return m},
 'young.end.early':()=>{const m=young();for(const i of [0,1,2,3])ride(m,1,i,{tall:125,fresh:50});home(m,2,47,49);return m},
 'young.end.broken':()=>{const m=young();for(const i of [0,1,2,3])ride(m,1,i,{tall:125,fresh:50});put(m,{k:'body',at:at(1,30),h:1,what:'hurt',weeks:14});home(m,2,47,49);return m},
 'young.end.unknown':()=>{const m=young();ride(m,1,0,{tall:110});home(m,2,47,49);return m},
 'young.end.sold':()=>{const m=young();ride(m,1,0,{tall:110});sold(m,at(1,30));return m},
 'young.end.field':()=>{const m=young();ride(m,1,0,{tall:110});put(m,{k:'trade',at:at(1,30),what:'retired',h:1});return m},
 'old.end.first':()=>{const m=old();ride(m,3,0);ride(m,3,2,{},1);put(m,{k:'trade',at:s3[2].at+1,what:'retired',h:1});return m},
 'old.end.clear':()=>{const m=old();ride(m,3,0);put(m,{k:'trade',at:s3[0].at+1,what:'retired',h:1});return m},
 'old.end.field':()=>{const m=old();ride(m,3,0,{faults:4,rails:[upright]});put(m,{k:'trade',at:s3[0].at+1,what:'retired',h:1});return m},
 'old.end.sold':()=>{const m=old();ride(m,3,0);sold(m,s3[0].at+1);return m},
 'old.end.silent':()=>{const m=old();ride(m,3,0);home(m,3,s3[0].at%52+1,40);return m},
 'old.end.goes':()=>{const m=old();for(const i of [0,3,6])ride(m,3,i);for(const i of [0,3,shows(4).filter(q=>q.at<at(4,45)).length-1])ride(m,4,i);home(m,4,46,49);return m},
 'old.end.named':()=>{const m=named(s3[2].place,s3[2].at);ride(m,3,2);put(m,...settle(m,s3[2].at+9));return m},
 'old.end.before':()=>{const m=named(s3[2].place,s3[2].at);put(m,...settle(m,s3[2].at+9));return m},
 'old.end.autumn':()=>{const m=named(undefined,at(3,48));ride(m,3,3);put(m,...settle(m,at(4,5)));return m},
 'natter.end.right':()=>natter(0,2),'natter.end.true':()=>natter(0),'natter.end.kind':()=>natter(1),
 'natter.end.goes':()=>{const m=natter(0);put(m,{k:'theirs',at:at(2,40),who:'halvard',horse:'Nattergal',place:'rome',level:4,cls:'grandprix',tall:155,pos:9,of:40});home(m,2,47,49);return m}
}
function whole(m:Memory,season:number,of:string){
 for(const l of ['en','de'] as const){
  const t=thread(m,season,l)!;ok.ok(t,of+' is told');const words=t.title.split(' ').length
  ok.ok(words>1&&words<7,`${l} title: ${t.title}`);ok.ok(t.stands.length<43,`${l} ${of}: ${t.stands}`);ok.ok(t.line.length>20&&t.line.length<200,`${l} ${of} ${t.line.length}: ${t.line}`)
  for(const s of [t.title,t.stands,t.line])ok.ok(!/[{}]|undefined|NaN/.test(s)&&/^[\p{Lu}\d]/u.test(s),`${l} ${of}: ${s}`)
  ok.ok(t.facts.length&&t.facts.every(f=>m.facts.includes(f)),of+' is made of facts')
 }
 return thread(m,season)!
}
const ended=new Set<string>()
for(const [name,make] of Object.entries(endings)){
 const m=make();m.facts.sort((a,b)=>a.at-b.at);const kind=name.split('.')[0] as SpineKind,run=runs(m).find(r=>r.kind===kind);ok.ok(run,name+' does not begin: '+runs(m).map(r=>r.kind))
 ok.equal(run.kind+'.'+run.end?.key,name);ended.add(name);ok.ok(seasonOf(run.end!.at)-seasonOf(run.from)<2,name+' takes too long')
 const t=whole({...m,facts:m.facts.filter(f=>f.at<=run.end!.at)},seasonOf(run.end!.at),name);if(t.kind===kind)ok.ok(t.ended&&t.key===kind+'.'+run.end!.key||t.key.includes('end.'),name+' says '+t.key)
}
for(const k of Object.keys(en).filter(k=>k.includes('end.')&&!/^fear\.water/.test(k)&&k!=='fear.end.round'))ok.ok(ended.has(k),k+' has not been reached')
{ // Water has its own way out: shows without any.
 const m=memory(-9),w:Spot={n:5,kind:'water'};ride(m,1,0,{stops:[w],faults:4});ride(m,1,1,{stops:[w],faults:4});let n=0
 for(const s of [1,2])shows(s).forEach((q,i)=>{if((s===2||i>1)&&!has(q,'water').length&&n<7){ride(m,s,i);n++}});home(m,2,47,49);m.facts.sort((a,b)=>a.at-b.at);ok.equal(runs(m).find(r=>r.kind==='fear')?.end?.key,'end.round');whole(m,2,'fear.end.round')
}
// --- What does not begin -------------------------------------------------------------
{
 ok.equal(thread(blank(),1),null)
 const m=memory(-9);ride(m,1,0,no);ok.equal(thread(m,1),null,'One stop is a bad day');put(m,{...(m.facts[0] as Round),stage:1});ok.equal(thread(m,1),null,'Two at one show are the same bad day')
 const n=memory(-9);ride(n,1,0);ride(n,1,2);ok.equal(thread(n,1),null,'A horse of ten without a fear is no story yet')
 const o=memory(-12);ride(o,3,0);ok.ok(!runs(o).some(r=>r.kind==='old'),'A horse you have only just got is nobody’s old champion')
 const p=memory(-12);ride(p,2,2);ride(p,3,0);ok.ok(!runs(p).some(r=>r.kind==='old'),'Nor is one that has won nothing')
}
{ // What was said about a young horse, kept and not kept. "At home" is only true at home.
 for(const [what,n,tall,key] of [['under',120,115,'kept.under'],['under',120,130,'broke.under'],['few',2,115,'broke.few'],['few',4,115,'kept.few']] as const){
  const m=young();put(m,{k:'vow',at:at(1,3),id:1,to:'hanneke',what,h:1,until:at(1,30),n});m.next=2;for(const i of [1,2,3]){ride(m,1,i,{tall});put(m,...settle(m,shows(1)[i].at))}put(m,...settle(m,at(1,31)));m.facts.sort((a,b)=>a.at-b.at)
  ok.equal(all(m,'kept','broke').length,1);ok.ok(runs(m).find(r=>r.kind==='young')!.steps.some(s=>s.key===key),key);whole(m,1,key)
 }
 const m=young();ride(m,1,0,{tall:110});const a=shows(1)[0].at;home(m,1,a%52+1,a%52+5);ok.equal(thread(m,1)!.key,'young.grass');const five=thread(m,1)!.line;home(m,1,a%52+6,a%52+8);ok.notEqual(thread(m,1)!.stands+thread(m,1)!.line,five);ride(m,1,shows(1).findIndex(q=>q.at>a+8),{tall:110});ok.notEqual(thread(m,1)!.key,'young.grass','It has been out again')
}

// --- Six careers ------------------------------------------------------------------------
const levels=['weak','fair','strong'] as const,heard=new Set<string>(),kinds=new Set<string>(),ids=new Set(threads.map(s=>s.id));let told=0,seasons=0,with_=0
for(let seed=1;seed<=6;seed++){
 const {memory:m,said}=telling({seed,level:levels[seed%3],seasons:8,forget:seed%2===0});for(const s of said)if(ids.has(s.told.scene))heard.add(s.told.scene)
 for(const c of chain(m)){kinds.add(c.run.kind);if(c.run.end)ok.ok(seasonOf(c.run.end.at)-seasonOf(c.run.from)<2);ok.ok(c.run.steps[0].key.startsWith('begin'))}
 const lines=new Map<string,string>()
 for(let s=1;s<=8;s++){
  let any=false;seasons++
  for(let w=4;w<52;w+=6){
   const then={...m,facts:m.facts.filter(f=>f.at<=at(s,w))},t=thread(then,s);if(!t)continue
   whole(then,s,`Seed ${seed} ${s}/${w} ${t.key}`);any=true;told++
   // One sentence belongs to one day. A gap grows and a week becomes a month, so the day is what is compared.
   const id=t.kind+t.h+t.key+t.take,day=t.kind+t.at;ok.ok((lines.get(id)??day)===day,`Seed ${seed}: ${t.line} is told twice`);lines.set(id,day)
   if(w===28)ok.deepEqual(thread(checkedMemory(JSON.parse(JSON.stringify(then))),s),thread(then,s),'The thread is the same after a save')
  }
  if(any)with_++
 }
 // One after the other: a thread that has begun is told to its end, and the end is told for some weeks.
 const order:string[]=[],ended_=new Set<string>();let was=''
 for(let t=54;t<9*52;t+=2){const then={...m,facts:m.facts.filter(f=>f.at<=t)},c=chain(then).map(c=>c.run.kind+c.run.about+c.run.h+'@'+c.run.from);ok.deepEqual(c.slice(0,order.length),order.slice(0,c.length),`Seed ${seed}, ${t}: another story in the middle of one`);if(c.length>order.length)order.splice(0,99,...c)
  const q=standing(then);if(q?.run.end===q?.step&&q)ended_.add(q.run.kind+q.run.about+q.run.h+'@'+q.run.from);was=q?.key??was}
 for(const c of chain(m))if(c.run.end&&c.run.end.at<8*52)ok.ok(ended_.has(c.run.kind+c.run.about+c.run.h+'@'+c.run.from),`Seed ${seed}: nobody hears how ${c.run.kind} ended, ${c.run.end.key}`)
 ok.ok(standing(m)===undefined||standing(m)!.key)
}
ok.ok(with_/seasons>.5,`Only ${with_} of ${seasons} seasons have a thread`);for(const k of ['fear','young','old'])ok.ok(kinds.has(k),'No '+k+' in six careers')
ok.ok(heard.size>=8,'Of the scenes only these came: '+[...heard])
console.log(`Spine: ${Object.values(en).flat().length} turns in each language, ${ended.size+1} endings, ${told} weeks looked at, a thread in ${with_} of ${seasons} seasons, scenes heard: ${[...heard].join(' ')}`)
