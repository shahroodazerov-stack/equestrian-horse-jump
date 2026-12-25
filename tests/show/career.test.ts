// The two at the microphone in a career: the situation of a class is what the
// career itself says, and what the career does not know stays unsaid.
import {strict as assert} from 'node:assert'
import * as K from '../../web/career'
import {classes} from '../../web/contest'
import {inWeek,type Show} from '../../content/season-plan'
import {empty} from '../../web/sim'
import {comment,fresh,nextClass} from '../../web/show/commentary'
import {fromCareer} from '../../web/show/from-career'
import {boardFacts,ways} from '../../web/show/facts'
import {en} from '../../web/show/lines/en'
import {read} from '../../web/show/moments'
import type {Situation} from '../../web/show/situation'
import {again,ride} from './rides'
import {trail} from './trails'

const N=Number(process.env.ROUNDS??14),c=K.found({name:'Robin Sample',team:'FRA',rider:0,look:0,horse:'Paperboat',hard:1,seed:9});let rounds=0,off=0,first=0,lines=0,again_=0,memory=fresh()
// Every other kind of class has the two of them as well. How many rounds of each came up.
const other:Record<string,number>={},big=(k:string)=>k==='grandprix'||k==='jumpoff'
// What nobody can know in a round that is placed later.
const placing=/\b(?:lead|leads|leader|in front(?! of)|jump-off|to beat|quickest|(?<!can )wins?|winner)\b|\b(?:First|Second|Third|(?:Four|Fif|Six|Seven|Eigh|Nin|Ten)th)\./
function words(s:Situation,said:readonly {text:string,id:string}[]){
 for(const q of said){
  assert.ok(!/[{}]|undefined|NaN/.test(q.text),q.text)
  // Nobody has counted the rails of the others.
  assert.ok(!/bogey|all day|(?:st|nd|rd|th|ird) of the day\.|so far today|has cost|had (?:it|\d+[A-C]?|that one) down|has fallen|come down (?:more|\w+ times)|rails? (?:off it|on the ground so)/i.test(q.text)||/^Nobody clear|clear so far today\.$/.test(q.text),q.text)
  assert.ok(!/\b(?:she|her) (?:has|is|rides)\b/i.test(q.text)||s.horse.sex==='mare',q.text)
  // The front legs of the horse are no place in the class.
  if(s.class.stage==='second')assert.ok(!placing.test(q.text.replace('Clear in front, but not behind','')),`${s.class.kind}: ${q.text}`)
 }
}
c.state!.horses[0].age=9;c.state!.horses[0].grade=c.state!.horses[0].scope=165;c.state!.licence=3
const worth=(s:Show)=>classes(s).filter(k=>!big(k.kind)&&!other[k.kind]&&!K.classOpen(c,s,k)).length
const need=['speed','clock','phases','ride'],full=()=>rounds>=N&&need.every(k=>other[k])
while(!full()&&c.season<9){
 // A horse for 1.65 m costs more in insurance than this rider wins, and the shows are what is looked at here.
 c.cash=Math.max(c.cash,50000)
 const y=c.state!,fit=y.horses.filter(h=>h.fresh>50),open=inWeek(c.season,y.week).filter(s=>K.admission(c,s).open).sort((a,b)=>worth(b)-worth(a)||b.level-a.level)[0]
 if(open&&fit.length&&K.arrive(c,open.id,fit.slice(0,3).map(h=>h.id))==='')for(const k of classes(open)){
  if((big(k.kind)?rounds>=N:(other[k.kind]??0)>1)||K.classOpen(c,open,k)||K.enter(c,y.horses[0].id)){K.skip(c);continue}
  memory=nextClass(memory)
  if(!big(k.kind)){
   for(;;){
    const t=K.ticket(c)!,s=fromCareer(c,'dry'),course=K.rideOf(c,t),live=y.visit!.live!
    if(course.mode===1){assert.equal(s,undefined);if(!K.ridden(c,{status:1,score:70,time:200,tired:0})?.again)break;continue}
    assert.ok(s,`nobody speaks in ${k.name}`);other[k.kind]=(other[k.kind]??0)+1
    assert.equal(s.went.length,K.order(y,k,live,t.stage).findIndex(q=>!q.id));assert.ok(s.class.stage==='only'||s.class.stage==='second'&&s.class.part===t.stage+1)
    // A place can have a short track beside its long one: what is said belongs to the one that was ridden here.
    const wild=course.land?trail(course.land,'good',false,3):undefined,reader=wild?wild.reader:read(again(ride(course,K.buildOf(t.horse),{eye:.1,hand:.12,pace:.2,nerve:.05},other[k.kind])),empty)
    const talk=comment(en,wild?.c??course,s,other[k.kind]*31,reader.moments,memory);words(s,talk.said)
    assert.ok(talk.said.length>3&&talk.said[0].group==='who',`${k.name}: ${talk.said.map(q=>q.text).join(' ')}`);assert.ok(talk.said.some(q=>q.group==='end'||q.group==='out'),`${k.name}: no word at the end`)
    if(process.env.SAY)console.log(k.name,k.kind,t.stage,'\n '+talk.said.map(q=>q.voice[0].toUpperCase()+' '+q.text).join('\n '))
    // The kinds that ask for a call to the team or a place in a tour are said over the same round.
    if(s.class.stage==='second'&&other[k.kind]<2)for(const [kind,parts] of [['nations',2],['final',2],['championship',3],['bars',4]] as const)for(let part=1;part<=parts;part++){
     const like={...s,class:{...s.class,kind,part}},q=comment(en,course,like,part*7,reader.moments,memory);words(like,q.said);assert.ok(q.said.length>3)
    }
    if(!K.ridden(c,{status:1,score:0,time:course.limit-2,tired:t.fatigue})?.again)break
   }
   continue
  }
  for(;;){
   const t=K.ticket(c)!,s=fromCareer(c,'dry')!,course=K.rideOf(c,t),live=y.visit!.live!;assert.ok(s,k.name);rounds++
   // The board is the one of the career, in its order, up to you and not further.
   const list=K.order(y,k,live,t.stage),me=list.findIndex(q=>!q.id);assert.equal(s.start.pos,me+1);assert.equal(s.start.of,list.length);assert.equal(s.went.length,me)
   assert.deepEqual(s.went.map(q=>[q.name,q.faults,q.time]),list.slice(0,me).map(q=>[K.nameOf(y,q.id),q.r[t.stage][0],q.r[t.stage][1]]))
   assert.equal(s.class.stage,t.stage?'jumpoff':'first');assert.equal(!!s.first,t.stage>0)
   const f=boardFacts(s,ways(course),course.limit);for(const key of ['fallen','worst','worstN','peak','lastN','firstN','waterN','trebleN'] as const)assert.equal(f[key],undefined,key)
   const run=ride(course,K.buildOf(t.horse),{eye:.1,hand:.12,pace:.1+.1*(rounds%3),nerve:.1},rounds),reader=read(again(run),empty),heard=new Set(memory.old),talk=comment(en,course,s,rounds,reader.moments,memory)
   lines+=talk.said.length;again_+=talk.said.filter(q=>heard.has(q.id)).length;assert.ok(talk.said.length>3,talk.said.map(q=>q.text).join(' '));assert.ok(talk.said[0].text.includes('Robin Sample')&&talk.said[0].text.includes('Paperboat'))
   words(s,talk.said)
   if(process.env.SAY&&rounds<4)console.log(k.name,JSON.stringify({...s,went:s.went.length}),'\n '+talk.said.map(q=>q.voice[0].toUpperCase()+' '+q.text).join('\n '))
   if(t.stage)off++;else first++
   // A clear round now and then, so that the jump-off comes too.
   const q=K.ridden(c,{status:1,score:rounds%3?0:4,time:Math.min(run.result.time,course.limit-1),tired:t.fatigue});if(!q?.again)break
  }
 }
 K.endWeek(c)
}
assert.ok(need.every(k=>other[k]),`silent or never ridden: ${JSON.stringify(other)}`)
assert.ok(first>4&&off>2,`${first} first rounds and ${off} jump-offs`)
// Whoever rides every week does not hear the same line every week.
assert.ok(again_<lines*(rounds+Object.values(other).reduce((n,q)=>n+q,0)>20?.16:.08),`${again_} of ${lines} lines heard before`)
console.log(`commentary in a career ok, ${first} first rounds, ${off} jump-offs, ${lines} lines, ${again_} of them heard before, other classes ${JSON.stringify(other)}`)
