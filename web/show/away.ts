// The seconds after the finish. The result is counted and saved, but the page
// waits: horse and rider canter on and come back to a walk, the stand claps and
// the voices give the result. Any press goes on to the page.
import {PerspectiveCamera} from 'three'
import {tr} from '../../content/text'
import {btn,el,ui} from '../ui'
import {page} from '../app/flow'
import {results} from '../app/pages/results'
import {hudView} from '../app/ride/hud'
import {onScreen} from '../app/screens'
import {app,motion} from '../app/state'
import {canDraw,discardDraw} from '../app/preview'
import {firstView} from '../present'
import {corner,type Shot} from './replay/shots'
import {through} from './replay/film'
import type {At} from './replay/stock'
import {RideOut,seconds} from './way-out'
import './away.css'

// What the stand knows about the rider. The commentary fills it in at the start.
export const stand={home:false}
// The camera of the ride goes along through the bend, then one on a tripod takes over.
const cutAt=2.3
let out:RideOut|undefined,carry=0,shot:Shot|undefined
const eye=new PerspectiveCamera(30,1,.04,1800)

const leads=(faults:number,time:number)=>{
 const rows=app.outcome?.rows
 return !!rows&&rows.every(q=>q.you||q.out||q.faults>faults||q.faults===faults&&q.time>time)
}
// Takes the place of the results for a while. False when this ride has none of it:
// a lesson, a rehearsal, a test, the open country, or a round that did not get home.
export function rideAway(){
 const run=app.run,r=app.lastResult.result
 if(r.status!==1||app.lessonAt>=0||app.rehearsal||app.course.mode!==0&&app.course.mode!==3||app.course.land)return false
 const pose=app.lastResult
 page('away','results')
 out=new RideOut(run,app.course);carry=0;app.hud=true
 hudView();el('hud').classList.add('away')
 el('hud').insertAdjacentHTML('beforeend',`<div id="verdict"></div><div class="on">${btn('sheet',tr`Continue`)}</div>`)
 app.lastView=0;app.tickTime=performance.now()
 if(!app.cfg.reduced){
  // Where he will be while that camera has him.
  const way=[30,36,42,50,58].map(i=>out!.path[i]).filter(Boolean).map(([u,v])=>[u,1.3,-v] as At)
  const found=corner(app.course,way,['behind'],1.9);shot=found.room>.1?found.shot:undefined
 }else shot=undefined
 app.audio.farewell({clean:!r.score,faults:r.score,lead:leads(r.score,pose.result.time),home:stand.home})
 return true
}
const stop=()=>{out=undefined;shot=undefined;app.view.lend();results()}
// A press that was still meant for the ride does not take the moment away.
export const goOn=()=>{if(out&&out.at>.7)stop()}

onScreen('away',{open:goOn,frame(now,dt){
 const run=app.run,s=run.s;if(!out)return
 if(document.hidden)return
 carry+=Math.min(dt,.1)*120
 app.audio.impacts.listen(app.view.listener())
 for(;carry>=1;carry--){
  if(carry<2)motion.previous.set(s)
  out.tick(e=>{
   if(e.type===1)app.view.land.step(e.u,e.v,s[3],e.tick,e.limb,e.value,e.impression)
   app.audio.play(e,app.course,s,app.horse)
  })
  app.audio.impacts.step(app.course,s,run.rails)
 }
 app.audio.flush(s[0],app.course)
 if(out.at>=seconds){stop();return}
 if(!canDraw())return
 discardDraw()
 const at=motion.sample(s,carry)
 if(shot?.eye&&out.at>=cutAt){
  const e=shot.eye([at[1],at[33]+1.24+at[17],-at[2]],innerWidth/innerHeight,0)
  through(eye,e,0)
  app.view.lend(eye,{focus:Math.hypot(...e.to.map((v,i)=>v-e.at[i])),aperture:e.open*Number(app.cfg.depth),travel:undefined})
 }
 app.view.draw(at,dt,at[0]/120,app.cam,app.cfg.reduced,app.cfg.dist,app.cfg.fov,0,0,run.sinceTouchdown(at),false,false,run.prepared,run.leanAt(at),run.lookAt(at),run.rec.version,run.travelAt(at),run.shoesAt(at),run.rails)
 app.lastView=now
 if(app.view.software)app.pendingDraw=firstView(app.view.r)
 app.audio.loop(false,s,false,app.course)
}})
