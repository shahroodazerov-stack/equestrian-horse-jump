// Every show of a season ridden to its end, with every kind of result from a clear round
// to a fall. Whatever has to come does come: each round, the ceremony for whoever is
// placed and for nobody else, the page of the class that was ridden, and the next week.
// Every third show here, each with another result, and all of them on request:
//   SEASON=5 STYLES=all npx tsx tests/career/shows.test.ts     ten minutes
import {strict as ok} from 'node:assert'
import {calendar,closing} from '../../content/season-plan'
import {classes,standings} from '../../web/contest'
import * as K from '../../web/career'
import {blank} from '../../web/career/facts'
import {desk,join} from '../../web/career/desk'
import {horizons} from '../../web/career/horizons'
import {homecoming} from '../../web/career/evening'
import {placed} from '../../web/interface/rosette-won'
import {fromCareer} from '../../web/show/honour/when'
import {checked,fresh} from '../../web/vault'

// Status, faults and time of a round, from the time allowed and the number of the round.
type Style=[string,(limit:number,stage:number)=>[number,number,number]]
const styles:Style[]=[
 ['flawless',l=>[1,0,l*.55]],['quick',l=>[1,0,l*.8]],['a fall in the second round',(l,n)=>n?[8,0,9]:[1,0,l*.7]],['a rail',l=>[1,4,l*.8]],
 ['out',l=>[2,4,l*.4]],['slow',l=>[1,0,l*.97]],['a rail in the second round',(l,n)=>[1,n?4:0,l*.8]],['a fall',l=>[8,0,l*.3]],
 ['over the time',l=>[1,2,l*1.02]],['out in the second round',(l,n)=>n?[2,0,l*.3]:[1,0,l*.8]],['two rails',l=>[1,8,l*.85]],['retired',l=>[6,4,l*.4]],['many rails',l=>[1,24,l*.95]]]
const season=Number(process.env.SEASON??2),whole=process.env.STYLES==='all',places=new Map<string,Set<number>>();let played=0,rounds=0,held=0
const clean=(x:unknown,where:string)=>{const t=JSON.stringify(x)??'';ok.ok(!/undefined|NaN|Infinity|\{\w+\}/.test(t),`${where}: ${t.slice(0,300)}`)}
for(const [i,s] of calendar(season).entries())if(whole||i%3===season%3)for(const [style,ride] of whole?styles:[styles[i%styles.length]]){
 const much=([undefined,'main',undefined,'grand'] as const)[played%4],at=`${s.id}, level ${s.level}, ${style}, ${much??'all'}`
 const c=K.found({name:'Robin Sample',team:'FRA',rider:0,look:0,horse:'Paperboat',hard:1,level:60,seed:7+played%5}),m=blank();join(c,m)
 const y=c.state!,horse=y.horses[0],d=desk(c,m),list=classes(s)
 // Good enough for everything, asked everywhere, and in every final.
 c.season=season;y.week=s.week;y.licence=3;horse.age=10;horse.grade=horse.scope=165;horse.fresh=100;c.cash=90000;y.invites=[{show:s.id,why:'Asked'}];for(const t of ['bronze','silver','gold'] as const)y.tours[t][0]=[999,999,999]
 ok.equal(d.arrive(s.id,[1],undefined,much).why,'',at);const v=y.visit!;let ridden=0
 for(K.onward(c);list[v.next];K.onward(c)){
  const n=v.next,k=list[n],where=`${at}, ${k.name}`;ok.equal(d.enter(1),'',where)
  let q:K.Verdict
  for(let stage=0;;stage++){
   ok.equal(fromCareer(c),undefined,`${where}: a ceremony before the end`)
   const t=K.ticket(c)!;ok.ok(t&&t.stage===stage&&stage<12,where)
   const [status,faults,time]=ride(t.course.limit,stage);q=d.ridden(t.course,[],{status,score:t.course.mode===1?72-faults:faults,time},{tired:.1})!.verdict;rounds++
   // It could be put down and taken up here.
   checked(JSON.parse(JSON.stringify({...fresh(),career:c})))
   if(!q.again){if(status===1)ok.ok(q.place>0,`${where}: finished without a place`);else if(!stage)ok.equal(q.place,0,`${where}: out with a place`);break}
  }
  const team=k.kind==='nations',place=team?q.team??0:q.place,says=`${where}: place ${place} of ${q.rows.length}`,h=fromCareer(c);ridden++
  places.set(k.kind,(places.get(k.kind)??new Set).add(place))
  ok.equal(!!h,team?place>0&&place<4:place>0&&place<4||placed(place,q.rows.length),`${says}: ceremony`);if(h)held++
  ok.equal(y.log.at(-1)!.n,q.place,says);ok.equal(v.done[n]?.place,q.place,says);ok.ok(q.prize>=0&&Number.isFinite(q.prize),says)
  const board=standings(k,q.rows).map(b=>b.place).filter(p=>p);ok.deepEqual(board,[...board].sort((a,b)=>a-b),`${says}: the list is out of order`)
  clean([q.notes,horizons(c,m,'after'),h],says)
  K.onward(c);ok.equal(K.latest(v),n,`${says}: another class stands for it`);ok.deepEqual(fromCareer(c),h,`${says}: the ceremony changes on the way`)
 }
 ok.ok(ridden,`${at}: nothing to ride`);clean(homecoming(c,m),at)
 d.endWeek();ok.equal(y.visit,undefined,at);ok.ok(y.week>s.week||c.season>season,at)
 // With the last week the season is put away.
 if(c.season===season)ok.equal(y.past?.show,s.id,at);else ok.ok(s.week>=closing-3,at)
 checked(JSON.parse(JSON.stringify({...fresh(),career:c})));played++
}
for(const k of ['speed','jumpoff','grandprix','phases'])ok.ok((places.get(k)?.size??0)>4,k)
console.log(`shows ok: ${played} ridden to the end, ${rounds} rounds, ${held} ceremonies, ${[...places].map(([k,p])=>`${k} ${p.size}`).join(', ')} different places`)
