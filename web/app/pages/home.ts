import {tr} from '../../../content/text'
import {coursesAt,stops} from '../../../content/circuit'
import {Course,intro,schooling} from '../../../content/courses'
import {lessons as course4} from '../../../content/lessons'
import {programs} from '../../competition'
import {home,ui} from '../../ui'
import {on} from '../actions'
import {quality,settings} from '../apply'
import {presets} from '../../view/presets'
import {drawIdle} from '../boot'
import {page} from '../flow'
import {titleOf} from '../format'
import {relabelPage} from '../input'
import {begin} from '../ride/ride'
import {onScreen} from '../screens'
import {app} from '../state'
import {pick} from './brief'
import {career} from './career'
export function goHome(){
 page('home');app.round=undefined;app.rehearsal=false;app.lessonAt=-1;app.cam=0;app.hud=true;app.grandPrix=undefined
 quality(true);app.view.prepare(schooling,0,false,app.cfg.quality!==1&&!app.view.software,app.view.software,app.cfg.quality===2?presets.balanced:undefined);app.view.land.board('0:00.00','0',tr`ATHENS`,'MARKOPOULO');app.menuDirty=true
 front()
}
// The next step of the riding lesson, until all four are ridden clear.
export const passed=(c:Course)=>Object.entries(app.disk.best).some(([k,v])=>k.startsWith(c.id+'-')&&v>=0&&v<10000)
export const nextLesson=()=>course4.findIndex(c=>!passed(c))
export const quickCourse=()=>app.disk.rides[0]?.c??intro
export function front(){
 const n=nextLesson(),last=app.disk.rides[0]
 home(resumable(),app.cfg.mute,!app.storeOK,{career:career.note(),first:n<0||app.disk.rides.some(r=>r.c.circuit)?'':n?tr`Riding lesson`:tr`Learn to ride`,quick:last&&last.c!==intro?(last.c.circuit?stops[last.c.circuit.site].city+', ':'')+titleOf(last.c):'',quit:!!window.desktop})
 relabelPage()
}
export function startLesson(n:number){
 app.lessonAt=n
 app.round=undefined;app.course=course4[n];app.briefFrom='train';app.rehearsal=true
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
// The pair stands on the first page. The other menus keep its music.
onScreen('home',{frame(now){
 if(app.menuDirty||!app.cfg.reduced&&now-app.lastView>(app.view.software?650:50)){drawIdle(now*.001);app.lastView=now}
 menuMusic()
}})
onScreen('settings brief comp train archive pair',{frame:menuMusic})
function menuMusic(){if((app.screen==='home'||app.backPage!=='pause')&&!app.calibrating)app.audio.loop(true,undefined)}
