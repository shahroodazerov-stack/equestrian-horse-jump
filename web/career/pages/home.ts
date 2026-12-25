// The weeks between two shows on the page of the week: three or four entries beside each
// other, and one of them is next. And what is read after a ride against a guest or over
// the line of the next show. The rules are in ../home/weeks.ts.
import {spelt,tr} from '../../../content/text'
import {asks,names} from '../../../content/home-words'
import {tries,type Skill} from '../../../content/exercises'
import {lineTries,told} from '../../../content/home-line'
import {dateOf,dates,places} from '../../../content/season-plan'
import type {Outcome,Duel,Entry,Try,Waits} from '../home/weeks'
import type {Rematch,Went} from '../home/rematch'
import {gapOf,sayTry} from '../home/say'
import type {FactOf} from '../facts'
import type {Session} from '../training'
import {money} from '../../show'
import {metres} from '../../career'
import {btn} from '../../ui'
import {ordinal} from '../../interface/finish-words'

const clean=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;')
const day=[tr`Sunday`,tr`Monday`,tr`Tuesday`,tr`Wednesday`,tr`Thursday`,tr`Friday`,tr`Saturday`],month=[tr`Jan`,tr`Feb`,tr`March`,tr`April`,tr`May`,tr`June`,tr`July`,tr`Aug`,tr`Sept`,tr`Oct`,tr`Nov`,tr`Dec`]
// The days of an entry count from Sunday, those of the calendar from Monday.
export const on=(e:Pick<Entry,'week'|'day'>)=>{const d=dateOf(e.week,e.day-1);return tr`${day[e.day]} ${d.day} ${month[d.month]}`}
export type Strip={list:Entry[],next?:Entry,city:string,days?:string,drill?:Session,k?:Skill,eases?:string,duel?:Duel,says?:string,line?:Waits}
export function strip(q:Strip):string{
 const cell=(e:Entry):[string,string,string]=>{
  if(e.k==='drill'){const f=e.done as FactOf<'drill'>|undefined;return [on(e),names[(f?.what??q.k) as Skill],f?tr`${f.n} of ${tries}`:'']}
  if(e.k==='guest'){const f=e.done as FactOf<'ring'>|undefined;return [on(e),q.duel?clean(q.duel.who.n):tr`A guest`,f?gapOf(f):q.duel&&e===q.next?tr`with ${clean(q.duel.horse)}`:'']}
  if(e.k==='line'){const f=e.done as FactOf<'ring'>|undefined;return [on(e),q.line?tr`${q.city}, fences ${told(q.line.there,q.line.line).name}`:tr`The line for ${q.city}`,f?tr`${f.n} of ${f.of} clear`:'']}
  return [q.days??dates(e.week),spelt(q.city),'']
 }
 const item=(e:Entry)=>{const [when,what,more]=cell(e),html=`<span>${when}</span><b>${what}</b>${more?`<small>${more}</small>`:''}`;return e===q.next?`<li class="on"><button data-act="c-home">${html}</button></li>`:`<li${e.done?' class="did"':''}>${html}</li>`}
 return `<div class="weeksathome"><ol aria-label="${tr`Until the next show`}">${q.list.map(item).join('')}</ol>${about(q)}</div>`
}
// The name of one of these rides, for the day of a horse in the yard.
export const ridden=(e:Entry,q:{k?:Skill,guest?:string,city?:string}):string=>e.k==='drill'?q.k?names[q.k]:'':e.k==='guest'?q.guest?clean(q.guest):tr`A guest`:q.city?tr`The line for ${q.city}`:''
// One line about the one that is next, and no more.
function about(q:Strip):string{
 const k=q.next?.k,say=k==='drill'&&q.drill?tr`${q.drill.why}.`
  :k==='guest'&&q.duel?[tr`One jump-off, ${q.duel.course.g.filter(g=>g.k).length} fences at ${metres(tallOf(q.duel.course))}.`,q.duel.sum?tr`The loser pays the entry in ${q.city}, ${money(q.duel.sum)}.`:tr`The loser puts the poles away.`].join(' ')
  :k==='line'&&q.line?tr`${high(told(q.line.there,q.line.line).strides)}. ${lineTries} times at ${metres(tallOf(q.line.course))}.`:''
 // What the guest or the trainer says stands under it, in the voice of the page and not in small print.
 const [who,word]=k==='guest'&&q.duel&&q.says?[q.duel.who.n.split(' ')[0],q.says]:k==='drill'&&q.drill&&q.eases?['Hanneke',asks(q.drill.need,q.eases)]:[]
 return say?`<p>${clean(say)}</p>${word?`<p class="guest"><b>${clean(who!)}</b> ${clean(word)}</p>`:''}`:''
}
const high=(s:string)=>s[0].toUpperCase()+s.slice(1)
const tallOf=(c:{g:{h:number}[]})=>Math.round(Math.max(...c.g.map(g=>g.h))*100)

