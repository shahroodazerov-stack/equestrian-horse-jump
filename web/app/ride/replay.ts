import {tr} from '../../../content/text'
import {film} from '../../clip'
import {camAt} from '../../director'
import {cycleCamera} from '../../grandstand'
import {photoMode} from '../../photo'
import {coreOf} from '../../riding-core'
import {Run} from '../../run'
import {saveFile,stamp} from '../../save-file'
import {cameras} from '../../scene'
import {RideEvent,empty} from '../../sim'
import {again,button,fence,load,over,roundCuts,sought} from '../../show/replay/film'
import {arrived} from '../../travel'
import {el,icon,ui} from '../../ui'
import {Ride} from '../../vault'
import {on} from '../actions'
import {prepareRide,quality} from '../apply'
import {action,page} from '../flow'
import {toast} from '../format'
import {arrive} from '../pages/brief'
import {app,canvas,motion} from '../state'
import {camName,hudView,notify,updateHud} from './hud'
// Done as soon as the replay stands. Its venue may have to be fetched first, so
// whoever sets up a study on top of it has to wait.
export function replay(r:Ride,tick=0,comparison?:Ride[]):Promise<void>{
 if(!arrived(r.c))return new Promise(done=>arrive(r.c,()=>void replay(r,tick,comparison).then(done)))
 app.visorStudy=false
 app.lesson=comparison
 app.replayFrom=app.screen==='results'?'results':'archive'
 page('replay',app.replayFrom);app.course=r.c;app.horse=r.horse;app.cam=3;app.hud=false;app.seekSpeed=1;app.play=true
 // A whole round is cut like a broadcast. A moment keeps the side view.
 app.directed=load(r,!tick&&!comparison&&!r.id.startsWith('demo'))
 if(app.directed)app.cam=app.directed[0].cam
 app.run=new Run(coreOf(r.version),app.course,app.horse,r.help,r.fatigue,r.start,r)
 quality();prepareRide(app.course,app.horse);app.view.reset();hudView(true);button();seek(tick);app.startWait=true
 return Promise.resolve()
}
export function groundEvent(e:RideEvent){
 const s=app.run.s
 if(e.type===1)app.view.land.step(e.u,e.v,s[3],e.tick,e.limb,e.value,e.impression)
 else if(e.type===8)app.view.land.crossed(s,e.index,e.limb,e.plane)
}
export function seek(t:number){
 sought();app.audio.clear()
 motion.reset()
 app.view.reset();app.view.land.clear()
 // Replay recent hoof contacts to restore marks and deterministic particle ages
 // after a reverse seek, without replaying sounds or committing new results.
 app.run.seek(Math.max(0,t-360))
 if(app.view.land.footing)app.run.restoreFooting(app.view.land.footing.stepAt)
 while(app.run.s[0]<t&&!app.run.finished&&app.run.s[0]<app.run.rec.ticks){
  app.run.step(empty(),groundEvent)
 }
 app.carry=0;app.tickTime=performance.now();updateHud();app.lastView=0
}
// Director comes first in the round of replay cameras.
export function nextCamera(){
 if(app.screen==='replay'&&!app.lesson){
  if(app.directed){app.directed=undefined;app.cam=0}
  else if(app.cam===7&&app.run.rec.id!=='salute')app.directed=roundCuts()
  else app.cam=app.visorStudy?(app.cam===8?3:8):cycleCamera(app.cam,true)
 }else app.cam=app.visorStudy&&app.screen==='replay'?(app.cam===8?3:8):cycleCamera(app.cam,app.screen==='replay')
 if(app.directed)app.cam=camAt(app.directed,app.run.s[0])
 app.view.reset();app.lastView=0
 if(app.screen==='replay')el('camname').textContent=camName();else notify(cameras[app.cam])
}
export function takePhoto(){
 if(!app.run||app.photo)return
 if(app.screen==='replay'&&app.play)action('play')
 const s=()=>app.run.s
 app.photo=photoMode(app.view,canvas,s,()=>app.view.draw(app.run.s,1/120,app.run.s[0]/120,3,false,app.cfg.dist,app.cfg.fov,0,0,app.run.sinceTouchdown(),false,false,app.run.prepared,app.run.leanAt(),app.run.lookAt(),app.run.rec.version,app.run.travelAt(),app.run.shoesAt(),app.run.rails),msg=>msg&&toast(msg))
}
export async function saveClip(){
 const b=ui.querySelector<HTMLElement>('[data-act=clip]')
 if(app.filming){
  const f=app.filming;app.filming=undefined;b?.classList.remove('live');if(b)b.textContent=tr`Save clip`
  const {blob,ending}=await f.stop()
  if(blob.size)toast(tr`Saved ${await saveFile(`The Last Stride ${stamp()}.${ending}`,blob)}`)
  return
 }
 try{app.filming=film(canvas,app.audio.tap())}catch{toast(tr`This browser cannot save video.`);return}
 b?.classList.add('live');if(b)b.textContent=tr`Stop and save`
 if(!app.play)action('play')
}
export function actionStop(){app.audio.clear();app.play=false;app.lastView=0;ui.querySelector<HTMLElement>('[data-act="play"]')!.innerHTML=icon('ride');app.carry=0}
// What the buttons do.
on('photo',()=>takePhoto())
on('clip',()=>{void saveClip()})
on('cam',()=>{nextCamera()})
// A fence of the result sheet is shown like the decisive one. The numbers are
// ticks a little before it, see jumpMarks and coaching in pages/results.ts.
const before={moment:160,inspect:125}
on('last moment* inspect*',(id,a)=>{
 const kind=a.startsWith('inspect')?'inspect':a.startsWith('moment')?'moment':undefined
 void replay(app.lastResult,id).then(()=>{if(kind&&app.course.mode!==1&&(kind==='inspect'||app.course.mode!==2))fence(id+before[kind],true)})
})
on('prev next',(_,a)=>{app.play=false;seek(app.run.s[0]+(a==='next'?1:-1));ui.querySelector<HTMLElement>('[data-act="play"]')!.innerHTML=icon('ride')})
on('play',()=>{app.audio.clear();motion.reset();if(over())again();else if(app.run.s[0]>=app.run.rec.ticks)seek(0);app.play=!app.play;ui.querySelector<HTMLElement>('[data-act="play"]')!.innerHTML=icon(app.play?'pause':'ride');app.tickTime=performance.now()})
