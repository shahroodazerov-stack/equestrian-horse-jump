// What the pages of the career show about the last show of a horse: somebody at home who
// brings it up, the choice on the page of the horse, one line before the ride and one on
// the evening after it.
import {spelt} from '../../../content/text'
import {places,showOf} from '../../../content/season-plan'
import * as K from '../../career'
import {money} from '../../show'
import {btn} from '../../ui'
import type {Memory} from '../facts'
import type {Plan} from '../plan'
import * as W from './when'
import * as T from './words'
import './last.css'

const clean=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;')
// `one` draws somebody who speaks, as everywhere in the career.
export function wordBox(q:W.Word|undefined,one:(who:W.Word['who'],...lines:string[])=>string):string{
 if(!q)return ''
 const [yes,no]=T.answers(q.h);return one(q.who,...T.wordLines(q)).replace(/<\/div><\/div>$/,`<div class="replies"><button data-act="c-lastyes${q.h.id}">${clean(yes)}</button><button data-act="c-lastno${q.h.id}">${clean(no)}</button></div></div></div>`)
}
// On the page of the horse: which show it is, or the shows to choose from, and the button.
export function lastSet(c:K.Career,h:K.Horse):string{
 const set=W.chosen(c.state!,h.id),s=set&&showOf(set.season,set.show);return s?`${T.head()}: ${T.setLine(h,s.place,s.week,set!.season>c.season)}.`:''
}
export function lastList(c:K.Career,plan:Plan,h:K.Horse):string{
 const list=W.stages(c,plan,h);if(!list.length)return `<p class="tell">${clean(T.none())}</p>`
 return `<p class="tell">${clean(T.about(h))}</p><div class="classrows stages" role="group" aria-label="${T.head()}">${list.map((q,i)=>`<button data-act="c-lastat${i}.${h.id}"${i?'':' data-first'}><b>${clean(spelt(places[q.place].city))}</b><span>${clean(T.stageLine(q,c.season))}</span></button>`).join('')}</div>`
}
export function lastAct(c:K.Career,m:Memory,h:K.Horse,open:boolean):string{
 const y=c.state!,set=W.chosen(y,h.id);if(y.visit&&(!set||y.visit.show===set.show))return ''
 return open||set?btn('c-lastoff'+h.id,T.back(h)):W.mayStop(c,h,m)?btn('c-lastpick'+h.id,T.pick()):''
}
// Before a ride at the last show of this horse.
export function beforeLine(c:K.Career):string{
 const h=W.ending(c),v=c.state!.visit,d=h&&v?.live?.horse===h.id?W.deeds(c,h)??{shows:1,wins:0}:undefined
 return d&&h?T.before(h,{...d,shows:d.shows+(c.state!.log.some(r=>r.o===h.name&&r.s===c.season&&r.w===c.state!.week)?0:1)},W.finalRide(c)):''
}
// Why this show stands in the plan.
export function planLine(c:K.Career,show:string):string{const h=c.state!.horses.find(h=>{const q=W.chosen(c.state!,h.id);return q?.show===show&&q.season===c.season});return h?T.planned(h):''}
export const eveningLine=(h:K.Horse,sum:number)=>sum?`<p class="tell">${clean(T.paid(h,money(sum)))}</p>`:''
// Every horse that had its last show, the newest first.
export const ledOut=(y:K.State)=>y.gone.filter(g=>g.p&&places[g.p]).reverse().map(g=>clean(`${g.name}. ${T.boardLine(g.rides,g.wins,g.p!,g.s)}`))
