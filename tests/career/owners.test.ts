// An owner who rings: only for somebody whose results are better than his horse, never
// twice in half a year, with a day by which something is due, and what it costs when it
// isn't there. And the thing it is for: a rider who wins is not left on small horses.
// Run: npx tsx tests/career/owners.test.ts
import {strict as ok} from 'node:assert'
import * as K from '../../web/career'
import {desk,join} from '../../web/career/desk'
import {blank} from '../../web/career/facts'
import {apart,calling,news,owed,wanted,type Bond,type Call} from '../../web/career/owners'
import {gains} from '../../web/career/prospect'
import {badText,goodText,houses,patrons} from '../../content/season-owners'
import {places} from '../../content/season-plan'
import {castOf,stamp} from '../../web/rivals'
import {checked,fresh} from '../../web/vault'
import {play} from '../../tools/career/play'

const found=(seed=5)=>{const c=K.found({name:'Robin Sample',team:'BEL',rider:0,look:0,horse:'Paperboat',hard:1,seed}),m=blank();join(c,m);return {c,m,y:c.state!,d:desk(c,m)}}
const rode=(c:K.Career,n:number,pos:number,of=30)=>{for(let i=0;i<n;i++)c.state!.log.push({s:c.season,w:Math.max(3,c.state!.week-1-Math.floor((n-i)/3)),p:'dublin',l:1,k:'clock',h:130,o:'Paperboat',n:pos,of,f:pos>9?8:0,t:60,e:0,q:0})}
// Weeks at home until somebody rings.
const rings=(q:ReturnType<typeof found>)=>{for(let i=0;i<40&&!q.y.call;i++){if(q.y.offer)q.d.answer(false);q.d.endWeek()}return q.y.call}
// --- Who is rung -----------------------------------------------------------------------
{
 const q=found();q.y.licence=3;q.y.week=8;ok.ok(!wanted(q.y),'Not a rider nobody has seen');rode(q.c,34,14);ok.ok(!wanted(q.y),'Not somebody in the middle of the field');ok.equal(rings(q),undefined)
 const p=found();p.y.week=8;rode(p.c,34,3);ok.ok(!wanted(p.y),'Not without a licence');p.y.licence=3;ok.ok(wanted(p.y));p.y.horses[0].scope=165;ok.ok(!wanted(p.y),'Not somebody whose horse goes as high as any')
}
const offered=(who?:string,seed=5):ReturnType<typeof found>&{call:Extract<Call,{h:K.Horse}>}=>{
 for(let s=seed;;s++){const q=found(s);q.y.week=8;q.y.licence=3;rode(q.c,34,3);if(who&&who!=='philippa')q.y.calls={at:0,had:['philippa',who==='deasy'?'dekkers':'deasy']};const call=rings(q);if(call&&'h' in call&&(!who||call.h.call!.who===who))return {...q,call};ok.ok(s<seed+30,'Somebody rings')}
}
{
 const q=offered();ok.equal(q.call.h.call!.who,'philippa','The one you know is the first')
 ok.ok(q.call.h.scope>150&&q.call.h.grade<=K.ripe(q.call.h.age)&&q.call.h.grade<=q.call.h.scope,'It goes further than yours and has not learned more than its years allow')
 // Asked for within the rules: a horse can be as far as she wants by that day.
 const b=q.call.h.call!;ok.ok(b.tall!<=K.ripe(q.call.h.age+Math.floor(b.by/52)-q.c.season)&&b.tall!<=q.call.h.scope,`${b.tall} m by then`)
 for(const l of ['en','de'] as const){const s=calling(q.c,l)!;ok.ok(!/undefined|NaN/.test(JSON.stringify(s)));for(const p of patrons){ok.ok(houses[p].good.every(k=>goodText(k,true,l)&&goodText(k,false,l))&&badText(houses[p].bad[0],true,l))}}
 // The save keeps it, and a save that has something else there opens without it.
 const back=checked(JSON.parse(JSON.stringify({...fresh(),career:q.c}))).career!;ok.deepEqual(back.state!.call,q.y.call);ok.deepEqual(back.state!.calls,q.y.calls)
 const bad=JSON.parse(JSON.stringify({...fresh(),career:q.c}));bad.career.state.call={h:{id:1},until:3};ok.equal(checked(bad).career!.state!.call,undefined)
 // No answer is an answer, and nobody else rings for half a year.
 const at=q.y.calls!.at;for(let i=0;i<4;i++)q.d.endWeek();ok.equal(q.y.call,undefined);ok.ok(q.m.facts.some(f=>f.k==='call'&&f.did==='let'))
 while(!q.y.call&&q.c.season<3){if(q.y.offer)q.d.answer(false);q.d.endWeek();if(!wanted(q.y))rode(q.c,14,3)}ok.ok(q.y.call&&q.y.calls!.at-at>=apart,'Half a year between two of them')
}
// --- With you ------------------------------------------------------------------------------
{
 const q=offered('philippa'),{y,c,d,m,call}=q,bills=K.upkeep(y),boxes=K.housed(y);ok.ok(d.call(true).done);const h=y.horses.at(-1)!
 ok.equal(h.id,call.h.id);ok.equal(K.housed(y),boxes,'Its box is paid next door');ok.equal(K.upkeep(y),bills,'She pays for it');ok.ok(!K.sell(c,h.id),'It is not yours to sell');ok.ok(m.facts.some(f=>f.k==='call'&&f.did==='took'&&f.h===h.id)&&!m.facts.some(f=>f.k==='trade'&&f.h===h.id))
 ok.equal(owed(c,'en').length,1);desk(c,m);ok.equal(y.horses.at(-1)!.owner,'philippa')
 h.grade=h.call!.tall!;d.endWeek();ok.ok(h.call!.kept);ok.equal(h.cut,.5);ok.equal(owed(c,'en').length,0);ok.ok(/half/i.test(news(c,'en').join()))
}
const due=(who:string,then:(b:Bond,h:K.Horse,q:ReturnType<typeof offered>)=>void)=>{const q=offered(who);ok.ok(q.d.call(true).done);const h=q.y.horses.at(-1)!,b=h.call!;q.c.season=Math.floor(b.by/52);q.y.week=b.by%52;then(b,h,q);return {...q,h}}
{
 // Too late: she sends for it, and Valentin has the one that Dekkers takes away.
 const p=due('philippa',()=>{}),at=p.c.cash;p.d.endWeek();ok.ok(!p.y.horses.some(h=>h.id===p.h.id));ok.ok(p.y.calls!.cross!.philippa!>0);ok.ok(p.c.cash-at<2000,'Nobody is paid for that')
 const v=due('dekkers',()=>{});v.d.endWeek();ok.ok(castOf(v.y.world,'valentin')!.h.some(h=>h[0]===v.h.name),'You meet it again')
 // A lame horse gets its weeks.
 const l=due('philippa',(_,h)=>{h.hurt={k:'strain',until:stamp(9,1)}});l.d.endWeek();ok.ok(l.y.horses.some(h=>h.id===l.h.id))
 // The breeder sells. You first, for the price that was said on the first day.
 const seen=(b:Bond,h:K.Horse,q:ReturnType<typeof offered>)=>{for(let i=0;i<b.n;i++)q.y.log.push({s:q.c.season,w:q.y.week-i,p:'dublin',l:1,k:'clock',h:130,o:h.name,n:5,of:30,f:0,t:60,e:0,q:0});b.from=Math.min(b.from,stamp(q.c.season,q.y.week-b.n))}
 const s=due('deasy',seen);s.d.endWeek();ok.ok(s.y.call&&'sale' in s.y.call);const price=s.h.call!.price!;s.c.cash=price-1;ok.ok(!s.d.call(true).done,'Not without the money');s.c.cash=price+500;ok.ok(s.d.call(true).done);ok.equal(s.c.cash,500);ok.equal(s.h.owner,undefined);ok.equal(s.h.call,undefined);desk(s.c,s.m);ok.equal(s.h.owner,undefined,'And it stays yours')
 const t=due('deasy',seen);t.d.endWeek();const was=t.c.cash,tenth=Math.round(t.h.call!.price!*.1/100)*100;ok.ok(t.d.call(false).done);ok.equal(t.c.cash,was+tenth);ok.ok(!t.y.horses.some(h=>h.id===t.h.id))
}
// --- What a class can bring is what it brings -----------------------------------------------------
{
 let told=0,rank=0
 play({seed:4,level:'strong',seasons:1,on:{gate(at,t){
  const c=at.career;if(t.stage||t.cls.stages>1||places[t.show.place].land)return
  const g=gains(c,t.show,t.cls,t.horse),win=g.win.find(q=>q.k==='rank'),clear=g.clear.find(q=>q.k==='height')
  // The same class, won: the ranking says what was said beforehand.
  const copy=structuredClone(c);K.ridden(copy,{status:1,score:0,time:20,tired:0,...(t.cls.kind==='phases'?{part:9}:{})})
  if(win?.k==='rank'){rank++;ok.equal(K.rankOf(copy),win.to,'World ranking')}
  if(clear?.k==='height'){told++;const h=copy.state!.horses.find(h=>h.id===t.horse.id)!;ok.equal(h.grade>=clear.tall,clear.left<1,'The next height')}
 }}})
 ok.ok(told>1&&rank>5,`${told} heights and ${rank} places were said beforehand`)
}
// --- What it is for ------------------------------------------------------------------------------
// A strong rider wins classes on his own horses as well, but they end at 1.35 and 1.40 m, and
// after three years he is about 150th of the world. The same rider, the same three years, once
// with the horses that he is offered and once without.
{
 const after=(seed:number,owners:boolean)=>{const {career:c,memory:m}=play({seed,level:'strong',seasons:3,owners});return {b:c.state!.books,sent:m.facts.filter(f=>f.k==='call'&&f.did==='took').length}}
 const seeds=[1,2,3,4,5,6,7,8],with3=seeds.map(seed=>after(seed,true)),without=seeds.map(seed=>after(seed,false)),ranks=(q:typeof with3)=>q.map(r=>r.b[3].rank)
 ok.ok(with3.every(r=>r.sent&&r.sent<6)&&with3.some(r=>r.sent>1)&&without.every(r=>!r.sent),with3.map(r=>r.sent)+' horses were sent')
 // Eight careers together: a single one has luck, 65 against 208 as well as 72 against 72, and
 // three of them can all be the close ones. Of the eight, seven end higher with the owners, by
 // 47 % of the places together.
 const sum=(q:typeof with3)=>ranks(q).reduce((a,b)=>a+b,0)
 ok.ok(sum(with3)<sum(without)*.75&&with3.filter((r,i)=>r.b[3].rank<without[i].b[3].rank).length>4,`Rank after three years: ${ranks(with3)}, and without the owners ${ranks(without)}`)
 ok.ok(ranks(with3).sort((a,b)=>a-b)[4]<70,'Among the first seventy: '+ranks(with3));ok.ok(with3.every(r=>r.b[1].rank>40),'And not after one: '+with3.map(r=>r.b[1].rank))
}
// Whoever goes where the plan sends him has shown the breeder's horse often enough by the
// day that was named, and Tomek loads the horse that somebody waits for.
{
 let sold=0,gone=0
 // Out of the memory at the end: the last week of a season is followed by no other
 // for months, and a sale in it was missed by a look back from week to week.
 for(const seed of [1,3])for(const f of play({seed,level:'strong',seasons:3}).memory.facts)if(f.k==='call'&&f.who==='deasy'){sold+=Number(f.did==='sold'||f.did==='bought');gone+=Number(f.did==='lost')}
 ok.ok(sold&&!gone,`${sold} horses of Deasy sold, ${gone} taken away`)
}
console.log('The owners ring for a reason and mean what they say.')
