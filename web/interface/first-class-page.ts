// The first class of a show, straight from the last lesson: one page before it,
// the line on the ground, and what comes after it.
import {counted,tr} from '../../content/text'
import {on} from '../app/actions'
import {pick} from '../app/pages/brief'
import {classResult} from '../app/pages/results'
import {notify} from '../app/ride/hud'
import {onRide} from '../app/ride/listen'
import {app} from '../app/state'
import {input} from '../app/input'
import {entryName,spoken} from '../app/format'
import type {Run} from '../run'
import {turnsOf} from './steer-cue'
import {twoRounds} from '../show'
import {atShow,clears,enough,firstClass,firstNight,isFirstClass,isFirstNight,jumpOffOf,lineLies,neverAtShow,nightAids,ofNight} from './first-class'
import {lend} from './ladder-page'
export const firstOffer=()=>neverAtShow(app.disk)
export function toFirstClass(){app.grandPrix=undefined;pick(firstClass(),'home')}
on('first-class',()=>toFirstClass())
// The first night: from the first jump straight into the hall, with the helps of
// the first lesson and the line. They are lent to it and go back with the next other ride.
export const nightWaits=()=>firstOffer()&&!Object.keys(app.disk.best).some(ofNight)&&!app.disk.rides.some(r=>isFirstNight(r.c))
export function toFirstNight(){app.grandPrix=undefined;lend(nightAids,isFirstNight);pick(firstNight(),'home')}
on('first-night',()=>toFirstNight())
// Clear in the first round, and then the game was closed or the menu opened: the class is still
// waiting. The menu leads into the jump-off until something else is ridden.
const open=()=>{const r=app.disk.rides[0];return r&&isFirstNight(r.c)&&twoRounds(r.c)&&r.result.status===1&&!r.result.score?r:undefined}
export const jumpOffWaits=()=>!!open()
export function toJumpOff(){
 const r=open();if(!r)return
 app.course=r.c;app.horse=r.horse;app.outcome=classResult(r.result);lend(nightAids,isFirstNight);pick(jumpOffOf(r.c),'home')
}
on('night-off',()=>toJumpOff())
// What that ride will be, for the ring that is built while the menu is open.
export const nextOff=()=>{const r=open();return r&&{c:jumpOffOf(r.c),horse:r.horse}}
// Asked once for each ride, because the picture asks sixty times a second.
let asked:Run|undefined,lies=false
export const lineInRing=()=>{if(app.run!==asked){asked=app.run;lies=lineLies(app.course,app.disk,app.cfg)}return isFirstNight(app.course)?steers():lies}
// In the first night the horse keeps to the line alone. Whoever takes the steering sees it.
let took=-Infinity
const steers=()=>{const now=performance.now();if(input.steering)took=now;return now-took<3000}
// How many courses he had ridden clear when this round began.
let had=0
onRide({begin(run){
 had=clears(app.disk)
 if(isFirstClass(run.course)&&!run.from&&!app.again&&neverAtShow(app.disk))notify(tr`The line on the ground stays until three clear courses.`,4)
 if(isFirstNight(run.course)&&!run.from){took=-Infinity;if(!app.again)notify(spoken(app.grandPrix?tr`{jump} Squeeze once in each stride to go fast. Leave one out to wait.`:tr`{jump} Squeeze once in each stride. Turn with {left} and {right}.`),6)}
}})
// After the first night: what the horse did, and where one learns it.
// And before it goes on: what a jump-off is, for whoever has never seen one.
const ridden=()=>app.disk.rides[0]&&turnsOf(app.disk.rides[0])||0
export const nightWords=()=>!isFirstNight(app.course)?'':app.outcome?.waiting?tr`The jump-off: whoever had no rail down rides again over a shorter course. The quickest one wins.`:ridden()?tr`You rode ${counted(ridden(),'turn')} yourself.`:tr`${entryName(app.course,app.horse)} took the turns. Steer into the next one, and it is yours.`
// For the report, once for each new course: how many are still missing.
export function lineWords(clear:boolean):string{
 if(!clear||!atShow(app.course)||!app.cfg.cues||app.cfg.help>1)return ''
 const n=clears(app.disk)
 return n<=had||n>enough?'':n<3?tr`${counted(3-n,'more clear course')}, then you ride without the line on the ground.`:tr`Three clear courses. From now on without the line on the ground.`
}
