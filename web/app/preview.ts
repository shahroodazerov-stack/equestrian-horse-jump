import {tr} from '../../content/text'
import {liveCore} from '../riding-core'
import {firstView} from '../present'
import {Run} from '../run'
import {arrived,travel} from '../travel'
import {low,quality} from './apply'
import {company} from './company'
import {boardLine} from './format'
import {app} from './state'
import {before} from '../interface/before'
import {frame,raiseCrane,strike} from '../interface/before-scene'
import {onScreen} from './screens'
import {ui} from '../ui'
export function finishPresentation(){
 app.presentation?.dispose()
 app.presentation=undefined
 document.getElementById('preparing')?.remove()
 document.getElementById('hud')?.removeAttribute('aria-busy')
}
// On the software renderer, build the stadium while the player is
// reading the briefing. Never create an active ride, touch its clock or
// inject controls. The real first frame still uses the presentation gate.
let settleBrief=0
let pendingMenu:ReturnType<typeof firstView>|undefined
export function cancelPreview(){
 clearTimeout(settleBrief);strike()
 pendingMenu?.dispose()
 pendingMenu=undefined
}
export function previewArena(list=false){
 // The career has made its own page with the start list. The arena comes before it,
 // and that page is one press away.
 if(app.course.entry&&!list&&!ui.querySelector('.before'))before()
 raiseArena()
}
// Which page stands over it is settled by now: a journey that ends later must not
// put the page before the ride over the start list.
function raiseArena(){
 // Start the journey while the player reads the briefing.
 if(!arrived(app.course)){void travel(app.course).then(()=>{if(app.screen==='brief')raiseArena()},()=>{});return}
 // With a graphics card the page becomes the arena as soon as it is built. The
 // page with its still is on the screen first.
 if(!app.view.software){
  settleBrief=window.setTimeout(()=>requestAnimationFrame(()=>{if(app.screen==='brief'&&ui.querySelector('.before')&&!document.hidden)raiseCrane()}),ui.querySelector('.before.alive')?0:90)
  return
 }
 if(!app.view.software||app.view.backend!=='WebGL 2'||!low()||app.course.mode!==0)return
 if(app.primed?.course===app.course&&app.primed.horse===app.horse)return
 const active=()=>!document.hidden&&app.screen==='brief'&&low()
 // Resizing a canvas before the menu draw retires can block the UI.
 // Poll the GPU without waiting on the main thread. A failed or cancelled
 // preview leaves the normal first-frame path in charge.
 const prepare=()=>{
  if(!pendingMenu)return
  const status=pendingMenu.poll()
  if(status==='pending'&&active()){
   settleBrief=window.setTimeout(prepare,86)
   return
  }
  cancelPreview()
  if(status!=='ready'||!active())return
  company();app.view.prepare(app.course,app.horse,true)
  // Yield between building the venue and uploading the geometry.
  settleBrief=window.setTimeout(()=>{
   if(!active())return
   const pose=new Run(liveCore(app.course.mode),app.course,app.horse,app.cfg.help,app.round?.fatigue||0)
   quality()
   app.view.reset()
   app.view.land.board('0.00','0',boardLine(),tr`NEXT   1`)
   if(app.cfg.cues&&pose.follow)app.view.land.guide?.(app.planned||pose.path,0)
   app.view.draw(pose.s,1/120,0,0,app.cfg.reduced,app.cfg.dist,app.cfg.fov)
   app.primed={course:app.course,horse:app.horse}
  },64)
 }
 settleBrief=window.setTimeout(()=>{
  if(!active())return
  pendingMenu=firstView(app.view.r)
  prepare()
 },1050)
}
onScreen('brief',{frame:(now,dt)=>{if(!app.view.software)frame(now,dt)}})
export function discardDraw(){
 app.pendingDraw?.dispose()
 app.pendingDraw=undefined
}
export function canDraw(){
 return app.pendingDraw?.poll()!=='pending'
}
