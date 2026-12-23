import {say,tr} from '../../../content/text'
import {schoolmaster,traitsOf} from '../../../content/horses'
import {neutral} from '../../../content/horse'
import {Happens} from '../../../content/ride-events'
import {bestKey} from '../../vault'
import {segment} from '../../../content/field'
import {challenge,goldTime} from '../../../content/pace'
import {award,type Award} from '../../awards'
import {arenasOf} from '../../career'
import {advance} from '../../competition'
import {Ghost,keepBest,personal,splitSheet} from '../../field'
import {saluteAt} from '../../grip'
import {rumble} from '../../haptics'
import {coreVersion} from '../../ride/core'
import {asksHimself,helpAt} from '../../ride/help'
import {because,distance,markOf,whyAt} from '../../ride/words'
import {coreOf,newest,ratedVersion} from '../../riding-core'
import {Run} from '../../run'
import {judgeJump,toBeat,twoRounds} from '../../show'
import {RideEvent,empty} from '../../sim'
import {carried} from '../../stride'
import {arrived} from '../../travel'
import {announce,btn,el,panel,row,ui} from '../../ui'
import {on} from '../actions'
import {persist,prepareRide,quality} from '../apply'
import {confirmation,page} from '../flow'
import {eventLabel,hint,primary,spoken,stat,time,titleOf} from '../format'
import {input} from '../input'
import {arrive} from '../pages/brief'
import {career} from '../pages/career'
import {finalRank} from '../pages/championships'
import {goHome,nextLesson} from '../pages/home'
import {classResult,results,rivals} from '../pages/results'
import {onScreen} from '../screens'
import {app,motion} from '../state'
import {aids,caption,hudView,notify,rate} from './hud'
import {tell} from './listen'
import {groundEvent} from './replay'
// A restart goes straight back to the start. The opening shot is for the
// first look at a course.
export function begin(again=false){
 app.grace=0
 if(!arrived(app.course)){arrive(app.course,()=>begin(again));return}
 const from=app.screen
 // The rivals of a championship and of the career were measured on the older riding.
 const version=app.course.entry||app.round?ratedVersion:newest(app.course.mode)
 const mount={...neutral,...app.lessonAt>=0?schoolmaster:traitsOf(app.course.circuit?.mount??app.horse)}
 page('riding');app.pausedSteps=[];app.run=new Run(coreOf(version),app.course,app.horse,helpAt(app.lessonAt>=0?1:app.cfg.help,version),app.course.entry?app.tiredFrom:app.round?.fatigue||0,app.rideStart,undefined,{version,mount})
 // Guided dressage follows the pattern, so the player can learn the aids.
 if(app.run.judge&&app.cfg.help===0)app.run.follow=true
 if(app.wide)app.run.rec.wide=true
 if(app.planned)app.run.line=app.planned
 app.modeHint='';app.streak=0;app.asked=-1;app.aidOn=carried();quality();prepareRide(app.course,app.horse);app.cam=0;app.hud=true;app.view.reset()
 app.target=app.course.entry?career.target():app.course.circuit&&(!twoRounds(app.course)||app.grandPrix)?toBeat(rivals()):undefined
 hudView()
 const best=app.rehearsal&&app.withGhost?personal(app.disk,app.course):undefined
 app.ghost=best?new Ghost(coreOf(best.version),best):undefined;app.ghostPose=undefined
 if(app.ghost)app.view.prepareGhost()
 tell.begin(app.run,app.course)
 if(app.course.mode===1)notify(tr`Enter at A in trot`,3.4)
 again=again||from==='riding'||from==='pause'
 // In a landscape the seats of that shot can stand behind a dune.
 app.opening=!app.cfg.reduced&&app.course.mode!==1&&!app.course.land&&!again&&app.lessonAt<0
 if(again)el('card').hidden=true
 app.carry=0;app.startWait=true;app.lastView=0;app.tickTime=0
}
// The aids of this tick. Below Expert an aid that comes too soon is kept for
// the spot, where it earns a weak push instead of a refusal.
function aidsNow(){
 const c=input.read(app.run.judge?.m?.special||0)
 c[6]=app.run.rec.help
 if(c[5]&8){app.asked=app.run.s[0]}
 if(app.run.version<coreVersion&&app.run.rec.help===1&&!app.run.judge)c[5]=app.aidOn(app.course,app.run.s,c[5])
 return c
}
export function pause(reason=''){
 if(app.screen==='riding')app.pausedSteps=input.steps.slice()
 page('pause','riding')
 const d=app.run.judge
 panel(tr`Paused`,titleOf(app.course),`<div class="stats">${stat(tr`Time`,time(app.run.s[26]))}${stat(d?tr`Score`:tr`Faults`,d?app.run.score.toFixed(2)+'%':String(+app.run.s[27].toFixed(1)))}</div>
 ${reason?'<p>'+reason+'</p>':''}${d&&!d.done?'<p class="now">'+say(d.m.name)+'. '+spoken(d.m.aid)+'.</p>':''}
 <div class="list">${app.course.entry?'':row('retry',tr`Restart`,'')}${row('guide',tr`Course guide`,'')}${row('line',app.run.follow?tr`Steer it yourself`:tr`Follow the line for me`,'')}${d?row('omit',tr`Skip this movement`,tr`Scores zero`):''}${row('photo',tr`Photo mode`,'')}${row('settings',tr`Settings`,'')}${app.lessonAt<0?row('retire',tr`Retire`,''):''}${app.course.entry?'':row('leave',tr`Main menu`,'')}</div>`,primary('continue',tr`Continue`),false,'')
}
export function resume(){
 page('riding');input.steps=app.pausedSteps.slice();app.pausedSteps=[];hudView();el('card').hidden=true;app.startWait=true;app.carry=0;app.lastView=0
 app.grace=app.run.s[4]>1&&!app.run.s[29]?1500:0
}
function countIn(ms:number){
 app.grace=Math.max(0,app.grace-ms)
 let e=document.getElementById('count')
 if(!app.grace){e?.remove();return}
 if(!e){e=document.createElement('div');e.id='count';e.setAttribute('role','status');ui.append(e)}
 const n=String(Math.ceil(app.grace/500))
 if(e.textContent!==n)e.textContent=n
}
const jolts:number[]=[Happens.Stumble,Happens.Unseated,Happens.Spook,Happens.Buck]
function record(e:RideEvent){
 const s=app.run.s
 groundEvent(e)
 tell.event(e,app.run)
 if(e.type===6||e.type===5||e.type===14)app.view.jolt(e.type===5?.35:e.type===6?.8:1)
 if(!app.run.replaying){
  if(e.type===1&&s[6]>=3&&e.limb%2){rumble(input.index,(e.limb===3)===(s[8]>0)?'lead':'hoof',app.cfg.rumble);if((e.limb===3)===(s[8]>0))pulse()}
  if(e.type===2||e.type===9){caption(e.type===2?tr`Bell`:tr`Bell and applause`);rumble(input.index,'bell',app.cfg.rumble)}
  if(e.type===3&&e.jump){
   const at=distance(e.jump)
   app.streak=at.grade>=2?app.streak+1:0
   rate(at.label,['bad','late','good','best'][at.grade],at.metres)
   rumble(input.index,'takeoff',app.cfg.rumble)
  }else if(e.type===3&&app.course.mode!==1){
   const jump=judgeJump(e.approach,app.course.g[e.index].w),early=app.asked<0?0:(e.tick-app.asked)/120-.5
   app.streak=jump.grade>=2?app.streak+1:0
   rate(jump.label,['bad','late','good','best'][jump.grade],jump.label==='Early'&&early>.05&&aids()===1?early.toFixed(1)+' s':'')
   rumble(input.index,'takeoff',app.cfg.rumble)
  }
  if(e.type===12)rumble(input.index,app.course.g[e.index]?.k===2?'water':'land',app.cfg.rumble)
  if([6,7,8].includes(e.type)){
   const why=app.run.version<coreVersion?undefined:whyAt(app.run.rec.events,e),reason=why&&because(why.cause,why.off)
   app.streak=0;rate(e.type===6?tr`Rail`:e.type===7?tr`Refusal`:tr`Water`,'fault','+'+(+e.value.toFixed(1))+(reason?' · '+reason:''));announce(tr`${eventLabel(e)}, ${e.value} faults`)
   caption(e.type===6?tr`Rail falls`:e.type===7?tr`Horse stops`:tr`Splash`)
   rumble(input.index,e.type===6?'rail':'stop',app.cfg.rumble)
   if(e.type===7&&app.lessonAt<0&&aids()<2)notify(tr`Hold ${hint('down')} to step back, then ride at it again.`,3.4)
  }
  if(e.type===4&&app.course.mode===2&&app.course.id==='xc'&&segment(app.course.g[e.index].num).b===app.course.g[e.index].num){
   const name=segment(app.course.g[e.index].num).name
   const split=splitSheet(app.run.rec).at(-1)
   if(split)notify(tr`${name} · ${time(split.duration)} · ${Math.round(split.pace)} m/min`,3)
  }
  if(e.type===4&&app.course.mode===2&&(app.course.g[e.index].alt||app.course.g[e.index+1]?.alt))notify(tr`Fence ${app.course.g[e.index].num} · ${(e.value?tr`Wide`:tr`Direct`)} · ${time(s[26])}`)
  if([14,15,16,Happens.StirrupLost,Happens.StirrupFound,Happens.RiderFall].includes(e.type))notify(eventLabel(e),2)
  if(jolts.includes(e.type)&&e.value>.25)rumble(input.index,'stop',app.cfg.rumble)
 }
 if(!app.run.replaying||app.seekSpeed===1)app.audio.play(e,app.course,s,app.horse)
}
// A blink beside the strap for every stride, for riders who cannot hear them.
function pulse(){
 if(!app.cfg.captions)return
 const strap=ui.querySelector('.strap')
 strap?.classList.remove('beat');void (strap as HTMLElement)?.offsetWidth;strap?.classList.add('beat')
}
const earn=(id:Award)=>{if(award(id))app.earned.push(id)}
export function endRide(retired=false){
 app.lastResult=app.run.finish(retired?6:0)
 tell.end(app.lastResult,app.run)
 const r=app.lastResult.result
 if(app.lastResult.steps.length){
  app.disk.rides.unshift(app.lastResult);app.disk.rides.length=Math.min(8,app.disk.rides.length)
  if(r.status===1){
   const key=bestKey(app.lastResult)
   const v=app.course.mode===1?-r.score:r.score*10000+r.time
   app.disk.best[key]=Math.min(app.disk.best[key]??Infinity,v)
  }
 }
 if(app.course.mode===2&&r.status===1)keepBest(app.disk,app.lastResult)
 app.earned=[]
 honours(r)
 if(app.round){advance(app.round,r,app.run.s[12]);app.disk.session=app.round}
 if(app.course.entry)career.finished(app.lastResult,app.course,app.run.s[12]).forEach(earn)
 app.outcome=app.course.circuit&&!app.course.entry?classResult(r):undefined
 if(app.outcome&&!app.outcome.waiting&&twoRounds(app.outcome.class)){
  if(app.outcome.place===1)earn('grandprix')
  if(app.outcome.class!==app.course&&r.status===1&&!r.score)earn('jumpoff')
 }
 if(app.round?.reason==='Championship complete'&&finalRank(app.round)<=3)earn('podium')
 if(arenasOf([...app.disk.career?[app.disk.career]:[],...app.disk.parked??[]]).size>=10)earn('tour10')
 persist()
 if(!retired&&!app.cfg.reduced&&app.run.judge?.saluteTick===app.run.s[0]){
  // Results and championship state are committed before the presentation.
  page('bow','results')
  ui.innerHTML=`<div class="bow">${btn('sheet',tr`View marks`)}</div>`
  app.bowStart=performance.now();app.lastView=0
 }else results()
}
function honours(r:{status:number,score:number,time:number}){
 if(r.status!==1)return
 const clear=app.course.mode!==1&&!r.score
 if(clear)earn('first')
 if(nextLesson()<0)earn('lesson')
 if(clear&&app.course.night)earn('night')
 if(clear&&challenge(app.course)&&r.time<=goldTime(app.course,app.horse))earn('gold')
 if(clear&&app.course.circuit&&app.run.rec.help===helpAt(2,app.run.version))earn('expert')
 if(clear&&(app.course.id==='xc'||app.course.land)&&r.time<=app.course.limit)earn('field')
 if(app.course.mode===1&&r.score>=70)earn('dressage')
 const lifts=app.run.rec.events.filter(e=>e.type===3)
 if(clear&&asksHimself(app.run.rec)&&lifts.length>=10&&lifts.every(e=>(e.jump?distance(e.jump):judgeJump(e.approach,app.course.g[e.index].w)).grade>=2))earn('perfect')
}
// Advance the authoritative 120 Hz simulation between slow presents.
// The display and the timer consume one elapsed-time accumulator on the
// same thread. Neither predicts hoof events or advances a paused ride.
export function advanceRide(live:boolean){
  const rep=!live
  const s=app.run.s
  const now=performance.now(),delta=(now-app.tickTime)*.001;app.tickTime=now
  if(live&&!app.startWait&&(delta>3||now-app.lastDisplay>3000)){pause(tr`Display interrupted. The competition clock is held.`);return}
  if(live&&app.grace&&!app.startWait){countIn(delta*1000);app.carry=0;return}
  if(live||app.play)app.carry+=delta*120*(live?1:app.seekSpeed)
  const audible=live||app.play&&app.seekSpeed===1
  if(audible)app.audio.impacts.listen(app.view.listener())
  while(app.carry>=1&&!app.run.finished&&(!rep||s[0]<app.run.rec.ticks)){
   if(app.carry<2)motion.previous.set(s)
   const prev=app.run.judge?.index
   app.run.step(rep?empty():aidsNow(),record)
   if(audible)app.audio.impacts.step(app.course,s,app.run.rails)
   if(live&&app.run.judge&&app.run.judge.index!==prev){let a=app.run.judge.marks.at(-1)!;notify(say(a.name)+' <b>'+a.mark.toFixed(1)+'</b>',1.9)}
   app.carry--
  }
  if(audible)app.audio.flush(s[0],app.course)
}
let rideTimer:number|undefined
export function stopPulse(){
 if(rideTimer!==undefined){clearInterval(rideTimer);rideTimer=undefined}
}
export function startPulse(){
 stopPulse()
 rideTimer=window.setInterval(()=>{
  if(document.hidden||app.presentation||app.startWait||app.run.finished)return
  const live=app.screen==='riding'
  if(!live&&!(app.screen==='replay'&&app.play))return
  advanceRide(live)
 },1000/120)
}
// What the buttons do.
on('start warm',(_,a)=>{const again=app.screen==='results'||app.screen==='restart';app.rideStart=a==='warm'?1:again?app.rideStart:0;begin(again)})
on('continue',()=>resume())
on('pause lost',(_,a)=>pause(a==='lost'?tr`Controller disconnected. Continue on the keyboard or reconnect.`:''))
on('retry',(_,a)=>{
 if(app.course.entry){notify(tr`A round of the career cannot be ridden again.`);return}
 // Only a championship round is worth a question.
 if(app.screen==='results'){if(!app.round&&!app.outcome?.waiting)begin(true)}
 else if(app.rehearsal||!app.round)begin(true)
 else{if(app.screen==='riding')pause();confirmation('restart',tr`Restart?`,tr`This attempt is discarded. Earlier scores stay.`,'start',tr`Restart`)}
})
on('leave',(_,a)=>{
 // Only a round that has cost some time is worth a question.
 if(!app.round&&!app.course.entry&&app.run.s[26]<20)goHome()
 else confirmation('leave',tr`Leave the arena?`,tr`This attempt is discarded.`,'home',tr`Leave`)
})
on('retire',()=>confirmation('retire',tr`Retire?`,app.course.entry?tr`The round counts as retired. You keep your other results.`:app.round?tr`This ends the championship.`:tr`The round ends here.`,'retired',tr`Retire`))
on('retired',()=>endRide(true))
on('line',()=>{app.run.follow=!app.run.follow;if(app.screen==='pause')resume();notify(app.run.follow?tr`Following the line`:tr`You have the reins`)})
on('omit',()=>{resume();input.queue|=128})
onScreen('riding',{open:resume})
onScreen('pause',{open:()=>pause()})
onScreen('bow',{frame(now,dt){
 const elapsed=(now-app.bowStart)*.001
 if(elapsed>=1.65)results()
 else if(!app.lastView||now-app.lastView>(app.view.software?110:16)){
  const t=app.run.s[0]
  app.view.draw(app.run.s,dt,t/120+elapsed,app.cam,true,app.cfg.dist,app.cfg.fov,saluteAt(t+elapsed*120,t),0,app.run.sinceTouchdown(),false,false,app.run.prepared,app.run.leanAt(),app.run.lookAt(),app.run.rec.version,app.run.travelAt(),app.run.shoesAt(),app.run.rails)
  app.lastView=now
 }
}})
