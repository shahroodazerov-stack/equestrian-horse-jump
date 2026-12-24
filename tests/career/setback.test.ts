// Falls, injuries, a horse that never jumps again: there is always a next thing to
// do, and it is true. Run: npx tsx tests/career/setback.test.ts
import {strict as ok} from 'node:assert'
import {inWeek,places,showOf} from '../../content/season-plan'
import {neutral} from '../../content/horse'
import * as T from '../../content/season-setback'
import * as Mo from '../../content/money'
import {flaws} from '../../content/season-market'
import * as K from '../../web/career'
import * as H from '../../web/career/harm'
import * as S from '../../web/career/setback'
import * as P from '../../web/career/plan'
import {mountFor} from '../../web/career/showday'
import {desk,join} from '../../web/career/desk'
import {blank,type Fact} from '../../web/career/facts'
import {classes} from '../../web/contest'
import {stamp} from '../../web/rivals'
import {checked,fresh} from '../../web/vault'
import {play} from '../../tools/career/play'

const langs=['en','de'] as const,copy=<X>(x:X):X=>JSON.parse(JSON.stringify(x)),began=performance.now(),said=(what:string)=>console.log(what+' ('+Math.round((performance.now()-began)/100)/10+' s)')
const base=K.found({name:'Robin Sample',team:'BEL',rider:0,look:0,horse:'Paperboat',hard:1,seed:7}),start=(cash=0)=>{const c=copy(base);c.cash=cash;return c}
const clean=(t:string)=>ok.ok(t.length>8&&t.length<190&&!/undefined|NaN|!|champion|journey|believe|Reise/.test(t),t)
const saved=(c:K.Career)=>checked({...fresh(),career:copy(c)}).career!
// What a page would show, in both languages, checked against what is really so.
function ways(c:K.Career,why:string){
 const y=c.state!,s=S.setback(c,undefined,'en');ok.ok(s,why+': nothing to say');ok.ok(s!.what.length&&s!.steps.length,why+': '+JSON.stringify(s))
 for(const l of langs){const q=S.setback(c,undefined,l)!;ok.equal(q.steps.length,s!.steps.length);for(const t of [...q.what,...q.steps.map(k=>k.say)])clean(t)}
 for(const q of s!.steps){
  if(q.show){const w=showOf(c.season,q.show)!;ok.ok(w.week>=q.week!,why);ok.ok(!y.hurt||stamp(c.season,w.week)>=y.hurt.until)}
  if(q.way)ok.ok(K.ways(c).some(w=>w.k===q.way!.k));if(q.k==='market')ok.equal(y.market[q.i!].paid,q.n);if(q.k==='other')ok.ok(!y.horses.find(h=>h.id===q.h)!.hurt)
 }
 return s!
}
const near=(c:K.Career)=>inWeek(c.season,c.state!.week).find(s=>!s.level&&!places[s.place].land&&classes(s).filter(k=>!K.classOpen(c,s,k)&&K.fits(c.state!.horses[0],k)).length>(c.state!.horses[0].lent?0:1))!
const to=(c:K.Career)=>{for(let i=0;i<20&&!near(c);i++)K.endWeek(c);return near(c)}
// --- A fall ------------------------------------------------------------------------
{
 let hurt=0,sat=0,both=0;const bones=new Set<string>()
 for(let i=0;i<70;i++){
  const c=start(3000);c.state!.seed=100+i;const s=to(c),y=c.state!,m=blank();join(c,m);const d=desk(c,m);ok.equal(d.arrive(s.id,[1]).why,'');K.onward(c)
  const list=classes(s),day=list[y.visit!.next].day;ok.equal(d.enter(1),'');const t=K.ticket(c)!,r=d.ridden(t.course,[{type:30,index:3,tick:900,value:0,limb:-1,plane:-1,u:0,v:0}],{status:8,score:0,time:7})!
  ok.equal(y.visit!.fell,day);ok.ok(y.horses[0].shaken);const mount=mountFor(c,1),calm=copy(c);delete calm.state!.horses[0].shaken;ok.equal(mountFor(calm,1).courage-mount.courage,9)
  // Not again on this day, and on the next one if nobody is hurt.
  const next=list[y.visit!.next];if(next?.day===day)ok.notEqual(d.enter(1),'')
  ways(c,'A fall');K.onward(c);if(y.hurt||y.horses[0].hurt)ok.equal(list[y.visit!.next],undefined,'The show is over');else if(list[y.visit!.next])ok.ok(list[y.visit!.next].day>day)
  if(y.hurt){sat++;bones.add(y.hurt.k);const o=r.facts.find(f=>f.k==='off');ok.ok(o?.k==='off'&&o.what===y.hurt.k&&o.weeks===y.hurt.until-K.now(c)-1)}
  if(y.horses[0].hurt){hurt++;ok.ok(r.facts.some(f=>f.k==='body'&&f.what==='hurt'))}
  if(y.hurt&&y.horses[0].hurt)both++
  ok.deepEqual(saved(c).state,copy(y));checked({...fresh(),career:{...copy(c),state:{...copy(y),memory:copy(m)}}})
  if(!y.hurt)continue
  // Weeks without a saddle: every door says when, the lessons go on, and it ends.
  const until=y.hurt.until;let weeks=0,came=0;const p=P.propose(c,m);ok.ok(p.stops.every(q=>stamp(c.season,q.week)>=until),'The plan waits')
  while(y.hurt){const cash=c.cash;d.endWeek();weeks++;if(y.hurt){for(const q of inWeek(c.season,y.week).slice(0,3))ok.equal(K.admission(c,q).open,false);ok.ok(y.paid!.some(q=>q.what==='lessons'&&q.sum>0));ok.ok(!K.ways(c).some(w=>w.k==='dealer'))};came+=c.cash-cash;ok.ok(weeks<9)}
  ok.ok(K.now(c)>=until&&weeks>=2,`${weeks}`);ok.ok(came>-900,'And it costs no fortune: '+came)
 }
 ok.ok(sat>5&&sat<30&&hurt<20&&bones.size>2,`${sat} ${hurt} ${both}`)
 // One round without a fall, a rail at most, and it is forgotten.
 const c=start(3000),s=to(c);K.arrive(c,s.id,[1]);K.onward(c);c.state!.horses[0].shaken=1;K.enter(c,1);K.ridden(c,{status:1,score:8,time:66,tired:.1});ok.ok(c.state!.horses[0].shaken,'Two rails are not enough');K.onward(c)
 if(!c.state!.visit!.live)K.enter(c,1);while(c.state!.visit!.live)K.ridden(c,{status:1,score:4,time:66,tired:.1});ok.equal(c.state!.horses[0].shaken,undefined)
 said(`70 falls: the rider out ${sat} times, the horse ${hurt} times`)
}
// --- How often, and for how long -------------------------------------------------------
{
 const y=start().state!,h=y.horses[0],share=(worn:boolean,more:Partial<K.Horse>={},ground?:'grass'|'sand')=>{let lost=0,over=0,n=0;for(let i=0;i<400;i++){const q={...h,id:i+1,...more} as K.Horse;let until=0;for(let w=3;w<50;w++){n++;y.week=w;if(until>w){lost++;continue}const x=H.strained(y,q,3,w,worn,ground);if(x){until=x.until;over+=+!!x.over}}}return [lost/n,over/400]}
 const [plain,end]=share(false),[tired]=share(true),[old]=share(false,{age:17}),[lame]=share(false,{flaw:{k:'legs',out:1}},'grass'),[soft]=share(false,{flaw:{k:'legs',out:1}},'sand'),[eased]=share(false,{flaw:{k:'legs',out:1,ease:.6}},'grass')
 ok.ok(plain>.02&&plain<.06,'Real show jumpers lose 6 % of their days: '+plain);ok.ok(tired>plain*1.8&&old>plain&&lame>soft*1.5&&eased<lame*.75,[plain,tired,old,lame,soft,eased].join());ok.ok(end<.03,'Hardly any sound horse is lost: '+end)
 said(`Weeks lost: sound ${(plain*100).toFixed(1)} %, always started tired ${(tired*100).toFixed(1)}, bad legs on grass ${(lame*100).toFixed(1)}, on sand ${(soft*100).toFixed(1)}, treated ${(eased*100).toFixed(1)}. Never again: ${(end*100).toFixed(1)} % of sound horses in a year`)
}
// --- The only horse never jumps again -------------------------------------------------------
{
 for(const cash of [0,60000]){
  const c=start(cash),y=c.state!,m=blank();join(c,m);const d=desk(c,m);y.half=cash?undefined:{h:1,paid:100};if(cash)delete y.half;y.horses[0].hurt={k:'tendon',until:K.now(c)+12,over:1};const {facts}=d.endWeek()
  ok.ok(facts.some(f=>f.k==='trade'&&f.what==='retired'&&f.h===1));const loan=facts.find(f=>f.k==='trade'&&f.what==='bought');ok.ok(loan?.k==='trade'&&loan.from==='valentin'&&loan.price===undefined,JSON.stringify(facts))
  ok.equal(y.horses.length,1);const h=y.horses[0];ok.ok(h.lent&&h.owner==='valentin'&&h.record);ok.equal(m.horses[h.id].owner,'valentin');ok.equal(y.school,1);ok.equal(y.half,undefined);ok.ok(!K.sell(c,h.id))
  const q=ways(c,'Never again');for(const k of ['loan','market','school'])ok.ok(q.steps.some(s=>s.k===k),k);ok.ok(q.what.some(t=>t.includes('Paperboat')));ok.equal(K.billsOf(y).find(b=>b.what==='feed')!.sum,0,'Its owner pays for it')
  // It can be ridden in the first week in which there is a show, and pays a third.
  const s=to(c);ok.equal(d.arrive(s.id,[h.id]).why,'');K.onward(c);ok.equal(d.enter(h.id),'');while(y.visit!.live)K.ridden(c,{status:1,score:0,time:50,tired:.1});d.endWeek();ok.ok(y.paid!.some(q=>q.what==='lessons'&&q.sum===Mo.school.sum));ok.deepEqual(saved(c).state,copy(y))
  if(!cash)continue
  // A horse of your own, and the other one goes home at the end of the week.
  // The first that can be paid: youngsters are ready for more since they may do what
  // the championships of their age ask, and cost more.
  ok.ok(d.buy(y.market.findIndex(h=>h.paid<=c.cash)).done);ok.equal(y.horses.length,2);const back=d.endWeek().facts;ok.equal(y.horses.length,1);ok.ok(!y.horses[0].lent);ok.ok(back.some(f=>f.k==='trade'&&f.what==='returned'&&f.h===h.id));ok.equal(y.school,1,'Only yours teach')
 }
 // All of them out for long: the same offer, and nobody has to take it.
 const c=start(5000),y=c.state!;y.horses[0].hurt={k:'tendon',until:K.now(c)+11};const q=ways(c,'Eleven weeks');ok.ok(q.steps.some(s=>s.k==='wait'&&s.week===K.now(c)%52+11)&&q.steps.some(s=>s.k==='loan'&&s.way));ok.ok(K.take(c,{k:'loan',n:0}));ok.equal(y.horses.length,2);ok.ok(!K.ways(c).some(w=>w.k==='loan'));ok.ok(y.horses[1].grade<=y.horses[0].grade)
 while(y.horses[0].hurt)K.endWeek(c);ok.equal(y.horses.length,1,'Home again, both of them')
 const short=start();short.state!.horses[0].hurt={k:'knock',until:K.now(short)+2};ok.ok(!K.ways(short).some(w=>w.k==='loan'));ways(short,'Two weeks')
 said('A horse for the one that is lost, in the same week, and it goes home when yours is there')
}
// --- What came out, and what helps ------------------------------------------------------------
{
 let helped=0
 for(const k of flaws){
  const c=start(9000),y=c.state!,h=y.horses[0];h.flaw={k,at:K.now(c)};const m=blank();join(c,m);const d=desk(c,m);d.endWeek();ok.equal(h.flaw.out,1);ok.equal(!!h.hurt,k==='legs');const q=ways(c,k);ok.ok(q.steps.some(s=>['treat','work','live'].includes(s.k)),k)
  const was=K.bodyOf(y,h),worth=K.valueOf({...h,hurt:undefined})
  if(k==='legs'||k==='wind'){
   const cash=c.cash,r=d.treat(h.id);ok.ok(r.done);clean(r.say);ok.equal(cash-c.cash,H.cures[k].sum);ok.ok(h.hurt);ok.equal(d.treat(h.id).done,false,'Once');if(h.flaw.ease){ok.ok(K.valueOf({...h,hurt:undefined})>worth);const now=K.bodyOf(y,h);ok.ok(now.stamina>was.stamina||now.power>was.power)}
   const poor=start(100);poor.state!.horses[0].flaw={k,out:1};ok.equal(S.treat(poor,1),'')
  }
  if(k==='hot'||k==='shy'){for(let i=0;i<15;i++)H.worked(h);ok.equal(h.flaw.ease,.75);const now=K.bodyOf(y,h);ok.ok(k==='hot'?now.temper<was.temper-15:now.courage>was.courage+14);ok.ok(!S.setback(c)?.steps.some(s=>s.k==='work'),'Then it is no longer the subject')}
  ok.deepEqual(saved(c).state!.horses,y.horses)
 }
 for(let i=0;i<200;i++){const c=start(9000);c.state!.seed=i;c.state!.horses[0].flaw={k:'wind',out:1};S.treat(c,1);helped+=+!!c.state!.horses[0].flaw.ease}
 ok.ok(helped>130&&helped<170,'Three in four: '+helped);ok.equal(H.shaken({...neutral}).trust,41)
 said('Legs and wind can be treated once, a hot one and a shy one get better with work')
}
// --- No dead end ----------------------------------------------------------------------------------
{
 let blows=0,weeks=0;const met=new Set<string>()
 for(const [seed,level] of [[3,'weak'],[4,'weak'],[8,'weak'],[5,'fair'],[6,'strong']] as const)play({seed,level,seasons:2,rash:.6,field:100,on:{week(facts:Fact[],at){
  const c=at.career,y=c.state!;weeks++;ok.ok(y.horses.length>0);for(const f of facts)if(f.k==='body'||f.k==='off'||f.k==='found')met.add(f.k+f.what)
  if(y.hurt||y.horses.some(h=>h.hurt||h.shaken)){blows++;ways(c,`${level} ${seed}, week ${y.week}`)}
  // Somebody can start within three weeks, or somebody lends a horse, or the rider is out.
  ok.ok(y.hurt||y.horses.some(h=>!h.hurt||h.hurt.until-K.now(c)<=3)||K.ways(c).some(w=>w.k==='loan'),'Nothing to ride and nothing to do')
 }}})
 const c=start(),bad=(f:(y:K.State)=>void)=>{const b=copy(c);f(b.state!);ok.throws(()=>checked({...fresh(),career:b}))}
 bad(y=>{y.hurt={k:'soul' as never,until:9}});bad(y=>{y.horses[0].hurt={k:'knock',until:-4}});bad(y=>{y.school=9});bad(y=>{y.horses[0].flaw={k:'legs',ease:3}})
 for(const l of langs)for(const b of T.bones)clean(T.happened.off(b,1,l))
 said(`${weeks} weeks of reckless riders, in ${blows} of them something was wrong and there was a way on. Met: ${[...met].join(', ')}`)
}
