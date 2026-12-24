// The first class of a show, straight from the last lesson: one page before it,
// the line on the ground, and what comes after it.
import {tr} from '../../content/text'
import {on} from '../app/actions'
import {pick} from '../app/pages/brief'
import {notify} from '../app/ride/hud'
import {onRide} from '../app/ride/listen'
import {app} from '../app/state'
import type {Run} from '../run'
import {atShow,clears,enough,firstClass,isFirstClass,lineLies,neverAtShow} from './first-class'
export const firstOffer=()=>neverAtShow(app.disk)
export function toFirstClass(){app.grandPrix=undefined;pick(firstClass(),'home')}
on('first-class',()=>toFirstClass())
// Asked once for each ride, because the picture asks sixty times a second.
let asked:Run|undefined,lies=false
export const lineInRing=()=>{if(app.run!==asked){asked=app.run;lies=lineLies(app.course,app.disk,app.cfg)}return lies}
// How many courses he had ridden clear when this round began.
let had=0
onRide({begin(run){
 had=clears(app.disk)
 if(isFirstClass(run.course)&&!run.from&&neverAtShow(app.disk))notify(tr`The line lies in the ring until you have ridden three courses clear.`,4)
}})
// For the report, once for each new course: how many are still missing.
export function lineWords(clear:boolean):string{
 if(!clear||!atShow(app.course)||!app.cfg.cues||app.cfg.help>1)return ''
 const n=clears(app.disk)
 return n<=had||n>enough?'':n===1?tr`Your first clear course at a show. After two more the line leaves the ring.`:n===2?tr`Two courses clear. After one more the line leaves the ring.`:tr`Three courses clear. From now on you find the way yourself.`
}
