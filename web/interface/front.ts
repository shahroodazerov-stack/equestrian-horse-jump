// The main menu. Four things to ride in large letters, the rest below them, all
// of it straight on the picture: the film of a jump, the ground of the class,
// or the living barn. The picture belongs to the line on which the board
// stands. A new player sees the name of the game and one line.
import {stops} from '../../content/circuit'
import {byEase,landOf,trails} from '../../content/country'
import {intro,type Course} from '../../content/courses'
import {lessons} from '../../content/lessons'
import {entrant,entryName,ordinal,teamFlag,titleOf} from '../app/format'
import {input,relabelPage} from '../app/input'
import * as K from '../career'
import {career} from '../app/pages/career'
import {nextLesson,quickCourse,resumable} from '../app/pages/home'
import {app} from '../app/state'
import {announce,filesLink,legend,ui} from '../ui'
import {counted,spelt,tr} from '../../content/text'
import {dayOf,today} from '../../content/today'
import {todayLine} from './today-page'
import {giveBack} from './ladder-page'
import {isFirstNight} from './first-class'
import {firstOffer,jumpOffWaits,nightWaits} from './first-class-page'
import {walkHome,walkWaits} from './morning-page'
import {horseAt} from './pictures'
import {game,mark} from './brand'
import {lastPlace} from './clock'
import {clockLine} from './clock-page'
import {lastTrail,wildLine} from './wild-page'
import {film,filmOf} from './film'
import {lastSeen} from './taken'
import {rider} from './names'
import {pausing} from './use-it'
import './stage.css'
import './front.css'
import './plate'
type Line={act:string,name:string,fact?:string,pic?:string,film?:string,own?:string}
const line=(l:Line)=>`<button data-act="${l.act}"${l.pic?` data-pic="${l.pic}"`:''}${l.film?` data-film="${l.film}"`:''}${l.own?` data-own="${l.own}"`:''}${l.fact?` data-fact="${l.fact.replaceAll('"','&quot;')}"`:''}>${l.name}</button>`
const riding=()=>!!app.disk.career?.state
// Nothing ridden and nothing begun.
const fresh=()=>!app.disk.rides.length&&!riding()&&!resumable()
function season():Line{
 // His own horse, as he saw it after the last finish.
 if(riding())return {act:'career',name:tr`Career`,fact:career.note(),own:lastSeen(app.disk.career!.state!.horses.map(q=>q.name)),film:'rome'}
 if(resumable())return {act:'resume',name:tr`Championship`,fact:resumable()}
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
// The film of a place if there is one, or its photograph.
const placeOf=(site?:number,other='')=>{const reel=filmOf(site);return reel?{film:reel}:{pic:other||String(site)}}
// Large: what one rides. Small: everything else.
function lines():[Line[],Line[]]{
 const wild=landOf(trails[app.wild<0?lastTrail(app.disk):app.wild])!,last=app.disk.rides[0]?.c,begun=resumable(),own=season()
 const day=nextLesson()<0||app.disk.rides.some(r=>r.c.circuit)
 // The place that is named is the place one sees.
 const c=quickCourse(),next=now(),site=['first-night','night-off','night-home'].includes(next.act)?5:next.act==='first-class'?9:next.act==='ride'?c.circuit?.site:undefined,ride:Line={...next,...placeOf(site,at(c))}
 return [[...(riding()?[own,ride]:[ride,own.act==='career'?own:{act:'career',name:tr`New career`}]),{...clockLine(),...placeOf(lastPlace(app.disk))},...(day?[{...todayLine(true),pic:String(today(dayOf()).site)}]:[]),{act:'circuit',name:tr`Grand Prix`,fact:counted(stops.length,'show'),film:'rome'}],
  [{act:begun?'resume':'comp',name:tr`Championships`,fact:begun||tr`Jumping, dressage, eventing`,pic:'champions'},{act:'trails',name:tr`Cross-country`,fact:wildLine(),pic:'land-'+wild.id},{act:'train',name:tr`Training`,fact:tr`Lessons, single fences`,pic:'dressage'},{act:'duel',name:tr`Two riders`,fact:input.device==='touch'?tr`One screen, in turns`:tr`One computer, side by side`,film:'paris'},{act:'stable',name:tr`Stable`,fact:tr`Horses, tack, colours`},...(last?[{act:'archive',name:tr`Replays`,fact:tr`Last eight rounds`,pic:at(last)||'night'}]:[]),{act:'settings',name:tr`Settings`}]]
}
// Who is at the upper right: the rider of the career with the horse of this show, or the pair
// of the last ride.
function pair(){
 const life=app.disk.career,y=life?.state
 return y?{p:{name:y.name,team:y.team},with_:K.ticket(life!)?.horse?.name??tr`Season ${life!.season}`}:{p:entrant(),with_:entryName(quickCourse(),app.horse)}
}
export function front(){
 giveBack();app.duel=app.clock=undefined
 // The first thing that anybody sees is the hall in which the first evening ends. Two who sit
 // there together can begin with a race.
 const first=fresh(),[big,rest]=first?[[{act:'lesson',name:tr`Ride`,film:'paris'}],[...input.device==='touch'?[]:[{act:'duel',name:tr`Two riders`,fact:tr`One computer, side by side`,film:'rome'}],{act:'settings',name:tr`Settings`}]]:lines(),{p,with_}=pair()
 ui.innerHTML=`<div class="cover home stage${first?' firsthour':''}"><img class="ground" alt="" hidden><header>${mark()}${first?'':`<p class="pair">${teamFlag(p.team)}<b>${rider(p.name)}</b><span>${with_}</span></p>`}</header><nav class="modes" aria-label="${tr`Main menu`}">${big.map(line).join('')}<hr>${rest.map(l=>line(l).replace('<button','<button class="less"')).join('')}</nav><footer class="bar"><p id="fact" role="status"></p><div class="legend"><span>${legend.more}</span>${small('mute',app.cfg.mute?tr`Sound off`:tr`Sound on`)}${small('full',tr`Full screen`)}${window.desktop?small('quit',tr`Quit`):''}${filesLink()}${app.storeOK?'':`<span>${tr`Progress cannot be saved in this browser.`}</span>`}</div></footer></div>`
 announce(tr`${game}. Main menu.`)
 relabelPage()
}
const small=(act:string,name:string)=>`<button data-act="${act}">${name}</button>`
// The picture is cut, not faded, and only when it is there: until then the old
// one stands. A line without one stands in the barn.
const seen=new Map<string,HTMLImageElement>()
ui.addEventListener('laid',e=>{
 const on=(e as CustomEvent<HTMLElement>).detail
 if(app.screen!=='home'||!on.closest('.modes'))return
 const ground=ui.querySelector<HTMLImageElement>('.home>.ground'),{pic,own,film:reel,fact}=on.dataset,want=own??(pic?`./venues/${pic}.webp`:'')
 document.getElementById('fact')!.textContent=fact??''
 if(!ground)return
 ground.dataset.want=want
 if(!want){ground.hidden=true;film(reel);return}
 let i=seen.get(want);if(!i){i=new Image();i.src=want;seen.set(want,i)}
 void i.decode().then(()=>{if(ground.isConnected&&ground.dataset.want===want){ground.src=i!.src;ground.style.setProperty('--hx',String(own?.7:horseAt(pic!)));ground.hidden=false;film()}},()=>{ground.hidden=true;film()})
})
new MutationObserver(()=>{if(!ui.querySelector('.modes'))film()}).observe(ui,{childList:true})
