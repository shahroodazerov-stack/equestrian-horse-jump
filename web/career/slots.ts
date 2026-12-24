// What the season builds for the pages: the rider who is nearest to you, what this
// round, this weekend and this season are about in numbers, the one ride of a week at
// home, and what nobody saw coming. Every one of them gives nothing as long as there
// is nothing, and a page that gets nothing shows nothing. There are no stand-ins here.
//
// An object and not single functions, so that a look at a page can hand in its own.
import type {Course} from '../../content/courses'
import type {Career} from '../career'
import type {RideEvent} from '../sim'
import type {Memory} from './facts'

// `gap` in seconds or `faults` yours and theirs, from the last class you both rode.
export type Foe={id:number,name:string,team:string,horse:string,you:number,they:number,last?:{place:string,week:number,won:boolean,gap?:number,faults?:[number,number]},back?:number}
export type Where='home'|'show'|'start'|'evening'
export type Horizon={k:'round'|'weekend'|'season',text:string}
export type Session={course:Course,h:number,title:string,goal:string,why?:string}
export type Sudden={id:string,text:string,answers:readonly {say:string,cost?:string}[]}
export const slots:{
 rival(c:Career):Foe|undefined
 horizons(c:Career,m:Memory,where:Where):readonly Horizon[]
 session(c:Career,m:Memory):Session|undefined
 // What the session brought, in one line, and what it brought is in the career.
 trained(c:Career,m:Memory,q:Session,events:readonly RideEvent[]):string
 sudden(c:Career,m:Memory):Sudden|undefined
 decide(c:Career,m:Memory,q:Sudden,answer:number):string
}={rival:()=>undefined,horizons:()=>[],session:()=>undefined,trained:()=>'',sudden:()=>undefined,decide:()=>''}

// The numbers as a table of two columns, the nearest first.
const clean=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;')
export const lines=(list:readonly Horizon[],name:Record<Horizon['k'],string>)=>list.length?`<dl class="ridefor">${list.map(q=>`<div><dt>${name[q.k]}</dt><dd>${clean(q.text)}</dd></div>`).join('')}</dl>`:''
