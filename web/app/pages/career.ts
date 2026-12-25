import {say} from '../../../content/text'
import {coat} from '../../../content/coats'
import {former,opened} from '../../contest'
import {careerPages} from '../../career-pages'
import {arrival,known,signed} from '../../career/arrival/play'
import {farewell} from '../../career/last/play'
import {offer} from '../../career/watch/page'
import {headOf} from '../../portraits'
import {lookOf} from '../../wardrobe'
import {persist,settings} from '../apply'
import {page} from '../flow'
import {colours,spoken,toast} from '../format'
import {doorFrame} from '../../interface/door'
import {minutes,seconds} from '../../interface/names'
import {giveBack} from '../../interface/ladder-page'
import {aidsOf,ownReins} from '../../interface/aids'
import {steersAlone} from '../../interface/first-class'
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
 time:s=>s<180?seconds(s):minutes(s),colours,head:headOf,coat:i=>say(coat(lookOf(i).horse.coat).label),aids:assists,help:()=>app.cfg.help,preview(list){previewArena(list);offer(app.disk.career!)},
 tell:notify,keyed:t=>spoken(t),
 setHelp(n){app.cfg.help=n;settings()},
 alone:()=>ownReins(app.cfg)||steersAlone(app.disk),line:()=>aidsOf(app.cfg).line,
 // What was lent to the first evening goes back before the page says what is helped here.
 prime(c,h){giveBack();app.lessonAt=-1;app.round=undefined;app.grandPrix=undefined;app.rehearsal=false;app.wide=false;app.planned=undefined;app.withGhost=false;app.course=known(c);app.horse=h;app.briefFrom='career'},
 arrive:(m,then)=>arrival(app.disk.career,m,then),board:then=>signed(app.disk.career,then),
 farewell:(h,then)=>farewell(app.disk.career,h,then),
 ride(c,fatigue,from){app.tiredFrom=fatigue;app.rideStart=from;begin()}
})
onScreen('career',{open:career.open,frame:doorFrame})
onScreen('found',{frame:doorFrame})
