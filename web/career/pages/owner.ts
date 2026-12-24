// An owner on the telephone, on the page of the week: whose horse, what it can do, what
// is wrong with it, what is wanted and by when. And the day on which a horse is sold
// that you have shown. The rules are in ../owners.ts, the words in
// content/season-owners.ts.
import {say,tr} from '../../../content/text'
import type {Shown} from '../owners'
import * as K from '../../career'
import {money} from '../../show'
import {btn} from '../../ui'

const clean=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;')
// The figures of a horse stand above the words, as on its own page.
const fig=(k:string,v:string)=>`<div class="fig"><span>${k}</span><b>${v}</b></div>`
const row=(k:string,v:string,more='')=>`<div><dt>${k}</dt><dd>${clean(v)}${more?`<small>${clean(more)}</small>`:''}</dd></div>`
export function callBox(q:Shown|undefined,cash:number,head:(look:number)=>string):string{
 if(!q)return ''
 const h=q.horse,name=clean(h.name)
 if('sale' in q)return `<div class="session owner"><h3>${clean(q.who)}</h3><p>${clean(q.sale)}</p><div class="inline">${cash>=q.sum?btn('c-call1',tr`Buy ${name}`,'secondary'):`<p class="muted">${tr`Too dear for the account today.`}</p>`}${btn('c-call0',tr`Let ${h.sex?tr`him`:tr`her`} go`,'link')}</div></div>`
 return `<div class="session owner"><h3>${tr`${clean(q.who)} has a horse for you`}</h3><p class="muted">${clean(q.from[0].toUpperCase()+q.from.slice(1))}. ${clean(q.seen)}</p>
 <div class="horse">${head(h.look)}<div class="who"><h3>${name}</h3><small>${tr`${h.age} years, ${say(K.sexes[h.sex])}`}</small></div><div class="figs">${fig(tr`Ready for`,K.metres(h.grade))}${fig(tr`Outlook`,K.outlook(h))}</div></div>
 <dl class="ridefor wishes">${row(tr`Good`,q.good.join('. '))}${row(tr`Not good`,q.bad)}${row(tr`Wanted`,q.wants,q.brings+'. '+q.loses+'.')}${row(tr`Money`,q.pays)}</dl>
 <div class="inline">${btn('c-call1',tr`Take ${name}`,'secondary')}${btn('c-call0',tr`No`,'link')}<small class="muted">${tr`Answer by week ${q.until}`}</small></div></div>`
}
