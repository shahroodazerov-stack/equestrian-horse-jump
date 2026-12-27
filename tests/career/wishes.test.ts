// What others want of a season: each asks once, two of them can't both be had, and it
// is felt afterwards. In both languages, and through a save.
// Run: npx tsx tests/career/wishes.test.ts
import {strict as ok} from 'node:assert'
import * as K from '../../web/career'
import {desk,join} from '../../web/career/desk'
import {blank,type Memory} from '../../web/career/facts'
import {all,warmth} from '../../web/career/memory'
import {inSquad,told,wishes,type Asked} from '../../web/career/wishes'
import {asks,askText,newsText,rewardText,riskText,askers} from '../../content/season-wishes'
import {closing,showOf} from '../../content/season-plan'
import {asks as sums} from '../../content/money'
import {play} from '../../tools/career/play'

const found=(seed=5)=>{const c=K.found({name:'Robin Sample',team:'BEL',rider:0,look:0,horse:'Paperboat',hard:1,seed}),m=blank();join(c,m);return {c,m,y:c.state!,d:desk(c,m)}}
const firm=(until=1):K.Sponsor=>({name:'Old Ferry Bakery',trade:'bakers',week:100,podium:50,starts:1,until,seen:9})
const log=(c:K.Career,w:number,p:string,o:string,more:Partial<K.Rec>={})=>c.state!.log.push({s:c.season,w,p,l:0,k:'clock',h:120,o,n:3,of:30,f:0,t:60,e:0,q:0,...more})
// Somebody has seen this rider ride. From then on they ask.
const seen=(q:ReturnType<typeof found>)=>{log(q.c,q.y.week,'paris','Paperboat');K.wanted(q.c);return q}
const hers=(q:ReturnType<typeof found>)=>{const {y,m,c}=q,id=y.nextHorse++;y.horses.push(K.newHorse(id,1,c.season,{name:'Waveney',age:7,grade:120,scope:155,owner:'philippa',since:c.season-1}));m.horses[id]={name:'Waveney',sex:0,look:1,born:-6,from:'philippa',owner:'philippa'};return y.horses.at(-1)!}
// --- Who asks -------------------------------------------------------------------------
{
 // Before the first class was ridden nobody knows this rider.
 const q=found(),{c,y}=q;ok.equal(wishes(c,'en').length,0,'Nobody asks a stranger');seen(q);const first=wishes(c,'en');ok.equal(first.length,1);ok.equal(first[0].who,'federation');ok.equal(first[0].clash,null)
 K.wanted(c);ok.deepEqual(wishes(c,'en'),first,'Asked once');ok.deepEqual(wishes(seen(found()).c,'en'),first,'The same career asks the same')
 const s=y.asks!.list[0];ok.ok(s.w!>6&&K.admission(c,showOf(1,s.w+s.p!)!).open)
 y.offer=firm();q.d.answer(true);const two=wishes(c,'en');ok.equal(two.length,2,'A firm asks when it has signed');ok.equal(two[1].name,'Old Ferry Bakery')
 hers(q);K.wanted(c);ok.deepEqual(wishes(c,'en').map(w=>w.who),['federation','sponsor','owner'])
}
// --- Two of them can't both be had --------------------------------------------------------
{
 let pairs=0,of=0;const kinds=new Set<string>()
 for(let seed=1;seed<16;seed++){
  const q=seen(found(seed)),{c,y}=q;if(seed%2){y.licence=3;y.horses[0].grade=140}y.sponsors.push(firm(3));hers(q);y.asks=undefined;K.wanted(c);const list=wishes(c,'en'),by=(id:string|null)=>y.asks!.list.find(p=>p.id===id);of++
  if(list.some(w=>w.clash))pairs++
  for(const w of list){const a=by(w.id)!,b=by(w.clash);kinds.add(a.k);if(!b)continue
   ok.equal(b.x,a.id,'Each names the other')
   if(a.w)ok.ok(b.w===a.w&&b.p!==a.p,'Two places in one week')
   else{const [few,many]=a.k==='few'?[a,b]:[b,a];ok.ok(few.k==='few'&&many.k==='many'&&few.h===many.h&&many.n!>few.n!,'The same horse seldom and often')}
  }
 }
 ok.equal(pairs,of,'In every season with all three of them');ok.ok(kinds.size>3,[...kinds].join())
}
// --- What comes of it ------------------------------------------------------------------------
const alone=(q:ReturnType<typeof found>,a:Partial<Asked>&Pick<Asked,'who'|'k'>)=>{q.y.asks={s:q.c.season,list:[{id:a.who+q.c.season,...a}]}}
{
 // The federation: money, and a quarter of the way until the end of next year.
 const q=found(),{c,y,d,m}=q,s={w:y.week,p:'geneva'},far=()=>K.trip(c,showOf(1,'22dublin')!,1).road;y.licence=3;const full=far(),cash=c.cash
 alone(q,{who:'federation',k:'clear',...s});log(c,s.w,s.p,'Paperboat',{c:1});const {facts}=d.endWeek()
 ok.ok(inSquad(y,1)&&inSquad(y,2)&&!inSquad(y,3));ok.ok(Math.abs(far()-full*.75)<=10,'A quarter of the way');ok.ok(y.paid!.some(p=>p.what==='federation'&&p.sum===sums.federation(0)));ok.ok(c.cash>cash)
 ok.equal(wishes(c,'en')[0].stands,'Done');ok.equal(wishes(c,'de')[0].stands,'Erfüllt');ok.ok(/squad/.test(told(c,'en')[0]));ok.deepEqual(facts.filter(f=>f.k==='wish').map(f=>f.k==='wish'&&[f.who,f.ok]),[['federation',1]]);d.endWeek();ok.equal(told(c,'en').length,0,'Said once');ok.equal(all(m,'wish').length,1)
 // Nobody holds a broken collarbone against you.
 alone(q,{who:'federation',k:'clear',w:y.week,p:'geneva'});y.hurt={k:'collarbone',until:K.now(c)+3};d.endWeek();ok.equal(wishes(c,'en')[0].state,'void')
}
{
 // A firm: another year and a sum at once, or the end of it.
 const yes=found(),no=found();for(const q of [yes,no]){q.y.sponsors.push(firm(2));alone(q,{who:'sponsor',k:'top',firm:'Old Ferry Bakery',w:3,p:'paris'})}
 log(yes.c,3,'paris','Paperboat',{n:4});log(no.c,3,'paris','Paperboat',{n:6});for(const q of [yes,no])q.d.endWeek()
 ok.deepEqual([yes.y.sponsors[0].until,yes.y.sponsors[0].week],[3,100]);ok.equal(yes.y.paid!.filter(p=>p.what==='sponsors').reduce((n,p)=>n+p.sum,0),400,'This week as signed, and three at once');ok.equal(no.y.sponsors.length,0,'It ends in the same week')
}
{
 // The owner: half of the prizes and a second horse, or the lorry.
 const yes=found(),h=hers(yes);alone(yes,{who:'owner',k:'few',h:h.id,n:3});yes.y.works.boxes=1;for(const w of [5,9])log(yes.c,w,'paris','Waveney');yes.y.week=closing;yes.d.endWeek()
 ok.equal(h.cut,1/2);const two=yes.y.horses.filter(q=>q.owner==='philippa');ok.equal(two.length,2);ok.equal(yes.m.horses[two[1].id].owner,'philippa');ok.ok(told(yes.c,'en').some(t=>t.includes(two[1].name)),'Said in January');ok.ok(warmth(yes.m,'philippa',K.now(yes.c)).n>2)
 const no=found(),g=hers(no);g.cut=1/4;alone(no,{who:'owner',k:'few',h:g.id,n:1});for(const w of [2,3])log(no.c,w,'paris','Waveney');const cash=no.c.cash,out=no.d.endWeek().facts,paid=no.y.paid!.reduce((n,p)=>n+p.sum,0)
 ok.equal(no.y.horses.length,1);ok.equal(no.c.cash,cash+paid,'No money for a horse that was never yours');ok.ok(out.some(f=>f.k==='trade'&&f.what==='sold'&&f.to==='philippa'&&f.price===0));ok.ok(/Suffolk/.test(told(no.c,'de')[0]));ok.ok(warmth(no.m,'philippa',K.now(no.c)).n<0)
 // The last horse stays, and so does one that she has your word on.
 const last=found(),z=hers(last);last.y.horses.shift();alone(last,{who:'owner',k:'few',h:z.id,n:0});log(last.c,3,'paris','Waveney');last.d.endWeek();ok.equal(last.y.horses.length,1);ok.equal(z.cut,1/4)
 const once=found(),o=hers(once);alone(once,{who:'owner',k:'few',h:o.id,n:0});log(once.c,3,'paris','Waveney');once.d.endWeek();ok.equal(once.y.horses.length,2,'The first time costs money');ok.equal(o.cut,1/4);ok.ok(/quarter/.test(told(once.c,'en')[0]))
 const word=found(),v=hers(word);v.cut=1/4;word.y.memory=word.m;word.m.facts.push({k:'vow',at:K.now(word.c),id:7,to:'philippa',what:'clear',until:K.now(word.c)+20,h:v.id,place:'dublin'});alone(word,{who:'owner',k:'few',h:v.id,n:0});log(word.c,3,'paris','Waveney');word.d.endWeek();ok.equal(word.y.horses.length,2)
}
// --- The words and the save ------------------------------------------------------------------
for(const l of ['en'] as const){
 const w={horse:'Waveney',city:'Dublin',week:22,n:6,firm:'Old Ferry Bakery',sum:1200},lines=[...asks.map(k=>askText(k,w,l)),...askers.flatMap(who=>[rewardText(who,w,l),rewardText(who,{...w,next:true},l),riskText(who,w,l),riskText(who,{...w,alone:true},l),...(['done','missed','void'] as const).map(s=>newsText(who,s,w,l))])]
 for(const s of lines)ok.ok(s&&!/undefined|null|NaN|  /.test(s)&&s.length<150,s)
}
{
 const q=seen(found()),{c,y}=q,back=K.checkedState(JSON.parse(JSON.stringify(y)));ok.deepEqual(back.asks,y.asks)
 const bad=JSON.parse(JSON.stringify(y));bad.asks.list[0].p='nowhere';ok.equal(K.checkedState(bad).asks,undefined,'Left out, and nothing else with it')
 delete y.asks;ok.deepEqual(wishes(c,'en'),[]);desk(c,blank() as Memory);ok.equal(wishes(c,'en').length,1,'An older save hears them when it is opened')
}
// --- Somebody rides who does not listen ----------------------------------------------------------
{
 // Of ten careers 34 wishes came true and 20 did not. Two careers were too few to ask for three of each.
 let clash=0,years=0,done=0,missed=0;for(const seed of [4,5,6,7])play({level:'fair',seed,seasons:3,on:{week(_,at){const c=at.career;for(const q of c.state!.asks?.list??[])if(q.at===K.now(c)-1){done+=+(q.end==='done');missed+=+(q.end==='missed')}if(c.state!.week===30){years++;clash+=+wishes(c).some(w=>w.clash)}}}})
 ok.ok(done>5&&missed>5,`${done} done, ${missed} missed`);ok.ok(clash>=years/2);console.log(`Wishes: ${done} fulfilled and ${missed} missed in ${years} years of four riders, in ${clash} of them two stood against each other`)
}
