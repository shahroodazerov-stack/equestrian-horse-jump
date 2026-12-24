// What the guest says at home, out of what has been between the two of you: how it went here
// the last time, where you met last and who was ahead, how it stands at the shows, and a
// horse of yours that is theirs now. The words are in content/story/en/guest.ts.
//
//   greeting(career,memory,duel)       when they come
//   parting(memory,duel,outcome)       when they go
import {dice} from '../../../content/people'
import {places} from '../../../content/season-plan'
import {comes,goes,type Voice} from '../../../content/story/en/guest'
import type {Career} from '../../career'
import {money} from '../../show'
import {riders,type FactOf,type Memory,type Rider} from '../facts'
import {latest,meetings,trades} from '../memory'
import type {Duel,Outcome} from './weeks'

const temper:Voice[]=['dry','lorry','young']
const castOf=(m:Memory,id:number)=>riders.find((w):w is Rider=>m.ids[w]===id)
// Who it is of the five ways to talk. A neighbour has the same one all their life.
export function voiceOf(m:Memory,id:number):Voice{const w=castOf(m,id);return w==='luana'||w==='valentin'?w:temper[Math.floor(dice('temper',id)()*3)]}
const gap=(n:number)=>Math.abs(n).toFixed(2)+'\u00a0s'
const recent=9
type Slots=Record<string,string|number|undefined>
function pick(list:string[]|undefined,slots:Slots,...seed:(string|number)[]):string{
 // Only what can be filled in, or it would speak of a number that nobody has.
 const able=(list??[]).map(t=>t.replace(/\{(\w+)\}/g,(whole,k:string)=>slots[k]===undefined||slots[k]===''?whole:String(slots[k]))).filter(t=>!/\{/.test(t))
 return able.length?able[Math.floor(dice('says',...seed)()*able.length)]:''
}
export function greeting(c:Career,m:Memory,d:Pick<Duel,'who'|'horse'|'h'|'seed'>):string{
 const now=m.facts.at(-1)?.at??0,id=d.who.id,v=voiceOf(m,id),who=castOf(m,id),last=m.facts.filter((f):f is FactOf<'ring'>=>f.k==='ring'&&f.what==='guest'&&f.who===id).at(-1),met=who&&meetings(m,who).filter(q=>q.ahead).at(-1),[you,they]=c.state!.duels[id]??[0,0]
 const sold=v==='valentin'?latest(trades(m).filter(t=>t.what==='sold'&&t.to==='valentin'&&now-t.at<40&&!!m.horses[t.h])):undefined,by=last?.mine&&last.theirs&&last.mine[0]===last.theirs[0]?gap(last.theirs[1]-last.mine[1]):undefined
 const slots:Slots={horse:d.horse,mine:d.h.name,you,they,gap:by,sold:sold&&m.horses[sold.h].name,sum:last?.sum?money(last.sum):undefined,place:met?places[met.fact.place]?.city:undefined}
 // The latest thing between you is on their mind: the last show if it was after the last
 // time here, and otherwise what happened here.
 const show=met&&now-met.fact.at<recent&&(!last||met.fact.at>last.at)?'show.'+(met.ahead>0?'you':'they'):'',here=last?last.won===1?last.sum?'entry':last.stake==='poles'?'poles':'you':last.won===0?'they':'':'',stand=you+they?you===they?'even':you>they?'lead.you':'lead.they':''
 const r=dice('guest speaks',d.seed)(),order=[...(sold&&r<.6?['sold']:[]),...(show?[show]:[]),...(r<.7&&here&&!show?[here]:[]),stand,here,last||you+they?'':'first']
 for(const k of order){if(!k)continue;const t=pick(k==='poles'||k==='entry'?[...comes[v][k],...comes[v].you]:comes[v][k],slots,d.seed);if(t)return t}
 return ''
}
export function parting(m:Memory,d:Pick<Duel,'who'|'horse'|'h'|'seed'>,o:Outcome):string{
 const v=voiceOf(m,d.who.id),[f,t]=o.mine,[g,u]=o.theirs,by=Math.abs(u-t),even=f===g
 // Whoever lost would like it back, every second time out loud.
 const k=o.again&&o.won===1&&dice('back',d.seed)()<.5?'back':o.out?'out':o.won===2?'tie':even?(o.won?'':'lost.')+(by<.5?'close':o.won?'won':''):o.won?'faults':'lost.faults'
 return pick(goes[v][k==='lost.'?'lost':k],{horse:d.horse,mine:d.h.name,gap:gap(by),f:g},d.seed)
}
