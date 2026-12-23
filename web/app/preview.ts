import {tr} from '../../content/text'
import {liveCore} from '../riding-core'
import {firstView} from '../present'
import {Run} from '../run'
import {arrived,travel} from '../travel'
import {low,quality} from './apply'
import {boardLine} from './format'
import {app} from './state'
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
 clearTimeout(settleBrief)
 pendingMenu?.dispose()
 pendingMenu=undefined
}
export function previewArena(){
 // Start the journey while the player reads the briefing.
 if(!arrived(app.course)){void travel(app.course).then(()=>{if(app.screen==='brief')previewArena()},()=>{});return}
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
  app.view.prepare(app.course,app.horse,true)
  // Yield between building the venue and uploading the geometry.
  settleBrief=window.setTimeout(()=>{
   if(!active())return
   const pose=new Run(liveCore(app.course.mode),app.course,app.horse,app.cfg.help,app.round?.fatigue||0)
   quality()
   app.view.reset()
   app.view.land.board('0:00.00','0',boardLine(),tr`NEXT   1`)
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
export function discardDraw(){
 app.pendingDraw?.dispose()
 app.pendingDraw=undefined
}
export function canDraw(){
 return app.pendingDraw?.poll()!=='pending'
}
