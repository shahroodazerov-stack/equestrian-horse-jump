// The board in the tack room: plain results with finished sentences for the
// pages. Everything here reads, and what writes says so and returns why not, or
// nothing. A page needs no other file of the training for a week, for the week
// that was, for how ready a horse is, or for what is new.
import {waits as hourWaits} from '../../content/yard/waiting'
import {hourOf} from './waiting'
import {letters} from './letters'
import {boards,kinds,nameOfWork,presets,work} from '../../content/yard/work'
import {about,bodyNames,boardName,effort,instead,pasts,remarks,skillNames,waits,weekdays} from '../../content/yard/board'
import {says,unnamed} from '../../content/yard/breeding'
import {sentence} from '../../content/yard/diary'
import {riskOf,troubleOf} from '../../content/yard/health'
import {say} from '../../content/text'
import {places,showOf} from '../../content/season-plan'
import type {Career,Horse} from '../career'
import {ageOf,skills,type Life,type Moment} from './life'
import {answer,ill,signsOf} from './health'
import {asDone} from './week'
import {advise,day,daysOf,eased,formOf,inHand,lastDays,paysOf,planFor,stale,readiness,sayReady,sayWhy,write7,type Ready,type Seven} from './training'
import {keep,lifeOf} from './record'
import {learned} from './growth'
import {meaning} from './gains'
import {keyOf} from './pedigree'
import {daysAtHome} from '../career/home/days'
import {barred,lessonsFor,now,shelfOf,type Young} from './shelf'

// The rides at home belong to the career, which knows them.
const ownRides=(c:Career,h:Horse)=>new Map(daysAtHome(c,h).map(q=>[q.day,q.name]))
const lifeIn=(c:Career,h:Horse)=>lifeOf(c.state!,h,now(c)),hundredth=(n:number)=>Math.round(n*100)/100||0
const hard=(k:number)=>work[k].limb>=1.5

// --- Readiness -------------------------------------------------------------------------
// One sentence, up to three reasons, and a number from 0 to 100 for those who
// want one. `well` is for a colour or a sign, never the only thing that tells.
// `today` is the same for the morning, in a few words.
export type Readied={state:Ready['state'],score:number,well:-1|0|1,says:string,today:string,why:string[]}
const told=(r:Ready,name:string,turn=0):Readied=>({state:r.state,score:r.score,well:r.state==='right'?1:['fair','fresh','rusty'].includes(r.state)?0:-1,says:sayReady(r,name,turn),today:sayReady(r,name,turn),why:sayWhy(r,name)})
export const ready=(c:Career,h:Horse):Readied=>told(readiness(lifeIn(c,h),now(c)),h.name,now(c)+h.id)

// --- The seven days to come ---------------------------------------------------------------
// What a day builds is what it builds in this horse, on this day of this week,
// after the days before it. `legs`, `mood` and `spring` are what it costs, less
// than nothing being a loss. `does` is what the groom makes of it, if not `kind`.
export type Day={day:string,kind:number,name:string,says:string,effort:string,hard:boolean,builds:[name:string,by:number][],legs:number,mood:number,spring:number,does?:{kind:number,name:string},
 // What you ride on that day yourself, as the page of the week has it. The work stays what it is.
 own?:string}
