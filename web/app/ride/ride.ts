import {say,tr} from '../../../content/text'
import {logCosts} from '../../nature/fence-names'
import {atHome} from '../../../content/home'
import {schoolmaster,traitsOf} from '../../../content/horses'
import {neutral} from '../../../content/horse'
import {Ends,Happens,St,unpackAssists} from '../../../content/ride-events'
import {between} from '../pace'
import {bestKey,type Ride} from '../../vault'
import {segment} from '../../../content/field'
import {challenge} from '../../../content/pace'
import {label,type Course} from '../../../content/courses'
import {engine} from '../../engine/engine'
import {standing,watched} from '../../horse/falls'
import {heaveOf,palmOf,puffOf} from '../../horse/reactions'
import {won} from '../../ride/brave'
import {award,type Award} from '../../awards'
import {arenasOf} from '../../career'
import {lastOver,mayRoll,rollIn} from './again'
import {dayOf,ridingOn} from './riding'
import {dayOf as onDay} from '../../../content/today'
import {advance,tiredOf} from '../../competition'
import {Ghost,keepBest,personal,splitSheet} from '../../field'
import {saluteAt} from '../../grip'
import {reins,rumble} from '../../haptics'
import {Pulse,type Felt} from '../../hands/pulse'
import {noteRound} from '../../ride/better'
import {court,helpInTest} from '../../ride/court'
import {coreVersion,ownBody,realAids} from '../../ride/core'
import {groundOf} from '../../ride/ground'
import {asksHimself,helpAt} from '../../ride/help'
import {canterKey,helpNow,helpOn,steer} from '../../interface/aids'
import {aidsName} from '../../interface/aids-page'
import {layoutName} from '../../interface/controls-page'
import {forRide} from '../../interface/tack'
import {coreOf,ensureCore,ensureCores,hasCore} from '../../riding-core'
import {Run,again as takeUp} from '../../run'
import {judgeJump,toBeat,twoRounds} from '../../show'
import {RideEvent,empty} from '../../sim'
import {carried} from '../../stride'
import {arrived} from '../../travel'
import {announce,btn,el,panel,row,ui} from '../../ui'
import {on} from '../actions'
import {offered} from '../../interface/steer-cue'
import {company} from '../company'
import {first} from '../../interface/first'
import {persist,prepareRide,quality} from '../apply'
import {action,confirmation,page} from '../flow'
import {minutes,timeOf} from '../../interface/names'
import {backHint,clocked,dueling,eventLabel,hint,primary,roaming,spoken,stat,titleOf} from '../format'
import {input} from '../input'
import {arrive} from '../pages/brief'
import {career} from '../pages/career'
import {finalRank} from '../pages/championships'
import {goHome,nextLesson} from '../pages/home'
import {classResult,results,rivals} from '../pages/results'
import {rideAway} from '../../show/away'
import {Visitor} from '../../show/duel/visitor'
import {onScreen} from '../screens'
import {app,motion} from '../state'
import {helpOf} from '../../interface/lesson'
import {finish,televised,verdict} from '../../interface/finish'
import {counting,todayDone} from '../../interface/today-page'
import {aids,caption,clearHudDom,hudView,markOf,notify} from './hud'
import {pulseStrapBeat} from '../../interface/strap'
import {tell} from './listen'
import {atLiberty} from './free'
import {matchOf} from '../match'
import {fenceEnds,fenceRow,fencing,quick} from '../../interface/fence-again-page'
import {afterwards} from '../../career/watch/page'
import {guestIn} from '../../career/home/guest'
import {groundEvent} from './replay'
import {OwnFeet} from '../../horse/own-feet'
import {bestOf} from '../../interface/clock'
import {aim,clockDone} from '../../interface/clock-page'
import {wildDone} from '../../interface/wild-page'
import {curtain} from '../../interface/curtain'
import {knownOf} from '../../career/recall/rules'
import {tidyLater,tidyNow} from '../tidy'
import {lineLent,lineSaid} from '../../interface/lent-line'
const EMPTY_CMD=empty()
let rideLoadSeq=0
// A restart goes straight back to the start. The opening shot is for the
// first look at a course.
export function begin(again=false){
 const seq=++rideLoadSeq
 app.grace=breath=0
 const day=dayOf(app.course),version=ridingOn(app.course,day)
 if(!arrived(app.course)){if(!hasCore(version))ensureCore(version).catch(()=>{});arrive(app.course,()=>begin(again));return}
 const mine=clocked()?bestOf(app.disk,app.course.id):undefined,best=mine??(app.rehearsal&&app.withGhost?personal(app.disk,app.course):undefined)
 const guest=guestIn(app.course),his=guest?.ride
 const missing:number[]=[]
 if(!hasCore(version))missing.push(version)
 if(his&&!hasCore(his.version))missing.push(his.version)
 else if(!his&&best&&!hasCore(best.version))missing.push(best.version)
 if(missing.length){ensureCores(missing).then(()=>{if(seq===rideLoadSeq)begin(again)},()=>{if(seq===rideLoadSeq)notify(tr`The ride could not be loaded. Check the connection and try again.`,4)});return}
 const from=app.screen;input.fresh()
 if(day)app.tiredFrom=day.fatigue
 const mount=day?.mount??app.course.lent?.mount??{...neutral,...app.lessonAt>=0?schoolmaster:traitsOf(app.course.circuit?.mount??app.horse)}
 // Once more the same: the ride before, or the one that is still going on.
 const once=again||from==='riding'||from==='pause',last=once&&app.lessonAt<0&&!dueling()?from==='riding'||from==='pause'?app.run.rec:lastOver(app.course.id)??(clocked()?bestOf(app.disk,app.course.id):undefined):undefined
 // The jump-off again: the first round stands as it was.
 const first=app.outcome?.first;if(once&&!app.grandPrix&&first?.off===app.course)app.grandPrix={course:first.course,line:first.line}
 const still=curtain(app.run?.course,app.course);page('riding');app.pausedSteps=[];quality();prepareRide(app.course,app.horse)
 if(once)tidyNow()
 lineLent()
 const make=()=>{
  const help=app.lessonAt>=0?helpOf(app.lessonAt,false):helpOn(app.course,app.cfg,version),helped=version>=22&&unpackAssists(help).takeOff
  const run=new Run(coreOf(version),app.course,app.horse,help,app.course.entry?app.tiredFrom:app.round?tiredOf(app.round,app.course):0,app.rideStart,undefined,{version,mount,ground:groundOf(app.course,version),things:app.view.things,tack:forRide(app.course,version),taught:day?.taught,known:knownOf(day?.recall,app.course,helped)})
  if(app.lessonAt<0)steer(run,app.cfg)
  // Guided dressage follows the pattern, so the player can learn the aids.
  if(run.judge&&app.cfg.help===0)run.follow=true
  if(app.wide)run.rec.wide=true
  if(app.planned)run.line=app.planned
  return run
 }
 app.run=make();let rolling=mayRoll(app.run,last)
 if(rolling&&!rollIn(app.run,last!)){rolling=false;app.run=make()}
 app.modeHint='';app.streak=0;app.asked=-1;app.aidOn=carried();app.cam=0;app.hud=true;app.view.reset()
 app.target=clocked()?aim()?.time:app.course.entry?career.target():app.course.circuit&&(!twoRounds(app.course)||app.grandPrix)?toBeat(rivals())?.time:undefined
 hudView()
 app.ghost=his?new Visitor(coreOf(his.version),his,app.course):best?new Ghost(coreOf(best.version),best,!!mine):undefined;app.ghostPose=undefined
 if(app.ghost)app.view.prepareGhost(his&&guest.who,his&&guest.taken)
 again=app.again=once
 // In a landscape the seats of that shot can stand behind a dune.
 app.opening=!app.cfg.reduced&&app.course.mode!==1&&!app.course.land&&!again&&app.lessonAt<0
 pulse.clear(app.run.version);tell.begin(app.run,app.course)
 if(app.course.mode===1)notify(tr`Enter at A in trot`,3.4)
 lineSaid(again)
 if(again)el('card').hidden=true
 app.carry=0;app.startWait=true;app.lastView=0;app.tickTime=0;still()
 if(rolling)breathe(450)
}
// The aids of this tick. Below Expert an aid that comes too soon is kept for
// the spot, where it earns a weak push instead of a refusal.
function aidsNow(at:number){
 // Nobody has the reins in the first minute until one press has taken them, and that press is no aid.
 if(first.waiting)input.clear()
 const c=input.read(app.run.judge?.m?.special||0,at)
 c[6]=helpNow(app.run)
 if(app.run.judge&&app.run.version>=court)c[6]=helpInTest(c[6],app.run.s)
 if(app.run.version>=ownBody)while(c.length<10)c.push(0)
 if(c[5]&8){app.asked=app.run.s[0]}
 if(app.run.version<coreVersion&&c[6]===1&&!app.run.judge)c[5]=app.aidOn(app.course,app.run.s,c[5])
 return c
}
// A finished round from one moment on, with the rider in the saddle again. The
// horse canters on after a short count. It is practice and counts for nothing.
export function fromHere(ride:Ride,tick:number){
 const seq=++rideLoadSeq
 if(!hasCore(ride.version)){ensureCore(ride.version).then(()=>{if(seq===rideLoadSeq)fromHere(ride,tick)},()=>{if(seq===rideLoadSeq)notify(tr`The ride could not be loaded. Check the connection and try again.`,4)});return}
 practise(()=>takeUp(coreOf(ride.version),ride,tick,app.view.things),ride.c,ride.horse)
 notify(tr`Practice. Does not count.`,3)
}
// Puts the rider into the saddle of a ride that is under way. A new ride is made
// once the ring stands, because the horse goes round what is in it.
export function practise(ridden:Run|(()=>Run),course:Course,horse:number){
 rideLoadSeq++
 page('riding');app.pausedSteps=[];app.course=course;app.horse=horse
 quality();prepareRide(app.course,app.horse);app.run=typeof ridden==='function'?ridden():ridden
 app.modeHint='';app.streak=0;app.asked=-1;app.aidOn=carried();app.cam=0;app.hud=true;app.view.reset()
 app.target=undefined;app.ghost=app.ghostPose=undefined;app.opening=false
 hudView();pulse.clear(app.run.version);tell.begin(app.run,app.course);el('card').hidden=true
 app.carry=0;app.startWait=true;app.lastView=0;app.tickTime=0;breath=0;app.grace=1500
}
export function pause(reason=''){
 rideLoadSeq++;clearHudDom();countEl=null
 if(app.screen==='riding')app.pausedSteps=input.steps.slice()
 tidyLater()
 page('pause','riding')
 const d=app.run.judge,own=atLiberty(app.run),fence=own??fenceRow()
 panel(tr`Paused`,titleOf(app.course),`${own?'':`<div class="stats">${stat(tr`Time`,timeOf(app.course,app.run.s[26]))}${stat(d?tr`Score`:tr`Faults`,d?app.run.score.toFixed(2)+'%':String(+app.run.s[27].toFixed(1)))}</div>`}
 ${reason?'<p>'+reason+'</p>':''}${d&&!d.done?'<p class="now">'+say(d.m.name).replace(/^.* · /,'')+'. '+spoken(d.m.aid)+'.</p>':''}
 <div class="list">${fence?row(fence.act,typeof fence.name==='string'?fence.name:fence.name(),''):''}${(own?.more?.()??[]).map(q=>row(q[0],q[1],'')).join('')}${own||app.course.entry||counting()||dueling()?'':row('retry',fencing()?tr`Ride the whole round`:tr`Restart`,'')}${app.lessonAt>=0?row('skip',tr`Skip this lesson`,''):''}${own?'':row('guide',tr`Course guide`,'')}${row('line',app.run.follow?tr`Steer it yourself`:tr`Follow the line for me`,'')}${d?row('omit',tr`Skip this movement`,tr`Scores zero`):''}${row('photo',tr`Photo mode`,'')}${d||app.lessonAt>=0?'':row('aids',tr`Assists`,'',aidsName())}${row('controls',tr`Controls`,'',layoutName())}${row('settings',tr`Settings`,'')}${app.lessonAt<0&&!fencing()&&!own?row('retire',tr`Retire`,''):''}${own||app.course.entry||counting()?'':row('leave',tr`Main menu`,'')}</div>`,primary('continue',tr`Continue`),false,'')
}
export function resume(){
 page('riding');input.steps=app.pausedSteps.slice();app.pausedSteps=[];hudView();el('card').hidden=true;app.startWait=true;app.carry=0;app.lastView=0
 breath=0;app.grace=app.run.s[4]>1&&!app.run.s[29]?1500:0
}
// The picture dips and holds for a breath, so that nobody takes the reins in a fright.
let breath=0,countEl:HTMLElement|null=null
function breathe(ms:number){
 app.grace=breath=ms
 const dip=document.createElement('div');dip.id='dip';dip.onanimationend=()=>dip.remove();document.getElementById('hud')?.append(dip)
}
function countIn(ms:number){
 app.grace=Math.max(0,app.grace-ms)
 let e=countEl?.isConnected?countEl:document.getElementById('count')
 if(!app.grace){e?.remove();countEl=null;return}
 if(!e){e=document.createElement('div');e.id='count';e.setAttribute('role','status');ui.append(e)}
 countEl=e
 // A lesson waits longer, so that a sentence can be read. Only the last three count.
 const n=app.grace>1500||app.grace<=Math.max(quick(),breath)?'':String(Math.ceil(app.grace/500))
 if(e.textContent!==n)e.textContent=n
}
// A fence met well enough that nobody has to say anything.
const wellMet=(e:RideEvent)=>e.jump?Math.abs(e.jump.off??0)<.36:judgeJump(e.approach,app.course.g[e.index].w).grade>=2
// The first rail of a round, where a round may be given up: the key that puts him back is
// named until he has used it twice.
let pressed=0
const mayGiveUp=()=>!app.course.entry&&!app.round&&!app.run.judge&&!app.run.from&&app.lessonAt<0&&!counting()&&!dueling()&&!fencing()&&!atLiberty(app.run)
function offerAgain(){if(pressed<2&&mayGiveUp())notify(tr`${hint('retry')} Ride again`,3.4)}
function record(e:RideEvent){
 const s=app.run.s,t=e.type
 groundEvent(e)
 const own=feet.silent(e,app.run.landed?.felt)
 tell.event(e,app.run)
 if(t===6||t===5||t===14)app.view.jolt(t===5?.35:t===6?.8:1)
 if(!app.run.replaying){
  // At home no bell rings, and where he has saluted it has rung already.
  const bell=t===Happens.Start||t===Happens.Finish,rings=bell&&!atHome(app.course)&&!(t===Happens.Start&&app.audio.rung)
  if((!bell||rings)&&!own)play(pulse.event(e,s,app.run.version>=realAids&&!app.run.judge,app.course.g[e.index]?.k===2))
  if(t===Happens.Step&&s[6]>=3&&e.limb===(s[8]>0?3:1))beat()
  if(rings)caption(t===Happens.Start?tr`Bell`:tr`Bell and applause`)
  if(t===3&&app.course.mode!==1)app.streak=wellMet(e)?app.streak+1:0
  if(t===6||t===7||t===8||t===Happens.WrongWay&&e.value){
   app.streak=0;announce(tr`${eventLabel(e)}, ${e.value} faults`)
   if(t===6&&s[27]===e.value)offerAgain()
   if(t!==Happens.WrongWay)caption(t===6?e.value===logCosts?tr`Log falls`:tr`Rail falls`:t===7?tr`Horse stops`:tr`Splash`)
   if(t===7&&app.lessonAt<0&&aids()<2)notify(app.run.round?tr`${hint(canterKey(app.run,input.device==='pad'))} Come round again`:tr`Hold ${backHint()} to step back`,3.4)
  }
  if(t===4&&app.course.mode===2&&app.course.id==='xc'&&segment(app.course.g[e.index].num).b===app.course.g[e.index].num){
   const name=segment(app.course.g[e.index].num).name
   const split=splitSheet(app.run.rec).at(-1)
   if(split)notify(tr`${name}, ${minutes(split.duration)}, ${Math.round(split.pace)} m/min`,3)
  }
  if(t===4&&app.course.mode===2&&(app.course.g[e.index].alt||app.course.g[e.index+1]?.alt)){
   const seconds=e.value?0:won(app.course,e.index),{num}=app.course.g[e.index]
   notify(seconds?tr`Fence ${num}, Direct, ${seconds} s won`:tr`Fence ${num}, ${(e.value?tr`Wide`:tr`Direct`)}, ${minutes(s[26])}`)
  }
  if(t===Happens.WrongWay&&e.value){const g=app.course.g[s[24]];notify(tr`${eventLabel(e)}, ${e.value} faults.`+(g?.k?' '+tr`Ride back to ${label(g)}.`:''),4)}
  else if(t===14||t===15||t===16||t===Happens.StirrupLost||t===Happens.StirrupFound||t===Happens.RiderFall)notify(eventLabel(e),2)
 }
 if(!own&&(!app.run.replaying||app.seekSpeed<=1))app.audio.play(e,app.course,s,app.horse)
}
// What the horse gives back to hands and seat: web/hands/pulse.ts.
const pulse=new Pulse()
// And what his own feet say after a fence.
const feet=new OwnFeet()
const play=(f:Felt|undefined)=>{if(f)rumble(input.motor,f.kind,app.cfg.rumble,f.hands,f.much)}
// A blink beside the strap for every stride, for riders who cannot hear them.
function beat(){
 if(!app.cfg.captions)return
 pulseStrapBeat()
}
const earn=(id:Award)=>{if(award(id))app.earned.push(id)}
export function endRide(retired=false){
 rideLoadSeq++;clearHudDom();countEl=null
 if(fenceEnds())return
 const own=atLiberty(app.run);if(own){own.over();return}
 app.lastResult=app.run.finish(retired?6:0)
 tell.end(app.lastResult,app.run)
 const r=app.lastResult.result
 if(app.run.from){app.earned=[];app.outcome=undefined;results();return}
 // The ride of two on one computer stands in no book of the player, nor does one in the final on four horses.
 const here=matchOf(app.course)
 if(here){
  app.earned=[];app.outcome=undefined;here.ridden(app.lastResult)
  if(!retired&&rideAway())verdict();else results()
  return
 }
 if(clocked())clockDone(app.lastResult)
 if(roaming())wildDone(app.lastResult)
 if(app.lastResult.steps.length){
  app.disk.rides.unshift(app.lastResult);app.disk.rides.length=Math.min(8,app.disk.rides.length)
  if(r.status===1){
   const key=bestKey(app.lastResult)
   const v=app.course.mode===1?-r.score:r.score*10000+r.time
   app.disk.best[key]=Math.min(app.disk.best[key]??Infinity,v)
  }
 }
 if(app.course.mode===0&&app.lessonAt<0&&app.lastResult.version>=ownBody)app.disk.rounds=noteRound(app.disk.rounds,app.lastResult,Math.round(100*Math.max(...app.course.g.map(g=>g.h||0))),onDay())
 if(app.course.mode===2&&r.status===1)keepBest(app.disk,app.lastResult)
 app.earned=[]
 if(clocked()){
  app.outcome=undefined;persist()
  if(!retired&&rideAway())verdict();else results()
  return
 }
 honours(r)
 if(app.round){advance(app.round,r,app.run.s[12]);app.disk.session=app.round}
 if(app.course.entry){career.finished(app.lastResult,app.course,app.run.s[12]).forEach(id=>afterwards(()=>earn(id)));company()}
 app.outcome=app.course.circuit&&!app.course.entry?classResult(r):undefined
 if(app.outcome)todayDone(app.outcome,r)
 if(app.outcome?.place===1&&challenge(app.outcome.class))earn('gold')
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
 }else if(!retired&&r.status===Ends.Unsafe&&engine()&&!app.cfg.reduced){
  // He has gone over a fixed fence. The ride is at its end, he is not: horse/falls.ts.
  page('bow','results')
  ui.innerHTML=`<div class="bow">${btn('sheet',tr`Continue`)}</div>`
  app.bowStart=performance.now();app.lastView=0
 }else if(!retired&&rideAway())verdict()
 else if(!retired&&televised())finish()
 else results()
}
function honours(r:{status:number,score:number,time:number}){
 if(r.status!==1)return
 const clear=app.course.mode!==1&&!r.score
 if(clear)earn('first')
 if(nextLesson()<0)earn('lesson')
 if(clear&&app.course.night)earn('night')
 if(clear&&app.course.circuit&&app.run.rec.help===helpAt(2,app.run.version)&&!app.run.rec.follow)earn('expert')
 if(clear&&(app.course.id==='xc'||app.course.land)&&r.time<=app.course.limit)earn('field')
 if(app.course.mode===1&&r.score>=70)earn('dressage')
 const lifts=app.run.rec.events.filter(e=>e.type===3)
 if(clear&&asksHimself(app.run.rec)&&lifts.length>=10&&lifts.every(wellMet))earn('perfect')
}
// Advance the authoritative 120 Hz simulation between slow presents.
// The display and the timer consume one elapsed-time accumulator on the
// same thread. Neither predicts hoof events or advances a paused ride.
// until: the moment that the picture shows. Without one it goes on in between.
export function advanceRide(live:boolean,until=between(performance.now()),polled=false){
 const rep=!live
 const s=app.run.s
 const now=Math.max(until,app.tickTime),delta=(now-app.tickTime)*.001;app.tickTime=now
 // A long first picture before the clock runs takes nothing from anybody: he just goes on.
 if(live&&!app.startWait&&s[25]<0&&(delta>3||now-app.lastDisplay>3000)){app.lastDisplay=now;app.carry=0;return}
 if(live&&!app.startWait&&(delta>3||now-app.lastDisplay>3000)){pause(tr`Display interrupted. The clock is stopped.`);return}
 if(live&&app.grace&&!app.startWait){countIn(delta*1000);app.carry=0;return}
 if(live||app.play)app.carry+=delta*120*(live?1:app.seekSpeed)
 // A controller is read as often as the ride goes on, and not only once a picture.
 if(live&&!app.photo&&!polled){input.poll(true,0);if(app.screen!=='riding')return}
 const audible=live||app.play&&app.seekSpeed<=1,pace=live?1:app.seekSpeed
 const willStep=app.carry>=1&&!app.run.finished&&(!rep||s[0]<app.run.rec.ticks)
 if(!willStep&&!polled)return
 if(audible){app.audio.impacts.listen(app.view.listener());app.audio.from(app.cam===2?'saddle':live?'mounted':'stand')}
 while(app.carry>=1&&!app.run.finished&&(!rep||s[0]<app.run.rec.ticks)){
  if(app.carry<2)motion.previous.set(s)
  const prev=app.run.judge?.index
  app.run.step(rep?EMPTY_CMD:aidsNow(now-(app.carry-1)*1000/120),record);if(!rep&&app.run.version>=realAids)play(pulse.step(s))
  const own=feet.step(s,app.run.landed?.felt);if(own){if(!rep&&app.run.version>=realAids&&!app.run.judge)play(pulse.takes(own.own));if(audible)app.audio.play(own,app.course,s,app.horse)}
  tell.step(app.run)
  if(audible)app.audio.impacts.step(app.course,s,app.run.rails)
  if(live&&app.run.judge&&app.run.judge.index!==prev){const a=app.run.judge.marks.at(-1)!;markOf(a.name,a.mark)}
  app.carry--
 }
 if(live&&app.run.version>=realAids){pulse.heave=heaveOf(app.view.actor);play(pulse.palm(palmOf(app.view.actor)))}
 if(live&&app.run.version>=realAids)reins(input.motor,pulse.reins(s),app.cfg.rumble)
 if(audible){app.audio.impacts.blows(s,puffOf(app.view.actor),heaveOf(app.view.actor));app.audio.impacts.pats(s,palmOf(app.view.actor));app.audio.flush(s[0],app.course,pace);if(pace===1)app.ghost?.flush(app.audio,s,s[0])}
}
let rideTimer:number|undefined
export function stopPulse(){
 if(rideTimer!==undefined){clearInterval(rideTimer);rideTimer=undefined}
}
const pulseTick=()=>{
 if(document.hidden||app.presentation||app.startWait||app.run.finished)return
 const live=app.screen==='riding'
 if(!live&&!(app.screen==='replay'&&app.play))return
 advanceRide(live)
}
export function startPulse(){
 stopPulse()
 rideTimer=window.setInterval(pulseTick,1000/120)
}
// What the buttons do.
on('start warm',(_,a)=>{const again=app.screen==='results'||app.screen==='restart';app.rideStart=a==='warm'?1:again?app.rideStart:0;begin(again)})
on('continue',()=>resume())
// "Again from here": again1234 from the report or from the replay of a round.
on('again*',tick=>{const ride=app.screen==='replay'?app.run.rec:app.lastResult;if(ride?.steps.length&&!app.round&&!ride.c.entry)fromHere(ride,Math.max(1,tick))})
on('pause lost',(_,a)=>pause(a==='lost'?tr`Controller disconnected.`:''))
on('retry',(_,a)=>{
 const own=atLiberty(app.run);if(own){if(app.screen==='riding')own.over();return}
 if(app.course.entry){notify(tr`One start per class.`);return}
 if(dueling()){notify(tr`One start each.`);return}
 if(counting()){notify(tr`One start in the class of the day. Practice after it.`,3);return}
 pressed++
 // Only a championship round is worth a question.
 if(app.screen==='results'){if(!app.round&&!app.outcome?.waiting)begin(true)}
 else if(app.rehearsal||!app.round)begin(true)
 else{if(app.screen==='riding')pause();confirmation('restart',tr`Restart?`,tr`This round is not kept.`,'start',tr`Restart`)}
})
on('leave',(_,a)=>{
 // Only a round that has cost some time is worth a question.
 if(!app.round&&!app.course.entry&&app.run.s[26]<20)goHome()
 else confirmation('leave',tr`Leave the arena?`,tr`This round is not kept.`,'home',tr`Leave`)
})
on('retire',()=>confirmation('retire',tr`Retire?`,app.course.entry?tr`The round counts as retired.`:counting()||dueling()?tr`The round counts as retired.`:app.round?tr`This ends the championship.`:'','retired',tr`Retire`))
on('retired',()=>endRide(true))
// On a controller it is the stick, pressed down. Where the page offers it one press is enough,
// anywhere else it takes two.
let pressedAt=-1e9
on('line-pad',()=>{
 if(app.screen!=='riding'||app.run.judge)return
 const now=performance.now()
 if(offered()||now-pressedAt<2000){pressedAt=-1e9;action('line');return}
 pressedAt=now;notify(app.run.follow?tr`Press again to take the reins`:tr`Press again to follow the line`,2)
})
on('line',()=>{app.run.follow=!app.run.follow;if(app.screen==='pause')resume();notify(app.run.follow?tr`Following the line`:tr`You have the reins`)})
on('omit',()=>{resume();input.queue|=128})
onScreen('riding',{open:resume})
onScreen('pause',{open:()=>pause()})
let upSince=0
onScreen('bow',{frame(now,dt){
 const elapsed=(now-app.bowStart)*.001,fell=app.run.s[29]===Ends.Unsafe
 // Until he stands, and a breath longer.
 if(fell&&standing(app.view.actor.way.falling))upSince||=now;else upSince=0
 if(elapsed>=(fell?watched:1.65)||upSince&&now-upSince>1400)results()
 else if(!app.lastView||now-app.lastView>(app.view.software?110:16)){
  const t=app.run.s[0]
  app.view.draw(app.run.s,dt,t/120+elapsed,app.cam,true,app.cfg.dist,app.cfg.fov,fell?0:saluteAt(t+elapsed*120,t),0,app.run.sinceTouchdown(),false,false,app.run.prepared,app.run.leanAt(),app.run.lookInto(),app.run.rec.version,app.run.travelAt(),app.run.shoesInto(),app.run.rails)
  app.lastView=now
  // He comes down after the ride is over: what the picture has just shown is heard now.
  const lies=app.view.actor.way.falling
  if(lies){app.audio.impacts.listen(app.view.listener());app.audio.impacts.lands(app.run.s,app.course,lies.blows)}
  if(fell)app.audio.flush(t,app.course)
 }
}})
