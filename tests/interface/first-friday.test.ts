// The first show of a career: on its first day the horse keeps to the line for somebody whom
// nobody has told yet that one steers, and the day after he steers himself.
// Run: npx tsx tests/interface/first-friday.test.ts
import {strict as ok} from 'node:assert'
import {classes} from '../../web/contest'
import * as K from '../../web/career'
import {calendar,opening} from '../../content/season-plan'
import {lessons} from '../../content/lessons'
import {asNovice,leads,lentAtFirst,mustBeTold} from '../../web/interface/first-friday'
import {aidsOf,presetAids,presetOf} from '../../web/interface/aids'
import {defaults,type Settings} from '../../web/controls'
import type {Ride} from '../../web/vault'

const begun=(seed:number)=>{
 const c=K.found({name:'Robin Sample',team:'BEL',rider:1,look:2,horse:'Paperboat',hard:1,seed})
 const s=calendar(1).find(s=>s.week===opening&&!s.level)!;ok.equal(K.arrive(c,s.id,[1]),'');return c
}
const newcomer=(career?:K.Career,more:Partial<{best:Record<string,number>,rides:Ride[]}>={})=>({best:{},rides:[],career,...more})
type Held=Pick<Settings,'help'|'cues'|'aids'>
const held=(more:Partial<Held>={}):Held=>({help:defaults.help,cues:defaults.cues,...more});
// What each class of the show is ridden with, from the first to the last.
{
 const c=begun(3),cfg=held(),list=classes(K.visiting(c)!),rides:{day:number,line:boolean}[]=[]
 while(c.state!.visit&&c.state!.visit.next<list.length){
  const k=list[c.state!.visit.next],h=K.eligible(c.state!,k)[0];if(!h||K.enter(c,h.id)){K.skip(c);continue}
  for(let t;(t=K.ticket(c));){
   const had=presetOf(aidsOf(cfg));ok.equal(asNovice(newcomer(c),cfg),!rides.length,'Only before the first ride');ok.equal(had,rides.length?'novice':'club')
   rides.push({day:k.day,line:!!lentAtFirst(newcomer(c),cfg)?.line})
   if(!K.ridden(c,{status:1,score:4,time:t.course.limit-5,tired:t.fatigue+.05})?.again)break
  }
 }
 const first=rides[0].day;ok.ok(rides.some(p=>p.day!==first),'There is a day after the first one')
 for(const p of rides)ok.equal(p.line,p.day===first,'Only on the first day the horse keeps to the line');ok.equal(presetOf(aidsOf(cfg)),'novice','And he stays a Novice')
 c.state!.log.push({s:c.season,w:c.state!.week-1} as K.Rec);ok.equal(lentAtFirst(newcomer(c),cfg),undefined,'The second show is ridden like every other')
}
const at=begun(4),novice=()=>held({aids:{...presetAids.novice}})
ok.ok(lentAtFirst(newcomer(at),novice())?.line)
ok.equal(lentAtFirst(newcomer(),novice()),undefined,'No career');ok.equal(asNovice(newcomer(),held()),false)
ok.equal(lentAtFirst(newcomer(K.found({name:'Robin Sample',team:'BEL',rider:1,look:2,horse:'Paperboat',hard:1,seed:5})),novice()),undefined,'At home nothing is lent')
// Whoever has learned to steer is led by nobody, nor is he who has brought a course home himself.
const own={follow:false,c:{id:'x',mode:0},result:{status:1}} as unknown as Ride,after=(n:number)=>newcomer(at,{best:{[lessons[n].id+'-1-0']:50}})
ok.equal(lentAtFirst(after(1),novice()),undefined);ok.equal(lentAtFirst(newcomer(at,{rides:[own]}),novice()),undefined)
// The balance is his own after lesson 4, and whoever has set his helps himself keeps them.
ok.equal(asNovice(after(1),held()),true);ok.equal(asNovice(after(3),held()),false)
for(const k of ['guided','club','expert'] as const){
 const cfg=held({help:k==='guided'?0:k==='club'?1:2,cues:k!=='expert',aids:{...presetAids[k]}}),was=JSON.stringify(cfg)
 ok.equal(asNovice(newcomer(at),cfg),false,k);ok.equal(lentAtFirst(newcomer(at),cfg),undefined,k);ok.equal(JSON.stringify(cfg),was)
}
console.log('The first day of a career rides along the line, the second one is his')
// The page before the ride says the same as the ride does, and changes nothing.
{
 const cfg=held(),was=JSON.stringify(cfg);ok.ok(leads(newcomer(at),cfg));ok.equal(JSON.stringify(cfg),was);ok.ok(mustBeTold(newcomer(at),cfg))
 ok.ok(!leads(after(1),cfg));ok.ok(!mustBeTold(after(1),cfg));ok.ok(!leads(newcomer(at),held({help:2,cues:false,aids:{...presetAids.expert}})))
}
