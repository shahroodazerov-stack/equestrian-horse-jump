// The one page after a ride. It stands on the living arena: the standings at the left with what
// was gained and one line why, at the right the pair with the rank behind it, as large as a house,
// and along the lower edge what a press begins. Every kind of ride has it: without a rank the time
// is the large thing, after an early end the fence is.
import {atHome as ownRing} from '../../content/home'
import {Ends,Happens} from '../../content/ride-events'
import {lessons} from '../../content/lessons'
import {isFirstNight} from './first-class'
import {counted,say,tr} from '../../content/text'
import {on} from '../app/actions'
import {action} from '../app/flow'
import {clocked,dueling,entrant,entryName,hint,mountOf,roaming,scenery,teamFlag,titleOf,townOf} from '../app/format'
import {placeOf as placeInWorld} from '../career'
import {colourOf,teamStyle} from './team'
import {rollReel} from '../app/pages/results'
import {career} from '../app/pages/career'
import {finalRank} from '../app/pages/championships'
import {app} from '../app/state'
import {take} from '../focus'
import {conditionsOf,everWet} from '../light/conditions'
import {judgeJump} from '../show'
import {tried} from '../training/feature'
import {ownBody} from '../ride/core'
import {sum as triesOf} from '../training/words'
import {goOn} from '../show/away'
import {ceremony} from '../show/honour/stage'
import {fromOutcome,inCareer} from '../show/honour/when'
import {announce,legend,ui} from '../ui'
import type {Jump} from './account'
import {given} from './legs'
import {towers,walkOn} from './cooldown'
import {fenced} from './fence-again-page'
import {standing} from './finish'
import {boardOf,ended,gained,rankOf,type Row,type Standing} from './finish-words'
import {lineWords,nightWords} from './first-class-page'
import {levelOffer} from './level-page'
import {learned} from './lesson-book'
import {allowed,outOf,parts,rider,seconds,surname,timeOf} from './names'
import {wildRule,wildWords} from './wild-page'
import {offer,practised,type Offer} from './offer'
import {beats,recordOf} from './records'
import {ribbon} from './ribbon'
import {placed} from './rosette-won'
import {reason,sheetOf,table as lay,type Sheet} from './sheet'
import {trainer as rail} from '../show/voice/shared'
import {todayWords} from './today-page'
import {stays} from './ladder-page'
import {useIt} from './use-it'
import {fetchPlace} from './curtain'
import {nextShow} from './morning'
import {crowned,takeSoon} from './taken'
import {clockWords} from './clock-page'
import {matchOf} from '../app/match'
import {betterOver} from '../ride/better'
import './stage.css'
import {fitNames,overLines} from './fit'
import './after.css'
// What a lesson leaves behind it: the fences that still have all their rails.
const upright=(q:Sheet)=>{const all=new Set(app.course.g.filter(g=>g.k).map(g=>g.num)).size;return {up:Math.max(0,all-new Set(q.account.jumps.filter(wrong).map(j=>j.fence)).size),all}}
export const wrong=(j:Jump)=>j.faults>0||['stop','out','hit'].includes(j.word)
// Where it was ridden and what: the first line of the page and of the report.
function placeOf(q:Sheet):[string,string]{
 const c=app.course,lesson=app.lessonAt,day=todayWords()
 const of=q.filed?undefined:app.outcome?.class,title=titleOf(c,of),town=townOf(c),more=[day?.kind,practised(q.ride)?tr`Practice`:'']
 const [big,rest]=lesson>=0?[tr`Lesson ${lesson+1}`,lessons[lesson].name]:c.circuit||c.land||c.entry?[town,(title.startsWith(town)?title.slice(town.length).replace(/^[,\s]+/,''):title).replace(/ (\d\.\d\d m)$/,', $1')]:[title,'']
 return [big,[...more,rest].filter(Boolean).join(', ')]
}
export const whereOf=(q:Sheet)=>placeOf(q).filter(Boolean).join(', ')
// The title of a page on this stage: the place in the widest letters, and under it what was ridden.
export const titleHtml=(big:string,rest='')=>`<p class="where"><b${big.length>16?' class="long"':''}>${big}</b>${rest?`<span>${rest}</span>`:''}</p>`
export const whereHtml=(q:Sheet,more='')=>{const [big,rest]=placeOf(q);return titleHtml(big,[rest,more].filter(Boolean).join('. '))}
// Six numbers with two decimals each, or the percent of a dressage test.
const resultOf=(faults:number,time:number)=>app.course.mode===1?faults.toFixed(2)+'%':`${+faults.toFixed(2)} / ${timeOf(app.course,time)}`
// --- The standings ----------------------------------------------------------------
// Who rode in the jump-off stands in a block of its own above the others, as on the sheet of a show.
// Your line is the white one. It begins at the foot of its block and goes up to its place, and those
// that it passes move down and get their new number.
// Across country the watch knows whole seconds.
const by=(s:number)=>'+'+s.toFixed(app.course.mode===2?0:2)
// In heights of a line: one line, yours, the head of a block and the air above the second one.
const tall={line:2.06,mine:2.76,head:1.9,air:1.5,rift:.6}
const room=()=>innerHeight<600||innerWidth/innerHeight<1.1?5:innerHeight/parseFloat(getComputedStyle(document.documentElement).fontSize)>44?8:6
export function five(at:Standing,lines=room()){
 const all=at.rows,me=all.find(r=>r.you);if(!me||all.length<2)return ''
 // Whoever is out sees who leads, and stands below them.
 const out=!me.place&&!at.waiting,shown=out?[...all.filter(r=>!r.you).slice(0,lines-1),me]:boardOf(all,lines).shown,lead=all.find(r=>r.place===1)
 const mark=(r:Row)=>r.clock||(r.time===undefined?'':app.course.mode===2?timeOf(app.course,r.time):seconds(r.time))
 const two=shown.some(r=>r.off)&&shown.some(r=>!r.off),group=(r:Row)=>two&&!r.off?1:0
 const gap=(r:Row)=>r.apart??(!lead||r===lead||at.points||at.waiting||r.faults!==lead.faults||!!r.off!==!!lead.off||r.time===undefined||lead.time===undefined?'':by(r.time-lead.time))
 // Where each line stands: at the end, and before yours has gone up.
 const places=(list:Row[])=>{
  const y=new Map<Row,number>(),heads:number[]=[];let at=0,g=-1,last:Row|undefined
  for(const r of list){
   if(group(r)!==g){if(g>=0)at+=tall.air;g=group(r);heads.push(at);at+=tall.head;last=undefined}
   if(last?.place&&r.place>last.place+1&&!r.you&&!last.you||last&&r.you&&r.place&&last.place&&r.place>last.place+1)at+=tall.rift
   y.set(r,at);at+=r.you?tall.mine:tall.line;last=r
  }
  return {y,heads,high:at}
 }
 const end=places(shown),others=shown.filter(r=>r!==me),foot=others.filter(r=>group(r)<=group(me)).length,start=places([...others.slice(0,foot),me,...others.slice(foot)]),mine=shown.indexOf(me),last=shown.filter(r=>group(r)===group(me)).at(-1)!.place,no=(k:number)=>at.waiting||!k?'':String(k)
 const c=app.course,asked=c.g.filter(g=>g.k&&!g.alt).length,of=[counted(asked,'fence'),c.limit&&c.mode!==1?tr`${allowed(c)} allowed`:''].filter(Boolean).join(', ')
 const heads=two?[tr`Jump-off`,tr`Round 1`]:[at.points?tr`Standings`:at.waiting?tr`Round 1`:me.off?tr`Jump-off`:tr`Result`],facts=two?[of,'']:[at.points?'':of]
 const line=(r:Row,i:number)=>{
  const was=r.you?out?0:last:i>mine&&r.place&&group(r)===group(me)?r.place-1:r.place,{first,family}=parts(r.name),bold=surname(r.name)
  return `<li class="${r.you?'mine':''}" style="--from:${start.y.get(r)!.toFixed(2)};--to:${end.y.get(r)!.toFixed(2)}"><i class="no"><u>${no(was)}</u><u>${no(r.place)}</u></i><span class="flag">${r.flag??teamFlag(r.team??'')}</span><span class="name">${first?first+' ':''}<b>${family?bold:r.name}</b></span><span class="rode">${r.horse}</span><span class="n">${r.faults??(r.toGo||clocked()?'':({RT:tr`RT`,WD:tr`WD`,EL:tr`EL`})[outOf(r.status??(r.you?app.lastResult?.result.status:undefined)??2)??'EL'])}</span><span class="t">${mark(r)}</span><span class="g">${r.toGo?tr`To go`:gap(r)}</span></li>`
 }
 return `<ol class="five" style="--tall:${end.high.toFixed(2)}">${end.heads.map((y,i)=>`<li class="head" style="--from:${y.toFixed(2)};--to:${y.toFixed(2)}" role="presentation"><b>${heads[i]}</b><span>${facts[i]}</span></li>`).join('')}${shown.map(line).join('')}</ol>`
}
// A lesson stands in the row of the lessons: what is done, and what comes next.
function ladder(n:number,clear:boolean){
 const from=Math.max(0,Math.min(n-1,lessons.length-5));let y=0
 return `<ol class="five steps placed" style="--tall:${(4*tall.line+tall.mine).toFixed(2)}">${lessons.slice(from,from+5).map((l,i)=>{const k=from+i,done=k===n?clear:learned(app.disk.best,k),at=y;y+=k===n?tall.mine:tall.line;return `<li class="${k===n?'mine':''}" style="--from:${at.toFixed(2)};--to:${at.toFixed(2)}"><i class="no"><u></u><u>${k+1}</u></i><span class="name"><b>${l.name}</b></span><span class="t">${done?tr`Clear`:''}</span></li>`}).join('')}</ol>`
}
// --- What is large ------------------------------------------------------------------
type Head={big:string,small?:string,kind:'rank'|'time'|'word'}
function headOf(q:Sheet,at:Standing|undefined,place:number):Head{
 const r=q.ride.result,c=app.course,last=q.account.jumps.at(-1)
 if(r.status!==Ends.Complete){
  // A lesson and a round end at a fence. Whoever retired has no fence to blame.
  if(r.status===Ends.Retired||c.mode===1||!last)return {big:r.status===Ends.Retired?tr`Retired`:tr`Eliminated`,kind:'word'}
  // He slipped in a turn and went down, away from every fence.
  if(r.status===Ends.Unsafe&&q.ride.events.some(e=>e.type===Happens.Solid&&e.index<0))return {big:tr`Eliminated`,kind:'word'}
  const fault=q.account.jumps.filter(wrong).at(-1)
  return {big:tr`Fence ${(r.status===Ends.Disobedience||r.status===Ends.Fell||r.status===Ends.Unsafe?fault??last:last).fence}`,kind:'word'}
 }
 if(place){const [big,small]=rankOf(place);return {big,small,kind:'rank'}}
 if(at?.waiting)return r.score?{big:tr`Jump-off`,kind:'word'}:{big:tr`No faults`,kind:'word'}
 if(app.lessonAt>=0){const {up,all}=upright(q);return {big:tr`${up} of ${all} standing`,kind:'word'}}
 if(c.mode===1)return {big:r.score.toFixed(2),small:'%',kind:'time'}
 return {big:timeOf(c,r.time),kind:'time'}
}
const plain=(html:string)=>{const t=document.createElement('template');t.innerHTML=html;return t.content}
// --- The row along the lower edge ------------------------------------------------------
const press=(o:Offer,main=false)=>`<button class="${main?'primary':'secondary'}" data-act="${o.act}"${main?' data-first':''}>${o.text}</button>`
let honoured:object|undefined
function pressed(q:Sheet,own:ReturnType<typeof career.after>|undefined,row:Offer[],at:Standing|undefined){
 const {ride}=q,r=ride.result,list:Offer[]=own?[...plain(own.actions).querySelectorAll<HTMLElement>('button')].map((b):Offer=>({act:b.dataset.act!,text:b.textContent!.trim()})):[...row]
 // The first three may ride in for the prize-giving. It waits until it is asked for,
 // and the next ride stands in its place once it has been.
 // Whoever is among the first three goes there first.
 const stands=at?.rows.find(r=>r.you)?.place||9,due=!q.filed&&!dueling()&&!clocked()&&honoured!==ride&&!own?.prized&&r.status===Ends.Complete&&!app.rehearsal&&app.lessonAt<0&&!app.course.land&&app.course.mode!==1&&app.course.mode!==2&&(app.course.entry?inCareer(app.disk.career):fromOutcome(app.outcome)),named=due&&due.alone?tr`Lap of honour`:tr`Prize-giving`
 if(due&&!at?.waiting){const old=list.findIndex(o=>o.act==='c-prize');if(old>=0)list[old]={...list[old],act:'prizes'};else if(!own&&stands<4)list.unshift({act:'prizes',text:named});else list.splice(own&&!own.title?0:1,own||list.length<2?0:1,{act:'prizes',text:named})}
 // One row, and on the first evening nothing in it that can wait.
 if((q.account.jumps.length||ride.marks.length||at)&&!(isFirstNight(app.course)&&list.length>3))list.push({act:'whole',text:tr`Report`})
 if(ride.steps.length)list.push({act:'last',text:tr`Replay`})
 if(app.rehearsal&&app.course.mode===2&&!own)list.push({act:'practicebrief',text:tr`Practice options`})
 return list
}
// The key that does it from everywhere, also while he still rides: with it he is back in the
// saddle before the page is gone.
const anew=(list:Offer[])=>{const o=list.find(q=>['start','again'].includes(q.act));return o&&o!==list[0]?`<button data-act="${o.act}" tabindex="-1"><i>${hint('retry')}</i>${o.text}</button>`:''}
let last:object|undefined
// Who that is, under the large number: the name, the horse, and in a career the place in the world.
function meHtml(horse:number,won:string){
 const c=app.course,p=entrant(),{first}=parts(p.name),life=c.entry?app.disk.career:undefined,world=life?.state?placeInWorld(life):0,name=surname(p.name)
 return `<div class="plate who"><h2>${first?`<small>${first}</small>`:''}<b style="--len:${Math.max(7,name.length)}">${name}</b></h2><p class="rides">${won}${teamFlag(p.team)}<b>${entryName(c,horse)}</b>${world?`<span>${tr`World`} ${world}</span>`:''}</p></div>`
}
export function after(){
 const ride=app.lastResult,c=app.course,r=ride.result,q=lay(sheetOf(ride)),a=q.account,session=app.round,own=c.entry?career.after():undefined,two=q.filed?undefined:matchOf(c)?.words()??(clocked()?clockWords():undefined),trail=!two&&!own&&!q.filed&&roaming()&&!practised(ride)?wildWords(q):undefined,at=two?two.at:trail?trail.at:standing(own)
 const final=session?.reason==='Championship complete'?finalRank(session):0,mine=at?.rows.find(k=>k.you),place=at?.waiting||own?.title?0:final&&final<Infinity?final:mine?.place??0
 // Five tries at home with the trainer: how many were right, and what went wrong most.
 const home=tried(ride),atHome=home&&triesOf(c,home,ride.version>=ownBody)
 const head=two?.rank?{big:rankOf(two.rank)[0],small:rankOf(two.rank)[1],kind:'rank'} as Head:two?.big?{big:two.big,kind:'word'} as Head:atHome?{big:atHome.title,kind:'word'} as Head:own?.title?{big:own.title,kind:'word'} as Head:headOf(q,at,place),day=todayWords(),fault=r.status===Ends.Complete?a.jumps.find(wrong):a.jumps.filter(wrong).at(-1)??a.jumps.at(-1),out=outOf(r.status)
 const row=two?.row??offer({clear:a.clear,done:a.done,time:r.time,place,...(fault?{fence:{name:fault.fence,n:a.jumps.indexOf(fault)}}:{})})
 // After the first course: how strong the others should be. From the last lesson
 // it is the way on.
 const first=own||two||trail||session||q.filed?undefined:levelOffer(a,ride,app.lessonAt);if(first?.act)row[0]={act:first.act,text:row[0].text}
 // A lesson that is ridden at once where it counts. The picture of that place is fetched already.
 const use=!q.filed&&a.clear&&app.lessonAt>=0?useIt(app.disk,app.lessonAt,app.horse):undefined;if(use)fetchPlace(nextShow)
 // Three right in a row at the fence that fell: now the whole round.
 const again=fenced(ride)
 // Beside the large word: the result, and what it gained.
 const done=r.status===Ends.Complete,record=done&&a.clear&&c.circuit&&!c.entry&&!at?.waiting&&c.mode===0&&!everWet(conditionsOf(c))&&beats(c,r.time)?tr`Course record by ${(recordOf(c)!.time-r.time).toFixed(2)} s`:''
 const opens=own?.opens??'',sum=!done||atHome||app.lessonAt>=0?'':head.kind==='time'?c.mode===1?timeOf(c,r.time):r.score?counted(+r.score.toFixed(2),'fault'):tr`No faults`:resultOf(r.score,r.time)
 const gain=atHome?'':!done?ended(r.status,c.mode===2):app.lessonAt>=0?a.legs&&given(a.legs)>3&&q.said?.matter!=='beat'?tr`${a.legs.met} of ${given(a.legs)} squeezes on the beat`:timeOf(c,r.time)+' s':record||gained({score:r.score,time:r.time},c.mode===1?undefined:a.better,a.better?resultOf(a.better.score,a.better.time):'')||(c.mode!==1&&c.limit&&!ownRing(c)&&r.time<=c.limit&&!at?.rows.length?tr`${(c.limit-r.time).toFixed(2)} s inside the time allowed`:'')
 // The career pays, and says so in its own words.
 const paid=own?[...plain(own.facts).querySelectorAll('.stat')].map(e=>[e.querySelector('.tiny')?.textContent??'',e.querySelector('strong')?.textContent??'']).filter(([k])=>![tr`Place`,tr`Standing`].includes(k)).map(([k,v])=>`<i>${k}</i>${v}`):[]
 const notes=own?[...plain(own.body).querySelectorAll('.noteline')].map(e=>e.innerHTML):[],note=two?two.note:trail?trail.note||(app.disk.rides.filter(k=>k.c.land&&k.result.status===1).length<4?wildRule(c):''):[stays(ride),again?.text,day?.next,q.filed?'':(own?'':nightWords())||betterOver(ride)||(own?'':lineWords(a.clear)),...notes].filter(Boolean)[0]??''
 // Two riders have the seconds in the row already. Against the clock it is the turn that cost most, against the next one on the board.
 const because=trail?trail.why:atHome?atHome.text.startsWith(atHome.title+'. ')?atHome.text.slice(atHome.title.length+2):atHome.text:first?.said??use?.said??(done&&session?.ended&&session.field.some(k=>k.player&&k.out)?say(session.reason)+'.':app.lessonAt===0&&a.clear?'':reason(q,!two?at:r.score?undefined:two.held)),why=because.replace(/^(\d+\.\d\d s|(?:[^.]|\.(?=\d)){1,30}\.(?!\d))/,'<b>$1</b>'),show=at?five(at,head.kind==='rank'?room():Math.min(5,room())):app.lessonAt>=0?ladder(app.lessonAt,done&&a.clear):'',list=pressed(q,own,row,at),fresh=last!==ride;last=ride
 const ranks=head.kind==='rank',riders=at&&!at.cut&&at.rows.length>2&&!at.points?tr`${at.rows.length} riders`:'',large=`<h1 class="large">${head.big}${head.small?`<sup>${head.small}</sup>`:''}</h1>`
 const facts=`${opens?`<p class="opens">${opens}</p>`:''}${paid.length?`<p class="paid">${paid.map(p=>`<span>${p}</span>`).join('')}</p>`:''}`,said=two?.big?`<strong>${two.sum}</strong><span>${two.gain}</span>`:trail&&done?`<strong>${trail.sum}</strong><span>${trail.gain}</span>`:`${sum?`<strong>${sum}</strong>`:''}${gain&&!two&&!(opens&&done)?`<span>${gain}</span>`:''}`
 ui.innerHTML=`<div class="cover stage panel over after ${trail?'trail ':''}${head.kind}${out?' out':''}${fresh?'':' settled'}" style="${teamStyle(colourOf(mountOf(c,ride.horse)))}">${whereHtml(q,riders)}<div class="body">
 ${ranks?'':`<div class="top">${large}<div class="sum">${said}${facts}</div></div>`}
 ${show}${ranks&&(said||facts)?`<div class="sum${two?.big?' told':''}">${said}${facts}</div>`:''}${why?`<p class="why">${why}</p>`:''}${own?.voice??''}${note?`<p class="note">${note}</p>`:''}${first?.text??''}</div>
 ${ranks?`<div class="top me">${large}${meHtml(ride.horse,!two&&!trail&&placed(place,app.outcome?.rows.length)?ribbon(place):'')}</div>`:''}
 <footer class="bar"><div class="actions">${list.map((o,i)=>press(o,!i)).join('')}</div><div class="legend"><span>${legend.more}</span>${anew(list)}<button class="crumb" data-act="${q.filed?'back':c.entry?'back':'home'}"><i>${legend.back}</i>${q.filed?tr`Replays`:c.entry?app.disk.career?.state?.visit?tr`The show`:tr`The week`:tr`Main menu`}</button></div></footer></div>`
 announce([whereOf(q),head.big+(head.small??''),trail&&done?trail.sum:sum,trail&&done?trail.gain:opens||gain,because].filter(Boolean).join('. '))
 // What the trainer thinks of it is heard as well, once. After a lesson she also says
 // what comes next.
 if(fresh&&!q.filed&&!atHome&&!first?.said)rail.after(app.lessonAt>=0&&a.done?a.clear?'lesson'+app.lessonAt:'fallen':q.said?.id??'')
 // The place is taken in one move, as soon as the page has been seen.
 overLines(ui.querySelector<HTMLElement>('.after')!,ui.querySelector<HTMLElement>('.after>.bar')!)
 const box=ui.querySelector<HTMLElement>('.five');if(box)fitNames(box,'.name,.rode');if(box)if(fresh&&!app.cfg.reduced)setTimeout(()=>box.classList.add('placed'),260);else box.classList.add('placed')
 behind(q)
}
// The living ring. Where there is none, the fences that decided run once more.
export function behind(q:Sheet){
 if(!q.filed&&walkOn()){
  towers(ui.querySelector<HTMLElement>('.after.rank:not(.report) .large')?.firstChild?.textContent??'')
  // One picture of the two in this ring, for the evening of the show.
  const c=app.course,run=app.run;if(!ownRing(c)&&app.lessonAt<0&&!crowned.has(run))takeSoon('pair',scenery(c),entryName(c,app.horse),900,()=>app.screen==='results'&&app.run===run)
  return
 }
 const {ride,account:a}=q
 if(!app.view.software&&!app.cfg.reduced&&ride.steps.length&&!app.reel)rollReel(a.jumps.map(j=>({grade:wrong(j)?0:judgeJump(j.lift?.approach,app.course.g[j.index].w).grade||1,tick:j.tick,height:app.course.g[j.index].h})))
}
// R rides again from anywhere, also while the horse still canters out of the ring.
// The button that restarts a round does the same on a controller.
function rideAgain(){
 if(!['results','away'].includes(app.screen))return
 if(app.screen==='away')goOn(true)
 const at=(a:string)=>ui.querySelector<HTMLElement>(`.after [data-act=${a}]`)
 ;(at('start')??at('again')??at('first-night'))?.click()
}
window.addEventListener('keydown',e=>{
 if(e.code!=='KeyR'||e.repeat||e.metaKey||e.ctrlKey||e.altKey||!['results','away'].includes(app.screen))return
 e.preventDefault();e.stopImmediatePropagation();rideAgain()
},true)
on('pad-again',rideAgain)
on('prizes',()=>{honoured=app.lastResult;if(!ceremony())action(app.course.entry?'c-prize':'whole')})
export const cursor=()=>take(ui.querySelector<HTMLElement>('.after [data-first]'))
