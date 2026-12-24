// The memory of a career and the people who speak from it. Ten careers of ten
// seasons are played, and what is said in them is held against the rules of
// web/career/story.ts. What does not happen there is brought about by hand.
import {strict as ok} from 'node:assert'
import {fork} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {calendar} from '../../content/season-plan'
import {classes} from '../../web/contest'
import {cast,blank,type Fact,type Memory,type Result,type Round} from '../../web/career/facts'
import {all,checkedMemory,earnest,fear,has,keep,meetings,most,seasonOf,vows,warmth} from '../../web/career/memory'
import {candidates,hole,read,remember,scene,settle,type Moment,type Told} from '../../web/career/story'
import {aims,said as aimLine,type Aim} from '../../web/career/aims'
import {scenes} from '../../content/story/scenes'
import {big,bigs} from '../../content/story/found'
import {answers} from '../../content/story/answers'
import {en} from '../../content/story/en'
import {de} from '../../content/story/de'
import type {Line} from '../../content/story/text'
import {number as wordsEn,seconds} from '../../content/story/en/words'
import {number as wordsDe} from '../../content/story/de/words'
import {telling} from '../../tools/career/tell'
import type {Level} from '../../tools/career/play'

const started=Date.now(),langs={en,de},text=(l:Line)=>typeof l==='string'?l:l.see
// --- The words --------------------------------------------------------------
ok.deepEqual(Object.keys(en).sort(),scenes.map(s=>s.id).sort(),'Words for every scene, and a scene for all words')
ok.deepEqual(Object.keys(de).sort(),Object.keys(en).sort(),'German has the same scenes')
ok.ok(scenes.length>=20&&new Set(scenes.flatMap(s=>s.where)).size>=8&&new Set(scenes.map(s=>s.id)).size===scenes.length)
for(const w of cast)ok.ok(scenes.filter(s=>s.who===w).length>1,w+' has more than one thing to say')
const lines=(l:'en'|'de')=>Object.entries(langs[l]).flatMap(([id,takes])=>takes.flatMap((t,i)=>[...t.lines,...(t.answers??[]).flatMap(a=>[a.say,...a.reply??[]])].map(line=>({id:id+'/'+i,line:text(line)}))))
for(const l of ['en','de'] as const){
 for(const {id,line} of lines(l)){
  ok.ok(!line.includes('!'),`${l} ${id} shouts: ${line}`)
  ok.ok(line.length<=120,`${l} ${id} has ${line.length} characters: ${line}`)
  ok.ok(!/champion|journey|believe|give it your all|never give up|dream big|\bReise\b|glaub an dich/i.test(line),`${l} ${id} is from another game: ${line}`)
  ok.ok(!/['"]/.test(line),`${l} ${id} needs real quotation marks: ${line}`)
 }
 for(const [id,takes] of Object.entries(langs[l])){
  ok.ok(takes.length>1,id+' has only one way to be told')
  takes.forEach((t,i)=>{
   ok.ok(t.lines.length>0&&t.lines.length<6,`${id}/${i} has ${t.lines.length} lines`)
   ok.equal(t.answers?.length??0,answers[id]?.length??0,`${l} ${id}/${i} offers what answers.ts weighs`)
     })
  ok.equal(takes.length,en[id].length,id+' has as many takes in both languages')
 }
}
ok.deepEqual([wordsEn(85000),wordsEn(1),wordsEn(48),wordsEn(8500),wordsEn(101),seconds(.2),seconds(-.19),seconds(1.4),seconds(.01)],['eighty-five thousand','one','forty-eight','eight thousand five hundred','one hundred and one','two tenths','nineteen hundredths','one second and four tenths','one hundredth'])
ok.deepEqual([wordsDe(85000),wordsDe(21),wordsDe(101000),wordsDe(1)],['fünfundachtzigtausend','einundzwanzig','hunderteintausend','eins'])

// --- Ten careers of ten seasons -------------------------------------------------
const heard=new Set<string>(),levels:Level[]=['weak','fair','strong'],silent:number[]=[]
const long=new Map<string,string>()
let mostFacts=0,spokenAll=0
// Everything a found scene could say, in both languages.
function readable(m:Memory,t:Told){
 for(const take of t.found.only??en[t.scene].map((_,i)=>i)){
  heard.add(t.scene+'/'+take)
  for(const l of ['en','de'] as const){
   const r=read(m,{...t,take},l);ok.ok(!hole(r),`${l} ${t.scene}/${take} has a hole: ${JSON.stringify(r)}`)
   for(const x of [...r.lines,...r.answers.flatMap(a=>[a.say,...a.reply])])if(text(x).length>120&&!long.has(l+' '+t.scene+'/'+take))long.set(l+' '+t.scene+'/'+take,text(x).length+': '+text(x))
  }
 }
}
function paid(t:Told){
 const list=answers[t.scene]
 // What happens without being asked is what nobody decides: a leg, and how it gets better.
 if(!list){ok.ok(!t.effects?.some(e=>e.some(q=>!['hurt','sound','rest'].includes(q.k))),t.scene);return}
 ok.equal(t.effects!.length,list.length,t.scene)
 list.forEach((a,i)=>{
  const e=t.effects![i],kinds=e.map(q=>q.k)
  // What is written on the price tag is really paid.
  const pays={promise:kinds.includes('vow'),money:e.some(q=>q.k==='cash'&&q.n<0||q.k==='refuse'||q.k==='sell'),fresh:e.some(q=>q.k==='fresh'&&q.n<0),horse:['sell','leave','hurt'].some(k=>kinds.includes(k as 'sell')),warmth:Object.values(a.warm??{}).some(n=>n<0),chance:['scratch','rest','leave'].some(k=>kinds.includes(k as 'rest'))||!e.length}[a.cost]
  ok.ok(pays,`${t.scene} answer ${i} says it costs ${a.cost}`)
 })
}
function careers(from:number,to:number){
for(let seed=from;seed<=to;seed++){
 const run=telling({seed,level:levels[seed%3],seasons:10,forget:seed%2===0}),bySeason=new Map<string,number>(),byWeek=new Map<number,{home:number,there:number}>()
 for(const s of run.said){
  const t=s.told,key=seasonOf(s.at)+' '+t.scene;bySeason.set(key,(bySeason.get(key)??0)+1);spokenAll++
  if(t.scene!=='dream')ok.ok(t.found.facts.length&&t.found.facts.every(f=>f&&f.k&&f.at<=s.at),t.scene+' speaks from facts')
  // Every fact is one that the memory held at that moment.
  for(const f of t.found.facts)ok.ok(s.memory.facts.includes(f),t.scene+' invents a fact')
  readable(s.memory,t);paid(t)
  const w=byWeek.get(s.at)??{home:0,there:0};if(s.place)w.there++;else w.home++;byWeek.set(s.at,w)
 }
 // Who forgets at the end of each year still tells nothing twice that is told once.
 if(seed%2===0)ok.ok(run.memory.facts.length<=most*1.35,'Forgetting year by year: '+run.memory.facts.length)
 for(const q of scenes)if(q.often==='once')ok.ok(run.said.filter(s=>s.told.scene===q.id).length<2,q.id+' is told once in a life')
 for(const [k,n] of bySeason)ok.equal(n,1,`Seed ${seed}: ${k} came twice in a season`)
 // Three at a show. Five at one with a day in it that a rider remembers.
 for(const [at,w] of byWeek)ok.ok(w.there<=(bigs(run.memory,at).some(r=>r.at===at)||run.said.some(q=>q.at===at&&q.told.moment.cls&&big(run.memory,q.told.moment))?5:3)&&w.home<=2,`Seed ${seed}, week ${at}: ${JSON.stringify(w)}`)
 for(let s=2;s<=10;s++){const old=new Set(run.said.filter(q=>seasonOf(q.at)<s).map(q=>q.told.scene+q.told.take));silent.push(run.said.filter(q=>seasonOf(q.at)===s&&!old.has(q.told.scene+q.told.take)).length)}
 // Warmth is always explained, and nothing else is in it.
 const now=run.said.at(-1)!.at
 for(const who of cast){
  const w=warmth(run.memory,who,now);ok.ok(w.n>=-10&&w.n<=10)
  ok.ok(w.why.every(r=>run.memory.facts.includes(r.fact)&&r.why&&r.n),who+' has a reason for everything')
  ok.ok(Math.abs(w.why.reduce((n,r)=>n+r.n,0)-w.n)<.06*w.why.length+.06||Math.abs(w.n)===10,who+' feels nothing without a reason')
  // Two feelings can hold each other in balance, so each of them is looked at by itself. A promise that is late weighs more with time.
  for(const r of warmth(run.memory,who,now+520).why.filter(r=>r.why!=='late')){const was=w.why.find(q=>q.fact===r.fact&&q.why===r.why);ok.ok(was&&Math.abs(r.n)<=Math.abs(was.n)*.75+.05,who+' lets go of '+r.why+' in time')}
 }
 // Forgetting.
 const kept=keep(run.memory,now),left=new Set(kept.facts),from=(seasonOf(now)-1)*52;mostFacts=Math.max(mostFacts,kept.facts.length)
 ok.ok(kept.facts.length<=most,`${kept.facts.length} facts after ten seasons`)
 for(const f of run.memory.facts){
  if(f.at>=from)ok.ok(left.has(f),'The last two seasons stay whole')
  if(f.k==='kept'||f.k==='broke'){ok.ok(left.has(f));ok.ok(kept.facts.some(v=>v.k==='vow'&&v.id===f.vow),'A promise that was kept is still known')}
  if(f.k==='said')ok.ok(kept.facts.some(q=>q.k==='said'&&q.scene===f.scene&&q.h===f.h&&q.at>=f.at),f.scene+' would be told as if it were new')
  if(f.k==='said'&&f.answer!==undefined){ok.ok(left.has(f),'An answer is not forgotten');if(f.h!==undefined)for(const q of run.memory.facts)if('h' in q&&q.h===f.h&&q.at===f.at&&q.k!=='said')ok.ok(left.has(q),'Nor what it was about')}
 }
 ok.ok(keep(kept,now).facts.length>=kept.facts.length-20,'Forgetting twice forgets hardly more')
 // Nobody notices that something was forgotten.
 for(const who of cast)ok.ok(Math.abs(warmth(kept,who,now).n-warmth(run.memory,who,now).n)<1.2,who+' feels much the same afterwards')
 const saved=JSON.parse(JSON.stringify(kept)) as Memory,back=checkedMemory(saved),order=(f:Fact[])=>f.map(q=>JSON.stringify(q)).sort();ok.deepEqual(order(back.facts),order(saved.facts),'A memory survives the save');ok.deepEqual({...back,facts:[]},{...saved,facts:[]})
 for(const lang of ['en','de'] as const){
  const y=run.career.state!,a=aims(run.memory,{at:now,horses:y.horses.map(h=>({h:h.id,fresh:h.fresh,ready:h.grade})),soon:[{at:now+1,place:'rome',level:2}],licensed:true})
  for(const k of ['near','season','dream'] as const){const line=aimLine(run.memory,a[k],{at:now,horses:[]},lang);ok.ok(line.length>12&&line.length<=120&&!/undefined|NaN|[{}!]/.test(line)&&/Rom|Aachen|Halvard|Hanneke|Philippa|Luana|Valentin|Dublin/.test(line)||Object.values(run.memory.horses).some(h=>line.includes(h.name)),`${lang} ${k}: ${line}`)}
 }
}
}
// Played in four processes, to be done within a minute.
type Part={heard:string[],long:[string,string][],silent:number[],mostFacts:number,spokenAll:number}
if(process.send){careers(+process.argv[2],+process.argv[3]);process.send({heard:[...heard],long:[...long],silent,mostFacts,spokenAll} satisfies Part,()=>process.exit(0));await new Promise(()=>{})}
const others=Promise.all([[3,5],[6,8],[9,10]].map(p=>new Promise<Part>((yes,no)=>{const c=fork(fileURLToPath(import.meta.url),p.map(String),{execArgv:process.execArgv});c.once('message',m=>yes(m as Part));c.once('error',no);c.once('exit',n=>n&&no(new Error('The seeds '+p+' failed')))})))
others.catch(()=>{})
{ // The same career tells the same story.
 const [a,b]=[0,1].map(()=>telling({seed:4,level:'fair',seasons:1}));ok.deepEqual(a.said.map(s=>[s.at,s.told.scene,s.told.take,s.answer]),b.said.map(s=>[s.at,s.told.scene,s.told.take,s.answer]))
}

// --- What the ten careers did not bring ----------------------------------------------
type Line_=Partial<Round>&{season?:number,week:number,place:string}
const stamp=(s:number,w:number)=>s*52+w
function memory(sex=0,look=0):Memory{const m=blank();m.horses[1]={name:'Paperboat',sex,look,born:-7,from:'home'};m.horses[2]={name:'Quiet Lantern',sex:1,look:2,born:-6,from:'market'};return m}
// Halvard and Luana have told you who they are.
const known=(m:Memory)=>{for(const [scene,who] of [['buckets','halvard'],['onenil','luana']] as const)m.facts.unshift({k:'said',at:stamp(1,3),scene,who});return m}
const round=(m:Memory,q:Line_):Round=>{const {season=1,week,...more}=q,f:Round={k:'round',at:stamp(season,week),day:2,level:0,cls:'speed',tall:110,stage:0,h:1,fresh:90,end:1,faults:0,time:60,limit:70,...more};m.facts.push(f);return f}
const result=(m:Memory,r:Round,q:Partial<Result>={}):Result=>{const f:Result={k:'result',at:r.at,day:r.day,place:r.place,level:r.level,cls:r.cls,tall:r.tall,h:r.h,pos:3,of:20,prize:0,points:0,...q};m.facts.push(f);return f}
const now=(q:Partial<Moment>&{season?:number,week:number}):Moment=>{const {season=1,week,...more}=q;return {where:'after',at:stamp(season,week),day:2,seed:5,h:1,horses:[{h:1,fresh:90,ready:130,worth:40000},{h:2,fresh:90,ready:120,worth:9000}],...more}}
function brings(id:string,m:Memory,o:Moment,takes?:number[]){
 const t=candidates(m,o).find(t=>t.scene===id);ok.ok(t,id+' does not come: '+candidates(m,o).map(t=>t.scene)+' '+scenes.find(s=>s.id===id)!.where+' '+JSON.stringify(cast.map(w=>[w,warmth(m,w,o.at).n])))
 if(takes)ok.deepEqual(t.found.only??en[id].map((_,i)=>i),takes,id)
 const s=scenes.find(s=>s.id===id)!,full={...t,...(s.effects?{effects:s.effects(m,o,t.found)}:{})};readable(m,full);paid(full);return full
}
// A class with open water in it, and one without, as they stand in the calendar.
const wet=calendar(1).flatMap(s=>s.level<2?classes(s).map(c=>({season:1,week:s.week,place:s.place,level:s.level,cls:c.kind,tall:c.tall,day:c.day})):[]).filter(q=>has({at:stamp(1,q.week),...q},'water').length&&!['ride','combined'].includes(q.cls)).reduce((list,q)=>list.some(p=>p.place===q.place||q.week-p.week<3)?list:[...list,q],[] as {season:number,week:number,place:string,level:number,cls:Round['cls'],tall:number,day:number}[])
ok.ok(wet.length>3,JSON.stringify(wet));const water={n:5,kind:'water' as const}
{ // Every aim has its sentence, in both languages, and each names a horse, a place or a person.
 const m=memory(),at={place:'hickstead',at:stamp(1,20)},all_:Aim[]=[...(['water','combination','oxer','upright','timber','brush','bank','ford'] as const).map(kind=>({k:'over' as const,h:1,kind,...at})),{k:'finish',h:1,...at},{k:'back',h:1,...at},
  ...[undefined,-.19,-1.4].flatMap(s=>(['halvard','luana','valentin'] as const).map(who=>({k:'ahead' as const,who,h:1,s,...at}))),{k:'height',h:1,tall:130,...at},...(['combination','oxer','upright'] as const).map(kind=>({k:'leave' as const,h:1,kind,...at})),{k:'new',h:2,...at},{k:'home',h:2},{k:'start',h:1,...at},{k:'start',h:2,...at,row:3},{k:'none',h:1},...([{n:7,kind:'oxer'},{n:2,kind:'combination',part:2},{n:5,kind:'water'},{n:9,kind:'upright',last:1}] as const).flatMap(spot=>['hickstead','rome'].map(place=>({k:'start' as const,h:1,...at,was:{spot,place,at:stamp(1,3)}}))),
  {k:'dublin',h:2,at:stamp(1,34)},{k:'dublin',h:2,at:stamp(1,34),tall:140},{k:'even',at:stamp(1,34)},{k:'licence',h:1},{k:'level',h:1,level:2,...at},{k:'summer',h:1,tall:145},...[[3,3],[2,4],[4,2]].flatMap(([you,they])=>(['luana','halvard'] as const).map(who=>({k:'duel' as const,who,you,they}))),
  ...[0,1,2,3].map(left=>({k:'aachen' as const,h:1,level:5,left})),{k:'aachendone',h:1},{k:'own',h:1,tall:150,years:9},{k:'own',h:2,tall:150,years:0},{k:'owndone',h:1},{k:'best',you:0,they:0},{k:'best',you:1,they:4},{k:'bestdone',you:3,they:1},{k:'bestdone',you:0,they:0},{k:'none'}]
 for(const a of all_)for(const l of ['en','de'] as const){const line=aimLine(m,a,{at:stamp(1,10),horses:[]},l);ok.ok(line.length>12&&line.length<=120&&/^[A-ZÄÖÜ]/.test(line)&&line.endsWith('.')&&!/undefined|NaN|[{}!]/.test(line)&&/Paperboat|Quiet Lantern|Hickstead|Aachen|Halvard|Hanneke|Philippa|Luana|Valentin|Dublin/.test(line),`${l} ${a.k}: ${line}`)}
}
{ // The horse that stops at water, and one day does not.
 const m=memory(),[a,b,c,d]=wet;ok.ok(a.week<b.week&&b.week<c.week&&c.week<d.week,'Four shows with water')
 round(m,{...a,stops:[water],faults:4});round(m,{...b,stops:[water],faults:4})
 brings('puddle',m,now({where:'evening',week:b.week,day:b.day}))
 brings('water',m,now({where:'morning',week:b.week+1}))
 brings('farside',m,now({where:'walk',week:c.week,day:c.day,show:c,cls:{cls:c.cls,tall:c.tall,stage:0}}),[1,2])
 const r=round(m,{...c});ok.equal(fear(m,1,'water').healed,r)
 brings('healed',m,now({week:c.week,day:c.day}));brings('farside',m,now({where:'walk',week:d.week,day:d.day,show:d,cls:{cls:d.cls,tall:d.tall,stage:0}}))
 // A round that ended before the water has not been over it.
 const n=memory();round(n,{...a,stops:[water]});round(n,{...b,stops:[water]});round(n,{...c,end:6});ok.equal(fear(n,1,'water').healed,undefined)
}
{ // The tired horse, and what Hanneke did once.
 const m=memory(1),big=calendar(1).find(s=>s.week===12&&s.place==='wellington')!,c=classes(big).find(c=>c.kind==='grandprix')!
 for(const w of [8,9,10,11])round(m,{week:w,place:'barcelona'})
 const o=now({where:'eve',week:12,day:3,show:big,cls:{cls:c.kind,tall:c.tall,stage:0},horses:[{h:1,fresh:51,ready:130},{h:2,fresh:90,ready:120}]}),t=brings('dontask',m,o)
 for(const yes of [0,1]){
  const n:Memory=structuredClone(m);n.facts.push({...remember(n,t,yes).said})
  const r=round(n,{week:12,place:'wellington',fresh:yes?70:51})
  if(!yes)brings('polite',n,now({where:'evening',week:12}),[2])
  // She only tells it to somebody she has begun to like again.
  if(!yes){ok.ok(!candidates(n,now({where:'winter',week:50})).some(t=>t.scene==='tureluur'));for(const w of [38,42,45,47])n.facts.push({k:'home',at:stamp(2,w),rested:[1],open:'rome'})}
  brings('tureluur',n,now({season:yes?1:2,where:'winter',week:50}),[yes]);ok.ok(r)
 }
 const n=memory();round(n,{week:12,place:'wellington',fresh:51});brings('polite',n,now({where:'evening',week:12}),[0,1])
}
{ // Aachen, the first time at the big one and the first time at the small one.
 // Hanneke asks what it is for once you have ridden, not before, and not after months.
 const m=memory(),ask=(m:Memory,week:number)=>candidates(m,now({where:'morning',week})).some(t=>t.scene==='dream');ok.ok(!ask(m,1));round(m,{week:2,place:'cascais'})
 {const late=structuredClone(m);for(let w=3;w<15;w++)round(late,{week:w,place:'cascais'});ok.ok(!ask(late,16))}
 const t=scene(m,now({where:'morning',week:3}))!;ok.equal(t.scene,'dream')
 const r=remember(m,t,0);m.facts.push(r.said,...r.vows);m.dream=r.dream;ok.equal(m.dream,'aachen');ok.equal(r.vows[0].until,stamp(3,27))
 round(m,{week:9,place:'london'})
 brings('aachen',m,now({season:2,where:'arrive',week:27,show:{place:'aachen',level:5}}),[0,1]);brings('aachen',m,now({season:2,where:'arrive',week:33,show:{place:'aachen',level:0}}),[2,3])
 ok.deepEqual(settle(m,stamp(4,30)),[],'A dream is late and not broken');round(m,{season:4,week:27,place:'aachen',level:5,tall:145});m.facts.push(...settle(m,stamp(4,27)));ok.equal(all(m,'kept','broke').length,1)
}
{ // Halvard walks a line, and asks what you saw.
 let lines_=0
 for(const look of [0,1,2])for(const s of calendar(2).filter(s=>s.level>1&&s.level<5).slice(0,40))for(const c of classes(s)){
  const m=known(memory(0,look)),r=round(m,{season:1,week:40,place:'rome',level:3});result(m,r,{pos:9,cast:[{who:'halvard',pos:2,s:-1.1}]})
  const o=now({season:2,where:'walk',week:s.week,day:c.day,show:s,here:['halvard'],cls:{cls:c.kind,tall:c.tall,stage:0}}),t=candidates(m,o).find(t=>t.scene==='line');if(t){readable(m,t);lines_++;ok.equal(t.found.num!.yours===t.found.num!.less,!t.found.only!.includes(0),'He only says that your horse can do the same when it can')}
 }
 ok.ok(lines_>30,'There is a line to talk about at most shows: '+lines_)
 const m=known(memory()),r=round(m,{week:30,place:'hickstead',level:4,cls:'grandprix',tall:150,faults:4,rails:[{n:7,kind:'oxer'}]});result(m,r,{pos:8,cast:[{who:'halvard',pos:1,f:-4}]})
 brings('lookedup',m,now({week:30}),[2,3]);const n=known(memory()),q=round(n,{week:30,place:'hickstead',level:4,best:{n:3,kind:'oxer'}});result(n,q,{pos:8,cast:[{who:'halvard',pos:1,s:-2}]});brings('lookedup',n,now({week:30}),[0,1])
 result(m,round(m,{week:35,place:'calgary',level:4,cls:'grandprix'}),{pos:5,cast:[{who:'halvard',pos:21,f:12}]})
 ok.ok(!candidates(m,now({where:'evening',week:35})).some(t=>t.scene==='askme'),'He asks nobody whom he has never talked to');m.facts.push({k:'said',at:stamp(1,28),scene:'quiet',who:'halvard'})
 m.facts.push({k:'theirs',who:'halvard',horse:'Nattergal',at:stamp(1,31),place:'rome',level:5,cls:'grandprix',tall:160,pos:1,of:40})
 const t=brings('askme',m,now({where:'evening',week:35}),[0,1])
 for(const yes of [0,1]){const n:Memory=structuredClone(m),r=remember(n,t,yes);n.facts.push(r.said,...r.vows);brings('told',n,now({where:'winter',week:50}),yes?[2,3]:[0,1])}
 // At a small show he rides a young one, and Nattergal has only come along.
 const n2=known(memory());n2.facts.push({k:'said',at:stamp(1,8),scene:'quiet',who:'halvard'});for(const w of [12,15])result(n2,round(n2,{week:w,place:'cascais'}),{pos:4,cast:[{who:'halvard',pos:9,f:4}]})
 const t2=brings('askme',n2,now({where:'evening',week:15}),[2]),no=remember(n2,{...t2,take:2},1);ok.equal(meetings(n2,'halvard').length,2);ok.equal(earnest(n2).length,0,'He was not trying')
 n2.dream='best';n2.facts.push({k:'said',at:stamp(1,3),scene:'dream',who:'hanneke',answer:2},{k:'vow',at:stamp(1,3),id:9,to:'hanneke',what:'best',until:stamp(4,3)});ok.deepEqual(settle(n2,stamp(1,40)),[]);brings('dreamyear',n2,now({where:'winter',week:50}),[7])
 result(n2,round(n2,{week:38,place:'rome',level:2,cls:'grandprix'}),{pos:4,cast:[{who:'halvard',pos:9,f:4}]});const t3=brings('dreamyear',n2,now({where:'winter',week:50}),[6]);ok.deepEqual(t3.found.num,{met:1,ahead:1})
 n2.facts.push(no.said);brings('told',n2,now({where:'winter',week:50}),[3])
}
{ // Halvard has only come to look.
 const m=known(memory()),off={kind:'oxer' as const,n:5};round(m,{week:9,place:'rome',end:2,fell:off});brings('clapped',m,now({where:'gate',week:11,free:['halvard']}),[0])
 round(m,{week:48,place:'cascais',end:2,fell:off});m.facts.push({k:'said',at:stamp(1,11),scene:'clapped',who:'halvard',take:0});const t=brings('clapped',m,now({season:2,where:'gate',week:3,free:['halvard']}),[1]);ok.equal(t.found.num!.count,2)
 result(m,round(m,{season:2,week:12,place:'dublin',cls:'clock',tall:120}));brings('quiet',m,now({season:2,where:'letter',week:13}))
}
{ // Luana sits on her suitcase, and the first score is even.
 const m=known(memory()),a=round(m,{week:20,place:'versailles'});result(m,a,{pos:4,cast:[{who:'luana',pos:0}]});round(m,{week:24,place:'rotterdam',end:2,stops:[water,water],faults:8})
 brings('suitcase',m,now({week:24,here:['luana']}),[0,1])
 const n=memory();result(n,round(n,{week:20,place:'versailles'}),{pos:4,cast:[{who:'luana',pos:7,s:.4}]});result(n,round(n,{week:20,place:'versailles',cls:'clock',day:3}),{pos:9,cast:[{who:'luana',pos:2,s:-.4}]});brings('onenil',n,now({week:20,day:3}),[4])
}
{ // Valentin names a price, and remembers it.
 const m=memory();for(const w of [5,8,11,14,17,20,23,26])result(m,round(m,{week:w,place:'cascais',tall:120,cls:'clock'}),{pos:w>20?1:2})
 const o=now({where:'evening',week:26,here:['valentin']}),t=brings('price',m,o);ok.equal(t.effects![0][0].k,'sell')
 for(const [worth,takes] of [[80000,[0,1]],[20000,[2,3]]] as const){
  const n:Memory=structuredClone(m);n.facts.push(remember(n,t,1).said,{k:'trade',at:stamp(1,26),what:'refused',h:1,price:t.found.money,to:'valentin'});result(n,round(n,{season:2,week:9,place:'london'}),{pos:1})
  const s=brings('corrected',n,now({season:2,where:'arrive',week:15,horses:[{h:1,fresh:90,ready:135,worth}]}),[...takes]);ok.equal(s.found.money,t.found.money)
 }
 // The same horse stops at water. Say so, or don't.
 const w=structuredClone(m);for(const q of [wet[0],wet[1]])round(w,{...q,stops:[water],faults:4});w.facts.sort((a,b)=>a.at-b.at)
 const q=brings('question',w,o);ok.equal(q.effects![0][0].k==='sell'&&q.effects![1][0].k==='sell'&&q.effects![0][0].price<q.effects![1][0].price,true,'The truth costs a quarter')
 for(const yes of [0,1]){const n:Memory=structuredClone(w);n.facts.push(remember(n,q,yes).said,{k:'trade',at:stamp(1,27),what:'sold',h:1,price:30000,to:'valentin'});brings('ditch',n,now({where:'letter',week:36,h:2,horses:[{h:2,fresh:90,ready:120}]}),yes?[0,1]:[2,3]);const v=warmth(n,'valentin',stamp(1,36)).n;ok.ok(yes?v<0:v>0,'He does not forget what he was not told: '+v)}
 ok.ok(warmth(w,'tomek',stamp(1,30)).n>warmth({...w,facts:[...w.facts,{k:'trade',at:stamp(1,27),what:'sold',h:1}]},'tomek',stamp(1,30)).n)
}
{ // What is in the bank, and what is in the box.
 const m=memory();m.facts.push({k:'said',at:stamp(1,5),scene:'note',who:'philippa',answer:0});result(m,round(m,{week:8,place:'london'}));brings('bank',m,now({where:'plan',week:12,cash:1840}),[0,1]);ok.ok(!candidates(m,now({where:'plan',week:12,cash:9000})).some(t=>t.scene==='bank'))
}
{ // Dublin, promised and kept, or not.
 for(const good of [true,false]){
  const m=memory();m.horses[1].owner='philippa';m.facts.push({k:'vow',at:stamp(1,10),id:1,to:'philippa',what:'clear',until:stamp(1,34),h:1,place:'dublin'});m.next=2
  round(m,{week:18,place:'dublin',faults:4});ok.deepEqual(settle(m,stamp(1,18)),[]);round(m,{week:28,place:'dublin',level:1,faults:good?0:4});m.facts.push(...settle(m,stamp(1,good?28:36)))
  ok.equal(all(m,'kept','broke')[0]?.k,good?'kept':'broke');if(good)brings('slowly',m,now({week:28}));else brings('september',m,now({where:'letter',week:36}))
  ok.ok(good?warmth(m,'philippa',stamp(1,36)).n>2:warmth(m,'philippa',stamp(1,36)).n<-2)
 }
}
{ // Philippa and Halvard have seen you stop before you had to. Not every ten careers hold that.
 const m=memory();for(const w of [4,6,8])round(m,{week:w,place:'paris'});round(m,{week:10,place:'rome',tall:125,end:6,faults:12});brings('note',m,now({where:'evening',week:10,room:1,show:{place:'rome',level:1}}),[0])
 brings('buckets',m,now({where:'evening',week:12,show:{place:'paris',level:1},here:['halvard'],free:['halvard']}),[0])
}
{ // After some years.
 const m=known(memory()),their=(season:number,week:number)=>m.facts.push({k:'theirs',who:'halvard',horse:'Nattergal',at:stamp(season,week),place:'rome',level:5,cls:'grandprix',tall:160,pos:9,of:40})
 round(m,{week:3,place:'paris',faults:8});m.horses[1].born=-11;their(3,20)
 const o=(q:Partial<Moment>&{season?:number,week:number})=>now({season:5,here:['luana','halvard','valentin'],...q})
 ok.ok(!candidates(m,now({season:3,week:30,where:'arrive',here:['halvard']})).some(t=>t.scene==='screws'));brings('screws',m,o({where:'arrive',week:9}),[0])
 m.facts.push({k:'said',at:stamp(2,9),scene:'askme',who:'halvard',answer:0});brings('screws',m,o({where:'arrive',week:9}),[0,1])
 brings('rattle',m,o({where:'morning',week:9}),[0,1]);brings('gloves',m,(result(m,round(m,{season:5,week:8,place:'london'}),{pos:4,cast:[{who:'luana',pos:7,s:.4}]}),o({where:'arrive',week:9})),[0,1]);brings('oldhorse',m,o({where:'morning',week:9}),[0,1])
 m.facts.push({k:'vow',at:stamp(1,10),id:1,to:'philippa',what:'clear',until:stamp(1,34),h:2,place:'dublin'});m.next=2;round(m,{week:28,h:2,place:'dublin',level:1});m.facts.push(...settle(m,stamp(1,40)));brings('habit',m,o({where:'letter',week:36}))
 round(m,{season:5,week:34,h:2,place:'dublin'});ok.ok(!candidates(m,o({where:'letter',week:36})).some(t=>t.scene==='habit'),'Unless you were there')
 m.facts.push({k:'trade',at:stamp(3,10),what:'sold',h:2,price:40000,to:'valentin'});brings('shelf',m,o({where:'winter',week:50,horses:[{h:1,fresh:90,ready:130}]}),[0,1])
 brings('notforsale',m,o({where:'letter',week:20}),[0]);m.facts.push({k:'said',at:stamp(3,14),scene:'sixoclock',who:'valentin',h:2,take:0});brings('notforsale',m,o({where:'letter',week:20}),[0,1])
 // The dream of beating Halvard, before the first meeting.
 {const n=memory();n.dream='best';n.facts.push({k:'said',at:stamp(1,3),scene:'dream',who:'hanneke',answer:2,take:0},{k:'vow',at:stamp(1,3),id:1,to:'hanneke',what:'best',until:stamp(4,50)},{k:'theirs',who:'halvard',horse:'Nattergal',at:stamp(1,20),place:'rome',level:5,cls:'grandprix',tall:160,pos:9,of:40});n.next=2;brings('dreamyear',n,now({where:'winter',week:50}),[5])}
 // Nobody asks about a horse that has stopped.
 result(m,round(m,{season:5,week:12,place:'rome',level:4}),{pos:3,cast:[{who:'halvard',pos:22,f:8}]});ok.ok(!candidates(m,o({where:'evening',week:12})).some(t=>t.scene==='askme'))
}
{ // The place of the dream, and the horse that knows the loudspeaker now.
 const m=memory();round(m,{week:2,place:'cascais'});const t=scene(m,now({where:'morning',week:3}))!,r=remember(m,t,0);m.facts.push(r.said,...r.vows);m.dream=r.dream;for(const w of [8,12])round(m,{week:w,place:'london'})
 const show={place:'aachen',level:5},gp={cls:'grandprix' as const,tall:160,stage:0},q=round(m,{season:2,week:27,...show,cls:'grandprix',tall:160});result(m,q,{pos:0});brings('theword',m,now({season:2,week:27,show,cls:gp}),[0,1])
 for(const [more,take] of [[{end:2,faults:8,stops:[water,water]},2],[{faults:4,rails:[{n:7,kind:'oxer' as const}]},0],[{},1]] as const){const n=structuredClone(m),s=calendar(2).find(s=>s.level===5&&classes(s).some(c=>c.kind==='grandprix'))!;const c=classes(s).find(c=>c.kind==='grandprix')!,f=round(n,{season:2,week:s.week,place:s.place,level:5,cls:'grandprix',tall:c.tall,...more} as Line_);result(n,f,{pos:9});brings('coldjacket',n,now({season:2,week:s.week,show:s,cls:{cls:'grandprix',tall:c.tall,stage:0}}),[take])}
 m.facts.push({k:'said',at:q.at,scene:'rug',who:'tomek',h:1,take:0});brings('loudspeaker',m,now({season:2,week:35,where:'gate',show:{place:'dublin',level:5},cls:gp}),[0,1])
}
{ // The second note. One horse of Philippa's, and what becomes of it is what was done.
 const base=()=>{const m=memory();m.horses[3]={name:'Waveney',sex:0,look:1,born:-6,from:'philippa',owner:'philippa'};m.facts.push({k:'said',at:stamp(1,9),scene:'note',who:'philippa',answer:0,take:0},{k:'vow',at:stamp(1,9),id:1,to:'philippa',what:'clear',until:stamp(1,34),h:3,place:'dublin'});m.next=2;return m}
 const o=(more:Partial<Moment>&{season?:number,week:number})=>now({h:3,horses:[{h:1,fresh:90,ready:130},{h:3,fresh:90,ready:140}],...more}),dublin={place:'dublin',level:1},day={cls:'grandprix' as const,tall:140,stage:0}
 const act=(m:Memory,t:Told,n:number|undefined)=>{const r=remember(m,t,n);m.next+=r.vows.length;m.facts.push(r.said,...r.vows);for(const e of r.effects)if(e.k==='hurt')m.facts.push({k:'body',at:r.said.at,h:e.h,what:'hurt',...(e.weeks?{weeks:e.weeks}:{})});else if(e.k==='sound')m.facts.push({k:'body',at:r.said.at,h:e.h,what:'sound'});else if(e.k==='leave')m.facts.push({k:'trade',at:r.said.at+1,what:'sold',h:e.h,price:0,to:'philippa'});return r}
 {const m=base();brings('halfpasteight',m,o({where:'walk',week:18,show:dublin,cls:day}),[0,1])}
 // Kept the first time: the second note comes, with a horse. Then without a note at all.
 {const m=base();round(m,{week:18,h:3,...dublin});m.facts.push(...settle(m,stamp(1,18)));const t=brings('condition',m,o({season:2,where:'letter',week:9,room:1}),[0,2]);ok.deepEqual(t.effects![0].map(e=>e.k),['horse','vow']);ok.equal(t.effects![1].length,0)
  ok.ok(!candidates(m,o({season:2,where:'letter',week:9,room:0})).some(t=>t.scene==='condition'),'No box, no horse')
  m.horses[4]={name:'Minsmere',sex:1,look:2,born:-6,from:'philippa',owner:'philippa'};m.facts.push({k:'vow',at:stamp(2,9),id:2,to:'philippa',what:'dublin',until:stamp(2,34),h:4,place:'dublin',n:140});m.next=3
  const at=(q:Partial<Moment>&{season?:number,week:number})=>o({season:2,h:4,horses:[{h:1,fresh:90,ready:130},{h:4,fresh:90,ready:140}],...q})
  brings('halfpasteight',m,at({where:'walk',week:28,show:dublin,cls:day}),[2,3]);ok.ok(!candidates(m,at({where:'walk',week:22,show:{place:'dublin',level:2},cls:day})).some(t=>t.scene==='halfpasteight'),'May is not the summer')
  for(const w of [12,16,20,25])round(m,{season:2,week:w,h:4,place:'rome',tall:140});round(m,{season:2,week:22,h:4,place:'dublin',level:2,tall:140});ok.deepEqual(settle(m,stamp(2,22)),[],'Nor does it count')
  const legs=brings('legs',m,at({where:'evening',week:26,show:{place:'rome',level:2}}),[0,1])
  // No, and why: the date moves by a year, and nothing is broken in September.
  {const n:Memory=structuredClone(m);act(n,legs,1);ok.deepEqual(settle(n,stamp(2,40)),[]);brings('waits',n,at({where:'letter',week:27}),[0,1]);ok.ok(!candidates(n,at({where:'letter',week:36})).some(t=>t.scene==='thelorry'))}
  // No, and not why: she finds out.
  {const n:Memory=structuredClone(m);act(n,legs,2);n.facts.push(...settle(n,stamp(2,35)));const t=brings('thelorry',n,at({where:'letter',week:36}),[1]);act(n,t,0);brings('hishand',n,o({season:3,where:'letter',week:38}),[0]);brings('seen',n,o({season:3,where:'arrive',week:8,show:{place:'rome',level:2}}),[0,2]);ok.ok(Math.abs(warmth(n,'tomek',stamp(2,38)).n-warmth({...n,facts:n.facts.filter(f=>f.k!=='trade')},'tomek',stamp(2,38)).n)<.1,'She took it. You did not sell it')}
  // Nothing was said, and August went by.
  {const n:Memory=structuredClone(m);n.facts.push(...settle(n,stamp(2,35)));const t=brings('thelorry',n,at({where:'letter',week:36}),[0,2]);act(n,t,1);brings('hishand',n,o({season:3,where:'letter',week:38}),[1])}
  // To Dublin on a warm leg. Whether it holds is not for the rider to say.
  const seen=new Set<number>();for(let seed=1;seed<12;seed++)for(const good of [true,false]){
   const n:Memory=structuredClone(m),q=(x:Partial<Moment>&{season?:number,week:number})=>at({seed,...x});act(n,legs,0);round(n,{season:2,week:28,h:4,...dublin,cls:'grandprix',tall:140,faults:good?0:4});n.facts.push(...settle(n,stamp(2,28)))
   const t=candidates(n,q({where:'evening',week:28,show:dublin})).find(t=>t.scene==='bill')!,take=t.found.only![0];if(seen.has(take)&&take===2||seen.has(take))continue;seen.add(take);act(n,brings('bill',n,q({where:'evening',week:28,show:dublin}),[take]),undefined)
   if(take===2){ok.ok(!candidates(n,q({where:'letter',week:30})).some(t=>t.scene==='thecost'));continue}
   ok.ok(!candidates(n,q({where:'morning',week:33})).some(t=>t.scene==='trot'),'Weeks are weeks');brings('thecost',n,q({where:'letter',week:30}),[take])
   n.facts.push(...settle(n,stamp(2,35)));ok.ok(!candidates(n,q({where:'letter',week:36})).some(t=>t.scene==='thelorry'),'Nobody sends a lorry for a lame horse');act(n,brings('trot',n,q({where:'morning',week:46}),[0,1]),undefined);ok.ok(!candidates(n,q({where:'morning',week:47})).some(t=>t.scene==='trot'))
   if(!take)brings('nodate',n,q({season:3,where:'letter',week:9,room:1}),[0,1])
  }
  ok.deepEqual([...seen].sort(),[0,1,2])
 }
 // Broken, and somebody else asks for her.
 {const m=base();m.facts.push(...settle(m,stamp(1,40)));const t=brings('condition',m,o({season:2,where:'letter',week:9}),[1]);ok.deepEqual(t.effects!.map(e=>e[0].k),['vow','leave']);act(m,t,1);brings('hishand',m,o({season:3,where:'letter',week:38}),[2])}
 // No date at all. A year later she is back, and nobody asks for one.
 {const m=memory();m.facts.push({k:'said',at:stamp(1,9),scene:'note',who:'philippa',answer:2,take:0});brings('sentback',m,now({season:2,where:'letter',week:9,room:1}),[0,1]);m.facts.push({k:'said',at:stamp(2,9),scene:'sentback',who:'philippa',answer:0});brings('condition',m,now({season:3,where:'letter',week:9,room:1}),[0,2])}
 // A horse that was sold to nobody she knows, and one that Valentin rides.
 {const m=memory();for(const w of [8,10,12,14,16])round(m,{week:w,place:'london'});m.facts.push({k:'trade',at:stamp(1,17),what:'sold',h:1,price:20000});brings('inthepost',m,now({where:'letter',week:30,h:2,horses:[{h:2,fresh:90,ready:120}]}),[0,1,2]);brings('seen',m,now({season:2,where:'arrive',week:8,h:2,horses:[{h:2,fresh:90,ready:120}],show:{place:'rome',level:2}}),[1,2])}
 {const m=memory();round(m,{week:8,place:'london'});m.facts.push({k:'trade',at:stamp(1,17),what:'sold',h:1,price:20000,to:'valentin'},{k:'theirs',at:stamp(1,29),place:'rome',level:3,cls:'grandprix',tall:150,who:'valentin',pos:3,of:40,horse:'Paperboat'});brings('inthelist',m,now({where:'morning',week:30,h:2,horses:[{h:2,fresh:90,ready:120}]}),[0,1,2])}
}
{ // A leg of a horse that never had a date, and Luana when nothing is won.
 const m=memory();m.horses[3]={name:'Waveney',sex:0,look:1,born:-6,from:'philippa',owner:'philippa'};m.facts.push({k:'said',at:stamp(1,9),scene:'note',who:'philippa',answer:0,take:0},{k:'body',at:stamp(1,28),h:3,what:'hurt',weeks:14},{k:'said',at:stamp(1,28),scene:'bill',who:'tomek',h:3,take:1});brings('thecost',m,now({where:'letter',week:30,h:3,horses:[{h:1,fresh:90,ready:130},{h:3,fresh:12,ready:140}]}),[2])
 const n=known(memory());result(n,round(n,{week:20,place:'versailles'}),{pos:4,cast:[{who:'luana',pos:7,s:.4}]});brings('stuck',n,now({season:5,where:'arrive',week:9,here:['luana']}),[0]);n.facts.push({k:'theirs',who:'luana',horse:'Fandango',at:stamp(3,20),place:'rome',level:1,cls:'grandprix',tall:140,pos:1,of:40});brings('stuck',n,now({season:5,where:'arrive',week:9,here:['luana']}),[0,1])
 // Nine years and more.
 const old=(more:Partial<Moment>&{week:number})=>now({season:11,here:['luana','halvard','valentin'],...more}),z=known(memory());z.horses[1].born=-5;result(z,round(z,{week:20,place:'versailles',level:3,faults:4}),{pos:4,cast:[{who:'luana',pos:7,s:.4},{who:'halvard',pos:2,s:-1},{who:'valentin',pos:9,s:3}]})
 for(const [scene,who,take] of [['tureluur','hanneke',0],['thebicycle','tomek',0],['note','philippa',0],['hundredths','luana',2]] as const)z.facts.push({k:'said',at:stamp(scene==='thebicycle'?4:2,9),scene,who,take})
 brings('tenyears',z,old({where:'morning',week:22}),[0,1]);brings('whichdrawer',z,old({where:'winter',week:50}),[0,1]);brings('stillseven',z,old({where:'morning',week:22}));brings('bycar',z,old({where:'morning',week:22}));brings('undercup',z,old({where:'morning',week:22}));brings('themirror',z,old({where:'drive',week:22}))
 brings('lastyear',z,old({where:'letter',week:22}));brings('herfather',z,old({where:'arrive',week:22}),[0,1]);brings('thefold',z,old({where:'letter',week:22}));z.facts.push({k:'theirs',who:'valentin',horse:'Fandango',at:stamp(11,18),place:'rome',level:4,cls:'grandprix',tall:150,pos:1,of:40});brings('wellridden',z,old({where:'letter',week:22}))
 // The three others had less than you, and it was your round that counted for nothing.
 {const f=known(memory());result(f,round(f,{week:20,place:'rome',level:4,cls:'nations',tall:150,faults:16}),{pos:0,team:6});const theday=now({week:20,where:'after',cls:{cls:'nations',tall:150,stage:0,day:2} as unknown as Moment['cls'],show:{place:'rome',level:4},side:{before:3,mates:[{n:'Anna Berg',f:[4],out:[false]},{n:'Joris Vermeer',f:[0],out:[false]},{n:'Tessa Vang',f:[8],out:[false]}]} as unknown as Moment['side']})
  brings('thefourth',f,theday,[1])
  // The same evening, for somebody who had not wanted to know the number at the gate.
  f.facts.push({k:'said',at:stamp(1,20),scene:'lastone',who:'hanneke',answer:1,take:0});brings('thefourth',f,theday,[2])}
 // Two of the team are round and the third fell off. She is the last to go.
 const c=known(memory());round(c,{week:8,place:'london'});brings('lastone',c,now({week:20,where:'gate',cls:{cls:'nations',tall:150,stage:0,day:5} as unknown as Moment['cls'],show:{place:'rome',level:4},side:{before:3,mates:[{n:'Anna Berg',f:[4],out:[false]},{n:'Joris Vermeer',f:[0],out:[false]},{n:'Tessa Vang',f:[12],out:[true]}]} as unknown as Moment['side']}),[3])
}
{ // Three summers for Aachen, and Hanneke counts what is left of them.
 const m=memory();m.dream='aachen';m.facts.push({k:'said',at:stamp(1,3),scene:'dream',who:'hanneke',answer:0,take:0},{k:'vow',at:stamp(1,3),id:1,to:'hanneke',what:'aachen',until:stamp(3,27)});m.next=2;for(const w of [8,12])round(m,{week:w,place:'rome'})
 for(const season of [1,2,3])brings('dreamyear',m,now({season,where:'winter',week:50}),[season-1])
}
{ // Weeks after the last start for the country, asked for the number or not, clear or not.
 for(const [answer,faults,take] of [[0,0,0],[0,4,1],[1,0,2],[1,4,3]] as const){
  const m=known(memory());round(m,{week:20,day:5,place:'rome',level:4,cls:'nations',tall:150,faults});m.facts.push({k:'said',at:stamp(1,20),day:5,scene:'lastone',who:'hanneke',h:1,answer,take:0});brings('nextnumber',m,now({week:24,where:'morning'}),[take])
 }
}
{ // A winter with a year behind it, and the years after the tenth.
 const at=(more:Partial<Moment>&{week:number})=>now({season:2,where:'winter',here:['luana','halvard','valentin'],...more}),oxer={n:3,kind:'oxer' as const}
 const two=(a:number,b:number,mine:number,hers:number)=>{const m=known(memory());for(const [s,down] of [[1,a],[2,b]] as const)for(let i=0;i<9;i++)result(m,round(m,{season:s,week:4+i*4,place:'rome',...(i<down?{faults:4,rails:[oxer]}:{})}),{pos:5,cast:[{who:'luana',pos:(s<2?i%2:i<mine?1:i<mine+hers?0:2)===1?9:(s<2?0:i<mine+hers?0:2)===2?5:2}]});return m}
 for(const [a,b,take] of [[8,3,0],[3,8,1],[5,5,2]] as const)brings('poles',two(a,b,3,3),at({week:50}),[take]);for(const [mine,hers,take] of [[6,2,0],[2,6,1],[4,4,2]] as const)brings('twocolumns',two(5,5,mine,hers),at({week:50}),[take])
 brings('midnight',two(5,5,3,3),at({week:50}),[0,1]);ok.ok(!candidates(two(5,5,3,3),at({season:1,week:50})).some(t=>['poles','midnight','twocolumns'].includes(t.scene)),'The first winter has nothing to look back on')
 const z=two(5,5,4,4),late=(season:number,more:Partial<Moment>&{week:number})=>at({season,...more});for(let i=0;i<100;i++)round(z,{season:3+i%7,week:5+i%40,place:'rome',h:1+i%2});z.facts.sort((a,b)=>a.at-b.at)
 z.horses[3]={name:'Alder',sex:1,look:1,born:-3,from:'market'};round(z,{season:9,week:46,place:'rome',h:3});result(z,round(z,{season:9,week:46,place:'rome',level:3}),{cast:[{who:'halvard',pos:2,s:-1},{who:'valentin',pos:9,s:3}]});z.facts.push({k:'trade',at:stamp(9,47),what:'retired',h:3},{k:'said',at:stamp(9,48),scene:'note',who:'philippa'})
 brings('isfive',z,late(10,{week:9,where:'arrive'}),[0,1]);brings('thedoors',z,late(10,{week:9,where:'letter'}),[0,1]);brings('stopcounting',z,late(10,{week:9,where:'arrive'}),[0,1]);brings('thepencil',z,late(11,{week:9,where:'morning'}),[0,1]);brings('ofmine',z,late(11,{week:9,where:'morning'}),[0,1]);brings('thefirm',z,late(11,{week:9,where:'letter'}),[0,1]);brings('backmonday',z,late(12,{week:9,where:'morning'}),[0,1])
 const s=calendar(10).find(s=>s.level===3&&classes(s).some(c=>c.kind==='grandprix'))!,c=classes(s).find(c=>c.kind==='grandprix')!;brings('thechair',z,late(10,{week:s.week,where:'walk',show:s,cls:{cls:c.kind,tall:c.tall,stage:0}}),[0,1])
 for(const id of ['isfive','thedoors','stopcounting'])for(const where of ['arrive','letter'] as const)ok.ok(!candidates(z,late(8,{week:9,where})).some(t=>t.scene===id),id+' is not said in the eighth year')
}
{ // The last show of an old horse had a name, and this is the evening of it.
 const m=memory();m.horses[1].born=-12;round(m,{season:3,week:10,place:'paris'});m.facts.push({k:'vow',at:stamp(3,12),id:1,to:'tomek',what:'last',h:1,until:stamp(3,20),place:'rome'});m.next=2;round(m,{season:3,week:20,place:'rome'})
 brings('plaits',m,now({season:3,where:'drive',week:20,show:{place:'rome',level:1}}),[0,1]);ok.ok(!candidates(m,now({season:3,where:'drive',week:21})).some(t=>t.scene==='plaits'),'Only that evening')
}
{ // The last show of an old horse had a name, and then came another one.
 for(const [place,rode,takes] of [['rome',true,[0,1]],['rome',false,[1]],[undefined,true,[2]]] as const){
  const m=memory();m.horses[1].born=-12;round(m,{season:3,week:10,place:'paris'});m.facts.push({k:'vow',at:stamp(3,12),id:1,to:'tomek',what:'last',h:1,until:stamp(3,20),...(place?{place}:{})});m.next=2;if(rode)round(m,{season:3,week:20,place:'rome'});ok.deepEqual(settle(m,stamp(3,20)),[])
  round(m,{season:3,week:24,place:'dublin'});m.facts.push(...settle(m,stamp(3,24)));ok.equal(all(m,'broke').length,1);brings('rubberbands',m,now({season:3,where:'evening',week:24,show:{place:'dublin',level:1}}),[...takes])
 }
}
careers(1,2)
for(const h of await others){h.heard.forEach(x=>heard.add(x));h.long.forEach(([k,v])=>long.set(k,v));silent.push(...h.silent);mostFacts=Math.max(mostFacts,h.mostFacts);spokenAll+=h.spokenAll}
ok.deepEqual([...long],[],'A line grows over 120 characters when its slots are filled')
// A take for a moment that needs more than ten careers: named here, so that nothing is forgotten.
{const never=Object.keys(en).flatMap(id=>en[id].map((_,i)=>id+'/'+i)).filter(k=>!heard.has(k));ok.deepEqual(never,[],'Nothing brings these out')}
// Half of all answers come up again. These scenes look at an earlier one.
{const fs=await import('node:fs'),at=(f:string)=>new URL('../../'+f,import.meta.url),src=[...fs.readdirSync(at('content/story/')).filter(f=>f.endsWith('.ts')).map(f=>'content/story/'+f),'web/career/story.ts'].map(f=>fs.readFileSync(at(f),'utf8')).join('\n'),again=Object.keys(answers).filter(id=>src.includes(`said(m,'${id}'`)||{note:"'clear'",water:"'low'",week:"'week'",figure:"'even'",price:"'refused'"}[id]&&src.includes({note:"'clear'",water:"'low'",week:"'week'",figure:"'even'",price:"'refused'"}[id]!));ok.ok(again.length*2>=Object.keys(answers).length,'Remembered: '+again)}

// --- A broken save -----------------------------------------------------------------------
{
 const good=telling({seed:3,level:'fair',seasons:1}).memory,s=JSON.stringify(good);let seed=9
 const r=()=>(seed=Math.imul(seed^seed>>>15,2246822519)+0x9e3779b9|0,(seed>>>0)/4294967296),junk=[null,-1,NaN,'x',{},[],1e99,true,'<b>',undefined]
 for(const x of [undefined,null,0,'',[],{},{facts:7},{facts:[null,1,'a',{},{k:'round'},{k:'toString',at:1},{k:'constructor',at:1}],horses:[],ids:null},{v:9,horses:{a:1,2:null}}])ok.deepEqual(checkedMemory(x).facts,[])
 for(let i=0;i<400;i++){
  const m=JSON.parse(s) as Memory,spoil=(o:any,depth:number):void=>{const keys=Object.keys(o);if(!keys.length)return;const k=keys[Math.floor(r()*keys.length)];if(depth&&o[k]&&typeof o[k]==='object')spoil(o[k],depth-1);else o[k]=junk[Math.floor(r()*junk.length)]}
  for(let n=0;n<6;n++)spoil(m,Math.floor(r()*4))
  const c=checkedMemory(m),at=stamp(2,4);ok.ok(c.facts.length<=good.facts.length)
  for(const where of ['morning','arrive','evening','winter'] as const)scene(c,{where,at,seed:1,horses:Object.keys(c.horses).map(h=>({h:+h,fresh:50,ready:130,worth:30000})),here:['luana','halvard','valentin'],show:{place:'rome',level:2}})
  for(const w of cast)ok.ok(Number.isFinite(warmth(c,w,at).n));keep(c,at);settle(c,at);aims(c,{at,horses:[]})
 }
}
const mean=silent.reduce((n,v)=>n+v,0)/silent.length
console.log(`Story: ${scenes.length} scenes, ${lines('en').length} lines in each language, ${spokenAll} told in 100 seasons, ${mostFacts} facts at most after ten seasons, ${mean.toFixed(1)} new ones a season, ${Math.round((Date.now()-started)/1000)} s`)
export {vows,type Fact}
