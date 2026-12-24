// What a ride is about, in numbers: the goals of this round, weekend and season, the
// rider who is nearest to you, something nobody saw coming, and the ride of a week at
// home. The rules are in ../horizons.ts, ../rival.ts, ../sudden.ts and ../training.ts.
import {tr} from '../../../content/text'
import {tries} from '../../../content/exercises'
import type {Horizons} from '../horizons'
import type {Rival} from '../rival'
import type {Prospect} from '../prospect'
import type {Sudden} from '../sudden'
import type {Session,Trained} from '../training'
import {btn} from '../../ui'

const clean=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;')
const names={round:tr`Round`,weekend:tr`Weekend`,season:tr`Season`} as const
type K=keyof typeof names
// The nearest first. `only` for a page that has room for one of them.
export function goalLines(q:Horizons,only:readonly K[]=['round','weekend','season']):string{
 const list=only.flatMap(k=>q[k]?[`<div><dt>${names[k]}</dt><dd>${clean(q[k]!.text)}</dd></div>`]:[])
 return list.length?`<dl class="ridefor">${list.join('')}</dl>`:''
}
// What a win and what a clear round would bring today, before anybody has ridden.
export const prospectLines=(q:Prospect,of='')=>q.win.length+q.clear.length?`${of?`<p class="muted">${clean(of)}</p>`:''}<dl class="ridefor prospect">${([[tr`Win`,q.win],[tr`Clear round`,q.clear]] as const).map(([k,l])=>l.length?`<div><dt>${k}</dt><dd>${l.map(clean).join('<br>')}</dd></div>`:'').join('')}</dl>`:''
// Under the word about a round: what was missing to the next place, and where that puts
// you for the weekend.
export const goalNotes=(q:Horizons)=>[q.round,q.weekend].flatMap(g=>g?[`<p class="noteline">${clean(g.text)}</p>`]:[]).join('')
// How the last meeting ended, from your side.
function last(q:Rival):string{
 const l=q.last;if(!l)return ''
 const by=l.gap!==undefined?tr`by ${Math.abs(l.gap).toFixed(2)} s`:l.faults?tr`${l.faults[0]} faults to ${l.faults[1]}`:'',how=by&&(l.gap!==undefined?' ':', ')+by
 return (l.won?tr`${l.place}: you in front`:tr`${l.place}: ${short(q.name)} in front`)+how
}
export function rivalLine(q:Rival|undefined,flag:(team:string)=>string):string{
 if(!q)return ''
 const met=q.you+q.they?tr`You ${q.you}, ${short(q.name)} ${q.they}.`+' ':''
 return `<dl class="ridefor wishes foe"><div><dt>${tr`Rival`}</dt><dd>${flag(q.team)}<b>${clean(q.name)}</b>, ${clean(q.horse)}<small>${clean(q.back?tr`Hurt, back in week ${q.back}`:met+last(q))}</small></dd></div></dl>`
}
const short=(name:string)=>name.split(' ').slice(1).join(' ')||name
export const oddBox=(q:Sudden|undefined)=>q?`<div class="talk odd"><div><p class="says">${clean(q.text)}</p><div class="replies">${q.choices.map((a,i)=>`<button data-act="c-odd${i}">${clean(a.say)}${a.note?`<small> · ${clean(a.note)}</small>`:''}</button>`).join('')}</div></div></div>`:''
export const sessionBox=(q:Session|undefined)=>q?`<div class="session"><h3>${clean(q.why)}</h3><p>${tr`Ride at home: ${clean(q.goal)}`}</p><p class="muted">${clean(q.gives)}</p><div class="inline">${btn('c-session',tr`Ride it`,'secondary')}</div></div>`:''
// How many were right, what the horse has of it, and the one thing that went wrong most.
// The page of the week leaves that thing out, it was read a moment before.
export const sessionEnd=(q:Trained,again=false)=>`<p class="says">${q.done?tr`${q.n} of ${tries}. ${clean(q.gives??'')}`:tr`${q.n} of ${tries}, ${q.need} were asked.`}</p>${q.say&&!again?`<p>${clean(q.say)}</p>`:''}`
