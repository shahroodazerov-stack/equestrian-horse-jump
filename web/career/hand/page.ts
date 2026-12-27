// The habits of a horse on its own page: four lines with two ends, a bar to where it is
// today and a mark where it was when you bought it. Above them stands what you do
// that teaches the strongest of them, which ride at home takes a bad one back, and what
// all of it does to the price.
import {tr} from '../../../content/text'
import {homeRide,type Skill} from '../../../content/exercises'
import {ends,taught} from '../../../content/season-hand'
import type {Horse} from '../../career'
import {lines} from '../recall/words'
import {heard} from '../recall/rules'
import {measured} from '../riding'
import {eases,habits,pricedBy,traits} from './habit'

// The number of its tab, next to the years of the book.
export const handTab=99
const at=(z:number)=>(50+50*z).toFixed(1)+'%'
export function handPart(q:Horse):string{
 const h=q.hand;if(!h)return ''
 const minds=measured>=heard?lines(q.recall,q.name):''
 const list=traits(h),top=list[0],bad=list.find(t=>t.k==='pace'?Math.abs(t.z)>.5:t.z<0),cure=bad&&(Object.keys(eases) as Skill[]).find(k=>eases[k]===bad.k&&(bad.k!=='pace'||(k==='calm')===(bad.z>0)))
 const much=Math.round(100*(pricedBy(h)-1)),rows=habits.map(k=>{
  const z=h[k],on=Math.abs(z)<.35?-1:z>0?1:0,was=h.came?.[habits.indexOf(k)]
  return `<div><span${on===0?' class="is"':''}>${ends[k][0]}</span><i class="between">${was===undefined?'':`<u style="left:${at(was)}"></u>`}<b style="left:${at(Math.min(0,z))};right:${at(-Math.max(0,z))}"></b></i><span${on===1?' class="is"':''}>${ends[k][1]}</span></div>`}).join('')
 const says=[top?taught[top.k][top.z>0?1:0]:tr`Nothing has settled yet. It takes about ten rounds.`,bad&&bad!==top?taught[bad.k][bad.z>0?1:0]:'',cure?tr`At home: ${homeRide(cure).name}.`:'',much?much>0?tr`Adds ${much} % to the price.`:tr`Takes ${-much} % off the price.`:''].filter(Boolean)
 return `<div class="full habits"><p>${says.join(' ')}</p><section>${rows}</section>${minds?`<p>${minds}</p>`:''}</div>`
}
