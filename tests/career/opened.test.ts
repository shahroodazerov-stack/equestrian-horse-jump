// What a result opened: one line, the thing that weighs most, and nothing that isn't so. And the
// next meeting on Sunday evening: who is said to be there is on no other list that day.
// Run: npx tsx tests/career/opened.test.ts
import {strict as ok} from 'node:assert'
import {calendar,dateOf,opening,places} from '../../content/season-plan'
import * as K from '../../web/career'
import {meeting,opened,rankWithout,settled,stood} from '../../web/career/opened'
import {play} from '../../tools/career/play'

const found=(level=50,seed=7)=>K.found({name:'Robin Sample',team:'BEL',rider:0,look:0,horse:'Paperboat',hard:1,level,seed})
// --- The order, one thing at a time ------------------------------------------------------------
{
 const c=found(),y=c.state!,h=y.horses[0],was=stood(c),say=(o:Parameters<typeof opened>[3]={})=>opened(c,was,c,o);ok.equal(was.l,y.licence);ok.deepEqual(was.h,[[1,h.grade,h.good]])
 const none=say()!;ok.equal(none.came,false,'Nothing yet, so it says what is missing');ok.match(none.text,/^\d good rounds? at 1\.\d\d\sm /)
 h.good++;const step=say()!;ok.ok(step.came);ok.equal(step.text,`Paperboat: ${h.good} of ${K.roundsFor(h.grade)} good rounds for ${K.metres(h.grade+5)}.`)
 h.good=0;y.licence=1;ok.equal(say()!.text,'Licence 1 of 3.','A round for the licence weighs more than one for the horse')
 h.grade+=5;ok.match(say()!.text,/^1\.\d\d\sm is open to Paperboat now\.$|^Paperboat is ready for 1\.\d\d\sm\.$/)
 const guest=calendar(1).find(s=>s.level===3&&s.week>y.week)!;y.invites=[{show:guest.id} as typeof y.invites[number]];ok.ok(say()!.text.startsWith(`Invited to ${places[guest.place].city} in `));ok.ok(!say({invited:[guest.id]})!.text.startsWith('Invited'),'An old invitation is not news')
 y.licence=3;ok.match(say()!.text,/^Licence 3 of 3, and .+ in [A-Z][a-z]+ is open\.$/,'The licence before everything')
}
// The horse that was ridden comes first when nothing opened.
{
 const c=found(),y=c.state!,a=y.horses[0];y.horses.push({...structuredClone(a),id:2,name:'Other'});const w=stood(c);for(const id of [1,2])ok.match(opened(c,w,c,{horse:id})!.text,id===1?/Paperboat/:/Other/)
}
// --- Years of a rider: every line is true ---------------------------------------------------------
const seen={came:0,not:0,score:0,first:0,none:0,up:0}
for(const [level,seed] of [['weak',4],['fair',9],['strong',2]] as const)play({level,seed,seasons:2,on:{leave(at){
  const c=at.career,y=c.state!,v=y.visit!;if(!v.done.some(Boolean))return
  const before=v.was!;ok.ok(before,'A weekend knows how it stood on the way there')
  const copy=JSON.stringify(c),on=settled(c);ok.equal(JSON.stringify(c),copy,'Looking ahead changes nothing');if(on.season===c.season)ok.equal(on.state!.week,y.week+1);else ok.ok(on.season===c.season+1&&y.week>=48,'After the last show of a year the next one begins')
  const real=structuredClone(c);if(real.state!.visit?.live)delete real.state!.visit.live;K.endWeek(real);ok.equal(K.rankOf(on),K.rankOf(real),'Monday says the same')
  const line=opened(c,before,on);if(line){seen[line.came?'came':'not']++;ok.ok(line.text.length<90,line.text);ok.ok(!/undefined|NaN|!/.test(line.text),line.text)
   const up=/^(\d+)\w+ in the world on Monday, (\d+) places? up/.exec(line.text);if(up){seen.up++;ok.equal(+up[1],K.rankOf(on));ok.equal(+up[2],before.r-K.rankOf(on))}
   // What stands on the plates all weekend is the place he came with, so the two numbers and the climb add up.
   ok.equal(K.placeOf(c),before.r)
   const lic=/^Licence (\d) of 3\.$/.exec(line.text);if(lic){ok.equal(+lic[1],y.licence);ok.ok(y.licence>before.l)}}
  // Without its points a place is never better.
  const less=rankWithout(on,v.season,y.week);ok.ok(!less||less>=K.rankOf(on),`${less} without, ${K.rankOf(on)} with`)
  const next=calendar(on.season).find(s=>s.week>y.week&&!s.level);if(!next)return
  const m=meeting(on,next),d=dateOf(next.week,m.day+2);ok.equal(m.date,d.day);ok.equal(m.month,d.month)
  const f=on.state!.foe,[you,they]=f&&on.state!.duels[f.id]||[0,0],score=/(\d+) (?:to|all)(?: (\d+))?/.exec(m.score)
  if(!m.score)seen.none++;else if(score){seen.score++;ok.deepEqual([+score[1],+(score[2]??score[1])].sort(),[you,they].sort(),m.score);ok.equal(m.score.includes(' leads '),they>you,m.score)}else seen.first++
}}})
ok.ok(seen.came>10&&seen.score>0,JSON.stringify(seen))
// --- What a visit keeps ----------------------------------------------------------------------------
{
 const c=found(),y=c.state!,s=calendar(1).find(s=>!s.level&&s.week===opening&&!places[s.place].land)!;ok.equal(K.arrive(c,s.id,[1]),'');ok.deepEqual(K.checkedState(JSON.parse(JSON.stringify(y))).visit!.was,stood(c))
 const with_=(was:unknown)=>{const q=JSON.parse(JSON.stringify(y));q.visit.was=was;return ()=>K.checkedState(q)};ok.doesNotThrow(with_(undefined),'A save from before');for(const bad of [{l:4,r:0,h:[]},{l:0,r:'1',h:[]},{l:0,r:0,h:[[1,2]]},{l:0,r:0,h:[],i:[3]}])ok.throws(with_(bad),JSON.stringify(bad))
}
console.log('Opened: '+JSON.stringify(seen))
