// Where the winners of a Grand Prix are named on the pages: on the page of the show before
// the journey, on the page of the class, in the start list, on the evening of a win, and
// once on the page of the rider. The rules are in ../walls.ts, the board itself stands at
// the gate, see ../arrival/board.ts.
import {tr} from '../../../content/text'
import {places,showOf,type Show} from '../../../content/season-plan'
import {yearOf} from '../../../content/season-walls'
import {rider} from '../../interface/names'
import * as K from '../../career'
import type {Class} from '../../contest'
import {isFour,lately} from '../four'
import {allRings,has,lastYear,onBoard,rings,winners,type Won} from '../walls'
import './wall.css'
type Flag=(team:string)=>string
const line=(w:Won,fl:Flag,here=false,year=true)=>`<tr class="${[w.you?'you':'',w.small?'small':''].filter(Boolean).join(' ')}"><td>${w.small?'1.20\u00a0m':year?yearOf(w.s):''}</td><td>${fl(w.t)}<b>${rider(w.n)}</b></td><td>${w.h}</td><td>${here&&!w.you?tr`rides here`:''}</td></tr>`
// The names of those who start at this show. A rider that no list knows is not there.
const names=(c:K.Career,show:Show)=>{const v=c.state!.visit,ids=v?.show===show.id?v.line.riders:show.week===c.state!.week?K.lineOf(c,show).riders:[];return new Set(ids.map(id=>K.nameOf(c.state!,id)))}
// The last of them, five lines and no more. Whoever stands on it and rides again is marked:
// that is a name one can beat.
export function wall(c:K.Career,show:Show,fl:Flag,most=5):string{
 const list=has(show)?winners(c,show,most):[];if(!list.length)return ''
 const here=names(c,show)
 return `<span class="tag">${list.some(w=>w.small)?tr`Winners, Grand Prix and Small Grand Prix`:tr`Winners of the Grand Prix`}</span><table class="boardlist" aria-label="${tr`Winners`}"><tbody>${list.map(w=>line(w,fl,here.has(w.n))).join('')}</tbody></table>`
}
// On the page of the class, one line.
export function lastHere(c:K.Career,show:Show,k:Class,fl:Flag):string{
 const w=lastYear(c,show,k);if(!w)return ''
 const again=!w.you&&names(c,show).has(w.n)
 return `<p class="seen">${w.you?tr`You won here in ${yearOf(w.s)} with ${w.h}.`:again?tr`${fl(w.t)}${rider(w.n)} won here in ${yearOf(w.s)} and rides again.`:tr`${fl(w.t)}${rider(w.n)} won here in ${yearOf(w.s)}.`}</p>`
}
// In the start list behind the name of whoever won here a year ago.
export function mark(c:K.Career,show:Show,k:Class):(id:number,name:string)=>string{
 const w=onBoard(k)?lastYear(c,show,k):undefined;return (id,name)=>w&&(w.you?!id:!!id&&w.n===name)?`<small class="wonhere">${tr`won here in ${yearOf(w.s)}`}</small>`:''
}
// The evening of a win: the board with the new name on top, and who stood there before.
export function named(c:K.Career,show:Show,fl:Flag):string{
 const y=c.state!,won=has(show)?winners(c,show).filter(w=>w.s===c.season&&w.you):[];if(!won.length||!y.visit?.done.some(d=>d?.place===1))return ''
 const old=winners(c,show).filter(w=>w.s<c.season&&!!w.small===!!won[0].small).slice(0,4)
 return `<span class="tag">${won[0].small?tr`On the board, Small Grand Prix`:tr`On the board, Grand Prix`}</span><table class="boardlist fresh" aria-label="${tr`Winners`}"><tbody>${[won[0],...old].map(w=>line({...w,small:undefined},fl)).join('')}</tbody></table>`
}
// Once, on the page of the rider.
export function ringsLine(c:K.Career):string{const n=rings(c).length;return n?tr`${n} of ${allRings}`:tr`None yet`}
export const ringNames=(c:K.Career)=>rings(c).map(p=>places[p].city)
// On the page of one of the four: who won the last ones.
export function fourLine(c:K.Career,show:Show,fl:Flag):string{
 if(!isFour(show.id))return ''
 const list=lately(c,3).filter(q=>q.won&&!(q.s===c.season&&q.id===show.id));if(!list.length)return ''
 return `<span class="tag">${tr`Last of the four`}</span><table class="boardlist"><tbody>${list.map(q=>`<tr class="${q.won!.you?'you':''}"><td>${yearOf(q.s)}</td><td>${places[showOf(q.s,q.id)!.place].city}</td><td>${fl(q.won!.t)}<b>${rider(q.won!.n)}</b></td><td>${q.won!.h}</td></tr>`).join('')}</tbody></table>`
}
