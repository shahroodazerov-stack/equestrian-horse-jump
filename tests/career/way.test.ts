// The day something comes true: what counts as that day, that it is shown once, what is on
// the way there, and that no sentence about it is untrue.
import {deepStrictEqual as same,ok} from 'node:assert/strict'
import * as K from '../../web/career'
import {telling} from '../../tools/career/tell'
import {all,clear,firstWin,rounds,settled,vows} from '../../web/career/memory'
import {checkedWays} from '../../web/career/way/keep'
import {count,due,fate,leaves,shown,voices,wanted,ways} from '../../web/career/way/rules'
import {heading,instead,listed,promised,told,took} from '../../web/career/way/words'
import {cards} from '../../web/career/way/cards'
import {existsSync} from 'node:fs'
import type {Print} from '../../web/career/photos/store'

let spoken=0,dreamt=0,won=0,wrong=0
// Whether a dream comes true hangs on single rounds: over few careers the counts below go up and down with every course that moves.
for(const [level,seed] of [['fair',3],['strong',3],['strong',11],['strong',13],['weak',3],['fair',5],['strong',5],['strong',15],['strong',16],['strong',21],['strong',22],['strong',23],['fair',9],['weak',5]] as const){
 const run=telling({level,seed,seasons:5}),m=run.memory,list=ways(m)
 for(const [i,w] of list.entries()){
  ok.ok(!i||list[i-1].to<=w.to,'In the order in which they came')
  if(w.vow){dreamt++;ok.ok(settled(m,w.vow)?.k==='kept'&&settled(m,w.vow)!.at===w.to);if(['aachen','own','best','win','medal'].includes(w.k))ok.ok(w.round&&w.round.at===w.to,w.k+' has a round that did it');ok.ok(promised(m,w).length>5,'What was said is read back: '+promised(m,w))}
  else{won++;ok.equal(w.result,firstWin(m))}
  if(w.k==='own')ok.ok(clear(w.round!)&&w.round!.tall>=150)
  const l=leaves(m,w,[]);ok.ok(l.length>1&&l.length<9,'Not too short and not too long: '+l.length);same(l[0].key,'first');same(l.at(-1)!.at,w.to)
  l.forEach((d,i)=>{ok.ok(!i||l[i-1].at<=d.at);const [big,small]=told(m,d);ok.ok(big&&!/undefined|NaN|[{}]/.test(big+small),big+' '+small);ok.ok(big.length<46,'One line: '+big)})
  // Under some of the days stands what somebody said that week, whole and by itself.
  for(const [d,v] of voices(m,l)){spoken++;ok.ok(l.includes(d)&&v.say.length<97&&!/[{}]|undefined/.test(v.say),v.say)}
  if(l.some(d=>['cost','out','fell','hurt','sold'].includes(d.key)))wrong++
  const n=count(m,w);ok.equal(n.weeks,w.to-w.from);ok.ok(n.rounds>=n.shows&&n.shows>2);for(const t of [heading(m,w),listed(m,w),...took(m,w)])ok.ok(t&&!/undefined|NaN/.test(t),t)
  ok.ok(n.rounds<=rounds(m,{from:w.from,to:w.to}).length)
 }
 // The question itself, for somebody who knows none of the three names.
 for(const scene of ['dream','dreamnext']){const l=cards(run.career,m,scene);ok.equal(l.length,3);for(const q of l){ok.ok(!/undefined|NaN|\b0th/.test(q.tell)&&q.tell.length<125,q.tell);ok.ok(q.x>=0&&q.x<=100&&existsSync('public/'+q.src),q.src)}}
 ok.ok(cards(run.career,m,'dream')[1].tell.startsWith(run.career.state!.horses[0].name)||run.career.state!.horses[0].owner)
 // Shown once, on the evening it happens, and never years later out of an old save.
 const y=structuredClone(run.career.state!),w=list.at(-1);if(!w)continue
 ok.equal(due(y,m,w.to)?.id,w.id);ok.equal(due(y,m,w.to+2),undefined,'An old save does not jump out');ok.equal(due(y,m,w.to-1),undefined)
 shown(y,m);ok.equal(due(y,m,w.to),undefined);same(checkedWays(y.ways),y.ways)
 const kept=K.checkedState(structuredClone(y));same(kept.ways,y.ways,'It stands in the save')
 // The picture of the first start and of the day itself stay in the drawer.
 const print=(at:number,h:number,place:string):Print=>({id:at+'.'+h,of:1,h,horse:'',at,season:0,week:0,place,level:0,cls:'speed',name:'',tall:110,day:0,stage:0,nr:'',made:at,shot:{tick:1,kind:'effort',gate:0,num:'1',fence:'oxer',tall:1.1,wide:1}})
 const prints=rounds(m).filter((r,i,l)=>l.findIndex(q=>q.at===r.at&&q.h===r.h)===i).map(r=>print(r.at,r.h,r.place)),stay=wanted(m,prints,w.to+20)
 ok.ok(stay.includes(prints[0].id)&&stay.length<45,'So many of '+prints.length+': '+stay.length);if(w.h!==undefined&&w.round)ok.ok(stay.includes(w.to+'.'+w.h))
}
// Ten careers and not five, with twice as many asked for: in five of them the dice decide.
ok.ok(spoken>11,'Somebody has said something: '+spoken);ok.ok(dreamt>6&&won>2&&wrong>7,[dreamt,won,wrong].join())
// One horse is promised and another one does it. That is said, and what became of the first. In a career in which it happens:
// the dice fall anew with new courses, and then it may be another one.
{
 const {memory:m}=telling({level:'strong',seed:5,seasons:5}),did=rounds(m).filter(r=>r.h>0&&r.tall>=150&&!r.stage&&clear(r)&&rounds(m,{h:r.h})[0].tall<=130).at(-1),other=Object.keys(m.horses).map(Number).find(h=>h>0&&h!==did?.h&&rounds(m,{h}).some(r=>clear(r)&&r.at<did!.at))
 ok.ok(did&&other,'Somebody has jumped 1.50 m with a horse of their own')
 const at=rounds(m)[0].at+1;m.facts=m.facts.filter(f=>f.k!=='kept');m.facts.push({k:'said',at,scene:'dream',who:'hanneke',take:1,answer:1,h:other!},{k:'vow',at,id:900,to:'hanneke',what:'own',until:900},{k:'kept',at:did!.at,vow:900});m.facts.sort((a,b)=>a.at-b.at)
 const w=ways(m).find(w=>w.id==='vow900')!,not=instead(m,w)!;ok.equal(w.h,did!.h);ok.equal(w.instead,other);ok.ok(not.big.includes(m.horses[other!].name)&&!/undefined|NaN/.test(not.small),not.big+' '+not.small);ok.ok(fate(m,w)!.best!.tall<=160&&not.at<=w.to)
 for(const f of m.facts)if(f.k==='said'&&f.at===at&&f.scene==='dream')f.h=did!.h
 ok.equal(instead(m,ways(m).find(w=>w.id==='vow900')!),undefined,'The promised one did it')
}
same(checkedWays(['win','vow3','<b>',4]),['win','vow3']);same(checkedWays('win'),undefined);same(checkedWays([]),undefined)
// The scenes for the morning and for the hour after it are told in careers, see story.test.ts.
console.log(`The way there: ${dreamt} things that came true and ${won} first wins in fourteen careers`)
