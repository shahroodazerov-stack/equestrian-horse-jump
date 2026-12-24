// The seconds after the finish. The result is counted and saved, but the page
// waits: horse and rider canter on and come back to a walk, the stand claps and
// the voices give the result. Any press goes on to the page.
import {PerspectiveCamera} from 'three'
import {skillOf} from '../../content/exercises'
import {isLine} from '../../content/home-line'
import {tr} from '../../content/text'
import {btn,el,ui} from '../ui'
import {page} from '../app/flow'
import {results} from '../app/pages/results'
import {held} from '../career/watch/page'
import {hudView} from '../app/ride/hud'
import {onScreen} from '../app/screens'
import {app,canvas,motion} from '../app/state'
import {canDraw,discardDraw} from '../app/preview'
import {firstView} from '../present'
import {aside} from '../interface/finish'
import {ahead,prepare} from './honour/stage'
import {close,closed,closing,shuts} from './replay/wipe'
import {through} from './replay/film'
import type {At} from './replay/stock'
import {RideOut,seconds,type Tripod} from './way-out'
import './away.css'

// What the stand knows about the rider. The commentary fills it in at the start.
export const stand={home:false}
// The camera of the ride goes along through the bend, then one on a tripod takes over.
const cutAt=2.3
let out:RideOut|undefined,carry=0,shot:Tripod|undefined,made=false
const eye=new PerspectiveCamera(30,1,.04,1800)

const leads=(faults:number,time:number)=>{
 const rows=app.outcome?.rows
 return !!rows&&rows.every(q=>q.you||q.out||q.faults>faults||q.faults===faults&&q.time>time)
}
// Takes the place of the results for a while. False when this ride has none of it:
// a lesson, a rehearsal, an exercise at home, a test, the open country, or a round that
// did not get home.
export function rideAway(){
 const run=app.run,r=app.lastResult.result
 if(r.status!==1||app.lessonAt>=0||app.rehearsal||skillOf(app.course)||isLine(app.course)||app.course.mode!==0&&app.course.mode!==3||app.course.land)return false
 page('away','results')
 out=new RideOut(run,app.course);carry=0;made=false;app.hud=true
 hudView();el('hud').classList.add('away')
 el('hud').insertAdjacentHTML('beforeend',`<div id="verdict"></div><div class="on">${btn('sheet',tr`Continue`)}</div>`)
 app.lastView=0;app.tickTime=performance.now()
 shot=app.cfg.reduced?undefined:out.shot
 app.audio.farewell({clean:!r.score,faults:r.score,lead:leads(r.score,r.time),home:stand.home})
 return true
}
// Seconds since the finish, for the board that comes over this picture.
export const since=()=>out?.at??-1
// Whoever is still to go comes first, and that round is seen in the open: the bars would lie
// over it, and the name of the class on them would say that there is a prize.
const prize=()=>held()?undefined:ahead()
// If there is a prize to give, two bars close over the picture while they canter on, and
// behind the bars the horses of the ceremony come in.
const stop=()=>{
 if(prize()&&!app.cfg.reduced&&!closed()){if(!closing())close(canvas,prize()!);return}
 out=undefined;shot=undefined;app.view.lend();results()
}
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
 if(out.at>=seconds-(prize()?shuts/1000:0)||closing()){stop();if(!out)return}
 if(!canDraw())return
 discardDraw()
 const at=motion.sample(s,carry)
 // The change to the tripod hides the work on the first of the other two.
 if(!made&&out.at>=cutAt){made=true;prepare()}
 if(shot&&out.at>=cutAt){
  // The lens keeps the pair at the same size and looks a little ahead of them.
  const to:At=[at[1]+.5*Math.sin(at[3]),1.42+at[33],-at[2]-.5*Math.cos(at[3])],away=Math.hypot(to[0]-shot.at[0],to[2]-shot.at[2])
  const e={at:shot.at,to,fov:Math.min(34,2*Math.atan(1.95/away)*180/Math.PI),open:.03},k=aside()*1.95*innerWidth/innerHeight/away
  // The board stands on the left, so the pair walks on the right.
  e.to=[to[0]+k*(to[2]-shot.at[2]),to[1],to[2]-k*(to[0]-shot.at[0])]
  through(eye,e,0)
  app.view.lend(eye,{focus:away,aperture:e.open*Number(app.cfg.depth),travel:undefined})
 }
 app.view.draw(at,dt,at[0]/120,app.cam,app.cfg.reduced,app.cfg.dist,app.cfg.fov,0,0,run.sinceTouchdown(at),false,false,run.prepared,run.leanAt(at),run.lookAt(at),run.rec.version,run.travelAt(at),run.shoesAt(at),run.rails)
 app.lastView=now
 if(app.view.software)app.pendingDraw=firstView(app.view.r)
 app.audio.loop(false,s,false,app.course)
}})
