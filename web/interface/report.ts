// The page after a round, written on a sheet of paper that lies on the living
// picture. First the result, one sentence of the trainer and one offer. One
// press opens the rest: the plan with the line that was ridden, every fence,
// where the time went, and the standings.
import {lessons} from '../../content/lessons'
import {challenge,goldTime} from '../../content/pace'
import {on} from '../app/actions'
import {prepareRide,quality} from '../app/apply'
import {page} from '../app/flow'
import {entryName,ordinal,stat,table,time,titleOf,townOf} from '../app/format'
import {arrive} from '../app/pages/brief'
import {career} from '../app/pages/career'
import {finalRank,standings} from '../app/pages/championships'
import {fieldReport,leaders,rollReel} from '../app/pages/results'
import {Ends,Happens} from '../../content/ride-events'
import {app} from '../app/state'
import {awards} from '../awards'
import {lessonTitle} from '../coach'
import {levelOffer} from './level-page'
import {convert,order,placeOf} from '../competition'
import {take} from '../focus'
import {loadCore} from '../riding-core'
import {judgeJump,ranked} from '../show'
import {announce,btn,legend,ui} from '../ui'
import type {Ride} from '../vault'
import {account,type Account,type Jump,type Section} from './account'
import {another,offer,practised} from './offer'
import {fenced,mayFence} from './fence-again-page'
import {plan,type Fell} from './plan'
import {todayWords} from './today-page'
import {lineWords} from './first-class-page'
import {cm,perMinute,speak,trainer,type Said} from './trainer'
import {placed,ribbons} from './rosette-won'
import {tonesOf} from '../show/honour/rosette'
import {fromCareer,fromOutcome} from '../show/honour/when'
import {near,phrase,words as called} from './verdict'
import {counted,say,tr} from '../../content/text'
import './report.css'
// What the player opened last time. Kept apart from the save: it is about this
// screen and not about the career.
const place='last-stride-report'
const kept={open:false}
try{kept.open=JSON.parse(localStorage.getItem(place)??'{}').open===true}catch{}
const keep=()=>{try{localStorage.setItem(place,JSON.stringify(kept))}catch{}}
type Sheet={ride:Ride,account:Account,said?:Said,filed?:boolean}
// Only the sheet on the table is kept.
let shown:Sheet|undefined,whole=false,part=0
// How much of the picture the paper covers. The reel keeps the pair beside it.
export let cover=0,below=0
// The television after the round lies on the same picture: finish.ts.
export const covers=(side:number,low:number)=>{cover=side;below=low}
const plus=(n:number,d=2)=>(n<0?'−':'+')+Math.abs(n).toFixed(d)
// The leader and the next one behind, as far as faults and times compare.
// In the career only the time to beat is known, that of the best before you.
type Rivalry={place?:number,name?:string,faults?:number,gap?:number,lead?:number,pace?:number,then?:boolean}
function rivalry():Rivalry{
 const out=app.outcome,r=app.lastResult.result
 if(app.course.entry&&app.target&&r.status===1&&!r.score){const gap=r.time-app.target;return {then:true,...(gap>0?{gap,pace:app.course.len/app.target}:{lead:-gap})}}
 if(!out||out.waiting)return {}
 const rows=ranked(out.rows),me=rows.findIndex(q=>q.you),mine=rows[me]
 if(!mine||mine.out)return {place:0}
 const last=(q:typeof mine)=>q.off??q,first=rows[me?0:1]
 if(!first||first.out||!!first.off!==!!mine.off)return {place:me+1}
 const a=last(mine),b=last(first),faults=a.faults-b.faults,gap=a.time-b.time
 return {place:me+1,name:first.name,...(faults?{faults}:me?{gap}:{lead:-gap}),...(b.faults===0&&!faults?{pace:app.course.len/b.time}:{})}
}
function sheetOf(ride:Ride):Sheet{
 return shown?.ride===ride?shown:{ride,account:account(ride,practised(ride)?[]:[...app.disk.rides,...app.disk.pacers??[]])}
}
function sentence(q:Sheet){
 if(q.said)return q.said
 const {ride,account:a}=q,r=ride.result,v=rivalry(),c=app.course
 q.said=speak(a,{course:c,horse:entryName(c,app.horse),status:r.status,time:r.time,limit:c.limit,lesson:app.lessonAt,place:v.place,gap:v.gap,pace:v.pace,waiting:app.outcome?.waiting,early:ride.events.some(e=>e.type===Happens.EarlyFinish),...(challenge(c)?{gold:goldTime(c,app.horse),pace:c.len/goldTime(c,app.horse)}:{})})
 return q.said
}
const figure=(name:string,value:string,kind='')=>stat(name,value).replace('"stat"',`"stat ${kind}"`)
// What is true for this class, most telling first.
function figures(q:Sheet,all:boolean,own?:ReturnType<typeof career.after>){
 if(own?.title&&!all)return own.facts?`<div class="stats">${own.facts}</div>`:''
 const {ride,account:a}=q,r=ride.result,c=app.course,v=rivalry(),out=app.outcome,list:string[]=[],session=app.round
 const final=session?.reason==='Championship complete'?finalRank(session):0
 if(final&&final<Infinity)list.push(figure(tr`Place`,ordinal(final)))
 else if(v.place)list.push(figure(tr`Place`,ordinal(v.place)))
 else if(session){const all=order(session),me=all.find(k=>k.player)!;if(!me.out)list.push(figure(tr`Place so far`,tr`${ordinal(placeOf(session,all,me))} of ${all.filter(k=>!k.out).length}`))}
 else if(out?.waiting)list.push(figure(tr`In the jump-off`,counted(out.rows.filter(k=>!k.out&&!k.faults).length,'rider')))
 if(own?.facts)list.push(own.facts)
 if(r.time)list.push(figure(tr`Time`,time(r.time)))
 if(v.gap!==undefined)list.push(figure(v.then?tr`To beat`:tr`To the leader`,tr`${plus(v.gap)} s`))
 else if(v.faults)list.push(figure(tr`To the leader`,counted(v.faults,'fault')))
 else if(v.lead!==undefined)list.push(figure(tr`Ahead by`,tr`${v.lead.toFixed(2)} s`,'better'))
 if(a.clear&&challenge(c)){const g=r.time-goldTime(c,app.horse);list.push(g>0?figure(tr`To gold`,tr`${plus(g)} s`):figure(tr`Gold`,tr`${(-g).toFixed(2)} s inside`,'better'))}
 if(a.better&&a.done&&(all||list.length<3)){
  const f=r.score-a.better.score,t=r.time-a.better.time
  list.push(f?figure(tr`To your best`,f>0?counted(+f.toFixed(1),'fault'):tr`${counted(+(-f).toFixed(1),'fault')} better`,f<0?'better':''):figure(tr`To your best`,tr`${plus(t)} s`,t<0?'better':''))
 }
 if(a.timeFaults&&(all||!a.better))list.push(figure(tr`For the time`,counted(+a.timeFaults.toFixed(1),'fault')))
 if(c.id==='event')list.push(figure(tr`Eventing penalties`,String(convert(r.score))))
 if(all||list.length<3)list.push(figure(tr`Time allowed`,time(c.limit).slice(0,-3)))
 return `<div class="stats">${(all?list:list.slice(0,own?.facts?4:3)).join('')}</div>`
}
const distance=(j:Jump)=>j.off===undefined?'':Math.abs(j.off)<near?tr`right`:j.off<0?tr`${cm(j.off)} deep`:tr`${cm(j.off)} long`
const spare=(v:number|undefined)=>v===undefined?'':v<0?tr`touched`:cm(v)
const wrong=(j:Jump)=>j.faults>0||['stop','out','hit'].includes(j.word)
function rows(a:Account,ride:Ride){
 // Front and back are only told apart once the riding reports both.
 const both=ride.version>=22,least=(j:Jump)=>{const l=[j.fore,j.hind].filter((v):v is number=>v!==undefined);return l.length?Math.min(...l):undefined}
 const more=mayFence(ride)
 const one=(j:Jump,n:number)=>{
  const bad=wrong(j),call=j.word==='right'||j.word==='deep'||j.word==='long'?'':say(called[j.word]),why=phrase(j.why)
  // The fall itself stands where the room would be.
  const fell=j.word==='rail',room=(v:number|undefined)=>fell&&v!==undefined&&v<0?`<strong class="fell">${say(called.rail).toLowerCase()}</strong>`:spare(v)
  const text=[distance(j),j.pace===undefined?'':tr`${perMinute(j.pace)} m/min`,call,why].filter(Boolean).join(', '),note=[fell&&(both?Math.min(j.fore??9,j.hind??9):least(j)??9)<0&&why?'':call,why].filter(Boolean).join('. ')
  return `<div class="fenceline"><button class="fencerow${bad?' bad':j.good?'':' odd'}" data-act="${bad?'inspect':'moment'}${Math.max(0,(j.lift?.tick??j.tick)-(bad?125:160))}" data-index="${j.index}" aria-label="${tr`Fence ${j.fence}`}: ${text}"><b>${j.fence}</b><span>${distance(j)}</span><span>${j.pace===undefined?'':perMinute(j.pace)}</span>${both?`<span>${room(j.fore)}</span><span>${room(j.hind)}</span>`:`<span>${room(least(j))}</span>`}<em>${note}</em></button>${more?`<button class="fencemore" data-act="fence${n}" aria-label="${tr`Ride fence ${j.fence} again`}">${tr`Ride`}</button>`:''}</div>`
 }
 return `<div class="fencerows${both?' both':''}"><div class="fencehead" aria-hidden="true"><span></span><span>${tr`Distance`}</span><span>${tr`Pace`}</span>${both?`<span>${tr`In front`}</span><span>${tr`Behind`}</span>`:`<span>${tr`To spare`}</span>`}<span></span></div>${a.jumps.map(one).join('')}</div>`
}
const post=(n:string)=>n==='S'?tr`Start`:n==='F'?tr`Finish`:n
// From fence to fence: seconds, metres against the line, and what it cost.
// The fences as a judge writes them: the number, and below it what it cost.
const scored=(a:Account)=>a.jumps.length>1?`<ol class="scored">${a.jumps.map(j=>`<li${wrong(j)?' class="bad"':''}><span>${j.fence}</span><b>${+j.faults.toFixed(1)}</b></li>`).join('')}</ol>`:''
// A round that was placed shows its ribbon, flat, in the colours that the country
// of the show gives for this place. Behind the third they are the same everywhere.
const hex=(n:number)=>'#'+n.toString(16).padStart(6,'0')
function ribbon(){
 const c=app.course,out=app.outcome,life=app.disk.career,visit=c.entry?life?.state?.visit:undefined,done=visit&&!visit.live?visit.done[visit.next-1]:undefined
 const first=c.entry?fromCareer(life):fromOutcome(out),place=first?first.three[first.mine].place:c.entry?done?.place??0:out&&!out.waiting?out.place:0
 if(!placed(place,c.entry?done?.rows.length:out?.rows.length))return ''
 const [cloth,second,button]=place<4?tonesOf(first?.nation??'',place).map(hex):[ribbons[place-1].cloth,'#f3efe6','#f3efe6']
 return `<svg class="wonribbon" viewBox="0 0 64 104" role="img" aria-label="${tr`Ribbon for place ${place}`}"><path fill="${second}" stroke="#0b0c0d" stroke-width=".8" d="M34 40L52 96L43 93L37 101L23 45Z"/><path fill="${cloth}" d="M30 40L12 96L21 93L27 101L41 45Z"/><circle cx="32" cy="32" r="30" fill="${cloth}"/><circle cx="32" cy="32" r="21" fill="${second}"/><circle cx="32" cy="32" r="15" fill="${button}"/><text x="32" y="39.4" fill="#0b0c0d">${place}</text></svg>`
}
function clock(a:Account){
 if(!a.sections.length)return ''
 const gold=challenge(app.course),best=a.sections.some(q=>q.best!==undefined),over=(q:Section)=>best?q.seconds-(q.best??q.seconds):q.seconds-q.allowed
 const most=Math.max(.6,...a.sections.map(q=>Math.abs(over(q)))),dear=a.sections.reduce((m,q)=>over(q)>over(m)?q:m)
 const line=(q:Section)=>{
  const d=over(q),m=q.ridden-q.planned
  return `<div class="timerow${q===dear&&d>.1?' dear':''}"><b>${tr`${post(q.from)} to ${post(q.to)}`}</b><span>${q.seconds.toFixed(2)}</span><span>${Math.round(q.ridden)}</span><span>${Math.abs(m)<.5?'':plus(m,0)}</span><i class="${d>0?'lost':'won'}" style="--long:${(Math.abs(d)/most).toFixed(3)}"><u></u></i><span>${plus(d)}</span></div>`
 }
 return `<div class="timerows"><div class="fencehead"><span></span><span>${tr`Seconds`}</span><span>${tr`Metres`}</span><span>${tr`Longer`}</span><span class="against">${best?tr`Against your best round here`:gold?tr`Against the time for gold`:tr`Against the time allowed`}</span></div>${a.sections.map(line).join('')}</div>`
}
const key=(a:Account)=>`<div class="inks"><span class="slower">${tr`slower`}</span><span class="steady">${tr`steady`}</span><span class="faster">${tr`faster`}</span><small>${tr`The course asks ${perMinute(a.asked)} m/min.`}</small></div>`
function drawing(q:Sheet){
 const fell=new Map<number,Fell>()
 for(const j of q.account.jumps)if(wrong(j))fell.set(j.index,j.word==='stop'||j.word==='out'?'stop':'down');else if(j.word==='lucky'&&!fell.has(j.index))fell.set(j.index,'shook')
 const from=q.ride.events.find(e=>e.type===2)?.tick??0,line=q.account.line.filter(p=>p.tick>=from)
 return `<figure class="planned${app.course.mode===2?' wild':''}">${plan(app.course,line,q.account.asked,fell)}${key(q.account)}</figure>`
}
export function report(){
 const ride=app.lastResult,c=app.course,r=ride.result,fresh=shown?.ride!==ride,q=shown=sheetOf(ride),a=q.account,session=app.round,out=app.outcome,lesson=app.lessonAt
 const own=c.entry?career.after():undefined,rounds=app.disk.rides.length
 if(fresh){whole=kept.open&&rounds>=3;part=0}
 // A warm-up and a horse on trial are no class: the page is called what it was.
 const headline=own?.title?own.title:r.status===Ends.Retired?tr`Retired`:r.status!==1?lesson>=0?tr`Not finished`:tr`Eliminated`:r.score?counted(+r.score.toFixed(2),'fault'):tr`Clear`
 const where=lesson>=0?`${lessonTitle(lesson)}. ${lessons[lesson].name}`:c.circuit||c.land?`${titleOf(c)}, ${townOf(c)}`:titleOf(c),who=entryName(c,app.horse)
 const day=todayWords(),ring=own||q.filed?'':lineWords(a.clear),said=sentence(q),fault=a.jumps.find(wrong),v=rivalry()
 const next=own?undefined:offer({clear:a.clear,done:a.done,time:r.time,place:v.place??0,gap:v.gap,...(fault?{fence:{name:fault.fence,n:a.jumps.indexOf(fault)}}:{})})
 // After the first course: how strong the others should be, and why.
 const first=own||session||q.filed?undefined:levelOffer(a,ride,lesson)
 // Three right in a row at the fence that fell: now the whole round.
 const again=fenced(ride),through=again&&again.row>2&&next?.act.startsWith('fence')
 const more=through?'':next&&another(next)
 // The career keeps its own buttons and tells its news above them.
 const notes=(own?.body.match(/<p class="noteline">.*?<\/p>/g)??[]).join('')
 const board=session?standings(session):out?leaders(out):own?.body??''
 const parts:[string,string][]=[[tr`Fences`,a.jumps.length?rows(a,ride):''],[tr`Time`,c.mode===2?fieldReport(ride)||clock(a):clock(a)],[session||out||own?tr`Standings`:'',board]].filter((q):q is [string,string]=>!!q[0]&&!!q[1])
 part=Math.min(part,Math.max(0,parts.length-1))
 // Somebody of the career who was there speaks first. The trainer's look at the
 // round is on the whole report.
 const speech=!whole&&own?.voice?own.voice:said?`<blockquote>${first?.said??said.text}<cite>${tr`${trainer}, trainer`}</cite></blockquote>`:''
 const practice=again?.text?`<p class="noteline">${again.text}</p>`:''
 const earned=app.earned.map(id=>`<p class="earned"><b>${awards[id][0]}</b>${awards[id][1]}</p>`).join(''),words=`<div class="spoken">${speech}${practice}${day?.next?`<p class="noteline">${day.next}</p>`:''}${ring?`<p class="noteline">${ring}</p>`:''}${notes&&!whole?notes:''}${earned}${first&&!whole?first.text:''}</div>`
 // Out of the archive the way back leads there, also after a replay.
 const filed=!!q.filed;if(filed)app.backPage='archive'
 const leave=c.entry?'':btn(filed?'back':'home',`<i>${legend.back}</i>${filed?tr`Replays`:tr`Main menu`}`,'crumb')
 const small=(through?btn(next!.act,next!.text,'link'):'')+(more?btn(more,tr`Ride again`,'link'):'')+(parts.length?btn('whole',whole?tr`Less`:tr`The whole report`,'link'):'')+(ride.steps.length?btn('last',tr`Replay`,'link'):'')+(app.rehearsal&&c.mode===2&&!own?btn('practicebrief',tr`Practice options`,'link'):'')+(c.circuit&&!own?btn('circuit',tr`Choose a class`,'link'):'')
 const offered=own?own.actions:`<button class="primary" data-act="${through?another({text:'',act:''})||'start':first?.act??next!.act}" data-first>${through?tr`Ride the whole round`:first?.button??next!.text}</button>`
 const top=`<header><div><h2>${headline}</h2><p class="kicker">${practised(ride)?tr`Practice.`+' ':day?day.kind+' ':''}${where}. ${who}.</p></div>`
 ui.innerHTML=`<div class="cover panel over report${whole?' whole':''}"><section class="sheet paper">${whole?`${top}${figures(q,true,own)}${words}${won}</header><div class="body evidence">${c.mode===1||!a.line.length?'':drawing(q)}<div class="columns">${parts.length>1?`<div class="tabs" data-main>${parts.map((k,i)=>`<button class="tab${i===part?' active':''}" data-act="part${i}" aria-pressed="${i===part}">${k[0]}</button>`).join('')}</div>`:''}<div class="column">${parts[part]?.[1]??''}</div></div></div>`:own?.voice?`${top}${won}${figures(q,false,own)}</header>${scored(a)}<div class="body">${words}</div>`:`${top}${won}${figures(q,false,own)}</header>${c.mode===1?'':scored(a)}<div class="body">${words}</div>`}<footer class="bar"><div class="actions">${offered}</div><div class="also">${small}${leave}</div></footer></section></div>`
 const won=q.filed||session?'':ribbon()
 announce([headline,where,said?.text].filter(Boolean).join('. '))
 point();unroll();{const e=ui.querySelector<HTMLElement>('.report .sheet')!,all=e.offsetWidth>.9*innerWidth;cover=all?0:e.offsetWidth/innerWidth;below=all?Math.min(.7,e.offsetHeight/innerHeight):0}
 if(!app.view.software&&!app.cfg.reduced&&ride.steps.length&&!app.reel)rollReel(a.jumps.map(j=>({grade:wrong(j)?0:judgeJump(j.lift?.approach,c.g[j.index].w).grade||1,tick:j.tick,height:c.g[j.index].h})))
}
// The fence of the row in focus is marked on the plan.
function point(){
 const root=ui.querySelector<HTMLElement>('.report.whole');if(!root)return
 const mark=(e:Event)=>{
  const i=(e.target as HTMLElement).closest<HTMLElement>('[data-index]')?.dataset.index
  root.querySelectorAll('.jump.on').forEach(g=>g.classList.remove('on'))
  if(i!==undefined)root.querySelector(`.jump[data-at="${i}"]`)?.classList.add('on')
 }
 for(const kind of ['focusin','pointerover'])root.addEventListener(kind,mark)
}
// The list opens on the first fence that went wrong, and its lower edge fades
// as long as there is more below.
function unroll(){
 const box=ui.querySelector<HTMLElement>('.report .column');if(!box)return
 const more=()=>box.classList.toggle('more',box.scrollHeight-box.scrollTop-box.clientHeight>6),bad=box.querySelector<HTMLElement>('.bad')
 if(bad&&bad.offsetTop+bad.offsetHeight>box.clientHeight)box.scrollTop=bad.offsetTop-box.clientHeight/2
 box.addEventListener('scroll',more,{passive:true});more()
}
// A ride out of the archive, on the same paper. It brings its own course and
// horse, and stands outside every class.
export async function reportOf(ride:Ride){
 await loadCore(ride.version)
 arrive(ride.c,()=>{
  Object.assign(app,{lastResult:ride,course:ride.c,horse:ride.horse,outcome:undefined,round:undefined,lessonAt:-1,earned:[],grandPrix:undefined})
  quality();prepareRide(ride.c,ride.horse);app.view.reset()
  page('results','archive');shown={...sheetOf(ride),filed:true};whole=true;part=0;report()
 })
}
// Opened, the cursor lies on the fence that matters: one more press shows it.
on('whole',()=>{whole=!whole;kept.open=whole;keep();report();take(ui.querySelector<HTMLElement>(whole?'.fencerow.bad':'[data-act=whole]')??ui.querySelector<HTMLElement>('.fencerow.odd,.fencerow')??ui.querySelector<HTMLElement>('[data-act=whole]'))})
on('part*',id=>{part=id;report();take(ui.querySelector<HTMLElement>(`[data-act=part${id}]`))})
on('report*',id=>{const r=app.disk.rides[id];if(r)void reportOf(r)})
