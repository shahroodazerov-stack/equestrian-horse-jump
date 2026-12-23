// The show on one sheet, as it hangs at the stable door: the programme of the
// weekend, the order of start with you in the middle of it, how it stands, and
// one sentence about what is just enough. Everything on it comes from weekend().
// The buttons are those of the career, which also leads here with "weekend".
import {counted,say,tr} from '../../content/text'
import {places} from '../../content/season-plan'
import * as K from '../career'
import {on} from '../app/actions'
import {page} from '../app/flow'
import {colours,ordinal,time} from '../app/format'
import {app} from '../app/state'
import {drawn} from '../flags'
import {money} from '../show'
import {btn,panel} from '../ui'
import {weekend,type Need,type Part,type Round,type Standing,type Turn,type Weekend} from './weekend'
import './weekend.css'
export type Helpers={flag(team:string):string,time(t:number):string}
const tall=(cm:number)=>K.metres(cm)
// One sentence each. The first is said large, the others stand below it.
export function needText(n:Need,w:Weekend,time:(t:number)=>string):string{
 const line=w.parts[w.now]
 switch(n.what){
  case 'through':{
   const jump=line&&w.parts[w.now+1]?.round==='Jump-off',so=n.so?tr`${counted(n.so,'rider')} through so far.`:tr`Nobody is through yet.`
   if(!n.faults&&n.time===undefined)return (jump?tr`A clear round takes you into the jump-off.`:tr`A clear round takes you into the next round.`)+' '+so
   return n.time===undefined?tr`${counted(n.faults,'fault')} or fewer, and you ride the next round.`:n.faults?tr`${counted(n.faults,'fault')} in ${time(n.time)}, and you ride the next round.`:tr`Clear in ${time(n.time)}, and you ride the next round.`
  }
  case 'lead':{
   const by=n.by?' '+tr`${n.by.name} leads.`:''
   if(n.time===undefined)return (n.faults?tr`Even with ${counted(n.faults,'fault')} you take the lead.`:tr`Clear, in any time, and you take the lead.`)+by
   return (n.faults?tr`${counted(n.faults,'fault')} and ${time(n.time)} still take the lead.`:tr`Clear in ${time(n.time)} takes the lead.`)+by
  }
  case 'licence':return tr`${counted(n.rounds,'more good round')} at 1.30 m or higher, and you hold the international licence.`
  case 'fit':return tr`${counted(n.rounds,'more good round')}, and ${n.horse} is ready for ${tall(n.tall)}.`
  case 'money':return tr`The entry costs ${money(n.short)} more than you have.`
 }
}
const outOf=(r:Round)=>r.out==='retired'?tr`Retired`:tr`Eliminated`
const result=(r:Round,h:Helpers)=>r.out?`<span class="wide">${outOf(r)}</span>`:`<span>${r.faults}</span><span>${h.time(r.time)}</span>`
// A place is only said for the round that decided it: before a jump-off half the
// field stands first.
const mineOf=(p:Part)=>{const m=p.mine!;return m.out?outOf(m):p.prize!==undefined&&m.place?ordinal(m.place):m.faults?counted(+m.faults.toFixed(1),'fault'):tr`Clear`}
const short=[tr`Wed`,tr`Thu`,tr`Fri`,tr`Sat`,tr`Sun`]
function programme(w:Weekend){
 let day=-1
 const line=(p:Part,i:number)=>{
  const title=p.stage?say(p.round):say(p.name),small=p.stage?'':p.state==='shut'?p.why:[p.tall?tall(p.tall):'',p.purse?money(p.purse):''].filter(Boolean).join(', '),date=p.day===day?'':(day=p.day,short[p.day])
  const end=p.mine?`<b>${mineOf(p)}</b>${p.prize?`<small>${money(p.prize)}</small>`:''}`:p.state==='now'?`<b>${w.entered?tr`Now`:tr`Next`}</b>`:p.state==='left'?`<small>${tr`Not ridden`}</small>`:p.state==='missed'?`<small>${tr`Without you`}</small>`:''
  const open=p.mine&&p.prize!==undefined,tag=open?'button':'div'
  return `<${tag}${open?` data-act="c-sheet${p.at}"`:''} class="round ${p.state}${p.big&&!p.stage?' big':''}"${i===w.now?' aria-current="step"':''}><i>${date}</i><span><b>${title}</b>${small?`<small>${small}</small>`:''}</span><span class="end">${end}</span></${tag}>`
 }
 return `<section class="programme"><h3>${tr`Programme`}</h3>${w.parts.map(line).join('')}</section>`
}
// Four before you and two behind, or as many of them as there are.
export function around(at:number,of:number,before=4,after=2){
 const size=Math.min(of,before+after+1),from=Math.max(0,Math.min(of-size,at<0?0:at-before));return [from,from+size] as const
}
function orderOf(w:Weekend,h:Helpers){
 const [a,b]=around(w.at,w.order.length),ahead=w.at
 const row=(q:Turn)=>`<div class="turn${q.me?' me':q.gone?' gone':''}"><i>${w.drawn?q.number:q.rank??''}</i><span>${h.flag(q.team)}${q.name}<small>${q.horse}</small></span>${q.gone?result(q.gone,h):'<span></span><span></span>'}</div>`
 const word=!w.drawn?tr`The order is drawn when you enter. These are the best who are here, by world ranking.`:ahead?tr`You start as number ${w.at+1} of ${w.order.length}.`:tr`You start first of ${w.order.length}.`
 return `<section class="turns"><h3>${w.drawn?tr`Order of start`:tr`Riders`}</h3><p>${word}</p>${w.order.slice(a,b).map(row).join('')}</section>`
}
function tableOf(w:Weekend,h:Helpers){
 const t=w.table;if(!t)return ''
 const p=w.parts[t.part],live=t.part===w.now,me=t.rows.findIndex(q=>q.me),most=me<7?7:6,rows=t.rows.slice(0,most),mine=me>=most?t.rows[me]:undefined
 const wait=new Set(w.order.filter(q=>!q.gone).map(q=>q.id)),later=(q:Standing)=>live&&!!p.stage&&wait.has(q.id)
 // Who comes back is on the list with the round before, but has no time yet.
 const row=(q:Standing)=>{const r=q.rounds.at(-1);return `<div class="turn${q.me?' me':''}"><i>${q.place||''}</i><span>${h.flag(q.team)}${q.name}<small>${q.horse}</small></span>${later(q)?`<span class="wide">${tr`to come`}</span>`:r?result(r,h):'<span></span><span></span>'}</div>`}
 return `<section class="turns stands"><h3>${live?tr`So far`:tr`Result`}</h3><p>${[say(p?.name??''),live&&p?.round?say(p.round).toLowerCase():''].filter(Boolean).join(', ')}</p>${rows.map(row).join('')}${mine?row(mine):''}</section>`
}
export function weekendSheet(w:Weekend,h:Helpers):string{
 const [first,...rest]=w.needs.map(n=>needText(n,w,h.time)),over=w.over?w.won?tr`${money(w.won)} in prize money. The horses travel home on Monday.`:tr`The show is over. The horses travel home on Monday.`:''
 const lead=over||first||'',more=over?[]:rest
 return `<div class="weekend paper"><header><h2>${places[w.show.place].name}</h2>${lead?`<blockquote>${lead}</blockquote>`:''}${more.map(t=>`<p>${t}</p>`).join('')}</header>${programme(w)}${orderOf(w,h)}${tableOf(w,h)}</div>`
}
const flag=(team:string)=>drawn(team)?`<img class="fl" alt="${team}" src="${colours(team)}">`:`<span class="fl code">${team}</span>`
on('weekend',()=>{
 const c=app.disk.career,w=c&&weekend(c);if(!w)return
 const at=places[w.show.place]
 page('career','c-show')
 panel(w.city,'',`<div>${weekendSheet(w,{flag,time:t=>time(t)})}</div>`,w.entered?btn('c-ride',tr`Ride`,'primary'):btn('c-show',tr`Back to the show`,'primary'),true,tr`Back`,at.land?'land-'+at.land:String(at.site),'career show')
})
