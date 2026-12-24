// What the pages of the career show about the last show of a horse: somebody at home who
// brings it up, the choice on the page of the horse, one line before the ride and one on
// the evening after it.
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
// On the page of the horse. `open` while the shows lie there to choose from.
export function lastBox(c:K.Career,m:Memory,plan:Plan,h:K.Horse,open:boolean):string{
 const y=c.state!,set=W.chosen(y,h.id),s=set&&showOf(set.season,set.show),here=y.visit?.show===set?.show&&y.visit?.season===set?.season;if(!s&&!W.mayStop(c,h,m))return ''
 const top=`<span class="tag">${T.head()}</span>`
 if(s)return `<div class="lastshow">${top}<p><b>${clean(T.setLine(h,s.place,s.week,set!.season>c.season))}</b></p><p class="muted">${clean(T.about(h))}</p>${here?'':btn('c-lastoff'+h.id,T.back(h),'link')}</div>`
 if(y.visit)return ''
 if(!open)return `<div class="lastshow">${btn('c-lastpick'+h.id,T.pick(),'link')}</div>`
 const list=W.stages(c,plan,h)
 return `<div class="lastshow">${top}<p class="muted">${clean(list.length?T.about(h):T.none())}</p><div class="scales" role="group" aria-label="${T.head()}">${list.map((q,i)=>`<button class="pick" data-act="c-lastat${i}.${h.id}"><b>${clean(places[q.place].city)}</b><small>${clean(T.stageLine(q,c.season))}</small></button>`).join('')}</div>${btn('c-lastoff'+h.id,T.back(h),'link')}</div>`
}
// Before a ride at the last show of this horse.
export function beforeLine(c:K.Career):string{
 const h=W.ending(c),v=c.state!.visit,d=h&&v?.live?.horse===h.id?W.deeds(c,h)??{shows:1,wins:0}:undefined
 return d&&h?T.before(h,{...d,shows:d.shows+(c.state!.log.some(r=>r.o===h.name&&r.s===c.season&&r.w===c.state!.week)?0:1)},W.finalRide(c)):''
}
export const beforeBox=(c:K.Career)=>{const t=beforeLine(c);return t?`<p class="says">${clean(t)}</p>`:''}
// Why this show stands in the plan.
export function planLine(c:K.Career,show:string):string{const h=c.state!.horses.find(h=>{const q=W.chosen(c.state!,h.id);return q?.show===show&&q.season===c.season});return h?T.planned(h):''}
export const eveningLine=(h:K.Horse,sum:number)=>sum?`<p>${clean(T.paid(h,money(sum)))}</p>`:''
// The names on the board of the stable: every horse that had its last show, for as long as
// the career lasts. The field is where they are now.
export function boardBox(y:K.State):string{
 const all=y.gone.filter(g=>g.p&&places[g.p]);if(!all.length)return ''
 return `<span class="tag">${T.boardHead()}</span><ul class="stableboard">${all.map(g=>`<li><b>${clean(g.name)}</b><small>${clean(T.boardLine(g.rides,g.wins,g.p!,g.s))}</small></li>`).join('')}</ul>`
}