// `line` is for drawing: what it would be like on the evening of each day, and
// how tired, both from 0 to 100, today first. `has` is what it has on Sunday.
// `means` is what the week is worth in the ring, in one to three sentences.
// `locked` is a week in which nothing that is written here would be done.
export type Ahead={days:Day[],own:boolean,plan:number,locked:boolean,line:{ready:number[],tired:number[]},has:{legs:number,mood:number,spring:number},sums:{builds:[name:string,by:number][],legs:number,mood:number,spring:number},then:Readied,notes:string[],means:string[]}
export function ahead(c:Career,h:Horse,wish?:readonly number[]):Ahead{
 const y=c.state!,at=now(c),l=lifeIn(c,h),mare=barred(y,h.id,at),kept=wish?undefined:planFor(l,h.plan),asked=(wish??kept!).map(k=>kinds[k]?k:0) as Seven,own=!!wish||l.own===h.plan
 const plain=own?{...l,own:h.plan}:l,eases=eased(plain,asked,h.plan),real=asDone(plain,asked,h.plan,({infoal:1,foal:2,'':0} as const)[mare],at)
 const live=structuredClone(l),names=weekdays(),sums=new Map<string,number>(),weary=()=>Math.round((1-inHand(live))*50),line={ready:[readiness(live,at).score],tired:[weary()]}
 const rides=wish?undefined:ownRides(c,h)
 const days=asked.map((k,i):Day=>{
  const s0=[...live.skill],legs=live.body.legs,mood=live.sour,has=inHand(live);day(live,real[i],at,{vet:y.works.care??0});line.ready.push(readiness(live,at+Number(i===6)).score);line.tired.push(weary())
  const builds=skills.map((q,j)=>[skillNames[q](),hundredth(live.skill[j]-s0[j])] as [string,number]).filter(q=>Math.abs(q[1])>=.01).sort((a,b)=>b[1]-a[1]);for(const [n,by] of builds)sums.set(n,(sums.get(n)??0)+by)
  return {day:names[i],kind:k,name:nameOfWork(k),says:say(work[k].says),effort:effort(work[k].load,work[k].limb),hard:hard(k),builds,legs:hundredth(live.body.legs-legs),mood:hundredth(mood-live.sour),spring:hundredth((inHand(live)-has)*100),...(rides?.has(i)?{own:rides.get(i)}:{}),...(real[i]!==k?{does:{kind:real[i],name:nameOfWork(real[i])}}:{})}
 })
 const sum=(k:'legs'|'mood'|'spring')=>hundredth(days.reduce((n,d)=>n+d[k],0))
 const gone=!!y.visit?.horses.includes(h.id)
 return {days,own,plan:h.plan,locked:gone||!!mare||!!ill(l,at),line,has:{legs:Math.round(live.body.legs),mood:Math.round(100-live.sour),spring:Math.round(inHand(live)*100)},sums:{builds:[...sums].map(([n,by])=>[n,hundredth(by)] as [string,number]).filter(q=>Math.abs(q[1])>=.05).sort((a,b)=>b[1]-a[1]),legs:sum('legs'),mood:sum('mood'),spring:sum('spring')},then:told(readiness(live,at+1),h.name,at+h.id),notes:notesOn(h.name,l,live,asked,real,eases,mare,gone,at),means:gone||mare||ill(l,at)?[]:meaning(c,h,l,real,live,at,coming(c,h)?.weeks)}
}
// At most three, the most important first. A good week has no note.
function notesOn(n:string,l:Life,then:Life,asked:Seven,real:Seven,eases:Seven,mare:string,gone:boolean,at:Moment):string[]{
 const out:string[]=[],r=remarks,sick=ill(l,at)
 if(gone)return [r.away(n)]
 if(mare)return [r[mare](n)]
 if(sick)return [r.ill(n,Math.max(1,sick[1]-at))]
 if(eases.some((k,i)=>k!==asked[i]))out.push(r.back(n))
 const less=real.findIndex((k,i)=>k!==eases[i]);if(less>=0)out.push(r.spared(n,less,eases[less],real[less]))
 const pair=real.findIndex((k,i)=>i<6&&hard(k)&&(hard(real[i+1])||i<5&&hard(real[i+2])))
 if(pair>=0)out.push(r.close(n,pair,hard(real[pair+1])?pair+1:pair+2))
 // What this one pays, and the next one would not.
 const pay=paysOf(l),all=[...lastDays(l).slice(-3),...real],course=real.findIndex((k,i)=>k===6&&!all.slice(i,i+3).includes(4)),third=[2,3,4,5,6,7].find(k=>real.filter(q=>q===k).length>2),shut=real.findIndex((k,i)=>i<6&&[2,4,6,7].includes(k)&&[2,4,6,7].includes(real[i+1]))
 if(stale(l,at)>.3&&real.filter(hard).length>1)out.push(r.weeks(n))
 if(pay.timid>.4&&course>=0)out.push(r.timid(n,course))
 if(pay.heavy>.4&&real.filter(k=>k===3||k===5).length>1)out.push(r.heavy(n))
 if(pay.quick>.4&&third!==undefined)out.push(r.quick(n,third))
 if(pay.hot>.4&&(shut>=0||real.some(k=>k>1&&k!==8&&k!==9))&&!real.includes(8))out.push(r.hot(n));else if(pay.hot>.4&&shut>=0)out.push(r.shut(n,shut))
 if(inHand(then)<-.34)out.push(r.much(n))
 const load=real.reduce((q,k)=>q+work[k].load,0)
 if(new Set(real).size<3&&load>120)out.push(r.same(n))
 if(!l.field&&!real.some(k=>k===0||k===8))out.push(r.walls(n))
 const end=[6,5].find(i=>hard(real[i]));if(end!==undefined)out.push(r.late(n,end,real[end]))
 if(!out.length&&load<150)out.push(r.little(n))
 return out.slice(0,3)
}
// What a horse has behind it is guessed from its plan as long as nobody has
// watched it for a week. So the guess is kept before the plan changes: what you
// write for the days to come does not change the days before.
const settled=(l:Life):Life=>({...l,form:formOf(l)})
// Writes. One day of the week, or all seven. The plan is your own from then on.
export function setWeek(c:Career,h:Horse,days:readonly number[]):void{
 const at=now(c),[l,plan]=write7(settled(lifeIn(c,h)),[0,1,2,3,4,5,6].map(i=>kinds[days[i]]?days[i]:0) as Seven);h.plan=plan;keep(c.state!,h,l,at)
}
export function setDay(c:Career,h:Horse,i:number,kind:number):void{const days=[...planFor(lifeIn(c,h),h.plan)];days[i]=kind;setWeek(c,h,days)}
// Writes. Back to one of the three words that the groom understands: rest,
// flatwork, jumping. He makes a week of it himself.
export function leaveIt(c:Career,h:Horse,plan:number):void{const l=structuredClone(settled(lifeIn(c,h)));delete l.own;h.plan=Math.min(2,Math.max(0,plan));l.plan=[...presets[h.plan]] as Seven;keep(c.state!,h,l,now(c))}
// Remembers what stands there now, and gives back a way to write it again. Only
// the plan goes back, not what has happened to the horse since.
export function remember(c:Career,h:Horse):()=>void{
 const l=lifeIn(c,h),plan=h.plan,own=l.own,days=[...l.plan] as Life['plan']
 return ()=>{const q=structuredClone(lifeIn(c,h));q.plan=[...days] as Life['plan'];if(own===undefined)delete q.own;else q.own=own;h.plan=plan;keep(c.state!,h,q,now(c))}
}
// The next show that this horse is planned for, and how many weeks away it is.
export function coming(c:Career,h:Horse):{city:string,weeks:number}|undefined{
 const y=c.state!;if(y.plan?.season!==c.season)return
 const stop=y.plan.stops.filter(q=>q.week>=y.week&&q.h.includes(h.id)).sort((a,b)=>a.week-b.week)[0],show=stop&&showOf(c.season,stop.show),city=show&&places[show.place]?.city
 return city?{city,weeks:show.week-y.week}:undefined
}
// Everything that a day can be, and weeks that a trainer would write. The first
// of the weeks is the one he would take for this horse today.
export const choices=():{kind:number,name:string,says:string,effort:string,hard:boolean}[]=>kinds.map((w,kind)=>({kind,name:nameOfWork(kind),says:say(w.says),effort:effort(w.load,w.limb),hard:hard(kind)}))
export function weeksFor(c:Career,h:Horse,aim:'build'|'show'|'rest'='build'):{name:string,days:Seven,best:boolean}[]{
 const best=advise(lifeIn(c,h),now(c),aim).key;return boards.filter(b=>b.for===aim||b.key===best).map(b=>({name:boardName(b.name),days:[...b.days] as Seven,best:b.key===best})).sort((a,b)=>Number(b.best)-Number(a.best))
}

