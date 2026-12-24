// The prints on Monday and the pictures of a horse, as pages. What is offered and what it
// costs stands in sale.ts.
import {tr,say} from '../../../content/text'
import {dates,places} from '../../../content/season-plan'
import {days} from '../../contest'
import * as K from '../../career'
import {btn} from '../../ui'
import {money} from '../../show'
import type {Memory} from '../facts'
import {caption} from './words'
import {firstText} from './firsts'
import {offered,price} from './sale'
import {prints,urlOf,type Print} from './store'
export {buy} from './sale'
import './photos.css'

const ordinal=(n:number)=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]??'th')
const line=(p:Print)=>`${p.first?`<b class="first">${firstText(p.first)}</b>`:''}${caption(p.shot)}`
const sheet=(p:Print,cls='')=>`<span class="print${cls}"><img alt="${caption(p.shot)}" src="${urlOf(p)}" width="960" height="640"><i>${p.nr}</i></span>`
export function monday(c:K.Career,m:Memory):string{
 const list=offered(c,m);if(!list.length)return ''
 const n=price(list[0].level),can=c.cash>=n
 return `<div class="prints"><span class="tag">${tr`Pictures, ${places[list[0].place].city}`}</span><div class="lot n${list.length}">${list.map(p=>can?`<button data-act="c-print${p.id}" aria-label="${p.first?firstText(p.first)+'. ':''}${tr`${caption(p.shot)}. Keep for ${money(n)}`}">${sheet(p)}<span class="says">${line(p)}</span><b>${tr`Keep, ${money(n)}`}</b></button>`:`<div>${sheet(p)}<span class="says">${line(p)}</span></div>`).join('')}</div></div>`
}
const classOf=(p:Print)=>`${say(p.name)}${p.tall?' '+K.metres(p.tall):''}`
// Every picture of one horse in the order of time. The last one is the large one, and a
// press on another puts it there.
export function album(c:K.Career,horse:number,open?:string):string{
 const list=prints(c,horse);if(!list.length)return `<p>${tr`No pictures yet.`}</p>`
 const at=list.find(p=>p.id===open)??list.at(-1)!
 return `<div class="album"><figure>${sheet(at)}</figure><div class="aside"><p><b>${places[at.place].city}</b></p><p>${dates(at.week)}, ${tr`season ${at.season}`}</p><p>${classOf(at)}, ${say(days[at.day])}${at.pos?`, ${tr`${ordinal(at.pos)} of ${at.among??0}`}`:''}</p><p>${line(at)}</p>
 ${list.length>1?`<div class="strip" role="group" aria-label="${tr`Pictures`}">${list.map(p=>`<button data-act="c-albumat-${p.id}" aria-pressed="${p===at}">${sheet(p)}<small><b>${places[p.place].city}</b> ${tr`season ${p.season}, week ${p.week}`}</small></button>`).join('')}</div>`:''}</div></div>`
}
// The horses that have pictures, those that were sold as well: whoever bought the picture
// keeps it.
export const sitters=(c:K.Career)=>[...new Map(prints(c).map(p=>[p.h,p.horse]))]
export const toPictures=(c:K.Career,horse:number)=>{const n=prints(c,horse).length;return n?btn('c-album'+horse,tr`Pictures, ${n}`,'secondary'):''}
// From the page with all horses, so that those who are gone can be found as well.
export const toAll=(c:K.Career)=>{const n=prints(c).length;return n?btn('c-albumof0',tr`Pictures, ${n}`,'secondary'):''}
