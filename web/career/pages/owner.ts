// An owner on the telephone, on the page of the week: whose horse, what it can do, what
// is wrong with it, what is wanted and by when. And the day on which a horse is sold
// that you have shown. The rules are in ../owners.ts, the words in
// content/season-owners.ts.
import {tr} from '../../../content/text'
import type {Shown} from '../owners'
import * as K from '../../career'
import {money} from '../../show'
import {numbers} from '../../interface/season'

const clean=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;')
const stop=(t:string)=>/[.!?]$/.test(t)?t:t+'.'
const row=(k:string,v:string)=>`<p><b>${k}</b>${clean(stop(v))}</p>`
// The answers stand among the choices of the page.
export function callBox(q:Shown|undefined,cash:number):string{
 if(!q)return ''
 const h=q.horse,name=clean(h.name)
 if('sale' in q)return `<div class="owner"><h3>${clean(q.who)}</h3><h2>${name}</h2>${numbers([[tr`Price`,money(q.sum)],[tr`Ready for`,K.metres(h.grade)],[tr`Outlook`,K.outlook(h)]])}<p class="tell">${clean(q.sale)}${cash>=q.sum?'':` ${tr`Too dear for the account today.`}`}</p></div>`
 return `<div class="owner"><h3>${tr`${clean(q.who)} has a horse for you`}</h3><h2>${name}</h2>
 ${numbers([[tr`Age`,String(h.age)],[tr`Ready for`,K.metres(h.grade)],[tr`Outlook`,K.outlook(h)],[tr`Answer by`,tr`Week ${q.until}`]])}
 <div class="terms">${row(tr`Good`,q.good.join('. '))}${row(tr`Not good`,q.bad)}${row(tr`Wanted`,q.wants)}${row(tr`Money`,q.pays)}</div></div>`
}
