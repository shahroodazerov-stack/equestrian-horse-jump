// The main menu. What one can ride in large letters, what there is besides in small ones, on
// a picture that moves: the horse at his door, or the place of the line on which the cursor
// stands. Around it (front-info.ts): who one is, the next show, and what the horse has done.
// What is ridden less often stands one step deeper. A new player sees the name of the game and
// one line.
import {stops} from '../../content/circuit'
import {byEase,landOf,trails} from '../../content/country'
import {intro,type Course} from '../../content/courses'
import {lessons} from '../../content/lessons'
import {entrant,entryName,ordinal,teamFlag,titleOf} from '../app/format'
import {on} from '../app/actions'
import {page} from '../app/flow'
import {input,relabelPage} from '../app/input'
import {dropMatches} from '../app/match'
import * as K from '../career'
import {career} from '../app/pages/career'
import {barn,nextLesson,quickCourse,resumable} from '../app/pages/home'
import {app} from '../app/state'
import {announce,filesLink,legend,ui} from '../ui'
import {counted,spelt,tr} from '../../content/text'
import {dayOf,today} from '../../content/today'
import {todayLine} from './today-page'
import {giveBack} from './ladder-page'
import {horseHtml,nextHtml,whoHtml} from './front-info'
import {isFirstNight} from './first-class'
import {firstOffer,jumpOffWaits,nightWaits} from './first-class-page'
import {walkHome,walkWaits} from './morning-page'
import {horseAt} from './pictures'
import {game,mark} from './brand'
import {lastPlace} from './clock'
import {clockLine} from './clock-page'
import {lastTrail,wildLine} from './wild-page'
import {film,filmOf} from './film'
import {rider} from './names'
import {pausing} from './use-it'
import './stage.css'
import './front.css'
import './plate'
type Line={act:string,name:string,fact?:string,pic?:string,film?:string}
const line=(l:Line)=>`<button data-act="${l.act}"${l.pic?` data-pic="${l.pic}"`:''}${l.film?` data-film="${l.film}"`:''}${l.fact?` data-fact="${l.fact.replaceAll('"','&quot;')}"`:''}>${l.name}</button>`
const riding=()=>!!app.disk.career?.state
// Nothing ridden and nothing begun.
const fresh=()=>!app.disk.rides.length&&!riding()&&!resumable()
function season():Line{
 // His own horse stands behind it.
 if(riding())return {act:'career',name:tr`Career`,fact:''}
 return {act:'career',name:tr`New career`,fact:''}
}
// What "Ride now" will be: the next lesson for somebody who is still learning,
// otherwise the last course again. Whoever has a career is no longer a pupil: the lessons
// wait under Training.
export function now():Line{
 // The horse of the first evening still stands at the ring.
 if(walkWaits()){const home=walkHome();return {act:home.act,name:home.text,fact:tr`Paris, after the class`}}
 const n=riding()?-1:nextLesson(),last=app.disk.rides[0],learning=n>=0&&(!last||lessons.some(c=>c.id===last.c.id)||isFirstNight(last.c)||pausing(app.disk))
 if(jumpOffWaits())return {act:'night-off',name:tr`Ride`,fact:tr`Paris, the jump-off`}
 // After the first jump one night in Paris, and only then the second lesson.
 if(n===1&&nightWaits())return {act:'first-night',name:tr`Ride`,fact:tr`Paris, Grand Prix 1.20 m`}
 if(learning)return {act:'lesson',name:tr`Ride`,fact:tr`Lesson ${n+1}: ${lessons[n].name}`}
 if(n<0&&!riding()&&firstOffer())return {act:'first-class',name:tr`Ride`,fact:tr`London, 1.10 m`}
 const c=quickCourse(),where=c.circuit?spelt(stops[c.circuit.site].city)+', ':''
 // What is still open there: the best place so far, until it is won.
 const best=app.disk.career?.places[c.id]??0,so=best>1?tr`, ${ordinal(best)} so far`:best?tr`, won`:''
 return {act:'ride',name:tr`Ride`,fact:where+titleOf(c)+so}
}
const at=(c?:Course)=>c?.land?'land-'+c.land:c?.circuit?String(c.circuit.site):c?.mode===1?'dressage':''
// Large: what is ridden. Without a picture of its own a line stands in the barn, and his horse looks over the door.
function lines():Line[]{
 // A championship that has begun goes on with the first line.
 const last=quickCourse(),said=now(),begun=riding()?'':resumable(),next=begun&&said.act==='ride'?{act:'resume',name:tr`Ride`,fact:begun}:said,site=['first-night','night-off','night-home'].includes(next.act)?5:next.act==='ride'?last.circuit?.site:undefined,ride:Line={...next,...(site===undefined?{film:filmOf(site)}:{pic:String(site)})}
 return [...(riding()?[season(),ride]:[ride,season()]),shows(),wild(),two()]
}
const shows=():Line=>({act:'circuit',name:tr`Grand Prix`,fact:counted(stops.length,'show'),pic:String(app.site||21)})
const wild=():Line=>({act:'trails',name:tr`Cross-country`,fact:wildLine(),pic:'land-'+landOf(trails[app.wild<0?lastTrail(app.disk):app.wild])!.id})
// Small: everything else.
const besides=():Line[]=>[{act:'rides',name:tr`All rides`,fact:open_()?todayLine(true).name+', '+clockLine().name+', '+tr`Championships`:tr`${stops.length} arenas and ${trails.length} landscapes`},{act:'train',name:tr`Training`,fact:tr`Lessons, single fences`},
 {act:'stable',name:tr`Stable`,fact:tr`Horses, tack, colours`},...(app.disk.rides.length?[{act:'archive',name:tr`Replays`,fact:tr`Last eight rounds`}]:[]),{act:'settings',name:tr`Settings`}]
