import {tr} from '../../../content/text'
import {coursesAt} from '../../../content/circuit'
import {Course,intro,schooling} from '../../../content/courses'
import {lessons as courses8} from '../../../content/lessons'
import {programs} from '../../competition'
import {first,firstTime,startFirst} from '../../interface/first'
import {barnFront} from '../../interface/barn-front'
import {front} from '../../interface/front'
import {following,learned} from '../../interface/lesson-book'
import {ui} from '../../ui'
import {on} from '../actions'
import {quality,settings} from '../apply'
import {travel} from '../../travel'
import {presets} from '../../view/presets'
import {autoStep} from '../../view/auto'
import {page} from '../flow'
import {begin} from '../ride/ride'
import {onScreen} from '../screens'
import {app} from '../state'
import {pick} from './brief'
// The horse behind the first page. He stays on the pages that lie over him and
// is led away before anything else needs the canvas.
// It is led in with the first page. While the files of the game are still being read it
// may not be there.
let led:ReturnType<typeof barnFront>|undefined
const barn=()=>led??=barnFront(),over=['home','morning','settings','aids','controls','tack','level','comp','circuit','train','field','archive','career','found','today','cities']
new MutationObserver(()=>{if(!led?.on||first.on||app.screen==='boot')return;if(over.includes(app.screen))led.page();else led.close()}).observe(ui,{childList:true})
let warm=false,fetched=false
export function goHome(){
 if(firstTime()&&app.screen==='boot')return startFirst()
 page('home');app.round=undefined;app.rehearsal=false;app.lessonAt=-1;app.cam=0;app.hud=true;app.grandPrix=undefined
 quality(true)
 // At the start one arena is built and drawn once, out of sight, so that the
 // first ride does not wait for it. After a ride its arena simply stays.
 if(!warm){warm=true;app.view.prepare(schooling,0,false,app.cfg.quality!==1&&!app.view.software,app.view.software,app.cfg.quality===2||app.cfg.quality===0&&autoStep()?presets.balanced:undefined);app.view.land.board('0.00','0',tr`ATHENS`,'MARKOPOULO')}
 // What a lesson at home needs is fetched while he reads the page, not when he presses.
 if(!fetched&&nextLesson()>=0){fetched=true;setTimeout(()=>{if(app.screen==='home')void travel(courses8[0]).catch(()=>{fetched=false})},900)}
 front();barn().open()
}
// The next step of the riding lesson, until all of them are ridden clear.
export const passed=(c:Course)=>learned(app.disk.best,courses8.indexOf(c))
export const nextLesson=()=>following(app.disk.best)
export const quickCourse=()=>app.disk.rides[0]?.c??intro
export function startLesson(n:number){
 app.lessonAt=n
 app.round=undefined;app.course=courses8[n];app.briefFrom='train';app.rehearsal=true
 app.rideStart=0;app.wide=false;app.planned=undefined;app.withGhost=false;begin()
}
export function resumable(){
 const q=app.disk.session
 return q&&!q.ended?programs.find(p=>p.id===q.id)!.name+', round '+(q.stage+1):''
}
// What the buttons do.
on('mute',()=>{app.cfg.mute=!app.cfg.mute;settings();front();ui.querySelector<HTMLElement>('[data-act=mute]')?.focus()})
on('ride',()=>{
 const c=quickCourse(),at=c.circuit
 if(at){({site:app.site,mount:app.mount,sand:app.sand}=at);app.hour=at.floodlights?'night':at.hour??'day';app.track=Math.max(0,coursesAt(app.site).findIndex(q=>q.id===c.id));app.horse=app.mount%3}
 pick(c,'home',!at)
})
on('lesson',()=>startLesson(Math.max(0,nextLesson())))
on('lesson*',id=>startLesson(id))
on('home',()=>goHome())
onScreen('home',{open:goHome})
// The other menus keep the music of the first page, and the horse goes on
// looking while somebody chooses.
onScreen('home settings comp train archive pair circuit field aids controls tack level',{frame(now,dt){menuMusic();barn().frame(now,dt)}})
function menuMusic(){if((app.screen==='home'||app.backPage!=='pause')&&!app.calibrating)app.audio.loop(true,undefined)}
