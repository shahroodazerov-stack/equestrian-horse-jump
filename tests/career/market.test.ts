// The market: two horses at one price are a choice, an advert is true and not
// complete, and who asks finds out before May. Run: npx tsx tests/career/market.test.ts
import {strict as ok} from 'node:assert'
import {trial as three} from '../../content/classes'
import {mountOf} from '../../content/horse'
import {Happens} from '../../content/ride-events'
import * as T from '../../content/season-market'
import * as K from '../../web/career'
import * as M from '../../web/career/market'
import {desk,join} from '../../web/career/desk'
import {blank} from '../../web/career/facts'
import {checked,fresh} from '../../web/vault'
import {saddle} from '../../tools/career/saddle'

const langs=['en','de'] as const,copy=<X>(x:X):X=>JSON.parse(JSON.stringify(x)),began=performance.now(),said=(what:string)=>console.log(what+' ('+Math.round((performance.now()-began)/100)/10+' s)')
const start=(seed:number,cash=0)=>{const c=K.found({name:'Robin Sample',team:'BEL',rider:0,look:0,horse:'Paperboat',hard:1,seed});if(cash)c.cash=cash;return c}
const saved=(c:K.Career)=>checked({...fresh(),career:copy(c)}).career!
const clean=(t:string)=>ok.ok(t.length>5&&t.length<150&&!/undefined|NaN|!|champion|journey|believe|Champion|Reise/.test(t),t)
// --- Two at one price ------------------------------------------------------------
{
 let pairs=0,far=0,bad=0,all=0;const kinds=new Set<string>(),sold=new Set<string>(),worth:number[]=[]
 for(let seed=1;seed<=20;seed++){
  const c=start(seed),y=c.state!
  for(let turn=0;turn<6;turn++){
   const [,a,b]=y.market;pairs++;ok.deepEqual([a.age,a.scope,a.grade],[b.age,b.scope,b.grade]);ok.ok(Math.abs(a.paid/b.paid-1)<.04,`${a.paid} and ${b.paid}`)
   far+=+(Math.max(...(['care','courage','temper','stamina','stride','power'] as const).map(k=>Math.abs(a.record!.traits[k]-b.record!.traits[k])))>=12)
   for(const [i,h] of y.market.entries()){
    all++;bad+=+!!h.flaw;if(h.flaw)kinds.add(h.flaw.k);sold.add(h.by!.k);worth.push(K.characterOf(h))
    // What is written is true, and it never says what is wrong.
    const m=mountOf(h.record!);for(const l of langs){
     const s=M.sight(c,i,l)!;for(const t of [...s.says,s.gap,s.reason,s.title])clean(t+(t===s.title?'      ':''));const text=s.says.join(' ')
     for(const k of ['power','care','courage','stamina','stride'] as const)if(text.includes(T.ad[k][l]))ok.ok(m[k]>=58,k);if(text.includes(T.ad.temper[l]))ok.ok(m.temper<=42)
     if(h.flaw)ok.ok(!text.includes(T.flawName[h.flaw.k][l]))
     if(s.gap===T.gap.care[l])ok.ok(m.care<45)
    }
   }
   const was=y.market;while(y.market===was)K.endWeek(c)
  }
 }
 ok.ok(far>pairs*.7,`Unlike each other in ${far} of ${pairs}`);ok.ok(bad>all*.22&&bad<all*.42,`One in three hides something: ${bad} of ${all}`);ok.equal(kinds.size,T.flaws.length);ok.equal(sold.size,T.sellers.length)
 // Characters move the price, and leave the average where it was.
 const mean=worth.reduce((a,b)=>a+b,0)/worth.length;ok.ok(Math.abs(mean-1)<.03,String(mean));ok.ok(Math.max(...worth)>1.15&&Math.min(...worth)<.9)
 const h=start(2).state!.market[1],like=(care:number,courage:number)=>K.valueOf({...h,flaw:undefined,record:{...h.record!,traits:{...h.record!.traits,care,courage}}});ok.ok(like(70,60)>like(50,50)&&like(50,50)>like(35,40))
 said(`${pairs} pairs at one price, ${bad} of ${all} horses hide something`)
}
// --- Asking, reading, the vet ---------------------------------------------------------
{
 let every=0,n=0,asked=0,read=0,small=0,large=0,none=0,wrong=0,dodge=[0,0]
 for(let seed=1;seed<=40;seed++)for(let base=start(seed,50000),i=0;i<5;i++){
  const c=copy(base),h=c.state!.market[i],f=h.flaw?.k,cash=c.cash,a=M.ask(c,i)!,p=M.papers(c,i)!;ok.equal(c.cash,cash,'Asking and reading are free')
  same(M.ask(c,i),a);same(M.papers(c,i),p)
  const twin=copy(c),s=M.vet(twin,i,'small')!,v=M.vet(c,i,'large')!;ok.equal(cash-c.cash,M.fees.large);ok.equal(cash-twin.cash,M.fees.small);ok.equal(M.vet(c,i,'small'),undefined,'Not a second time')
  for(const q of [a,p,s,v]){clean(q.say);if(q.found&&q.found!==f)wrong++}
  if(c.state!.talks![h.id].asked==='dodges')dodge[f?1:0]++
  every++;if(!f)continue
  n++;asked+=+!!a.found;read+=+!!p.found;small+=+!!(a.found||p.found||s.found);large+=+!!(a.found||p.found||v.found);none+=+!(a.found||p.found||v.found)
  if(v.found){ok.equal(c.state!.talks![h.id].found,f);ok.ok(M.floorOf(h,c.state!.talks![h.id])<h.paid*.8,'What both know about costs less')}
 }
 ok.equal(wrong,0,'Nobody finds what is not there');ok.ok(asked<n*.7&&read<n*.4&&small>asked&&large>small,`${asked} ${read} ${small} ${large} of ${n}`);ok.ok(none>0&&none<n*.25,`${none} of ${n} pass everything`);ok.ok(dodge[1]>dodge[0]&&dodge[0]>0,'A story about the dam is often a sign and not always: '+dodge)
 const poor=start(3);poor.cash=100;ok.equal(M.vet(poor,0,'small'),undefined)
 said(`${n} with something to hide: asked ${asked}, papers ${read}, with the small vet ${small}, with the large one ${large}. A horse bought blind hides something in ${Math.round(n/every*100)} % of all cases, after all questions in ${Math.round(none/(every-large)*100)} %`)
}
function same(a:unknown,b:unknown){ok.deepEqual(copy(a),copy(b))}
// --- Three fences -----------------------------------------------------------------------
{
 for(let tall=95;tall<=145;tall+=5){const c=three(tall),g=c.g.filter(g=>g.k);ok.equal(g.length,3);ok.ok(Math.abs(Math.max(...g.map(q=>q.h))*100-tall)<4,`${tall}`);const r=saddle(c,{aids:true,until:120});ok.equal(r.result.status,1,`${tall} can be ridden: ${JSON.stringify(r.result)}`)}
 const c=start(5),t=M.trial(c,1)!,h=c.state!.market[1];ok.ok(t.tall<h.grade);ok.equal(t.course.entry!.horse,h.name);same(t.mount,mountOf(h.record!))
 const ride=saddle(t.course,{aids:true,until:120}),s=M.tried(c,1,ride.events,'en')!;ok.ok(s.say.length>1&&s.qualities.length<3);s.say.forEach(clean);for(const l of langs)M.tried(c,2,[],l)!.say.forEach(clean)
 for(const k of s.qualities)ok.ok(t.mount[k]>=60||t.mount[k]<=40);ok.ok(!s.say.some(q=>/fever|vet/.test(q)));ok.ok(!M.trial(c,1),'Once');ok.ok(!M.trial(c,3),'Two horses in a week, the others are too far away');while(c.state!.week<5){K.endWeek(c);if(c.state!.week===4)M.tried(c,1,[])};ok.ok(M.trial(c,1)===undefined&&M.trial(c,3),'And the week after two more')
 // A rail puts its carelessness first.
 let done=0;for(let seed=1;seed<12;seed++){const d=start(seed);for(const [i,q] of d.state!.market.entries())if(q.record!.traits.care<=39){done++;ok.ok(M.tried(d,i,[{type:Happens.Rail,index:1,tick:9}] as never,'en')!.qualities.includes('care'))}};ok.ok(done>1)
 said('Three fences, once, with the horse as it is')
}
// --- The price --------------------------------------------------------------------------------
{
 let gone=0,cut:number[]=[],hasty:number[]=[],calm:number[]=[]
 for(let seed=1;seed<=20;seed++)for(let base=start(seed,1e6),i=0;i<5;i++){
  const c=copy(base),y=c.state!,h=y.market[i],asks=h.paid,low=M.floorOf(h,{ask:asks,n:0});ok.ok(low<=asks&&low>=asks*.77,`${low} of ${asks}`)
  let b=M.offer(c,i,asks*.85)!;for(let n=0;n<9&&b.reply!=='yes'&&b.reply!=='gone';n++){ok.ok(b.price<=asks&&b.price>=low-100,JSON.stringify(b));clean(b.say);b=M.offer(c,i,b.reply==='last'?b.price:(asks*.85+b.price)/2)!}
  ok.equal(b.reply,'yes',JSON.stringify(b));const share=h.paid/asks;cut.push(share);(h.by!.hurry>50?hasty:calm).push(share);ok.ok(h.paid>=Math.min(low,asks*.85)-100)
  if(y.horses.length<K.boxes(y)){const cash=c.cash;ok.ok(K.buy(c,i));ok.equal(cash-c.cash,h.paid)}
  // Too little, three times, and the horse goes back to its box.
  const e=copy(base);let r=M.offer(e,i,asks*.3)!;for(let n=0;n<4&&r.reply!=='gone';n++)r=M.offer(e,i,asks*.3)??r;ok.equal(r.reply,'gone');gone++;ok.equal(K.buy(e,i),false);ok.equal(M.offer(e,i,asks),undefined);same(saved(e).state!.talks,e.state!.talks);for(const l of langs)clean(T.offerText('gone',1,l))
 }
 const mean=(a:number[])=>a.reduce((x,y)=>x+y,0)/a.length;ok.ok(mean(hasty)<mean(calm)-.02,`In a hurry ${mean(hasty)}, with time ${mean(calm)}`);ok.ok(mean(cut)>.85&&mean(cut)<.97)
 ok.ok(M.offer(start(3,1e6),1,1e7)!.reply==='yes','More than was asked for costs what was asked for')
 said(`Bargaining: ${Math.round((1-mean(hasty))*100)} % off from somebody in a hurry, ${Math.round((1-mean(calm))*100)} % from somebody with time`)
}
// --- And in May --------------------------------------------------------------------------------------
{
 const met=new Set<string>();let may=0,early=0
 for(let seed=1;seed<=60;seed++){
  const c=start(seed,2e6),m=blank();join(c,m);const d=desk(c,m),y=c.state!,i=y.market.findIndex(h=>h.flaw);if(i<0||met.size===6&&seed>40)continue
  const h=copy(y.market[i]),f=h.flaw!.k,before=mountOf(h.record!);if(seed%3===0)M.vet(c,i,'large');const knew=y.talks?.[h.id]?.found
  ok.ok(d.buy(i).done);const own=y.horses.at(-1)!;same(own.record!.traits,h.record!.traits);ok.equal(own.record!.id,own.id,'The same horse under its new number');ok.equal(own.by,undefined);same(K.bodyOf(y,own),before)
  ok.equal(!!own.flaw!.known,!!knew);if(knew)ok.ok(K.valueOf(own)<K.valueOf({...own,flaw:undefined})*.8,'Who knows it can\'t ask the full price')
  same(saved(c).state!.horses,y.horses);const worth=K.valueOf(own);let week=0
  while(!own.flaw!.out&&y.horses.includes(own)){week=y.week;const {facts}=d.endWeek(),out=facts.filter(q=>q.k==='found');if(own.flaw!.out){ok.equal(out.length,1);const q=out[0];if(q.k==='found'){ok.equal(q.h,own.id);ok.equal(q.what,f);ok.equal(q.knew,knew?1:undefined)}}else ok.equal(out.length,0);ok.ok(c.season===1,'Within the year')}
  // Hurt for good before anything came out. It happens, and is told in setback.test.ts.
  if(!own.flaw!.out)continue
  met.add(f);if(f==='hot')early++;else if(week>=18&&week<=21)may++;else ok.fail(f+' in week '+week)
  const now=K.bodyOf(y,own);if(f==='hot')ok.ok(now.temper>before.temper);if(f==='wind')ok.ok(now.stamina<before.stamina-15);if(f==='shy')ok.ok(now.courage<before.courage-15);if(f==='limit')ok.ok(own.scope===Math.max(110,h.scope-10)&&own.grade<=own.scope);if(f==='old')ok.equal(own.age,h.age+2);if(f==='legs')ok.ok(now.power<before.power)
  if(!knew)ok.ok(f==='old'?K.valueOf(own)<=worth:K.valueOf(own)<worth*.95,f);for(const l of langs)clean(T.outText(f,own.name,l));same(saved(c).state!.horses,y.horses);checked({...fresh(),career:{...copy(c),state:{...copy(y),memory:copy(m)}}})
 }
 ok.equal(met.size,6,[...met].join());ok.ok(may>10&&early>0);said(`What was hidden comes out: ${may} in May, ${early} after two weeks`)
}
// --- The save, and a career that never asked anybody ----------------------------------------------------
{
 const c=start(6,1e5);M.ask(c,0);M.papers(c,1);M.vet(c,2,'small');M.offer(c,2,1);const back=saved(c);same(back,c);const bad=(f:(y:K.State)=>void)=>{const b=copy(c);f(b.state!);ok.throws(()=>checked({...fresh(),career:b}))}
 bad(y=>{y.market[0].by={k:'thief' as never,hurry:1,why:0}});bad(y=>{y.market[0].flaw={k:'wings' as never}});bad(y=>{y.talks={'-1':{ask:-4,n:0}}})
 // A market from before today has nobody who sells, no record and nothing to hide.
 const old=copy(c);delete old.state!.talks;for(const h of old.state!.market){delete h.by;delete h.flaw;delete h.record}const l=saved(old);ok.ok(M.sight(l,1)&&M.ask(l,1)&&M.trial(l,1)&&M.offer(l,1,9e8));ok.ok(K.buy(l,1)&&l.state!.horses[1].record)
 said('Saved and read back, and an old market still sells')
}
