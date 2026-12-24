// One fence again, in the picture: the two lines after the landing, the three
// strokes that fill, and the one press that puts the pair back. The thumb that
// asked for the jump asks for the next try.
import {tr} from '../../content/text'
import {on} from '../app/actions'
import {action} from '../app/flow'
import {entryName,hint} from '../app/format'
import {input} from '../app/input'
import {results} from '../app/pages/results'
import {onRide} from '../app/ride/listen'
import {notify} from '../app/ride/hud'
import {pause,practise,resume} from '../app/ride/ride'
import {app,motion} from '../app/state'
import {coreOf} from '../riding-core'
import {Core} from '../ride/core'
import type {Run} from '../run'
import {carried} from '../stride'
import {announce} from '../ui'
import type {Ride} from '../vault'
import {FenceLoop} from './fence-again'
import {counting} from './today-page'
import {round} from './verdict'
import './fence-again.css'
type Held={run:Run,steps:number[],streak:number,target:typeof app.target,ghost:typeof app.ghost,cam:number}
let loop:FenceLoop|undefined,held:Held|undefined,html='',goal='',since=0,said=false,breath=0
// What was ridden at one fence since the report, for the report.
let sum:{ride:object,text:string,row:number}|undefined
export const fenced=(ride:object)=>sum?.ride===ride?sum:undefined
// A breath before he goes on is too short for a count.
export const quick=()=>fencing()?breath:0
export const fencing=()=>!!loop&&app.run===loop.run
// Lessons send him back by themselves, and what counts against others is not
// practised in the middle of it. Afterwards it may be, except in the career.
const allowed=(c=app.course)=>app.lessonAt<0&&!app.round&&!c.entry&&c.mode!==1&&!counting()
export const mayFence=(ride:Ride)=>allowed(ride.c)&&ride.steps.length>0
export function rideFence(ride:Ride,n:number,live=false){
 if(!mayFence(ride)||!round(ride)[n])return
 held=live?{run:app.run,steps:app.pausedSteps.slice(),streak:app.streak,target:app.target,ghost:app.ghost,cam:app.cam}:undefined
 if(!live)sum=undefined
 breath=0;practise(()=>(loop=new FenceLoop(coreOf(ride.version),ride,n,entryName(ride.c,ride.horse),live,app.view.things)).run,ride.c,ride.horse)
 html=goal=''
 // It counts for nothing, and that is said once.
 if(!said){said=true;notify(tr`Fence ${loop!.fence} again, as often as you like. It counts for nothing.`,3.2)}
}
function back(alone=false){
 if(!loop)return
 loop.again(alone)
 motion.reset();app.carry=0;app.asked=-1;app.streak=0;app.aidOn=carried();app.lastView=0
 input.steps.length=0;input.queue=0;app.grace=breath=alone?700:350;app.view.reset();app.noticeUntil=Math.min(app.noticeUntil,performance.now())
 const hud=document.getElementById('hud'),dip=document.createElement('div');dip.id='dip';dip.onanimationend=()=>dip.remove();hud?.append(dip);html='';draw()
}
function out(){
 const l=loop;if(!l)return
 const h=held;loop=held=undefined;clear()
 if(!h){sum={ride:app.lastResult,text:l.sum,row:l.row};results();return}
 // The round was only held. He takes it up where he stopped.
 app.run=h.run;app.pausedSteps=h.steps;app.target=h.target;app.ghost=h.ghost;app.cam=h.cam
 practise(h.run,h.run.course,h.run.rec.horse);app.streak=h.streak;app.target=h.target;app.ghost=h.ghost
 app.pausedSteps=h.steps;resume();notify(tr`Your round goes on.`,2)
}
function whole(){loop=held=undefined;clear();action(app.outcome&&app.outcome.class.id!==app.course.id?'again':'start')}
// Whether the whole round can be ridden again from here.
const free=()=>!held&&!app.outcome?.waiting
function clear(){document.body.classList.remove('fencing','told');document.getElementById('told')?.remove();document.getElementById('threes')?.remove();html=goal=''}
// A round in the saddle that has come to its end, or a fall: the try is over,
// the page stays. True when this ride has no result.
export function fenceEnds(){if(!fencing())return false;loop!.frame();draw();return true}
const enter=()=>input.device==='pad'?hint('halt'):input.device==='keys'?`<kbd>${tr`Enter`}</kbd>`:''
function draw(){
 const l=loop,hud=document.getElementById('hud');if(!l||!hud)return
 document.body.classList.add('fencing');document.body.classList.toggle('told',!!l.told)
 let tally=document.getElementById('threes')
 if(!tally){tally=document.createElement('div');tally.id='threes';hud.append(tally);goal=''}
 const n=Math.min(3,l.row),mine=`<span>${tr`Fence ${l.fence}, three right in a row`}</span><i class="tally${n>2?' done':''}" role="img" aria-label="${tr`${n} of ${3}`}">${[0,1,2].map(i=>`<u${i<n?' class="on"':''}></u>`).join('')}</i>`
 if(mine!==goal)tally.innerHTML=goal=mine
 let box=document.getElementById('told')
 if(!l.told){box?.remove();html='';return}
 if(!box){box=document.createElement('div');box.id='told';hud.append(box);html='';since=performance.now()}
 const t=l.told,go=n>2&&free()
 const next=`<b>${t.lines[0]}</b><span>${t.lines[1]}</span><p><button data-act="fence-more">${hint('jump')}${tr`Again`}</button><button data-act="${go?'fence-round':'fence-out'}">${enter()}${go?tr`The whole round`:held?tr`Back to your round`:tr`The report`}</button></p>`
 if(next!==html){
  if(!html)announce(t.lines.join(' '))
  box.innerHTML=html=next;box.className=t.fault?'fault':t.good?'good':''
 }
}
// After every picture. The simulation stands still here.
export function fenceFrame(){
 if(!fencing()||app.screen!=='riding')return
 if(loop!.frame()){
  // Twice nobody pressed anything. Perhaps nobody is there.
  if(loop!.idle>1){loop!.idle=0;pause();return}
  back(true)
 }
 draw()
}
// The same press that asks for a jump asks for the next try, once the words
// have stood long enough that it cannot be meant for the fence.
const settled=()=>!!loop?.told&&performance.now()-since>320
let wrapped=false
function listen(){
 if(wrapped)return
 wrapped=true
 const press=input.press.bind(input)
 input.press=(k,down,force)=>{
  if(down&&fencing()&&app.screen==='riding'){
   if(k==='retry'||k==='jump'&&settled()){back();return}
   if(k==='jump'&&loop!.told)return
   if(k==='stop'&&settled()){decide();return}
  }
  press(k,down,force)
 }
 window.addEventListener('keydown',e=>{if(e.code==='Enter'&&!e.repeat&&fencing()&&app.screen==='riding'&&settled()){e.preventDefault();e.stopImmediatePropagation();decide()}},true)
}
const decide=()=>loop!.row>2&&free()?whole():out()
onRide({
 begin(run){listen();if(loop&&run!==loop.run){loop=held=undefined;clear()}},
 event(e,run,live){if(live&&loop?.run===run)loop.event(e)},
 leave(){loop=held=undefined;clear()}
})
// On the pause page: the last fence of a round, or the way out of the practice.
export function fenceRow():{act:string,name:string}|undefined{
 if(fencing())return {act:'fence-out',name:held?tr`Back to your round`:tr`The report`}
 if(!allowed()||app.run.from||app.run.finished)return
 const all=round(app.run.rec)
 return all.length?{act:'fence-last',name:tr`Ride fence ${all.at(-1)!.fence} again`}:undefined
}
on('fence*',n=>rideFence(app.lastResult,n))
// A round that is still going on has not written down yet what he went round.
on('fence-last',()=>{const {rec,sim}=app.run;rideFence(sim instanceof Core?{...rec,things:sim.minded}:rec,round(rec).length-1,true)})
on('fence-more',()=>back())
on('fence-out',()=>out())
on('fence-round',()=>whole())
