// The first page: what one can do now, as a list. Every line has its name and
// one fact, and the picture beside it is the picture of the line on which the
// board stands. Career and stable show the living barn. A new player sees the
// name of the game and one line.
import {stops} from '../../content/circuit'
import {landOf,trails} from '../../content/country'
import {intro,type Course} from '../../content/courses'
import {lessons} from '../../content/lessons'
import {titleOf} from '../app/format'
import {relabelPage} from '../app/input'
import {career} from '../app/pages/career'
import {nextLesson,quickCourse,resumable} from '../app/pages/home'
import {app} from '../app/state'
import {announce,filesLink,ui} from '../ui'
import {counted,tr} from '../../content/text'
import {dayOf,today} from '../../content/today'
import {todayLine} from './today-page'
import {firstOffer} from './first-class-page'
import {horseAt} from './pictures'
import './front.css'
import './plate'
type Line={act:string,name:string,fact?:string,pic?:string}
const line=(l:Line)=>`<button class="navitem" data-act="${l.act}"${l.pic?` data-pic="${l.pic}"`:''}><b>${l.name}</b>${l.fact?`<small>${l.fact}</small>`:''}</button>`
const riding=()=>!!app.disk.career?.state
// Nothing ridden and nothing begun.
const fresh=()=>!app.disk.rides.length&&!riding()&&!resumable()
function season():Line{
 if(riding())return {act:'career',name:tr`Career`,fact:career.note()}
 if(resumable())return {act:'resume',name:tr`Championship`,fact:resumable()}
 return {act:'career',name:tr`New career`,fact:''}
}
// What "Ride now" will be: the next lesson for somebody who is still learning,
// otherwise the last course again.
function now():Line{
 const n=nextLesson(),last=app.disk.rides[0],learning=n>=0&&(!last||lessons.some(c=>c.id===last.c.id))
 if(learning)return {act:'lesson',name:tr`Ride`,fact:tr`Lesson ${n+1}: ${lessons[n].name}`}
 if(n<0&&firstOffer())return {act:'first-class',name:tr`Ride`,fact:tr`London, 1.10 m`}
 const c=quickCourse(),where=c.circuit?stops[c.circuit.site].city+', ':''
 return {act:'ride',name:tr`Ride`,fact:where+titleOf(c)}
}
const at=(c?:Course)=>c?.land?'land-'+c.land:c?.circuit?String(c.circuit.site):c?.mode===1?'dressage':''
// The two that go on where somebody stopped, then the places, then home.
function lines():Line[]{
 const go=now(),wild=landOf(trails[Math.max(0,app.wild)])!,last=app.disk.rides[0]?.c,begun=resumable(),own=season(),day=todayLine(true)
 return [...(own.act==='career'?[own]:[]),{...go,pic:at(go.act==='ride'?quickCourse():undefined)||'0'},...(nextLesson()<0||app.disk.rides.some(r=>r.c.circuit)?[{...day,pic:String(today(dayOf()).site)}]:[]),
  {act:'circuit',name:tr`Grand Prix`,fact:counted(stops.length,'show'),pic:String(app.site)},{act:'trails',name:tr`Cross-country`,fact:counted(trails.length,'course'),pic:'land-'+wild.id},
  {act:begun?'resume':'comp',name:tr`Championships`,fact:begun||tr`Jumping, dressage, eventing`,pic:'champions'},{act:'train',name:tr`Training`,fact:tr`Lessons, single fences`,pic:'dressage'},
  ...(own.act==='career'?[]:[{act:'career',name:tr`New career`}]),{act:'stable',name:tr`Stable`,fact:tr`Horses, tack, colours`},...(last?[{act:'archive',name:tr`Replays`,fact:tr`Last eight rounds`,pic:at(last)||'night'}]:[])]
}
export function front(){
 const list=fresh()?[{act:'lesson',name:tr`Ride`}]:lines()
 ui.innerHTML=`<div class="cover home${fresh()?' firsthour':''}"><img class="ground" alt="" hidden><section class="sheet"><h1>The Last Stride</h1><nav class="mainnav" aria-label="${tr`Main menu`}">${list.map(line).join('')}</nav><div class="foot">${small('settings',tr`Settings`)}${small('mute',app.cfg.mute?tr`Sound off`:tr`Sound on`)}${small('full',tr`Full screen`)}${window.desktop?small('quit',tr`Quit`):''}${filesLink()}${app.storeOK?'':`<span>${tr`Progress cannot be saved in this browser.`}</span>`}</div></section></div>`
 announce(tr`The Last Stride. Main menu.`)
 relabelPage()
}
const small=(act:string,name:string)=>`<button data-act="${act}">${name}</button>`
// The picture is cut, not faded, and only when it is there: until then the old
// one stands. Without one the barn is behind the page.
const seen=new Map<string,HTMLImageElement>()
ui.addEventListener('laid',e=>{
 if(app.screen!=='home')return
 const ground=ui.querySelector<HTMLImageElement>('.home>.ground'),pic=(e as CustomEvent<HTMLElement>).detail.dataset.pic
 if(!ground)return
 if(!(e as CustomEvent<HTMLElement>).detail.matches('.navitem'))return
 ground.dataset.want=pic??'';if(!pic){ground.hidden=true;return}
 let i=seen.get(pic);if(!i){i=new Image();i.src=`./venues/${pic}.webp`;seen.set(pic,i)}
 void i.decode().then(()=>{if(ground.isConnected&&ground.dataset.want===pic){ground.src=i!.src;ground.style.setProperty('--hx',String(horseAt(pic)));ground.hidden=false}},()=>{ground.hidden=true})
})
