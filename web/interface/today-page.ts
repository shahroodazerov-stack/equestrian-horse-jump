// The class of the day on its page: what it is on the leather, the month on
// paper beside it. One round counts, with its jump-off. Everything after it is
// practice and says so. Nothing runs out, and a day that was missed is an empty
// square.
import {dayOf,keyOf,today,type Day} from '../../content/today'
import {counted,tr} from '../../content/text'
import {on} from '../app/actions'
import {page} from '../app/flow'
import {ordinal,stat,time,titleOf} from '../app/format'
import {notify} from '../app/ride/hud'
import {onRide} from '../app/ride/listen'
import {begin} from '../app/ride/ride'
import {onScreen,screenOf} from '../app/screens'
import {app,type Outcome} from '../app/state'
import type {Course} from '../../content/courses'
import {btn,panel,ui} from '../ui'
import {lookOf} from '../wardrobe'
import {chosen,strength} from './level-page'
import {placed,ribbons} from './rosette-won'
import {lineOf,month,placeOf,saidOf,taskOf,tomorrow} from './today'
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
 return {act:'today',name:tr`Today`,fact:brief?q?.place?tr`${placeOf(d)}, ${ordinal(q.place)}`:tr`${placeOf(d)}, on ${name(d)}`:q?tr`${placeOf(d)}. ${q.place?tr`You were ${ordinal(q.place)}.`:tr`You have ridden.`}`:lineOf(d,name(d))}
}
function enter(d:Day,c:Course){
 app.lessonAt=-1;app.round=undefined;app.course=c;app.horse=d.mount%3;app.briefFrom='today';app.rehearsal=false
 app.rideStart=0;app.wide=false;app.planned=undefined;app.withGhost=false
 begin()
}
export function rideToday(d=today(dayOf())){
 at={day:d,counts:!mine(d),open:false,level:against()};app.grandPrix=undefined;enter(d,d.course)
}
export const todayJumpOff=()=>{const q=dayRidden();if(!q?.day.off)return false;enter(q.day,q.day.off);return true}
onRide({begin(run){
 const q=dayRidden(run.course);if(!q||run.from)return
 if(!q.open)q.counts=!mine(q.day)
 if(!q.counts)notify(tr`Practice. What you did today stays as it is.`,3)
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
 return {counted:now,kind:now?tr`The class of the day.`:d?.place?tr`Practice. Today you were ${ordinal(d.place)}.`:tr`Practice.`,next:q.open?'':tomorrow(then,name(then))}
}
const days=[tr`Mon`,tr`Tue`,tr`Wed`,tr`Thu`,tr`Fri`,tr`Sat`,tr`Sun`]
const months=[tr`January`,tr`February`,tr`March`,tr`April`,tr`May`,tr`June`,tr`July`,tr`August`,tr`September`,tr`October`,tr`November`,tr`December`]
// The arenas in whose picture the horse jumps on the right. There the month
// hangs on the left, so that nothing lies on the horse.
const right=[0,9,13,17,18,19,20,21,22,23,25,26,28,29,30]
function sheet(d:Day){
 const m=month(d.n,app.disk.days),[y,mm]=keyOf(d.n).split('-').map(Number),ridden=m.squares.filter(q=>q.ridden).length
 const box=(q:typeof m.squares[number])=>{
  const r=q.ridden,win=r&&placed(r.place,r.of)
  const mark=!r?'':win?`<b class="ribbon" style="--cloth:${ribbons[r.place-1].cloth}">${r.place}</b>`:`<b>${r.place||'·'}</b>`
  const text=!r?`${q.day}`:r.place?tr`${q.day}: ${ordinal(r.place)} of ${r.of}`:tr`${q.day}: ridden`
  return `<li class="${[q.today?'now':'',q.later?'later':'',r?'ridden':''].filter(Boolean).join(' ')}" aria-label="${text}"><i>${q.day}</i>${mark}</li>`
 }
 return `<section class="monthsheet paper${right.includes(d.site)?' aside':''}"><header><h3>${tr`${months[mm-1]} ${y}`}</h3>${ridden?`<p>${tr`${counted(ridden,'day')} ridden`}</p>`:''}</header><ol class="week" aria-hidden="true">${days.map(q=>`<li>${q}</li>`).join('')}</ol><ol class="days">${'<li class="none"></li>'.repeat(m.lead)}${m.squares.map(box).join('')}</ol></section>`
}
export function showToday(){
 page('today')
 const d=today(dayOf()),c=d.course,q=mine(d),then=today(d.n+1),jumps=c.g.filter(g=>g.k&&!g.alt)
 const facts=stat(tr`Efforts`,String(jumps.length))+stat(tr`Height`,tr`${Math.max(...jumps.map(g=>g.h)).toFixed(2)} m`)+(q?q.place?stat(tr`Your place`,tr`${ordinal(q.place)} of ${q.of}`):stat(tr`Today`,tr`Not finished`):stat(tr`Time allowed`,time(c.limit).slice(0,-3)))
 const how=q?tr`You have ridden today. You can ride it again for practice.`:d.off?tr`One round counts. If it is clear, the jump-off too.`:tr`One round counts.`
 // The month hangs beside the leather, on a narrow screen it lies on it.
 const narrow=matchMedia('(max-aspect-ratio:11/10)').matches,paper=sheet(d)
 panel(placeOf(d),titleOf(c),`<div class="stats">${facts}</div><blockquote class="asks">${saidOf(d)}<cite>${tr`A rider who knows ${name(d)}`}</cite></blockquote><p>${taskOf(d,name(d))}</p><p>${how}</p><p class="next">${tomorrow(then,name(then))}</p>${narrow?paper:''}`,
  btn('today-ride',q?tr`Practise`:tr`Ride`,'primary'),false,tr`Back`,String(d.site),'todaypage')
 if(!narrow)ui.querySelector('.todaypage')!.insertAdjacentHTML('beforeend',paper)
}
on('today',()=>showToday())
on('today-ride',()=>rideToday())
onScreen('today',{open:showToday,frame:(t,dt)=>screenOf('home')?.frame?.(t,dt)})