type Page={title:string,wide:boolean,facts:string,body:string,voice:string,actions:string}
const more=(o:Outcome)=>o.sum?tr`Once more for ${money(o.sum)}`:tr`Once more`
const back=()=>btn('c-tab0',tr`Back to the week`,'primary')
type Line={place:number,name:string,team:string,horse:string,r:[number,number],you:boolean}
const two=(rows:Line[],flag:(team:string)=>string,time:(t:number)=>string)=>`<div class="scroll leaders"><table><thead><tr>${['',tr`Rider`,tr`Horse`,tr`Faults`,tr`Time`].map(t=>`<th>${t}</th>`).join('')}</tr></thead><tbody>${rows.map(q=>`<tr class="${q.you?'me':''}"><td>${q.place}</td><td>${flag(q.team)}${clean(q.name)}</td><td>${clean(q.horse)}</td>${q.r[0]>=99?`<td>${tr`El.`}</td><td></td>`:`<td>${q.r[0]}</td><td>${time(q.r[1])}</td>`}</tr>`).join('')}</tbody></table></div>`
// After a rematch: how far apart, what that round would have been in the class, and the way
// to the next one in front. Nothing here is a result, so nothing is paid and nobody speaks.
const short=(name:string)=>name.split(' ').slice(1).join(' ')||name
export function rematchEnd(r:Rematch,o:Went,next:Rematch|undefined,i:number,me:{name:string,team:string},flag:(team:string)=>string,time:(t:number)=>string,onto:string):Page{
 const rows:Line[]=[{place:o.won===0?2:1,name:me.name,team:me.team,horse:r.h.name,r:o.mine,you:true},{place:o.won===1?2:1,name:r.who.name,team:r.who.team,horse:r.who.horse,r:o.theirs,you:false}];rows.sort((a,b)=>a.place-b.place)
 const says=o.through?tr`That round goes to the jump-off.`:o.won===1&&!next?tr`Nobody in ${r.city} was in front of that round.`:o.won===1&&o.place?tr`That round is worth ${ordinal(o.place)} place.`:o.best?tr`Your best against ${clean(short(r.who.name))}: ${o.best[0]?o.best[0]+' / ':''}${time(o.best[1])}.`:''
 const go=(q:Rematch,first:boolean)=>btn('c-beside'+i,q.who.id===r.who.id?tr`Once more`:tr`Now ${clean(short(q.who.name))}, ${mark(q,time)}`,first?'primary':'secondary')
 return {title:gapOf(o),wide:false,facts:'',voice:says?`<p class="says">${says}</p>`:'',body:two(rows,flag,time),actions:next?go(next,true)+btn('c-back',onto,'secondary'):btn('c-back',onto,'primary')}
}
const mark=(r:Rematch,time:(t:number)=>string)=>(r.who.faults?r.who.faults+' / ':'')+time(r.who.time)
// On the pages after a class.
export const rematchButton=(r:Rematch|undefined,i:number,time:(t:number)=>string)=>r?btn('c-beside'+i,tr`Again beside ${clean(short(r.who.name))}, ${mark(r,time)}`,'secondary'):''
// The table of two is read by the board after the round, too (web/interface/finish.ts).
export function duelEnd(d:Duel,o:Outcome,me:{name:string,team:string},flag:(team:string)=>string,time:(t:number)=>string,says=''):Page{
 const rows=[{place:o.won===0?2:1,name:me.name,team:me.team,horse:d.h.name,r:o.mine,you:true},{place:o.won===1?2:1,name:d.who.n,team:d.who.t,horse:d.horse,r:o.theirs,you:false}].sort((a,b)=>a.place-b.place)
 const paid=d.sum&&o.won!==2?o.won?tr`${clean(d.who.n)} pays your entry in ${d.city}, ${money(d.sum)}.`:tr`You pay the entry of ${clean(d.who.n)}, ${money(d.sum)}.`:!d.sum&&o.won!==2?o.won?tr`${clean(d.who.n)} puts the poles away.`:tr`You put the poles away.`:''
 return {title:gapOf(o),wide:false,facts:'',voice:`${paid?`<p class="says">${paid}</p>`:''}${says?`<div class="talk"><div><h4>${clean(d.who.n)}</h4><p class="says">${clean(says)}</p></div></div>`:''}`,
  body:two(rows,flag,time),
  // Whoever lost wants the other button first.
  actions:!o.again?back():o.won===1?back()+btn('c-homeagain',more(o),'secondary'):btn('c-homeagain',more(o),'primary')+btn('c-tab0',tr`Back to the week`,'secondary')}
}
export function lineEnd(w:Waits,list:Try[]):Page{
 const n=list.filter(t=>t.right).length,at=told(w.there,w.line)
 return {title:tr`${n} of ${lineTries} clear`,wide:false,facts:'',voice:`<ol class="linetries">${list.map(t=>`<li><b>${t.n}</b>${sayTry(t)}</li>`).join('')}</ol><p>${tr`${places[w.show.place].city}: fences ${at.name}, ${metres(tallOf(w.there))}`}</p>`,body:'',actions:back()}
}
// At the show, beside the plan of the course.
export const lineKnown=(q:{name:string,n:number,of:number})=>`<dl class="ridefor wishes"><div><dt>${tr`At home`}</dt><dd>${tr`Fences ${q.name}: ${q.n} of ${q.of} clear`}</dd></div></dl>`
// Beside the head to head at the shows, on the page of a rider.
export const homeMet=(you:number,they:number)=>`<div class="fig"><span>${tr`At home`}</span><b>${you} : ${they}</b></div>`
