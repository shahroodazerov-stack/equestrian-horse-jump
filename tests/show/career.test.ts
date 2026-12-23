// The two at the microphone in a career: the situation of a class is what the
// career itself says, and what the career does not know stays unsaid.
import {strict as assert} from 'node:assert'
import * as K from '../../web/career'
import {classes} from '../../web/contest'
import {inWeek,places} from '../../content/season-plan'
import {empty} from '../../web/sim'
import {comment,fresh,nextClass} from '../../web/show/commentary'
import {fromCareer} from '../../web/show/from-career'
import {boardFacts,ways} from '../../web/show/facts'
import {en} from '../../web/show/lines/en'
import {read} from '../../web/show/moments'
import {again,ride} from './rides'

const N=Number(process.env.ROUNDS??14),c=K.found({name:'Robin Sample',team:'FRA',rider:0,look:0,horse:'Paperboat',hard:1,seed:9});let rounds=0,off=0,first=0,lines=0,again_=0,memory=fresh()
c.state!.horses[0].age=9;c.state!.horses[0].grade=c.state!.horses[0].scope=165;c.state!.licence=3
while(rounds<N&&c.season<9){
 const y=c.state!,fit=y.horses.filter(h=>h.fresh>50),open=inWeek(c.season,y.week).filter(s=>!places[s.place].land&&K.admission(c,s).open).sort((a,b)=>b.level-a.level)[0]
 if(open&&fit.length&&K.arrive(c,open.id,fit.slice(0,3).map(h=>h.id))==='')for(const k of classes(open)){
  if(k.kind!=='grandprix'&&k.kind!=='jumpoff'||K.classOpen(c,open,k)||K.enter(c,y.horses[0].id)){K.skip(c);continue}
  memory=nextClass(memory)
  for(;;){
   const t=K.ticket(c)!,s=fromCareer(c,'dry')!,course=K.rideOf(c,t),live=y.visit!.live!;assert.ok(s,k.name);rounds++
   // The board is the one of the career, in its order, up to you and not further.
   const list=K.order(y,k,live,t.stage),me=list.findIndex(q=>!q.id);assert.equal(s.start.pos,me+1);assert.equal(s.start.of,list.length);assert.equal(s.went.length,me)
   assert.deepEqual(s.went.map(q=>[q.name,q.faults,q.time]),list.slice(0,me).map(q=>[K.nameOf(y,q.id),q.r[t.stage][0],q.r[t.stage][1]]))
   assert.equal(s.class.stage,t.stage?'jumpoff':'first');assert.equal(!!s.first,t.stage>0)
   const f=boardFacts(s,ways(course),course.limit);for(const key of ['fallen','worst','worstN','peak','lastN','firstN','waterN','trebleN'] as const)assert.equal(f[key],undefined,key)
   const run=ride(course,K.buildOf(t.horse),{eye:.1,hand:.12,pace:.1+.1*(rounds%3),nerve:.1},rounds),reader=read(again(run),empty),heard=new Set(memory.old),talk=comment(en,course,s,rounds,reader.moments,memory)
   lines+=talk.said.length;again_+=talk.said.filter(q=>heard.has(q.id)).length;assert.ok(talk.said.length>3,talk.said.map(q=>q.text).join(' '));assert.ok(talk.said[0].text.includes('Robin Sample')&&talk.said[0].text.includes('Paperboat'))
   for(const q of talk.said){
    assert.ok(!/[{}]|undefined|NaN/.test(q.text),q.text)
    // Nobody has counted the rails of the others.
    assert.ok(!/bogey|all day|(?:st|nd|rd|th|ird) of the day\.|so far today|has cost|had (?:it|\d+[A-C]?|that one) down|has fallen|come down (?:more|\w+ times)|rails? (?:off it|on the ground so)/i.test(q.text)||/^Nobody clear/.test(q.text),q.text)
    assert.ok(!/\b(?:she|her) (?:has|is|rides)\b/i.test(q.text)||s.horse.sex==='mare',q.text)
   }
   if(process.env.SAY&&rounds<4)console.log(k.name,JSON.stringify({...s,went:s.went.length}),'\n '+talk.said.map(q=>q.voice[0].toUpperCase()+' '+q.text).join('\n '))
   if(t.stage)off++;else first++
   // A clear round now and then, so that the jump-off comes too.
   const q=K.ridden(c,{status:1,score:rounds%3?0:4,time:Math.min(run.result.time,course.limit-1),tired:t.fatigue});if(!q?.again)break
  }
 }
 K.endWeek(c)
}
assert.ok(first>4&&off>2,`${first} first rounds and ${off} jump-offs`)
// Whoever rides every week does not hear the same line every week.
assert.ok(again_<lines*(N>20?.16:.08),`${again_} of ${lines} lines heard before`)
console.log(`commentary in a career ok, ${first} first rounds, ${off} jump-offs, ${lines} lines, ${again_} of them heard before`)
