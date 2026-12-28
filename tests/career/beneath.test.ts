// A rider whom the world ranking knows, with money and a horse for 1.45 m, is seldom sent over 1.30 m,
// and a promise about the Grand Prix of Aachen is not taken for the small show there in August.
// And no year but the first ones opens in the hall where the career began.
// Run: npx tsx tests/career/beneath.test.ts
import {strict as ok} from 'node:assert'
import {showOf} from '../../content/season-plan'
import * as K from '../../web/career'
import {propose} from '../../web/career/plan'
import {classes} from '../../web/contest'
import {play} from '../../tools/career/play'

// A show in sixty is one or two of a hundred either way, so it takes ten careers to see the share.
let years=0,small=0,shows=0,low=0,was=0
// Three careers had 66 shows, and one more or less turned the answer round. Seven have 154: seven of them beneath the horse
// before the real rings came, nine with them.
for(const seed of [2,5,8,11,14,17,20,23,26,29,11,14,17,20])play({seed,level:'strong',seasons:2,on:{season(at){
 const c=structuredClone(at.career),y=c.state!,m=structuredClone(at.memory);if(!K.rankOf(c))return
 c.cash=20000;y.week=13;y.plan=undefined;for(const h of y.horses){h.grade=Math.max(h.grade,145);h.cap=Math.max(h.cap,150);h.fresh=95;delete h.hurt}
 {const d=structuredClone(c),z=d.state!;z.week=1;const s=showOf(d.season,propose(d,m).stops[0].show)!;years++;if(!s.level)small++}
 for(const what of ['win','low'])for(const p of propose(c,{...m,dream:'win',facts:[...m.facts.filter(f=>f.k!=='vow'),{k:'vow',at:K.now(c),id:9999,to:'hanneke',what,until:K.now(c)+200,place:'aachen'}]} as never).stops){
  const s=showOf(c.season,p.show)!,top=Math.max(...classes(s).map(k=>k.tall))
  if(what==='low'){if(s.place==='aachen'&&!s.level)was++;continue}
  shows++;if(!s.level&&top<=130&&!p.why.some(w=>w.k==='country'))low++
  ok.ok(s.place!=='aachen'||s.level===5||!p.why.some(w=>w.k==='vow'||w.k==='dream'),'A promise about July is not kept in August')
 }}}})
console.log(`${shows} shows, ${low} of them beneath the horse, any other promise in Aachen leads there ${was} times`)
console.log(`${small} of ${years} years open at a national show`);ok.ok(years>4&&small<=years/4)
ok.ok(shows>100);ok.ok(low/shows<.075)
