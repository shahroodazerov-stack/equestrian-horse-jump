// Monday at the box: the one thing to do first, with its number, and the line about
// the show on the slate.
import {counted,say,tr} from '../text'
import {leg} from './diary'
import type {First,Line} from '../../web/yard/monday'

const upper=(t:string)=>t.charAt(0).toUpperCase()+t.slice(1)
const kinds:Record<string,()=>string>={upright:()=>tr`uprights`,oxer:()=>tr`oxers`,water:()=>tr`water`,combination:()=>tr`combinations`,timber:()=>tr`timber`,brush:()=>tr`brush`,bank:()=>tr`banks`,ford:()=>tr`water`}
export const fenceName=(k:string)=>kinds[k]?.()??say(k)
export const first=(q:First)=>q.do==='leg'?tr`Check ${leg(q.leg)}`:q.do==='field'?tr`Field, ${q.days} days`:q.stops?tr`Course on Wednesday: ${counted(q.stops,'stop')} at ${fenceName(q.kind)}`:tr`Grid on Tuesday: ${counted(q.rails,'rail')} at ${fenceName(q.kind)}`
const skills:Record<string,()=>string>={oxer:()=>tr`Train oxers`,double:()=>tr`Train doubles`,late:()=>tr`Train the last line`,water:()=>tr`Train water`,turn:()=>tr`Train turns`,calm:()=>tr`Train rhythm`,line:()=>tr`Train lines`,distance:()=>tr`Train distances`}
export const train=(skill:string)=>skills[skill]?.()??tr`Train at home`
export const nth=(n:number)=>n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]??'th')
// The town stands in front of it, like the other words of the slate.
export const slate=(q:Line):[label:string,text:string]=>[q.town,upper([[q.place?nth(q.place):q.out>1?tr`retired`:q.out?tr`eliminated`:'',q.rounds.join('/')].filter(Boolean).join(', '),q.ate?'':tr`left oats`].filter(Boolean).map(upper).join('. ')+'.')]
