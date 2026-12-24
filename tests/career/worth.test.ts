// What somebody with money can want: a second groom, half of a horse that nobody
// could pay for alone, and a horse that is ready for 1.60 m today.
// Run: npx tsx tests/career/worth.test.ts
import {strict as ok} from 'node:assert'
import * as K from '../../web/career'
import * as M from '../../content/money'
import {desk,join} from '../../web/career/desk'
import {blank} from '../../web/career/facts'
import {againText} from '../../content/season-market'
import {wayName,wayText} from '../../content/season-ledger'
import {inWeek,places} from '../../content/season-plan'
import {stamp} from '../../web/rivals'

const found=(cash:number,seed=5)=>{const c=K.found({name:'Robin Sample',team:'BEL',rider:0,look:0,horse:'Paperboat',hard:1,seed}),m=blank();join(c,m);c.cash=cash;c.state!.works.boxes=1;return {c,m,y:c.state!,d:desk(c,m)}}
// A rider among the first of the world, by twenty results of last month.
const known=(q:ReturnType<typeof found>,points:number)=>{for(let i=0;i<20;i++)q.y.p.push((stamp(1,q.y.week)-1)*10000+points*10)}
// --- The second groom ------------------------------------------------------------------
{
 const go=(hired:boolean)=>{
  const q=found(40000),{c,y,d}=q;if(hired)ok.ok(d.build('groom').done);const s=inWeek(1,y.week).find(s=>!s.level&&!places[s.place].land)!;ok.equal(d.arrive(s.id,[1]).why,'');K.skip(c);y.horses[0].fresh=50;const wages=K.billsOf(y).find(b=>b.what==='wages')!.sum;d.endWeek();return {fresh:y.horses[0].fresh,wages,c}
 }
 const [alone,two]=[go(false),go(true)];ok.ok(two.fresh-alone.fresh>7,'Home fresher, so the next show can be the next week: '+alone.fresh+' '+two.fresh);ok.equal(two.wages-alone.wages,M.figures.second[0]);ok.equal(alone.c.cash-two.c.cash,M.hire+M.figures.second[0]);ok.equal(K.built(two.c.state!),7000,'Nothing about a groom has to be repaired')
 two.c.cash=-3000;K.endWeek(two.c);ok.equal(K.step(two.c.state!,'groom'),0,'And goes when nobody pays')
}
// --- Half of a horse -------------------------------------------------------------------------
{
 const q=found(130000),{c,y,d,m}=q;for(const [i] of y.market.entries())ok.equal(K.halfOf(c,i),0,'Nobody goes halves with a stranger')
 known(q,60);ok.ok(K.rankOf(c)>0&&K.rankOf(c)<=70,String(K.rankOf(c)));while(y.week<44&&y.market[5]?.grade!==160){known(q,60);K.endWeek(c)}
 const best=y.market[5];ok.equal(y.market.length,6);ok.ok(best.grade===160&&best.scope===165&&best.paid>300000,'It costs what it costs: '+best.paid)
 c.cash=130000;const i=y.market.findIndex(h=>h.paid>130000&&h.paid<=260000),j=i<0?5:i;if(i<0)c.cash=best.paid/2+100
 const h=y.market[j],sum=K.halfOf(c,j),had=c.cash;ok.ok(Math.abs(sum-h.paid/2)<=100);const out=d.share(j);ok.ok(out.done);ok.equal(c.cash,had-sum);const own=y.horses.at(-1)!;ok.equal(own.name,h.name);ok.equal(m.horses[own.id].name,h.name)
 ok.deepEqual(y.half,{h:own.id,paid:sum,mine:1});ok.equal(K.worthTo(y,own),Math.round(K.saleOf(own)/2),'Half of what it brings');ok.equal(K.halfOf(c,0),0,'One at a time')
 ok.ok(!K.ways(c).some(w=>w.k==='rest'));c.cash=sum;const w=K.ways(c).find(w=>w.k==='rest')!;ok.equal(w.n,sum);for(const l of ['en','de'] as const)ok.ok(wayName.rest[l]&&!/undefined/.test(wayText('rest',w.n,own.name,l)))
 const back=K.checkedState(JSON.parse(JSON.stringify(y)));ok.deepEqual(back.half,y.half);ok.ok(K.take(c,w));ok.equal(c.cash,0);ok.equal(y.half,undefined)
}
// --- The dealer rings ----------------------------------------------------------------------------
{
 const go=(flaw:boolean)=>{
  const q=found(60000),{c,y,d}=q,i=y.market.findIndex(h=>h.by?.k==='dealer'&&!h.flaw);ok.ok(i>=0);if(flaw)y.market[i].flaw={k:'shy'};ok.ok(d.buy(i).done);const h=y.horses.at(-1)!,was=h.paid;ok.equal(h.sold,h.grade)
  for(let k=0;k<4;k++)d.endWeek();ok.equal(y.again,undefined,'Not in the first month');h.fresh=100
  if(flaw)h.flaw!.out=1;else{h.scope=Math.max(h.scope,h.sold!+15);h.grade=h.sold!+15}
  while(!y.again&&y.week<44){delete h.hurt;d.endWeek()}
  const a=y.again!;ok.deepEqual([a.h,a.k],[h.id,flaw?'flaw':'grown']);for(const l of ['en','de'] as const)ok.ok(againText(a.k,h.name,'1','2',l).includes(h.name))
  ok.deepEqual(K.checkedState(JSON.parse(JSON.stringify(y))).again,a);const cash=c.cash,more=a.n>K.saleOf(h);const out=d.giveBack();ok.ok(out.done);ok.equal(c.cash,cash+a.n);ok.equal(y.horses.length,1);ok.ok(out.facts.some(f=>f.k==='trade'&&f.what==='sold'&&f.price===a.n));ok.ok(!d.giveBack().done);return {n:a.n,was,more}
 }
 const grown=go(false),bad=go(true);ok.ok(grown.more&&grown.n>grown.was,'He pays more than somebody who sees it for the first time');ok.equal(bad.n,Math.round(bad.was*.6/100)*100)
}
// --- And somebody has heard of a young one in the field ----------------------------------------------
{
 const {hooks}=await import('../../web/yard/hooks'),{buyYoung,sellYoung,sought,shelfOf}=await import('../../web/yard/shelf');Object.assign(hooks,{sought:(c:unknown)=>sought(c as K.Career),sold:(c:unknown,id:number,n:number)=>!sellYoung(c as K.Career,id,n)})
 const q=found(60000),{c,y,d}=q;for(let i=0;i<30;i++)K.endWeek(c);c.cash=60000;ok.equal(buyYoung(c,2),'');const young=shelfOf(y).young[0];while(y.again?.k!=='young'&&c.season<4){delete y.horses[0].hurt;K.endWeek(c)}
 const a=y.again!;ok.deepEqual([a.h,a.name],[young.id,young.name]);for(const l of ['en','de'] as const)ok.ok(againText('young',a.name!,'','2',l).includes(young.name));ok.deepEqual(K.checkedState(JSON.parse(JSON.stringify(y))).again,a)
 const cash=c.cash;ok.ok(d.giveBack().done);ok.equal(c.cash,cash+a.n);ok.equal(shelfOf(y).young.length,0);delete hooks.sought;delete hooks.sold
}
console.log('Worth: a groom, half a horse, one that is ready, and the dealer rings')
