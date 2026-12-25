// The first show of a career: on its first day the horse keeps to the line for somebody whom
// nobody has told yet that one steers, and the day after he steers himself.
// Run: npx tsx tests/interface/first-friday.test.ts
import {strict as ok} from 'node:assert'
import {classes} from '../../web/contest'
import * as K from '../../web/career'
import {calendar,opening} from '../../content/season-plan'
import {lessons} from '../../content/lessons'
import {helpAtFirst} from '../../web/interface/first-friday'
import {presetAids} from '../../web/interface/aids'
import {defaults} from '../../web/controls'
import type {Ride} from '../../web/vault'

const begun=(seed:number)=>{
 const c=K.found({name:'Robin Sample',team:'BEL',rider:1,look:2,horse:'Paperboat',hard:1,seed})
 const s=calendar(1).find(s=>s.week===opening&&!s.level)!;ok.equal(K.arrive(c,s.id,[1]),'');return c
}
const newcomer=(career?:K.Career,more:Partial<{best:Record<string,number>,rides:Ride[]}>={})=>({best:{},rides:[],career,...more})
// The help of each class of the show, ridden from the first to the last.
function weekend(c:K.Career,ask:(c:K.Career)=>ReturnType<typeof helpAtFirst>){
 const out:{day:number,line?:boolean,eye?:number}[]=[],list=classes(K.visiting(c)!)
 while(c.state!.visit&&c.state!.visit.next<list.length){
  const k=list[c.state!.visit.next],h=K.eligible(c.state!,k)[0];if(!h||K.enter(c,h.id)){K.skip(c);continue}
  for(let t;(t=K.ticket(c));){const q=ask(c);out.push({day:k.day,line:q?.line,eye:q?.eye});if(!K.ridden(c,{status:1,score:4,time:t.course.limit-5,tired:t.fatigue+.05})?.again)break}
  if(!c.state!.visit?.live)continue
  break
 }
 return out
}
{
 const c=begun(3),q=weekend(c,c=>helpAtFirst(newcomer(c),defaults));console.log(q.map(q=>q.day+(q.line?' led':q.line===false?' steers':' his own')).join(', '))
 const first=q[0].day;ok.ok(q.length>1&&q.some(p=>p.day!==first),'There is a day after the first one')
 for(const p of q){ok.equal(p.line,p.day===first,'Only on the first day the horse keeps to the line');ok.equal(p.eye,2,'And nothing else changes with it')}
}
const at=begun(4)
ok.ok(helpAtFirst(newcomer(at),defaults)?.line)
ok.equal(helpAtFirst(newcomer(),defaults),undefined,'No career');ok.equal(helpAtFirst(newcomer(K.found({name:'Robin Sample',team:'BEL',rider:1,look:2,horse:'Paperboat',hard:1,seed:5})),defaults),undefined,'At home nothing is lent')
// Whoever has learned it is led by nobody, and neither is who has set his own helps.
ok.equal(helpAtFirst(newcomer(at,{best:{[lessons[1].id+'-1-0']:50}}),defaults),undefined)
for(const k of ['guided','novice','expert'] as const)ok.equal(helpAtFirst(newcomer(at),{help:k==='guided'?0:k==='novice'?1:2,cues:k!=='expert',aids:presetAids[k]}),undefined,k)
// He has brought a course home with his own hands: no line, the rest stays for the show.
const own={follow:false,c:{id:'x',mode:0},result:{status:1}} as unknown as Ride
ok.equal(helpAtFirst(newcomer(at,{rides:[own]}),defaults)?.line,false)
// The second show is ridden like every other.
at.state!.log.push({s:at.season,w:at.state!.week-1} as K.Rec);ok.equal(helpAtFirst(newcomer(at),defaults),undefined)
console.log('The first day of a career rides along the line, the second one is his')
