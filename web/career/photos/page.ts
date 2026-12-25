// The prints on Monday and the pictures of a horse, as pages. What is offered and what it
// costs stands in sale.ts.
import {tr,say} from '../../../content/text'
import {places} from '../../../content/season-plan'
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
const shot=(p:Print)=>`<img class="shot" alt="${caption(p.shot)}" src="${urlOf(p)}" width="960" height="640">`
// What had never been before stands in front of what one sees.
const line=(p:Print)=>p.first?`<b class="first">${firstText(p.first)}</b>${caption(p.shot)}`:caption(p.shot)
export function monday(c:K.Career,m:Memory):string{
 const list=offered(c,m);if(!list.length)return ''
 const n=price(list[0].level),can=c.cash>=n
 return `<div class="prints"><h3>${tr`Pictures, ${places[list[0].place].city}`}<small>${can?tr`one to keep, ${money(n)}`:tr`${money(n)} for one, not enough in the account`}</small></h3><div class="lot">${list.map(p=>`<${can?`button data-act="c-print${p.id}" aria-label="${p.first?firstText(p.first)+'. ':''}${tr`${caption(p.shot)}. Keep for ${money(n)}`}"`:'div'}>${shot(p)}<span>${line(p)}</span></${can?'button':'div'}>`).join('')}</div></div>`
}
const classOf=(p:Print)=>`${say(p.name)}${p.tall?' '+K.metres(p.tall):''}`
// Every picture of one horse in the order of time. The one that is open is the page, from
// edge to edge, and the others stand in a row along the lower edge.
export const opened=(c:K.Career,horse:number,open?:string)=>{const list=prints(c,horse);return list.find(p=>p.id===open)??list.at(-1)}
export const ground=(p:Print)=>`<img class="ground" alt="${caption(p.shot)}" src="${urlOf(p)}">`
export const facts=(p:Print)=>`<p class="town" style="--len:${Math.max(4.6,places[p.place].city.length)}">${places[p.place].city}</p><p class="at"><b>${classOf(p)}${p.pos?`, ${tr`${ordinal(p.pos)} of ${p.among??0}`}`:''}</b> ${say(days[p.day])}, ${tr`week ${p.week}, season ${p.season}`}</p><p class="at">${line(p)}</p>`
export function album(c:K.Career,horse:number,at:Print):string{
 const list=prints(c,horse)
 return `<div class="album"><div class="facts" aria-live="polite">${facts(at)}</div>${list.length>1?`<div class="strip" role="group" aria-label="${tr`Pictures`}">${list.map(p=>`<button data-act="c-albumat-${p.id}" aria-pressed="${p===at}"${p===at?' data-first':''}>${shot(p)}<span>${places[p.place].city}</span></button>`).join('')}</div>`:''}</div>`
}
// The horses that have pictures, those that were sold as well: whoever bought the picture
// keeps it.
export const sitters=(c:K.Career)=>[...new Map(prints(c).map(p=>[p.h,p.horse]))]
export const toPictures=(c:K.Career,horse:number)=>{const n=prints(c,horse).length;return n?btn('c-album'+horse,tr`Pictures, ${n}`,'secondary'):''}
// From the page with all horses, so that those who are gone can be found as well.
export const toAll=(c:K.Career)=>{const n=prints(c).length;return n?btn('c-albumof0',tr`Pictures, ${n}`,'secondary'):''}
