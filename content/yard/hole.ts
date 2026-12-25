// The height of a horse at home, in words: on the slate, in the years and in the line at
// the box after a ride.
import {tr} from '../text'
import {dateOf} from '../season-plan'
import {seasonOf,weekOf,type Moment} from '../../web/yard/life'
import type {Tall} from '../../web/yard/hole'
export const metres=(cm:number)=>(cm/100).toFixed(2)+'\u00a0m'
const months=()=>[tr`January`,tr`February`,tr`March`,tr`April`,tr`May`,tr`June`,tr`July`,tr`August`,tr`September`,tr`October`,tr`November`,tr`December`]
const monthOf=(at:Moment)=>dateOf(weekOf(at)).month
export const atHome=(cm:number)=>tr`${metres(cm)} at home`
// "1.35 m at home, 5 cm more than in March". Within a month it is the date that says it.
export function newHeight([cm,at,before,then]:Tall):string{
 const more=cm-before;if(!before||more<=0)return atHome(cm)
 const [a,b]=[monthOf(then),monthOf(at)],year=seasonOf(at)-seasonOf(then)
 return year>1||year===1&&a<=b?tr`${atHome(cm)}, ${more} cm more than last year`:a!==b?tr`${atHome(cm)}, ${more} cm more than in ${months()[a]}`:tr`${atHome(cm)}, ${more} cm more than on ${dateOf(weekOf(then)).day} ${months()[a]}`
}
