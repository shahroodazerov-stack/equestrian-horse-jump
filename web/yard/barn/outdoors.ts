// What kind of light lies on the field, from the hour, the wet and the week.
// Small and without anything heavy, because the still picture asks for it before
// the field itself is fetched.
import {sets,type Hour} from './hour'
export type Kind='dawn'|'day'|'fair'|'evening'|'dusk'|'grey'|'winter'
const {PI,cos,max,min}=Math
// How much of winter there is: 1 at the turn of the year, 0 from April to October.
export const coldOf=(week:number)=>max(0,min(1,.5+.75*cos(2*PI*(((week%52)+52)%52-3)/52)))
export function kindOf({at,wet}:Hour,week:number,seed=0):Kind{
 const n=((week%52)+52)%52,set=sets(n),rise=25.4-set
 return wet>.3?'grey':at>set+.15?'dusk':at>set-3.6?'evening':at<rise+3.4?'dawn':coldOf(n)>.8?'winter':(week*7+seed)%3?'day':'fair'
}
