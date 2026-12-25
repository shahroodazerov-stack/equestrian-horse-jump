// The evening after a show and the way to the next one: two years of two riders, with
// what stands on the page after each of their shows, and the first day of a career in
// every nation. Run: npx tsx tests/career/evening.test.ts
import {strict as ok} from 'node:assert'
import {nations} from '../../content/people'
import {dates,opening,places,showOf} from '../../content/season-plan'
import * as K from '../../web/career'
import {desk,join} from '../../web/career/desk'
import {homecoming,spoken} from '../../web/career/evening'
import {blank} from '../../web/career/facts'
import {firstShow,inTime,ready,sound,waiting} from '../../web/career/onward'
import {propose} from '../../web/career/plan'
import {rival} from '../../web/career/rival'
import {classes} from '../../web/contest'
import {play} from '../../tools/career/play'

// --- After every show ---------------------------------------------------------------------
let evenings=0,plain=0,silent=0,ribbons=0,last=0
// Careers that are at the last show of a year. The first two before were not, since the rivals of riding 30.
for(const [seed,level] of [[2,'fair'],[2,'strong']] as const){
 let before=''
 play({seed,level,seasons:2,on:{leave({career:c,memory:m},show){
  const y=c.state!,copy=JSON.stringify(c),e=homecoming(c,m);evenings++
  ok.equal(JSON.stringify(c),copy,'Looking at the evening changes nothing');ok.deepEqual(homecoming(c,m),e,'And it is the same evening when it is drawn again')
  const mine=y.visit!.done.flatMap(d=>d&&d.place?[d]:[]),best=Math.min(...mine.map(d=>d.place))
  if(e.ribbon){ribbons++;ok.equal(e.ribbon.place,best);ok.ok(e.ribbon.of>=e.ribbon.place);ok.ok(best<4||mine.some(d=>d.place===best&&d.prize>0),'No rosette for a place that got nothing')}else ok.ok(!mine.some(d=>d.place<4),'Nobody forgets a place among the first three')
  ok.equal(!!e.who,!!e.says);if(e.says){ok.ok(!/[{}]|undefined|NaN/.test(e.says),e.says);ok.notEqual(e.says,before,'Not the same line twice running');before=e.says}else silent++
  if(mine.some(d=>d.place===1))ok.ok(e.says,'A win is not passed over')
  else plain++
  if(e.next){
   const s=showOf(c.season,e.next.show)!;ok.ok(s.week>show.week,'It lies ahead');ok.equal(e.next.week,s.week);ok.equal(e.next.place,s.place);ok.equal(e.next.dates,dates(s.week));ok.equal(e.next.kind,rival(c)?'rival':e.next.cls?'class':'plan','No rival is named as long as there is none')
   if(e.next.cls)ok.ok(classes(s).some(k=>k.kind===e.next!.cls&&k.tall===e.next!.tall&&!K.classOpen(c,s,k)&&y.horses.some(h=>K.fits(h,k))),'A class that you may ride')
  }else last++
  const heard=(y.heard??[]).length;spoken(c,m);if(e.says)ok.ok((y.heard??[]).length>=Math.min(heard,1),'What was said is noted')
 }}})
}
ok.ok(evenings>30,evenings+' evenings');ok.ok(silent>plain*.25&&silent<plain*.75,`Without a win somebody speaks on some evenings and not on others: ${silent} of ${plain} silent`);ok.ok(last>0&&last<8,'Only the last one of a year has nothing after it: '+last)
// --- With a rival ---------------------------------------------------------------------------
{
 const found=()=>{const c=K.found({name:'Robin Sample',team:'BEL',rider:0,look:0,horse:'Paperboat',hard:1,seed:5}),m=blank();join(c,m);c.state!.plan=propose(c,m);return {c,m}},{c,m}=found(),y=c.state!,one=y.world.riders[7]
 ok.equal(homecoming(c,m).ribbon,undefined);ok.equal(homecoming(c,m).says,undefined,'Nobody talks about a show that was not')
 for(const won of [true,false]){y.foe={id:one.id,since:0,lot:[],form:[],last:{p:'paris',w:3,s:1,won,gap:won?.42:-.42}};const n=homecoming(c,m).next!;ok.equal(n.kind,'rival');ok.deepEqual(n.rival,{name:one.n,team:one.t,horse:one.h[0][0],gap:won?.42:-.42})}
}
// --- The first day ----------------------------------------------------------------------------
let far=0
for(const team of Object.keys(nations)){
 const c=K.found({name:'Robin Sample',team,rider:0,look:0,horse:'Paperboat',hard:1,seed:9}),m=blank(),d=desk(c,m),y=c.state!;join(c,m)
 const s=firstShow(c)!;ok.ok(s&&!s.level&&!places[s.place].land&&s.week<opening+5,team)
 while(y.week<s.week)d.endWeek();sound(c,m)
 const cash=c.cash,t=K.trip(c,s,1);ok.equal(d.arrive(s.id,[1]).why,'',team);ok.equal(d.enter(1),'',team+' starts in the first class')
 ok.ok(c.cash<=cash-t.cost,'The way and the entry are paid');far=Math.max(far,t.cost);ok.ok(K.ticket(c),'And the gate is open')
}
ok.ok(far<1000,'Nobody spends a year of lessons on the way there: '+far)
// --- What holds the lorry -----------------------------------------------------------------------
{
 const c=K.found({name:'Robin Sample',team:'BEL',rider:0,look:0,horse:'Paperboat',hard:1,seed:5}),m=blank(),y=c.state!;join(c,m);y.plan=propose(c,m)
 ok.ok(!waiting(c));y.week=y.plan.stops[0].week;ok.ok(ready(c,y.plan)?.h.length,'A fresh horse and a show in this week')
 y.horses[0].hurt={k:'strain',until:K.now(c)+4};ok.ok(!inTime(c,y.plan.stops[0]));ok.equal(ready(c,y.plan),undefined);ok.ok(y.plan.stops.some(s=>inTime(c,s)),'Later it is back')
}
console.log(`Evening: ${evenings} shows, ${ribbons} with a rosette, ${silent} without a word. The way to the first show costs ${far} at most`)
