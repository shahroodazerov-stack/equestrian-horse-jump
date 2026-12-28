import {tr} from '../../../content/text'
import {coursesAt,hourOf} from '../../../content/circuit'
import {Course,intro,schooling} from '../../../content/courses'
import {lessons as courses8} from '../../../content/lessons'
import {rideOf,ticket} from '../../career'
import {programs} from '../../competition'
import {first,firstTime,startFirst} from '../../interface/first'
import {barnFront} from '../../interface/barn-front'
import {firstClass,firstNight} from '../../interface/first-class'
import {front,now,rides} from '../../interface/front'
import {following,learned} from '../../interface/lesson-book'
import {ui} from '../../ui'
import {on} from '../actions'
import {quality,settings} from '../apply'
import {travel} from '../../travel'
import {presets} from '../../view/presets'
import {autoStep} from '../../view/auto'
import {makeReady,stopReady} from '../coming'
import {page} from '../flow'
import {begin} from '../ride/ride'
import {onScreen} from '../screens'
import {app} from '../state'
import {nextOff} from '../../interface/first-class-page'
import {pick} from './brief'
// The horse behind the first page. He stays on the pages that lie over him and
// is led away before anything else needs the canvas.
// It is led in with the first page. While the files of the game are still being read it
// may not be there.
let led:ReturnType<typeof barnFront>|undefined
export const barn=()=>led??=barnFront()
const over=['home','morning','settings','aids','controls','tack','level','comp','circuit','train','field','archive','career','found','today','cities','rides']
new MutationObserver(()=>{if(!led?.on||first.on||app.screen==='boot')return;if(over.includes(app.screen))led.page();else led.close()}).observe(ui,{childList:true})
let warm=false,fetched=false
export function goHome(){
 if(firstTime()&&app.screen==='boot')return startFirst()
 page('home');app.round=undefined;app.rehearsal=false;app.lessonAt=-1;app.cam=0;app.hud=true;app.grandPrix=undefined
 front()
 // The first page may be there before the view (../first-page.ts). It is called again then.
 if(app.view)behind();else barn().open()
}
// The ring that is most likely ridden next, and the horse, behind the page that stands.
export function behind(){
 quality(true)
 // The processor alone builds one arena at the start and draws it once, out of sight, so that
 // the first ride does not wait for it. With a card the ring of the next ride comes while the
 // menu is open, see coming.ts. The training ring is only for whoever wants one before that.
 // After a ride its arena simply stays.
 const {view}=app
 if(!warm){warm=true;const q=[schooling,0,false,app.cfg.quality!==1&&!view.software,view.software,app.cfg.quality===2||app.cfg.quality===0&&autoStep()?presets.balanced:undefined] as const;if(view.software){view.prepare(...q);view.land.board('0.00','0',tr`ATHENS`,'MARKOPOULO')}else view.prepareInParts(...q)}
 // Back from the places the horse comes first. The place that was looked at last stays built.
 if(barn().rested)stopReady();else makeReady(coming)
 // What a lesson at home needs is fetched while he reads the page, not when he presses.
 if(!fetched&&nextLesson()>=0){fetched=true;setTimeout(()=>{if(app.screen==='home')void travel(courses8[0]).catch(()=>{fetched=false})},900)}
 barn().open()
}
// What he will most likely ride: the class he is entered for, or what the first line says.
function coming():{c:Course,horse:number}|undefined{
 const life=app.disk.career,t=life?.state&&ticket(life)
 if(t)return {c:rideOf(life,t),horse:t.horse.look%3}
 const act=now().act
 // He is still to be led home from the ring that stands.
 if(act==='night-home')return
 if(act==='night-off')return nextOff()
 const c=act==='lesson'?courses8[Math.max(0,nextLesson())]:act==='first-night'?firstNight():act==='first-class'?firstClass():quickCourse()
 return {c,horse:act==='ride'&&c.circuit?c.circuit.mount%3:app.horse}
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
 if(at){({site:app.site,mount:app.mount,sand:app.sand}=at);app.hour=hourOf(at);app.track=Math.max(0,coursesAt(app.site).findIndex(q=>q.id===c.id));app.horse=app.mount%3}
 pick(c,'home',!at)
})
on('lesson',()=>startLesson(Math.max(0,nextLesson())))
on('lesson*',id=>startLesson(id))
on('home',()=>goHome())
onScreen('home',{open:goHome})
onScreen('rides',{open:rides})
// The other menus keep the music of the first page, and the horse goes on
// looking while somebody chooses.
onScreen('home rides settings comp train archive pair circuit field aids controls tack level',{frame(now,dt){menuMusic();barn().frame(now,dt)}})
function menuMusic(){if((app.screen==='home'||app.backPage!=='pause')&&!app.calibrating)app.audio.loop(true,undefined)}
