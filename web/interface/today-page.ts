// The class of the day on its page: the place, the class, its numbers and the
// standings, in the order of the page after a ride. One round counts, with its jump-off. Everything after it is
// practice and says so.
import {dayOf,keyOf,today,type Day} from '../../content/today'
import {counted,tr} from '../../content/text'
import {on} from '../app/actions'
import {page} from '../app/flow'
import {entrant,ordinal,titleOf} from '../app/format'
import {notify} from '../app/ride/hud'
import {onRide} from '../app/ride/listen'
import {brief} from '../app/pages/brief'
import {onScreen,screenOf} from '../app/screens'
import {app,type Outcome} from '../app/state'
import type {Course} from '../../content/courses'
import {field,ranked} from '../show'
import {announce,btn,legend,ui} from '../ui'
import {lookOf} from '../wardrobe'
import {chosen,strength} from './level-page'
import {five} from './after'
import type {Row,Standing} from './finish-words'
import {allowed,seconds} from './names'
import {airOf,groundOf} from './pictures'
import {lineOf,month,placeOf,taskOf,tomorrow} from './today'
import './after.css'
import './today.css'
const name=(d:Day)=>lookOf(d.mount).horse.name
// What is being ridden now. `counts` until the one round is over.
let at:{day:Day,counts:boolean,open:boolean,level:number}|undefined
const mine=(d:Day)=>app.disk.days?.[keyOf(d.n)]
// The day of this course, if it is the one of a day, whole or jump-off.
export const dayRidden=(c:Course=app.course)=>at&&(c===at.day.course||c===at.day.off)?at:undefined
// The round that counts is on. Then there is no second try.
export const counting=()=>!!dayRidden()?.counts&&app.screen!=='results'
// Whoever has never chosen meets the riders of a national class.
const against=()=>chosen()?strength():50
export const todayField=()=>{const q=dayRidden();return q?{day:q.day,level:q.level}:undefined}
// The line for the first page and, in fewer words, for "Everything else".
export function todayLine(brief=false):{act:string,name:string,fact:string}{
 const d=today(dayOf()),q=mine(d)
 return {act:'today',name:tr`Class of the day`,fact:brief?q?.place?tr`${placeOf(d)}, ${ordinal(q.place)}`:tr`${placeOf(d)}, on ${name(d)}`:q?tr`${placeOf(d)}. ${q.place?ordinal(q.place):tr`Ridden`}`:lineOf(d,name(d))}
}
function enter(d:Day,c:Course){
 app.lessonAt=-1;app.round=undefined;app.course=c;app.horse=d.mount%3;app.briefFrom='today';app.rehearsal=false
 app.rideStart=0;app.wide=false;app.planned=undefined;app.withGhost=false
 brief()
}
export function rideToday(d=today(dayOf())){
 at={day:d,counts:!mine(d),open:false,level:against()};app.grandPrix=undefined;enter(d,d.course)
}
export const todayJumpOff=()=>{const q=dayRidden();if(!q?.day.off)return false;enter(q.day,q.day.off);return true}
onRide({begin(run){
 const q=dayRidden(run.course);if(!q||run.from)return
 if(!q.open)q.counts=!mine(q.day)
 if(!q.counts)notify(tr`Practice. The first round stands.`,3)
}})
// After the result of a round is known: written down once. A clear first round
// is written down too, as the last of those who come to the jump-off, for
// whoever does not ride it.
export function todayDone(out:Outcome,r:{status:number,score:number,time:number}){
 const q=dayRidden();if(!q?.counts)return
 const others=out.rows.filter(k=>!k.you),of=others.length+1
 const place=out.waiting?1+others.filter(k=>!k.out&&!k.faults).length:out.place
 ;(app.disk.days??={})[keyOf(q.day.n)]={place,of,faults:out.class===app.course?+r.score.toFixed(2):0,time:+r.time.toFixed(2)}
 q.open=out.waiting;q.counts=out.waiting;last=q.open?undefined:app.lastResult
}
let last:object|undefined // the round that has just counted
// For the report: what kind of round it was, and what comes tomorrow.
export function todayWords():{kind:string,next:string,counted:boolean}|undefined{
 const q=dayRidden();if(!q)return
 const d=mine(q.day),now=q.open||last===app.lastResult,then=today(q.day.n+1)
 return {counted:now,kind:now?tr`Class of the day.`:tr`Practice.`,next:q.open?'':tomorrow(then,name(then))}
}
const months=[tr`January`,tr`February`,tr`March`,tr`April`,tr`May`,tr`June`,tr`July`,tr`August`,tr`September`,tr`October`,tr`November`,tr`December`]
// The others have ridden already, and the line of the player waits at their foot until
// the round that counts. Then it stands where that round put it.
function table(d:Day,q:ReturnType<typeof mine>):Standing{
 const others=ranked(field(d.course,d.mount%3,d.n,d.off,against())),{name:rider,team}=entrant(),me:Row={place:q?.place??0,name:rider,team,horse:name(d),you:true,...(q?.place?{faults:q.faults,time:q.time}:q?{}:{toGo:true})}
 const rows=others.map((r):Row=>{const last=r.off??r;return {place:0,name:r.name,team:r.team,horse:r.horse,...(r.out||last.faults===99?{}:{faults:last.faults,time:last.time}),off:!!r.off}})
 if(q?.place)rows.splice(q.place-1,0,me);rows.forEach((r,i)=>{if(!r.you)r.place=r.faults===undefined?0:i+1})
 return {open:false,rows:q?.place?rows:[...rows,me]}
}
// The best try of the day, practice and all.
function best(d:Day){
 const tall=(c:Course)=>c.g.map(g=>g.h).join(),same=tall(d.course),r=app.disk.rides.filter(r=>r.c.id===d.course.id&&r.result.status===1&&tall(r.c)===same).map(r=>r.result).sort((a,b)=>a.score-b.score||a.time-b.time)[0]
 return r?`${+r.score.toFixed(2)} / ${seconds(r.time)}`:''
}
export function showToday(){
 page('today')
 const d=today(dayOf()),c=d.course,q=mine(d),then=today(d.n+1),jumps=c.g.filter(g=>g.k&&!g.alt),at=table(d,q),tried=best(d)
 const facts:[string,string][]=[[tr`Efforts`,String(jumps.length)],[tr`Height`,tr`${Math.max(...jumps.map(g=>g.h)).toFixed(2)} m`],[tr`Time allowed`,allowed(c)]]
 if(tried)facts.push([tr`Your best`,tried])
 const m=month(d.n,app.disk.days),ridden=m.squares.filter(q=>q.ridden).length
 if(ridden)facts.push([months[+keyOf(d.n).split('-')[1]-1],counted(ridden,'day')])
 const how=q?tr`Practice only.`:d.off?tr`One round and a jump-off.`:tr`One round.`,city=placeOf(d)
 ui.innerHTML=`<div class="cover stage panel after day word arrive ${airOf(c)}">${groundOf(String(d.site),.7)}<div class="body"><p class="where">${tr`Class of the day`}, ${titleOf(c)}</p>
 <div class="top"><h1 class="large" style="--len:${city.length}">${city}</h1></div><dl class="numbers">${facts.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
 ${five(at).replace('class="five"','class="five placed"')}<p class="why">${taskOf(d,name(d))} ${how}</p><p class="note">${tomorrow(then,name(then))}</p></div>
 <footer class="bar"><div class="actions">${btn('today-ride',q?tr`Practise`:tr`Ride`,'primary')}</div><div class="legend"><span>${legend.more}</span><button class="crumb" data-act="back"><i>${legend.back}</i>${tr`Main menu`}</button></div></footer></div>`
 announce([tr`Class of the day`,city,titleOf(c)].join(', '))
}
on('today',()=>showToday())
on('today-ride',()=>rideToday())
onScreen('today',{open:showToday,frame:(t,dt)=>screenOf('home')?.frame?.(t,dt)})
