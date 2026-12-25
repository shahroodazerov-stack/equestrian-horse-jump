// Whoever goes past the lessons has not been told that one steers. He would ride out of the ring,
// and the page would look like a game that does not answer. So in every ride that he picks, in the
// ring and in the country, the horse keeps to the line for as long as nobody steers, and the first
// sentence says so. After some seconds of his own steering, in whatever ride, he knows it: the
// next one is his, and web/interface/steer-cue.ts tells him. The first evening, the rides against
// the clock and the first Friday of a career lend it themselves.
//   Across the country the leg is lent as well. There it is what makes a gallop out of a canter, and
// of somebody who has never ridden it makes none: he canters for eight minutes. That help stays
// after he has taken the reins, until lesson 4 or until he has set his assists himself.
import type {Course} from '../../content/courses'
import {tr} from '../../content/text'
import {persist} from '../app/apply'
import {dueling,entryName,spoken} from '../app/format'
import {input} from '../app/input'
import {notify} from '../app/ride/hud'
import {app} from '../app/state'
import type {Run} from '../run'
import {aidsOf,presetOf,type Aids} from './aids'
import {nightAids} from './first-class'
import {giveBack,lend,lentFor} from './ladder-page'
import {learned,led} from './lesson-book'
const enough=8
export const fieldAids:Aids={...nightAids,takeOff:true}
let mine:Course|undefined,held=0 // the course for which this page has lent it
export function lineLent(){
 const c=app.course,had=lentFor(c);held=0
 if(had&&mine===c&&aidsOf(app.cfg).line===led(app.disk))return
 if(had&&mine===c)giveBack()
 mine=undefined;if(had)return
 const own=app.cfg.aids?presetOf(aidsOf(app.cfg))!=='novice':app.cfg.help!==1
 if(app.lessonAt<0&&!c.entry&&c.mode!==1&&!dueling()&&!own&&led(app.disk)){lend(c.mode===2?fieldAids:nightAids,q=>q===c);mine=c}
 else if(app.lessonAt<0&&c.mode===2&&!dueling()&&!own&&!learned(app.disk.best,3)){lend({...fieldAids,line:false},q=>q===c);if(!c.entry)mine=c}
}
// The sentence at the start, once for each course that he picks.
export function lineSaid(again:boolean){
 if(mine!==app.course||again)return
 if(!aidsOf(app.cfg).line){notify(spoken(tr`{up} faster, {down} slower.`),6);return}
 const name=entryName(app.course,app.horse)
 notify(spoken(app.course.mode===2?tr`${name} keeps to the line until you steer. {up} faster, {down} slower.`:tr`{jump} Squeeze once in each stride. ${name} keeps to the line until you steer.`),6)
}
// `dt` seconds of a ride with the line in which he may have steered himself.
export function holds(run:Run,dt:number){
 if(app.disk.reins||!run.follow||run.s[4]<1||!input.steering)return
 held+=dt;if(held>enough){app.disk.reins=1;persist()}
}
// In the open the line lies on the grass for as long as this page lends him the leg: he sees where the
// horse will go, and where he should go himself.
export const openLine=()=>app.course.mode===2&&!app.run.replaying&&mine===app.course&&aidsOf(app.cfg).takeOff
