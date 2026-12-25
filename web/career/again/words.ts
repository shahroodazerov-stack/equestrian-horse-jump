// What is said about a horse that was yours: before the class in which you meet it, and after it.
import {counted,tr} from '../../../content/text'
import {monthOf} from '../../../content/season-plan'
import type {Class,Row} from '../../contest'
import {standings} from '../../contest'
import type {State} from '../../career'
import {traits,type Habit} from '../hand/habit'
import {ridden,type Old} from './rules'

// Stamps count weeks, 52 to the season.
export const monthSold=(g:Old)=>monthOf(g.away.at%52||52)
// The strongest thing it has from you, in one sentence.
const habit:Record<Habit,[bad:()=>string,good:()=>string]>={
 pace:[()=>tr`You taught this horse to wait for the leg.`,()=>tr`You taught this horse to hurry.`],
 leg:[()=>tr`It stopped listening to the leg with you.`,()=>tr`It learned to answer a light leg with you.`],
 hand:[()=>tr`It learned to lean on the reins with you.`,()=>tr`It learned to carry itself with you.`],
 turn:[()=>tr`It learned to fall out in the turns with you.`,()=>tr`It learned to stay upright in the turns with you.`]}
export const learned=(g:Old)=>{const t=traits(g.hand)[0];return t?habit[t.k][t.z<0?0:1]():''}
const nameOf=(y:State,g:Old)=>y.world.riders.find(q=>q.id===g.away.to)?.n??''
const found=(y:State,rows:readonly Row[])=>{for(const q of rows){const g=ridden(y,q.id,q.h);if(g)return g}}
// Once at a show, before the first class you are both in.
export function before(y:State,rows:readonly Row[],show:{place:string,week:number},season:number):string{
 const g=found(y,rows),m=g?.away.met;if(!g||m&&m.p===show.place&&m.w===show.week&&m.s===season)return ''
 const [you,they]=g.away.lot,who=nameOf(y,g)
 if(!m)return [tr`${who} rides ${g.name} here, the horse you sold in ${monthSold(g)}.`,learned(g)].filter(Boolean).join(' ')
 return [tr`${who} is here again with ${g.name}, your old horse.`,you+they===0?'':you===they?tr`Level so far, ${you} each.`:you>they?tr`You lead ${you} to ${they}.`:tr`They lead ${they} to ${you}.`].filter(Boolean).join(' ')
}
export function after(y:State,cls:Class,rows:readonly Row[]):string{
 const g=found(y,rows);if(!g)return ''
 const board=standings(cls,[...rows]),his=board.find(b=>b.row.id===g.away.to&&b.row.h===g.name)?.place??0,mine=board.find(b=>!b.row.id)?.place??0,far=Math.abs(his-mine),who=nameOf(y,g);if(!his&&!mine)return ''
 return his===1&&mine!==1?tr`${who} won it with ${g.name}, the horse you sold in ${monthSold(g)}.`:!mine?tr`${who} got round with ${g.name}, your old horse, and you did not.`:!his?tr`${who} did not get round with ${g.name}, your old horse.`:!far?tr`You share the place with ${who} and ${g.name}, your old horse.`:
  his<mine?tr`${who} was ${counted(far,'place')} in front of you with ${g.name}, your old horse.`:tr`You were ${counted(far,'place')} in front of ${who} and ${g.name}, your old horse.`
}
// Beside its name in every list.
export const mark=(y:State,id:number,h:string)=>ridden(y,id,h)?` <small class="yours">${tr`your old horse`}</small>`:''
