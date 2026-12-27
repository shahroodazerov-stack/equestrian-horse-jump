// The name card at the entrance, before the round: who comes in, on which
// horse, what the two have done, and what they need now. The number on the cloth is
// the one beside the clock. When the horse walks on, or after five seconds, it goes. Every line is a fact out of the save, or it is not there.
import './card.css'
import {counted,language,say,tr} from '../../content/text'
import {coat} from '../../content/coats'
import * as K from '../career'
import {lookOf} from '../wardrobe'
import {clocked,colours,entrant,entryName,mountOf,ordinal,titleOf,townOf} from '../app/format'
import {matchOf} from '../app/match'
import {app} from '../app/state'
import {lessonTitle} from '../coach'
import {order,stagesOf} from '../competition'
import {twoRounds} from '../show'
import {onAir} from '../show/shot'
import {watch} from './ahead'
import {moment,type Moment} from './decides'
import {leader,type Leader} from './gap'
import {allowed,parts,surname} from './names'
import {weekend} from './weekend'
const small=(t:string)=>language!=='en'?t:t.replace(/^\p{Lu}(?!\p{Lu})/u,c=>c.toLowerCase())
// The pair, in one line under the name.
function pair(){
 const c=app.course,name=entryName(c,app.horse),life=app.disk.career
 if(c.entry&&life?.state){
  const h=K.ticket(life)?.horse
  if(h&&h.name===name)return {horse:tr`${name}, ${say(K.sexes[h.sex])}, ${h.age}`,done:!h.rides?tr`First start.`:h.wins?tr`${counted(h.wins,'win')} in ${counted(h.rides,'start')}.`:h.clear?tr`${h.clear} clear in ${counted(h.rides,'start')}.`:''}
 }
 const best=c.entry?0:life?.places[c.id]??0
 return {horse:tr`${name}, ${small(say(coat(c.lent?.wears?.coat??lookOf(mountOf(c,app.horse)).horse.coat).label))}`,done:best===1?tr`Won here.`:best?tr`Best here: ${ordinal(best)}.`:''}
}
// Before the last round of a championship: who can still win it. A rail is what
// a round can turn, so everybody within one of the lead still can.
function still():Moment|undefined{
 const q=app.round,stages=q&&stagesOf(q)
 if(!q||!stages||!q.stage||q.stage<stages.length-1||app.course.mode===1)return
 const rows=order(q).filter(r=>!r.out),me=rows.find(r=>r.player),lead=rows[0],next=rows[1];if(!me||!next)return
 const near=rows.filter(r=>r.total<=lead.total+4+1e-6).length,far=(a:number)=>+a.toFixed(2)
 const open=near>1?tr`${near} riders within one rail.`:tr`Nobody else within one rail.`
 if(me===lead)return next.total===me.total?{fact:tr`Level with ${next.name} in the lead.`,also:''}:{fact:tr`You lead by ${counted(far(next.total-me.total),'fault')}.`,also:open}
 return {fact:tr`${counted(far(me.total-lead.total),'fault')} behind ${lead.name}.`,also:open}
}
// A round that decides something has its fact in large letters: in the career by
// its programme, in a single Grand Prix when the others have all been.
export function decisive():Moment|undefined{
 const c=app.course,life=app.disk.career
 if(c.entry){const w=life?.state&&weekend(life);return w?moment(w):undefined}
 const own=matchOf(c)?.decides?.();if(own)return own
 const last=still(),first=leader();if(last)return last
 if(app.grandPrix&&first&&!first.own)return {fact:first.faults?tr`Clear wins, or ${counted(first.faults,'fault')} under ${watch(first.time)}.`:rounds()<4?tr`No rail down and under ${watch(first.time)} wins.`:tr`Clear under ${watch(first.time)} wins.`,also:tr`${first.name} leads. Last to go.`}
}
const beaten=(q:Leader)=>(q.faults?q.faults+' / ':'')+watch(q.time,app.course.mode===2)
// What the sport is about, for whoever has not ridden three rounds at a show yet. On the short
// course a rail is seconds.
const rounds=()=>app.disk.rides.filter(r=>(r.c.circuit||r.c.entry)&&r.c.mode===0).length
export function rule(){
 const c=app.course,own=matchOf(c)?.rule?.();if(own!==undefined)return own
 if(c.mode&&c.mode!==3||c.home||rounds()>2)return ''
 return clocked()?app.ghost?'':tr`A rail down costs four seconds.`:tr`A rail down is four faults. The fewest faults win, then the clock.`
}
export function needs(){
 const c=app.course,first=leader()
 if(first)return first.own?tr`Your best: ${watch(first.time,c.mode===2)}.`:clocked()?tr`${first.name} rides beside you. ${beaten(first)} to beat.`:tr`To beat: ${first.name}, ${beaten(first)}.`
 if(c.mode===1)return ''
 const life=app.disk.career,t=c.entry&&life?.state?K.ticket(life):undefined
 if(t?(t.cls.kind==='grandprix'||t.cls.kind==='jumpoff')&&!t.stage:twoRounds(c)&&!app.grandPrix)return tr`No rail down, and you ride for the win in the jump-off.`
 return c.limit?tr`Time allowed ${allowed(c)}.`:''
}
export function cardHtml(){
 const c=app.course,p=entrant()
 if(app.lessonAt>=0)return `<div id="card" class="lesson"><div class="main"><b>${lessonTitle(app.lessonAt)}</b><span>${titleOf(c)}</span></div></div>`
 const town=c.mode===2&&!c.land?tr`Attica`:townOf(c),{horse,done}=pair()
 return `<div id="card"><div class="top">${titleOf(c).startsWith(town)?'':`<span>${town}</span>`}<span>${titleOf(c)}</span></div><div class="main"><strong>${p.bib}</strong><p><i>${parts(p.name).first}</i><b>${surname(p.name)}</b></p><span><img src="${colours(p.team)}" alt="${p.team}" width="60" height="40">${horse}</span></div><div class="facts" data-done="${done.replace(/"/g,'')}"></div></div>`
}
let since=0
export function freshCard(){since=0}
export function card(){
 const e=document.getElementById('card'),hud=document.getElementById('hud')
 if(!e||!hud)return
 if(e.hidden||app.run.replaying||app.cfg.hud){hud.classList.remove('carded');e.hidden=true;since=0;return}
 if(!since){
  // What they need is known once the ride has begun.
  const facts=e.querySelector<HTMLElement>('.facts')
  const big=app.lessonAt<0?decisive():undefined;e.classList.toggle('decides',!!big)
  if(facts){facts.innerHTML=(big?[big.fact,big.also]:[rule()||facts.dataset.done,needs()]).filter(Boolean).map(t=>`<span>${t}</span>`).join('');facts.hidden=!facts.innerHTML}
  hud.classList.add('carded')
  if(app.startWait||app.presentation||onAir())return
  since=performance.now()
 }
 const age=performance.now()-since,s=app.run.s
 if(!e.classList.contains('leave')&&(age>5200||age>700&&s[4]>1.1)){e.classList.add('leave');hud.classList.remove('carded');setTimeout(()=>{e.hidden=true})}
}
