import {tr} from '../../content/text'
import {saluteAt} from '../grip'
import {lineInRing} from '../interface/first-class-page'
import {lineFound} from '../interface/steer-cue'
import {building,built} from '../interface/building'
import {openLine} from '../interface/lent-line'
import {testLine} from '../interface/test-line'
import {firstView} from '../present'
import {entered,entrance,welcome} from '../show/entrance'
import {flying} from '../interface/before-scene'
import {aim,mark} from '../show/replay/film'
import {el,ui} from '../ui'
import {budget} from './apply'
import {input} from './input'
import {atBeat,gaps,tick} from './pace'
import {mend} from './mend'
import {canDraw,discardDraw,finishPresentation} from './preview'
import {drawMarks,updateHud} from './ride/hud'
import {actionStop} from './ride/replay'
import {advanceRide,endRide,pause,startPulse} from './ride/ride'
import {screenOf} from './screens'
import {app,motion} from './state'
import {tidy} from './tidy'
export {gaps}
// The next picture is counted from when this one was due, see pace.ts.
export const dueFrame=(now:number)=>now-app.lastView>=gaps[app.cfg.fps]-1.5
export const drawn=(now:number)=>{const g=gaps[app.cfg.fps],late=now-app.lastView-g;app.lastView=!app.cfg.fps||late<1.5||late>g?now:now-late}
// The ring that nobody has made ready beforehand: a lesson, a replay, a round in another place. Its
// shaders are named to the driver, and nothing is drawn with one that is not there yet, see building.ts.
function ringMade(){
 const {view}=app,{steps}=view
 if(view.software||steps.done){built();return true}
 steps.shaders()
 if(steps.linked()&&!steps.lay()){
  view.optics.patient=true
  try{const s=app.run.s;view.draw(s,1/60,s[0]/120,app.cam,app.cfg.reduced,app.cfg.dist,app.cfg.fov)}finally{view.optics.patient=false}
  if(steps.done){view.reset();tidy();built();return true}
 }
 building(steps.share());return false
}
// One picture that fails must not be the last one: the next is asked for whatever happens.
// A beat of a fast display that gets no picture is left out as a whole, so the time that has gone by is
// right for the next one. With a limit that somebody chose the ride goes on in between, and `owed` adds up.
let owed=0,lastAudioLoop=0
export function loop(now:number){tick(now);try{if(app.cfg.fps||now-app.prevClock>=gaps[0]-1.5)picture(now)}catch(e){if(!mend(e))throw e}finally{requestAnimationFrame(loop)}}
function picture(now:number){
 let dt=Math.max(.001,(now-app.prevClock)/1000);app.prevClock=now;owed=Math.min(.1,owed+dt)
 const polled=!screenOf(app.screen)?.rides?.()
 if(polled)input.poll((app.screen==='riding'||!!app.lap)&&!app.photo,Math.min(dt,.09))
 let live=app.screen==='riding',rep=app.screen==='replay'
 if(app.photo){
  const pad=input.index>=0?navigator.getGamepads()[input.index]:null
  if(pad){
   const stick=input.stick(pad.axes[2]||0,pad.axes[3]||0),near=(pad.buttons[6]?.value||0)-(pad.buttons[7]?.value||0)
   if(stick[0]||stick[1])app.photo.turn(stick[0]*dt*1.7,stick[1]*dt);if(near)app.photo.zoom(near*dt*1.2)
  }
  app.photo.frame();return
 }
 if(live||rep){
  const s=app.run.s
  if(app.presentation){
   const status=app.presentation.poll()
   if(status==='pending'){return}
   finishPresentation()
   if(status==='failed'){
    pause(tr`The picture could not be drawn. Lower the graphics in Settings, then continue.`)
    return
   }
   // Preserve buffered aids, ignore all wall time spent preparing the view.
   app.lastDisplay=app.tickTime=performance.now();app.carry=0
   if(app.opening&&live)app.openUntil=now+welcome()
   startPulse()
  }
  if(app.startWait){budget.skip();motion.reset();app.tickTime=performance.now();app.carry=0}
  if(app.startWait&&!ringMade())return
  const audible=live||app.play&&app.seekSpeed<=1
  advanceRide(live,atBeat(now),polled)
  if(app.screen!=='riding'&&app.screen!=='replay'){return}
  if(rep&&(s[0]>=app.run.rec.ticks||app.run.finished)&&app.play)actionStop()
  if(live&&app.run.finished){updateHud();app.view.draw(s,dt,s[0]/120,app.cam,app.cfg.reduced,app.cfg.dist,app.cfg.fov,0,0,app.run.sinceTouchdown(),false,false,app.run.prepared,app.run.leanAt(),app.run.lookInto(),app.run.rec.version,app.run.travelAt(),app.run.shoesInto(),app.run.rails);endRide();return}
  let drew=false
  if(app.startWait||!app.lastView||((!rep||app.play)&&dueFrame(now)&&canDraw())){
   drew=true
   discardDraw();dt=owed;owed=0
   if(live&&app.ghost){
    app.ghostPose=app.ghost.at(s[25]<0?-1:s[26])
    app.view.showGhost(app.ghostPose,s,app.ghost.leanAt())
   }
   if(live&&!app.startWait&&app.cfg.quality===0){
    const next=budget.frame(now,app.cfg.fps===2||app.cfg.fps===3,s[19]>=0||app.run.landingAt()<.38,app.view.card)
    if(next){
     app.view.land.load(next.level)
     if(Math.abs(app.view.scale-next.scale)>.001)app.view.resize(next.scale)
    }
   }
   updateHud()
   const pose=rep&&!app.play?s:motion.sample(s,app.carry,app.run.rec.version)
   const salute=app.run.judge?saluteAt(pose[0],app.run.judge.saluteTick,app.run.judge.done):0
   // A lesson always shows the line: the first course is learned along it.
   // Not while the horse looks at the player. At a show it stays until three
   // courses are clear, see interface/first-class.ts.
   const guide=live&&app.hud&&(app.lessonAt>=0&&app.cam!==5||lineInRing()||lineFound()||app.cfg.cues&&app.cfg.help===0&&app.run.follow||openLine())&&!app.run.judge
   const test=live&&app.hud?testLine(app.run):undefined
   app.view.land.guide?.(test?.path??(guide?app.run.path:undefined),test?.j??app.run.j)
   const wide=app.opening&&live&&(flying()||s[5]===0&&s[25]<0)&&now<app.openUntil
   if(app.opening&&!wide&&app.openUntil){app.opening=false;entered();app.view.reset()}
   if(rep)aim(pose)
   const came=wide?entrance(dt):undefined
   if(came)app.view.draw(came.s,dt,s[0]/120,0,false,app.cfg.dist,app.cfg.fov,came.salute??0,0,Infinity,false,false,1,came.run.leanAt(came.s),came.run.lookInto(came.s),app.run.rec.version,came.run.travelAt(came.s),came.run.shoesInto(came.s),app.run.rails)
   else app.view.draw(pose,dt,pose[0]/120,wide?app.course.mode===0||app.course.mode===3?9:7:app.cam,app.cfg.reduced,app.cfg.dist,app.cfg.fov,salute,rep?app.bottomInset:0,app.run.sinceTouchdown(pose),rep&&(app.run.rec.id==='push'||app.run.rec.id==='stance'||app.run.rec.id==='extension'),rep&&app.run.rec.id==='rise-old',app.run.prepared,app.run.leanAt(pose),app.run.lookInto(pose),app.run.rec.version,app.run.travelAt(pose),app.run.shoesInto(pose),app.run.rails)
   if(live)drawMarks(dt);else mark()
   if(rep&&(app.run.rec.id==='rise'||app.run.rec.id==='rise-old')){
    const t=s[0],step=t<721?tr`Canter`:t<781?tr`Approach`:t===781?tr`Takeoff`:t<800?tr`Fold`:t<828?tr`Rein release`:t<849?tr`Crest`:t<875?tr`Descent`:tr`Landing`
    el('moment').textContent=t+', '+step
    const msg=tr`Forward lean, ${(-app.view.actor.torso.rotation.z*180/Math.PI).toFixed(1)}°`
    const badge=el('insight')
    if(badge&&badge.textContent!==msg)badge.textContent=msg
   }
   drawn(now)
   if(!app.startWait){
    app.lastDisplay=performance.now()
    if(app.view.software&&(live||app.play))app.pendingDraw=firstView(app.view.r)
   }
   if(app.startWait){
    app.startWait=false;app.tickTime=performance.now()
    if(rep)startPulse()
    if(live){
     app.presentation=firstView(app.view.r)
     const pending=document.createElement('div')
     pending.setAttribute('role','status')
     pending.id='preparing'
     pending.textContent=tr`Loading`
     el('hud').setAttribute('aria-busy','true')
     ui.appendChild(pending)
    }
   }
  }
  // The ride can have paused or ended in this very frame. Sound begun now would go on behind the page.
  if(audible&&app.screen===(live?'riding':'replay')){
   const freestyle=app.course.id==='music'&&s[25]>=0&&(live||app.seekSpeed===1)
   if(drew||freestyle||now-lastAudioLoop>=32){
    lastAudioLoop=now
    app.audio.loop(false,s,freestyle,app.course)
   }
  }
 }else{lastAudioLoop=0;screenOf(app.screen)?.frame?.(now,dt)}
}
