import {say,tr} from '../../../content/text'
import {coat,css} from '../../../content/coats'
import {former,opened} from '../../contest'
import {careerPages} from '../../career-pages'
import {arrival,known,signed} from '../../career/arrival/play'
import {farewell} from '../../career/last/play'
import {offer} from '../../career/watch/page'
import {headOf} from '../../portraits'
import {lookOf} from '../../wardrobe'
import {persist,settings} from '../apply'
import {page} from '../flow'
import {colours,entryName,spoken,toast} from '../format'
import {doorFrame} from '../../interface/door'
import {asNovice,leads,lentAtFirst,mustBeTold} from '../../interface/first-friday'
import {giveBack,lend} from '../../interface/ladder-page'
import {minutes,seconds} from '../../interface/names'
import {previewArena} from '../preview'
import {notify} from '../ride/hud'
import {begin} from '../ride/ride'
import {onScreen} from '../screens'
import {app,assists} from '../state'
import {goHome} from './home'
opened.laid=()=>app.disk?.career?.state?.laid
former.of=()=>app.disk?.career?.state
export const career=careerPages({
 disk:()=>app.disk,store:persist,page,home:goHome,toast,
 // Jumping rounds end before three minutes, a ride across country takes longer.
 time:s=>s<180?seconds(s):minutes(s),colours,head:headOf,coat:i=>say(coat(lookOf(i).horse.coat).label),
 shade:i=>{const c=coat(lookOf(i).horse.coat);return `linear-gradient(90deg,${css(c.pale,1.3)} 0 16%,${css(c.coat,1.6)} 48% 72%,${css(c.dark,1.2)} 72%)`},aids:assists,help:()=>app.cfg.help,preview(list){previewArena(list);offer(app.disk.career!)},
 tell:notify,keyed:t=>spoken(t),
 setHelp(n){app.cfg.help=n;settings()},
 led:()=>leads(app.disk,app.cfg),untold:()=>mustBeTold(app.disk,app.cfg),
 // What was lent to the first evening goes back before the page says what is helped here.
 prime(c,h){giveBack();app.lessonAt=-1;app.round=undefined;app.grandPrix=undefined;app.rehearsal=false;app.wide=false;app.planned=undefined;app.withGhost=false;app.course=known(c);app.horse=h;app.briefFrom='career'},
 arrive:(m,then)=>arrival(app.disk.career,m,then),board:then=>signed(app.disk.career,then),
 farewell:(h,then)=>farewell(app.disk.career,h,then),
 ride(c,fatigue,from){
  app.tiredFrom=fatigue;app.rideStart=from
  giveBack();if(asNovice(app.disk,app.cfg))settings()
  const help=lentAtFirst(app.disk,app.cfg);if(help)lend(help,course=>course===app.course)
  begin()
  if(help)notify(spoken(tr`{jump} Squeeze once in each stride. ${entryName(app.course,app.horse)} keeps to the line.`),6)
 }
})
// The pages of a career have the music of the other menus, also for somebody who comes home
// from a show. What still rings from a prize-giving rings to its end first.
const frame=(now:number,dt:number)=>{const on=app.audio.songs?.playing;if(!on||on==='menu'||on==='arrival')app.audio.loop(true,undefined);doorFrame(now,dt)}
onScreen('career',{open:career.open,frame})
onScreen('found',{frame})
