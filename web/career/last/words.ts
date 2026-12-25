// The words around the last show of a horse: what somebody at home says about it, what
// the pages say, and what is read out in the ring. Numbers, names and places. The facts
// come from when.ts.
import {say,tr} from '../../../content/text'
import {levels,places} from '../../../content/season-plan'
import {kinds} from '../../contest'
import * as K from '../../career'
import type {Best,Deeds,Seen,Stage,Word} from './when'

type Sexed={sex:number,name:string}
const she=(h:Sexed)=>h.sex?tr`he`:tr`she`,She=(h:Sexed)=>h.sex?tr`He`:tr`She`,her=(h:Sexed)=>h.sex?tr`him`:tr`her`
const ordinal=(n:number)=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]??'th')
const times=(n:number,one:string,more:string)=>n===1?one:more

// --- At home --------------------------------------------------------------------------
function seen(h:K.Horse,q:Seen):string{
 const n=h.name
 switch(q.k){
  case 'clear':return tr`Ja. ${n} was clear in ${q.a} of ${q.of} first rounds this last year. The year before it was ${q.b} of ${q.was}. ${She(h)} is ${h.age}.`
  case 'late':return tr`Of the last ${q.of} rails with ${n}, ${q.n} came down at fence eight or later. ${She(h)} is ${h.age} and gets tired.`
  case 'time':return tr`${n} had time faults in ${q.n} of ${q.of} rounds this last year. The year before in ${q.was}. ${She(h)} is ${h.age}.`
  case 'rest':return tr`A week in the field gives ${n} ${q.now} points of freshness back. At ${q.age} it was ${q.then}.`
  case 'leg':return tr`${q.weeks} weeks with that leg, and ${n} is sound again. I still feel it every morning.`
  case 'end':return tr`${n} is ${q.age}. After this season ${she(h)} stays in the field.`
 }
}
export const wordLines=(q:Word):string[]=>[seen(q.h,q.seen),q.seen.k==='end'?tr`If you want people to see ${her(q.h)} once more, pick the show now.`:tr`You could stop with ${her(q.h)} at a show. You pick which one.`]
export const answers=(h:Sexed)=>[tr`Choose the last show`,tr`${She(h)} goes on`]

// --- On the pages ----------------------------------------------------------------------
export const head=()=>tr`Last show`
export const about=(h:Sexed)=>tr`${She(h)} starts there like anywhere else. After the last class the ring belongs to the two of you, and then ${she(h)} goes home to the field.`
export const pick=()=>tr`Choose the last show`
export const back=(h:Sexed)=>tr`${She(h)} goes on`
export const none=()=>tr`No show of the plan is open to this horse at the moment.`
export const stageLine=(q:Stage,season:number)=>[q.season===season?tr`Week ${q.week}`:tr`Next season, week ${q.week}`,q.level?tr`${levels[q.level]} show`:tr`National show`,q.wins?`${q.wins} ${times(q.wins,tr`win here`,tr`wins here`)}`:q.starts?`${q.starts} ${times(q.starts,tr`start here`,tr`starts here`)}`:''].filter(Boolean).join(', ')
export const setLine=(h:Sexed,place:string,week:number,later:boolean)=>later?tr`${places[place].city}, next season, week ${week}`:tr`${places[place].city}, week ${week}`
export const planned=(h:Sexed)=>tr`The last show of ${h.name}.`
// One line before the ride, on the page and from the announcer.
export const before=(h:Sexed,d:Pick<Deeds,'shows'|'wins'>,final:boolean)=>(final?tr`The last class of ${h.name}.`:tr`The last show of ${h.name}.`)+' '+(d.wins?tr`${d.shows} shows together, ${d.wins} ${times(d.wins,tr`win`,tr`wins`)}.`:tr`${d.shows} shows together.`)
export const paid=(h:Sexed,sum:string)=>tr`The show paid ${sum} for the farewell of ${h.name}.`


// A horse that had its last show, on the page of the seasons.
export const boardLine=(rides:number,wins:number,place:string,s?:readonly [number,number])=>[s?s[0]<s[1]?tr`Seasons ${s[0]} to ${s[1]}.`:tr`Season ${s[1]}.`:'',tr`${rides} ${times(rides,tr`round`,tr`rounds`)}, ${wins} ${times(wins,tr`win`,tr`wins`)}. The last show was ${places[place].city}.`].filter(Boolean).join(' ')

// --- In the ring ------------------------------------------------------------------------
const classOf=(b:Best)=>b.kind==='grandprix'?tr`Grand Prix of ${places[b.place].city}`:`${say(kinds[b.kind])}, ${places[b.place].city}`
export const together=(d:Deeds,h:Sexed,rider:string):[string,string]=>[`${d.shows} ${times(d.shows,tr`show`,tr`shows`)}`,d.seasons>1?tr`${rider} and ${h.name}, ${d.seasons} seasons. The first show was ${places[d.first.place].city}.`:tr`${rider} and ${h.name}. The first show was ${places[d.first.place].city}.`]
export const rounds=(d:Deeds):[string,string]=>d.wins?[`${d.wins} ${times(d.wins,tr`win`,tr`wins`)}`,tr`${d.starts} classes, ${d.clear} clear first rounds.`]:[`${d.clear} ${times(d.clear,tr`clear round`,tr`clear rounds`)}`,tr`In ${d.starts} classes.`]
export const biggest=(d:Deeds):[string,string]|undefined=>{const b=d.best;return b&&[classOf(b),b.n===1?tr`The biggest win. ${K.metres(b.tall)}, season ${b.season}.`:tr`The best result. ${ordinal(b.n)}, ${K.metres(b.tall)}, season ${b.season}.`]}