// --- The last week ---------------------------------------------------------------------------
// `skills` and `body` are what changed since the week before, with where it
// stands now. `days` are what was done, and `asked` what stood on the board.
export type Change={name:string,by:number,now:number}
export type Behind={at:Moment,away:boolean,says:string,days:{day:string,kind:number,name:string,asked?:string}[],skills:Change[],body:Change[],lines:string[]}
export function behind(c:Career,h:Horse):Behind|undefined{
 const l=lifeIn(c,h),q=l.last;if(!q)return
 const [at,wrote,far,by,stood]=q,away=!!far,did=lastDays(l).slice(-7),asked=daysOf(wrote),names=weekdays(),n=h.name
 const skill=skills.map((k,i)=>({name:skillNames[k](),by:by[i],now:Math.round(stood[i])})),body=(['legs','mood','trust','weight'] as const).map((k,i)=>({name:bodyNames[k](),by:by[6+i],now:Math.round(stood[6+i])}))
 const grew=skill.reduce((t,s)=>t+s.by,0),most=[...skill].sort((a,b)=>b.by-a.by)[0],lines=l.diary.filter(e=>e[0]===at).map(e=>sentence(e,n,h.id)).filter(Boolean),sick=l.body.hurt&&l.body.hurt[1]>at
 const what=away?'show':sick?'ill':inHand(l)<-.34?'empty':grew>=.25?'up':grew<=-.25?'down':by[6]>=2?'rest':'even'
 // The first change of the groom is told, the others stand in the days.
 const changed=away?-1:did.findIndex((k,i)=>k!==asked[i])
 return {at,away,says:pasts[what](n,most.name),days:did.map((k,i)=>({day:names[i],kind:k,name:nameOfWork(k),...(!away&&k!==asked[i]?{asked:nameOfWork(asked[i])}:{})})),skills:skill,body,lines:[...lines,...(changed>=0&&!barred(c.state!,h.id,at)?[instead(changed,asked[changed],did[changed])]:[])]}
}
// Before there was a week.
export const nothingYet=(h:{name:string})=>pasts.none(h.name)

