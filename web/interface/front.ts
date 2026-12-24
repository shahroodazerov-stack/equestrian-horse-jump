// The first page and the one behind it. A new player sees the name of the game
// and one plate. Everybody else sees at most three lines, and the first of them
// goes on where they stopped. The rest of the game hangs on the wall of the
// tack room: "Everything else".
import {stops} from '../../content/circuit'
import {landOf,trails} from '../../content/country'
import {intro} from '../../content/courses'
import {lessons} from '../../content/lessons'
import {on} from '../app/actions'
import {page} from '../app/flow'
import {titleOf} from '../app/format'
import {relabelPage} from '../app/input'
import {career} from '../app/pages/career'
import {nextLesson,quickCourse,resumable} from '../app/pages/home'
import {onScreen,screenOf} from '../app/screens'
import {app} from '../app/state'
import {announce,btn,filesLink,panel,ui} from '../ui'
import {counted,tr} from '../../content/text'
import {todayLine} from './today-page'
import {firstOffer} from './first-class-page'
import './front.css'
import './plate'
type Line={act:string,name:string,fact?:string}
const line=(l:Line)=>`<button class="navitem riveted" data-act="${l.act}">${l.name}${l.fact?`<small>${l.fact}</small>`:''}</button>`
const riding=()=>!!app.disk.career?.state
// Nothing ridden and nothing begun.
const fresh=()=>!app.disk.rides.length&&!riding()&&!resumable()
function season():Line{
 if(riding())return {act:'career',name:tr`Continue the season`,fact:career.note()}
 if(resumable())return {act:'resume',name:tr`Continue`,fact:resumable()}
 return {act:'career',name:tr`Start a career`,fact:tr`Your own horse and your first season`}
}
// What "Ride now" will be: the next lesson for somebody who is still learning,
// otherwise the last course again.
function now():Line{
 const n=nextLesson(),last=app.disk.rides[0],learning=n>=0&&(!last||lessons.some(c=>c.id===last.c.id))
 if(learning)return {act:'lesson',name:tr`Ride now`,fact:tr`Lesson ${n+1}: ${lessons[n].name}`}
 if(n<0&&firstOffer())return {act:'first-class',name:tr`Ride now`,fact:tr`Your first class, in London`}
 const c=quickCourse(),where=c.circuit?stops[c.circuit.site].city+', ':''
 const r=last?.result,how=!r||c===intro?'':r.status!==1?'':c.mode===1?tr`, last time ${r.score.toFixed(1)}%`:r.score?tr`, last time ${counted(+r.score.toFixed(1),'fault')}`:tr`, last time clear`
 return {act:'ride',name:tr`Ride now`,fact:where+titleOf(c)+how}
}
// With a season and a championship both begun, both are worth a line.
const both=()=>riding()&&!!resumable()
export function front(){
 const lines=fresh()?[{act:'lesson',name:tr`Ride`}]:[season(),both()?{act:'resume',name:tr`Continue the championship`,fact:resumable()}:now(),...(nextLesson()<0||app.disk.rides.some(r=>r.c.circuit)?[todayLine()]:[]),{act:'else',name:tr`Everything else`,fact:tr`Shows, championships, training, stable`}]
 ui.innerHTML=`<div class="cover home${fresh()?' firsthour':''}"><section class="sheet"><h1 class="foil">The Last Stride</h1><nav class="mainnav" aria-label="${tr`Main menu`}">${lines.map(line).join('')}</nav><div class="foot">${small('settings',tr`Settings`)}${small('mute',app.cfg.mute?tr`Sound off`:tr`Sound on`)}${small('full',tr`Full screen`)}${window.desktop?small('quit',tr`Quit`):''}${filesLink()}${app.storeOK?'':`<span>${tr`Progress cannot be saved in this browser.`}</span>`}</div></section></div>`
 announce(tr`The Last Stride. Main menu.`)
 relabelPage()
}
const small=(act:string,name:string)=>`<button data-act="${act}">${name}</button>`
// Photographs on the wall for the shows, lines below them for home.
function hub(){
 page('else')
 const wild=landOf(trails[Math.max(0,app.wild)])!
 const picture=(act:string,src:string,name:string,note:string)=>`<button class="framed" data-act="${act}"><img alt="" src="./venues/${src}.webp"><b>${name}</b><small>${note}</small></button>`
 const extra=both()?line(now()):riding()||!resumable()?'':line({act:'career',name:tr`Start a career`,fact:tr`Your own horse and your first season`})
 panel(tr`Everything else`,'',`<div class="wall">${picture('circuit',String(app.site),tr`Grand Prix`,tr`${counted(stops.length,'venue')}, four classes at each`)}${picture('comp','champions',tr`Championships`,tr`Jumping, dressage, eventing`)}${picture('trails','land-'+wild.id,tr`Cross-country`,tr`${counted(trails.length,'landscape')}, solid fences`)}</div>
 <div class="athome">${line(todayLine(true))}${line({act:'stable',name:tr`Stable`,fact:tr`Horses, tack, colours`})}${line({act:'train',name:tr`Training`,fact:tr`Lessons, single fences`})}${line({act:'archive',name:tr`Replays`,fact:tr`Your last eight rounds`})}${extra}</div>`,
 btn('settings',tr`Settings`)+(window.desktop?btn('quit',tr`Quit`):''),false,tr`Back`,'','hub')
 ui.querySelector('[data-act=circuit]')!.setAttribute('data-first','')
 relabelPage()
}
// Whoever came through "Everything else" goes back there, until a ride or the
// first page.
let door='home'
export function wayBack(name:string,back:string){
 if(app.screen==='else')door='else'
 if(['home','else','riding'].includes(name))door='home'
 return back==='home'?door:back
}
on('else',()=>hub())
onScreen('else',{open:hub,frame:(t,dt)=>screenOf('home')?.frame?.(t,dt)})
