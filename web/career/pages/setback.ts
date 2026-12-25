// After something went wrong, and when the account is empty: what happened, in
// the words of whoever said it, and under it everything that can be done from
// here. A line without a button is there to be read. Nothing has to be pressed
// to wait.
import {tr} from '../../../content/text'
import {places,showOf} from '../../../content/season-plan'
import {wayName,wayText} from '../../../content/season-ledger'
import {tongue} from '../../../content/season-weekend'
import * as K from '../../career'
import {money} from '../../show'
import {btn} from '../../ui'
import type {Setback,Step} from '../setback'

const line=(name:string,text:string,go:string)=>`<li><div><b>${name}</b><p>${text}</p></div>${go}</li>`
// `sure` is the button that was pressed once and asks again. `known` is a show the page leads
// to anyway: waiting for that one needs no line of its own.
export function wayOn(c:K.Career,s:Setback|undefined,sure:string,poorToo=true,known=''):string{
 const y=c.state!,l=tongue(),named=(id?:number)=>y.horses.find(h=>h.id===id)?.name??''
 const go=(q:Step,i:number)=>{
  if(q.way)return btn('c-step'+i,tr`Take it`,'secondary')
  if(q.k==='treat')return c.cash>=q.n!?btn('c-step'+i,sure==='step'+i?tr`Pay ${money(q.n!)}?`:tr`Pay ${money(q.n!)}`,'secondary'):`<small>${tr`Too dear`}</small>`
  if(q.k==='sell')return btn('c-step'+i,sure==='step'+i?tr`Sell for ${money(q.n!)}?`:tr`Sell`,'link')
  if(q.k==='market')return btn('c-step'+i,tr`To the market`,'secondary')
  if(q.show)return btn('c-show'+q.show,tr`To ${places[showOf(c.season,q.show)!.place].city}`,'link')
  return ''
 }
 const ways=s?.steps.map((q,i)=>known&&q.k==='wait'&&q.show===known?'':line(q.name,q.say,go(q,i))).join('')
 // The ways of somebody without money. A horse on loan stands in the list above.
 const poor=(poorToo?K.ways(c):[]).map((w,i)=>({w,i})).filter(({w})=>w.k!=='loan'&&!(w.k==='sale'&&s?.steps.some(q=>q.k==='sell'&&q.h===w.h)))
 const money_=poor.length?`<section class="wayon"><span class="tag">${c.cash<0?tr`${money(-c.cash)} owed`:tr`${money(c.cash)} on the account`}</span><ul>${poor.map(({w,i})=>line(wayName[w.k][l],wayText(w.k,w.n,named(w.h),l,w.i===undefined?'':y.market[w.i].name),y.dealer&&w.k==='dealer'?`<small>${tr`Agreed for this week`}</small>`:btn('c-way'+i,sure==='way'+i?tr`Sure?`:tr`Do it`,'secondary'))).join('')}</ul></section>`:''
 return (s?`<section class="wayon"><div class="what">${s.what.map(t=>`<p class="says">${t}</p>`).join('')}</div>${ways?`<span class="tag">${tr`From here`}</span><ul>${ways}</ul>`:''}</section>`:'')+money_
}
// The same on the report of the round, short: what happened and the first way on.
export const wentWrong=(s:Setback|undefined)=>s?`<div class="wayon short">${s.what.map(t=>`<p class="says">${t}</p>`).join('')}${s.steps[0]?`<p>${s.steps[0].say}</p>`:''}</div>`:''
