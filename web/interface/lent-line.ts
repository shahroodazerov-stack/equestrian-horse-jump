// Whoever goes past the lessons has not been told that one steers. He would ride out of the ring,
// and the page would look like a game that does not answer. So in every ride that he picks, in the
// ring and in the country, the horse keeps to the line for as long as nobody steers, and the first
// sentence says so. After some seconds of his own steering, in whatever ride, he knows it: the
// next one is his, and web/interface/steer-cue.ts tells him. The first evening, the rides against
// the clock and the first Friday of a career lend it themselves.
import type {Course} from '../../content/courses'
import {tr} from '../../content/text'
import {persist} from '../app/apply'
import {dueling,entryName,spoken} from '../app/format'
import {input} from '../app/input'
import {notify} from '../app/ride/hud'
import {app} from '../app/state'
import type {Run} from '../run'
import {aidsOf,presetOf} from './aids'
import {nightAids} from './first-class'
import {giveBack,lend,lentFor} from './ladder-page'
import {led} from './lesson-book'
const enough=8
let mine:Course|undefined,held=0 // the course for which this page has lent it
export function lineLent(){
 const c=app.course,had=lentFor(c);held=0
 if(had&&mine===c&&led(app.disk))return
 if(had&&mine===c)giveBack()
 mine=undefined;if(had)return
 const own=app.cfg.aids?presetOf(aidsOf(app.cfg))!=='novice':app.cfg.help!==1
 if(app.lessonAt<0&&!c.entry&&c.mode!==1&&!dueling()&&!own&&led(app.disk)){lend(nightAids,q=>q===c);mine=c}
}
// The sentence at the start, once for each course that he picks.
export function lineSaid(again:boolean){
 if(mine!==app.course||again)return
 const name=entryName(app.course,app.horse)
 notify(spoken(app.course.mode===2?tr`${name} keeps to the line until you steer.`:tr`{jump} once in each stride. ${name} keeps to the line until you steer.`),6)
}
// `dt` seconds of a ride with the line in which he may have steered himself.
export function holds(run:Run,dt:number){
 if(app.disk.reins||!run.follow||run.s[4]<1||!input.steering)return
 held+=dt;if(held>enough){app.disk.reins=1;persist()}
}
