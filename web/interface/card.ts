// The name card at the entrance, before the round: who comes in, on which
// horse, what the two have done, and what they need now. It is the strap in
// large. When the horse walks on, or after five seconds, it draws together
// into the strap. Every line is a fact out of the save, or it is not there.
import './card.css'
import {counted,language,say,tr} from '../../content/text'
import {coat} from '../../content/coats'
import * as K from '../career'
import {lookOf} from '../wardrobe'
import {colours,entrant,entryName,mountOf,ordinal,time,titleOf,townOf} from '../app/format'
import {app} from '../app/state'
import {lessonTitle} from '../coach'
import {order,programs} from '../competition'
import {twoRounds} from '../show'
import {watch} from './ahead'
import {moment,type Moment} from './decides'
import {leader} from './gap'
import {weekend} from './weekend'
const small=(t:string)=>language!=='en'?t:t.replace(/^\p{Lu}(?!\p{Lu})/u,c=>c.toLowerCase())
// The pair, in one line under the name.
function pair(){
 const c=app.course,name=entryName(c,app.horse),life=app.disk.career
 if(c.entry&&life?.state){
  const h=K.ticket(life)?.horse
  if(h&&h.name===name)return {horse:tr`${name}, ${say(K.sexes[h.sex])}, ${h.age} years`,done:!h.rides?tr`Their first start.`:h.wins?h.wins===1?tr`One win in ${h.rides} starts.`:tr`${h.wins} wins in ${h.rides} starts.`:h.clear?tr`${h.clear} clear in ${h.rides} starts.`:''}
 }
 const best=c.entry?0:life?.places[c.id]??0
 return {horse:tr`${name}, ${small(say(coat(lookOf(mountOf(c,app.horse)).horse.coat).label))}`,done:best===1?tr`They have won here.`:best?tr`Best so far here: ${ordinal(best)}.`:''}
}
// Before the last round of a championship: who can still win it. A rail is what
// a round can turn, so everybody within one of the lead still can.
function still():Moment|undefined{
 const q=app.round,stages=q&&programs.find(p=>p.id===q.id)?.stages
 if(!q||!stages||!q.stage||q.stage<stages.length-1||app.course.mode===1)return
 const rows=order(q).filter(r=>!r.out),me=rows.find(r=>r.player),lead=rows[0],next=rows[1];if(!me||!next)return
 const near=rows.filter(r=>r.total<=lead.total+4+1e-6).length,far=(a:number)=>+a.toFixed(2)
 const open=near>1?tr`${near} riders are within one rail of the lead.`:tr`Nobody else is within one rail.`
 if(me===lead)return next.total===me.total?{fact:tr`You lead, level with ${next.name}.`,also:tr`The last round decides.`}:{fact:tr`You lead by ${counted(far(next.total-me.total),'fault')}.`,also:open}
 return {fact:tr`You are ${counted(far(me.total-lead.total),'fault')} behind ${lead.name}.`,also:open}
}
// A round that decides something has its fact in large letters: in the career by
// its programme, in a single Grand Prix when the others have all been.
export function decisive():Moment|undefined{
 const c=app.course,life=app.disk.career
 if(c.entry){const w=life?.state&&weekend(life);return w?moment(w):undefined}
 const last=still(),first=leader();if(last)return last
 if(app.grandPrix&&first&&!first.own)return {fact:tr`Clear and under ${watch(first.time)} wins it.`,also:tr`${first.name} leads. You are the last to go.`}
}
export function needs(){
 const c=app.course,first=leader()
 if(first)return first.own?tr`To beat: your best round, ${watch(first.time)}.`:tr`${first.name} leads. To win, stay clear and under ${watch(first.time)}.`
 if(c.mode===1)return ''
 const life=app.disk.career,t=c.entry&&life?.state?K.ticket(life):undefined
 if(t?(t.cls.kind==='grandprix'||t.cls.kind==='jumpoff')&&!t.stage:twoRounds(c)&&!app.grandPrix)return tr`A clear round goes to the jump-off.`
 return c.limit?tr`The time allowed is ${time(c.limit).slice(0,-3)}.`:''
}
export function cardHtml(){
 const c=app.course,p=entrant()
 if(app.lessonAt>=0)return `<div id="card" class="lesson"><div class="main"><b>${lessonTitle(app.lessonAt)}</b><span>${titleOf(c)}</span></div></div>`
 const town=c.mode===2&&!c.land?tr`Attica`:townOf(c),{horse,done}=pair()
 return `<div id="card"><div class="top"><span>${town}</span><span>${titleOf(c)}</span></div><div class="main"><img src="${colours(p.team)}" alt="${p.team}" width="60" height="40"><b>${p.name}</b><span>${horse}</span></div><div class="facts" data-done="${done.replace(/"/g,'')}"></div></div>`
}
// The large name moves onto the small one. Without a strap the card just goes.
function settle(e:HTMLElement){
 const from=e.querySelector<HTMLElement>('.main b'),to=document.querySelector<HTMLElement>('.strap .who b')
 if(!from||!to?.offsetWidth||app.lessonAt>=0){e.classList.add('gone');return}
 const a=from.getBoundingClientRect(),b=to.getBoundingClientRect(),o=e.getBoundingClientRect(),k=parseFloat(getComputedStyle(to).fontSize)/parseFloat(getComputedStyle(from).fontSize)
 e.style.transform=`translate(${(b.left-o.left-(a.left-o.left)*k).toFixed(1)}px,${(b.top+b.height/2-o.top-(a.top+a.height/2-o.top)*k).toFixed(1)}px) scale(${k.toFixed(4)})`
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
  if(facts){facts.innerHTML=(big?[big.fact,big.also]:[facts.dataset.done,needs()]).filter(Boolean).map(t=>`<span>${t}</span>`).join('');facts.hidden=!facts.innerHTML}
  hud.classList.add('carded')
  if(app.startWait||app.presentation)return
  since=performance.now()
 }
 const age=performance.now()-since,s=app.run.s
 if(!e.classList.contains('leave')&&(age>5200||age>700&&s[4]>1.1)){settle(e);e.classList.add('leave');hud.classList.remove('carded');setTimeout(()=>{e.hidden=true},app.cfg.reduced?0:380)}
}