// --- What is new -------------------------------------------------------------------------------
// First what waits for you, then what has happened, the newest first. `ask` is a
// sign that wants one of three answers, see `reply`. `line` is the text without
// the name, for the page that has the name above it.
export type News={at:Moment,who:number,name:string,kind:'ask'|'wait'|'news'|'diary',key:string,text:string,line?:string,ask?:{choice:0|1|2,text:string,price:number}[]}
// Diary lines that everybody in the yard would have heard of.
const loud=new Set(['won','fell','ill','mended','grew','first','sour','empty','spent','easy'])
const called=(c:Career,q:Young)=>{if(q.name)return q.name;const dam=c.state!.horses.find(h=>keyOf(h.id)===q.life.dam)?.name??shelfOf(c.state!).old.find(o=>keyOf(o.id)===q.life.dam)?.name??'';return unnamed(q.life.sex===0,dam)}
export function news(c:Career,back=4):News[]{
 const y=c.state!,s=shelfOf(y),at=now(c),out:News[]=[],wait=(who:number,name:string,key:string,...more:(string|number)[])=>out.push({at,who,name,kind:'wait',key,text:waits[key](name,...more)})
 for(const h of y.horses){
  const l=lifeIn(c,h)
  for(const [what,since,leg,choice] of signsOf(l)){const t=troubleOf(what),e=[...l.diary].reverse().find(e=>e[1]==='sign'&&e[2]===what);if(!t||choice!==undefined)continue
   const line=sentence(e??[since,'sign',what,leg]),risk=riskOf(t)
   out.push({at:since,who:h.id,name:h.name,kind:'ask',key:what,text:about(h.name,line),line,ask:[{choice:1,text:t.ease(h.name,''),price:0},{choice:2,text:t.help.says(h.name,''),price:t.help.price},{choice:0,text:t.on(h.name,'')+(risk&&'. '+risk),price:0}]})}
  l.diary.forEach(e=>{if(loud.has(e[1])&&at-e[0]<=back)out.push({at:e[0],who:h.id,name:h.name,kind:'diary',key:e[1],text:about(h.name,sentence(e))})})
 }
 for(const d of s.due){
  // Told by the calendar, never by what is already known behind it.
  const name=y.horses.find(h=>h.id===d.mare)?.name??s.old.find(o=>o.id===d.mare)?.name;if(!name)continue
  const left=48-(at-d.c.at),hour=hourOf(d,at);if(hour)out.push({at,who:d.mare,name,kind:'wait',key:hour,text:hourWaits[hour](name)})
  if(!d.seen){if(!hour)wait(d.mare,name,'scan',Math.max(1,3-(at-d.c.at)))}else if(left<=8)wait(d.mare,name,'due',Math.max(1,left))
 }
 for(const q of s.young){
  const name=called(c,q),four=ageOf(q.life,at)>=4;if(!q.name)wait(q.id,name,'name')
  if(four)wait(q.id,name,learned(q.life,'back')?'box':'raw')
  const l=lessonsFor(q,at)[0];if(l)wait(q.id,name,'lesson',l.name)
 }
 for(const l of letters(c).filter(l=>!l.letter[4]))out.push({at,who:0,name:l.name,kind:'wait',key:'letter',text:says('letter',l.name)})
 for(const [when,key,name,...more] of s.news)if(key!=='letter')if(at-when<=back)out.push({at:when,who:0,name,kind:'news',key,text:says(key,name,...more)})
 const order={ask:0,wait:1,news:2,diary:2};return out.filter(n=>n.text).sort((a,b)=>order[a.kind]-order[b.kind]||b.at-a.at)
}
// Writes. The answer to a sign, and the bill if somebody has to be called.
export function reply(c:Career,h:Horse,what:string,choice:0|1|2):''|'money'{
 const y=c.state!,at=now(c),price=choice===2?troubleOf(what)?.help.price??0:0;if(c.cash<price)return 'money'
 const a=answer(lifeIn(c,h),what,choice,at);c.cash-=a.price;if(a.price)y.sums.keep=(y.sums.keep??0)-a.price;keep(y,h,a.life,at);return ''
}
// The diary as a page: the newest first.
export const pages=(c:Career,h:Horse,most=40):{at:Moment,text:string}[]=>lifeIn(c,h).diary.map(e=>({at:e[0],text:sentence(e,h.name,h.id)})).filter(e=>e.text).slice(-most).reverse()
