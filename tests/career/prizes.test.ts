// What a win is worth at the first shows, what the good years cost, and that a weekend which
// was under way when the prizes changed ends on the ones it was announced with.
// Run: npx tsx tests/career/prizes.test.ts
import {strict as ok} from 'node:assert'
import * as M from '../../content/money'
import {inWeek,opening,places,showOf} from '../../content/season-plan'
import * as K from '../../web/career'
import {classes,former,prizeOf} from '../../web/contest'

const found=(team='BEL')=>K.found({name:'Robin Sample',team,rider:0,look:0,horse:'Paperboat',hard:1,level:50,seed:7}),first=(id:string,kind:string)=>prizeOf(classes(showOf(1,id)!).find(k=>k.kind===kind)!,[],1)
// --- A win nearby pays for the way ---------------------------------------------------------
for(const team of ['BEL','GBR','FRA','ESP']){
 const c=found(team),near=Array.from({length:8},(_,i)=>inWeek(1,opening+i)).flat().filter(s=>!s.level&&!places[s.place].land).sort((a,b)=>K.trip(c,a,1).cost-K.trip(c,b,1).cost)[0]
 const list=classes(near).filter(k=>K.fits(c.state!.horses[0],k)),fees=list.reduce((n,k)=>n+k.fee,0),cost=K.trip(c,near,1).cost+fees,prizes=list.map(k=>prizeOf(k,[],1)).sort((a,b)=>b-a)
 ok.ok(prizes[0]>=cost*.75,`${team}: a win brings ${prizes[0]}, ${near.place} costs ${cost}`);ok.ok(prizes[0]+prizes.at(-1)!*.6>=cost,'With one more place it is paid')
 ok.ok(cost>250,'And a weekend without one is felt: '+cost)
}
// In the real sport the winner of a class at a small show takes home some 150 to 600 euros.
for(const n of M.purses[0])ok.ok(n*.25>=150&&n*.25<=600,String(n))
// --- Good years are dear --------------------------------------------------------------------
{
 ok.equal(M.taxOf(M.tax.free),0);ok.equal(M.taxOf(0),0);ok.equal(M.taxOf(12000),Math.round(10000*M.tax.share/10)*10)
 const c=found(),y=c.state!,plain=K.billsOf(y).find(b=>b.what==='cover')!.sum;ok.equal(K.dearOf(y),0,'The first horse is insured like every horse');ok.equal(plain,M.figures.cover[0])
 y.horses[0].grade=y.horses[0].scope=155;const dear=K.billsOf(y).find(b=>b.what==='cover')!.sum;ok.ok(dear>plain+100,'One for 1.55 m is not: '+dear)
 y.horses[0].hurt={k:'tendon',until:K.now(c)+9};ok.equal(K.billsOf(y).find(b=>b.what==='cover')!.sum,dear,'Nor does it get cheaper when it is lame')
 y.half={h:1,paid:1};ok.ok(K.dearOf(y)*2<=K.dearOf({...y,half:undefined})+1,'Half a horse, half of that');y.horses[0].owner='philippa';ok.equal(K.dearOf(y),0,'Its owner insures it')
}
// The tax is a line of the account, on Monday, and only on what lies above the free sum.
{
 const c=found(),y=c.state!,s=inWeek(1,opening).find(s=>!s.level&&!places[s.place].land)!;ok.equal(K.arrive(c,s.id,[1]),'');ok.equal(y.visit!.pay,2)
 const ends=(prize:number)=>{const q=structuredClone(c),v=q.state!.visit!;v.next=9;v.done=[{rows:[{id:0,h:'Paperboat',r:[[0,60,0]]}],horse:1,place:1,prize,points:0,falls:[]},...v.done.slice(1)];K.endWeek(q);return q.state!.paid!.find(p=>p.what==='tax')?.sum??0}
 ok.equal(ends(900),0);ok.equal(ends(42000),-M.taxOf(42000))
}
// --- What was announced is paid ----------------------------------------------------------------
{
 const c=found(),y=c.state!,s=inWeek(1,opening).find(s=>!s.level&&!places[s.place].land)!,today=first(s.id,'grandprix');K.arrive(c,s.id,[1]);former.of=()=>c.state;ok.equal(first(s.id,'grandprix'),today)
 delete y.visit!.pay;ok.equal(first(s.id,'grandprix'),Math.round(M.bare[2]*.25/10)*10,'A weekend from before');const other=inWeek(1,opening+1).find(s=>!s.level&&!places[s.place].land)!;ok.equal(first(other.id,'grandprix'),today,'The next one is on the new prizes')
 ok.equal(K.checkedState(JSON.parse(JSON.stringify(y))).visit!.pay,undefined);K.endWeek(c);ok.equal(y.visit,undefined);ok.equal(first(s.id,'grandprix'),Math.round(M.bare[2]*.25/10)*10,'And its result sheet still says what was paid');former.of=undefined;ok.equal(first(s.id,'grandprix'),today)
}
console.log('Prizes: a win nearby pays for the way, good years are taxed, and what was announced is paid')