const two=():Line=>({act:'duel',name:tr`Two riders`,fact:input.device==='touch'?tr`One screen, in turns`:tr`One computer, side by side`,film:'paris'})
// The class of the day is for those who know the way round.
const open_=()=>nextLesson()<0||app.disk.rides.some(r=>r.c.circuit)
// Everything that can be ridden. The place that is named is the place one sees.
function choices():[Line[],Line[]]{
 const wild=landOf(trails[app.wild<0?lastTrail(app.disk):app.wild])!,last=app.disk.rides[0]?.c,begun=resumable(),d=today(dayOf())
 return [[...(open_()?[{...todayLine(true),pic:String(d.site)}]:[]),{...clockLine(),pic:String(lastPlace(app.disk))},{act:'circuit',name:tr`Grand Prix`,fact:counted(stops.length,'show'),pic:String(app.site||21)},{act:'trails',name:tr`Cross-country`,fact:wildLine(),pic:'land-'+wild.id},
   {act:begun?'resume':'comp',name:tr`Championships`,fact:begun||tr`Jumping, dressage, eventing`,pic:'champions'}],
  [{act:'train',name:tr`Training`,fact:tr`Lessons, single fences`,pic:'dressage'},...(last?[{act:'archive',name:tr`Replays`,fact:tr`Last eight rounds`,pic:at(last)||'night'}]:[])]]
}
const nav=(big:Line[],rest:Line[],name:string)=>`<nav class="modes" aria-label="${name}">${big.map(line).join('')}${rest.length?`<hr>${rest.map(l=>line(l).replace('<button','<button class="less"')).join('')}`:''}</nav>`
export function front(){
 giveBack();dropMatches();app.clock=undefined
 // The first thing that anybody sees is the hall in which the first evening ends. Two who sit
 // there together can begin at once.
 const first=fresh(),big=first?[{act:'lesson',name:tr`Ride`,film:'paris'}]:lines(),rest=first?[...input.device==='touch'?[]:[{...two(),film:'rome'}],{act:'settings',name:tr`Settings`}]:besides()
 ui.innerHTML=`<div class="cover home stage${first?' firsthour':''}"><img class="ground" alt="" hidden><header>${mark()}${first?'':whoHtml()}</header>${nav(big,rest,tr`Main menu`)}<p id="fact" role="status"></p>${first?'':nextHtml()+horseHtml()}<footer class="bar"><div class="legend"><span>${legend.more}</span>${small('mute',app.cfg.mute?tr`Sound off`:tr`Sound on`)}${small('full',tr`Full screen`)}${window.desktop?small('quit',tr`Quit`):''}${filesLink()}${app.storeOK?'':`<span>${tr`Progress cannot be saved in this browser.`}</span>`}</div></footer></div>`
 announce(tr`${game}. Main menu.`)
 relabelPage()
}
// One step deeper.
export function rides(){
 page('rides')
 const [big,rest]=choices()
 ui.innerHTML=`<div class="cover home rides stage"><img class="ground" alt="" hidden><header><h1>${tr`All rides`}</h1></header>${nav(big,rest,tr`All rides`)}<p id="fact" role="status"></p><footer class="bar"><div class="legend"><span>${legend.more}</span><button class="crumb" data-act="back"><i>${legend.back}</i>${tr`Main menu`}</button></div></footer></div>`
 announce(tr`All rides`);barn().open();relabelPage()
}
on('rides',()=>rides())
const small=(act:string,name:string)=>`<button data-act="${act}">${name}</button>`
// The picture is cut, not faded, and only when it is there: until then the old
// one stands. A line without one stands in the barn.
const seen=new Map<string,HTMLImageElement>()
ui.addEventListener('laid',e=>{
 const on=(e as CustomEvent<HTMLElement>).detail
 if(!['home','rides'].includes(app.screen))return
 const said=document.getElementById('fact')!;if(!on.closest('.modes')){said.textContent='';return}
 const ground=ui.querySelector<HTMLImageElement>('.home>.ground'),{pic,film:reel,fact}=on.dataset,want=pic?`./venues/${pic}.webp`:''
 // It stands beside the line it belongs to.
 said.textContent=fact??'';said.style.top=on.offsetTop+on.offsetHeight/2+'px';said.style.left=on.offsetLeft+on.offsetWidth+'px'
 if(!ground)return
 ground.dataset.want=want
 if(!want){ground.hidden=true;film(reel);return}
 let i=seen.get(want);if(!i){i=new Image();i.src=want;seen.set(want,i)}
 void i.decode().then(()=>{if(ground.isConnected&&ground.dataset.want===want){ground.src=i!.src;ground.style.setProperty('--hx',String(horseAt(pic!)));ground.hidden=false;film()}},()=>{ground.hidden=true;film()})
})
new MutationObserver(()=>{if(!ui.querySelector('.modes'))film()}).observe(ui,{childList:true})
