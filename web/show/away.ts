// The seconds after the finish. The result is counted and saved, but the page
// waits: horse and rider canter on and come back to a walk, the stand claps and
// the voices give the result. Any press goes on to the page.
import {PerspectiveCamera} from 'three'
import type {Course,P} from '../../content/courses'
import {skillOf} from '../../content/exercises'
import {atHome} from '../../content/home'
import {isLine} from '../../content/home-line'
import {tr} from '../../content/text'
import {button} from '../glyph'
import {btn,el,ui} from '../ui'
import {rumble,reins} from '../haptics'
import {Pulse,type Felt} from '../hands/pulse'
import {moment} from '../people/ride-moments'
import {realAids} from '../ride/core'
import {page} from '../app/flow'
import {results} from '../app/pages/results'
import {hudView} from '../app/ride/hud'
import {onScreen} from '../app/screens'
import {input} from '../app/input'
import {app,motion} from '../app/state'
import {entrant,entryName,hint} from '../app/format'
import {canDraw,discardDraw} from '../app/preview'
import {firstView} from '../present'
import {lampTurn,spotFor} from '../light/places'
import {relief} from '../wild-relief'
import {beside} from '../interface/finish'
import {ahead} from '../interface/trace'
import * as again from './again'
import {chased} from './both/lead'
import {besides,shownBeside} from './duel/play'
import {countryCrane,countryLens,crane,face,pullUp,type Crane} from './finish/country'
import {hold,outline,spanFor,type Box} from './finish/hold'
import {plates,wins,worth} from './finish/plates'
import {longPicture,type Long} from './finish/rider'
import {word,wordless} from './finish/word'
import {panning} from './pan'
import {Soft} from './soft'
import {onWall} from './wall'
import {through} from './replay/film'
import {seen} from './replay/lines'
import {carriage} from '../view/tv'
import {heaveOf,palmOf,puffOf} from '../horse/reactions'
import type {At} from './replay/stock'
import {RideOut,seconds,step,type Tripod} from './way-out'
import './away.css'

// What the stand knows about the rider: whether he is at home here, and whether nobody rides after him. The
// commentary fills it in at the start.
export const stand={home:false,last:false}
// Seconds after the finish. The camera of the ride goes along through the line, then the long
// lens has the rider's face, and then a tripod sees the two of them go by.
const ring={face:.85,by:3.3,end:seconds},wild={face:face[0],by:face[1],end:crane[1]}
let out:RideOut|undefined,carry=0,shot:Tripod|undefined,long:Long|undefined,high:Crane|undefined,cuts=ring,on='',moved=0,spent=0,left=false
let soft:Soft|undefined
let held={x:0,y:0}
// The seconds after the finish are still a ride. The hands keep the reins and feel him canter on and come
// back to a walk, in every picture. Whoever has ridden from the saddle stays there, for he is sitting on
// him, and the first press is a hand on the neck. The one after it goes on.
const pulse=new Pulse(),feel=(f:Felt|undefined)=>{if(f)rumble(input.motor,f.kind,app.cfg.rumble,f.hands,f.much)}
let patted:number|undefined
const patting=2
function hand(){
 if(patted===undefined||!out)return
 const t=(app.run.s[0]-patted)/120
 moment(app.view.actor,t<patting?'pat':undefined,t)
}
const eye=new PerspectiveCamera(30,1,.04,1800),pan=[carriage(),carriage()],runs=panning()

export const leads=(faults:number,time:number)=>{
 // In a jump-off only the times of the jump-off count, and whoever is not in it is behind.
 const o=app.outcome
 return !!o?.rows.every(q=>{const r=o.first?q.off:q;return q.you||q.out||!r||r.faults>faults||r.faults===faults&&r.time>time})
}
// Takes the place of the results for a while. False when this ride has none of it:
// a rehearsal, an exercise at home, a test, or a round that did not get home. After a lesson he
// canters on round his trainer, and nobody claps. In the country he comes back on the way to the
// start, and a crane shows the land behind him: finish/country.ts.
export function rideAway(){
 const run=app.run,r=app.lastResult.result
 if(r.status!==1||app.rehearsal&&app.lessonAt<0||skillOf(app.course)||isLine(app.course)||app.course.mode!==0&&app.course.mode!==3&&!app.course.land)return false
 const land=app.course.land?relief(app.course):undefined,{s}=run
 page('away','results')
 out=new RideOut(run,app.course,land&&pullUp(app.course,s[1],s[2],s[3],land));cuts=land?wild:ring;carry=0;moved=0;spent=0;left=false;patted=undefined;pulse.clear(run.version);app.hud=true
 // The card of the start is part of every new strap, and would lie over it here.
 hudView();el('hud').classList.add('away');el('hud').classList.remove('carded');el('card').hidden=true
 el('hud').insertAdjacentHTML('beforeend',`<div id="verdict"></div><div class="on asks">${btn('sheet',tr`Pat ${entryName(app.course,app.horse)}`)}</div>`)
 ui.querySelector('.on.asks button')?.insertAdjacentHTML('afterbegin',input.device==='pad'?button(input.pad,0)+' ':hint('jump')+' ')
 app.view.scene.userData.paper=undefined
 if(app.course.circuit||app.course.entry){
  const p=entrant(),led=chased(app.course),first=leads(r.score,r.time)
  plates(app.course,el('hud'),{no:String(p.bib),name:p.name,team:p.team,horse:entryName(app.course,app.horse),faults:r.score,time:r.time,worth:worth(app.course,r,led,first,stand.last)})
  if(wins(app.course,led,first,stand.last))app.view.scene.userData.paper=run.sinceTouchdown(s)
 }
 app.lastView=0;app.tickTime=performance.now()
 soft=new Soft(app.view.scene);shot=app.cfg.reduced?undefined:out.shot;long=app.cfg.reduced||atHome(app.course)?undefined:land?countryLens(app.course,out.path,land,light(app.course)):out.long;on=''
 high=land&&!app.cfg.reduced?countryCrane(app.course,out.path,land):undefined
 app.audio.farewell({clean:!r.score,faults:r.score,lead:leads(r.score,r.time),home:stand.home})
 return true
}
// Seconds since the finish, for the board that comes over this picture.
export const since=()=>out?.at??-1
// While the deciding fence is shown again the pair waits, and the words go on: ticks of that.
export const extra=()=>spent
// Where the sun stands over the country, on the ground plan.
const light=(c:Course)=>{const q=spotFor(c)?.sun;if(!q)return;const {x,z}=lampTurn(...q),n=Math.hypot(x,z)||1;return [x/n,-z/n] as [number,number]}
const stop=()=>{again.stop();wordless();reins(input.motor,undefined,0);moment(app.view.actor);soft?.off();soft=undefined;out=undefined;shot=undefined;high=undefined;app.view.lend();app.view.optics.side=0;results()}
// A press that was still meant for the ride does not take the moment away, unless its key can
// mean only one thing.
export const goOn=(sure=false)=>{if(out&&(sure||out.at>.7))stop()}
// The big button, wherever it lies: first the hand on his neck, and with the next press the page.
export function press(){
 if(!out||out.at<.35)return
 if(patted!==undefined||left||app.run.version<realAids){goOn();return}
 patted=app.run.s[0];onward()
}
// From here on the button leads to the page: after the hand on his neck, and in a replay, where there is nobody to pat.
function onward(){
 const on=ui.querySelector('.away .on'),b=on?.querySelector('button');on?.classList.remove('asks');if(b)b.textContent=tr`Continue`
}

// The lens on the tripod keeps the pair at the same size and looks a little ahead of them.
function goingBy(q:Tripod,x:number,v:number,yaw:number,ground:number,span:number){
 const to:At=[x+.5*Math.sin(yaw),1.42+ground,-v-.5*Math.cos(yaw)],away=Math.hypot(to[0]-q.at[0],to[2]-q.at[2])
 return {away,e:{at:q.at,to,fov:Math.min(62,2*Math.atan(span/2/away)*180/Math.PI),open:.03}}
}
// Where in the picture the pair stays clear of the plates on the whole way that this lens sees: from fifteen metres
// behind the line to twenty-six. It is decided with the cut and holds as long as the picture does.
function heldFor(q:Tripod,path:readonly P[],ground:number,span:number){
 const plates=['.hud .strap','#clocktag','.ends .who','.ends .got','.away .on button','#spoken'].flatMap(n=>{const b=document.querySelector(n)?.getBoundingClientRect();return b?.width?[{l:b.left/innerWidth,t:b.top/innerHeight,r:b.right/innerWidth,b:b.bottom/innerHeight} satisfies Box]:[]})
 const dots=[15,17,19,21,22.6,24,26].flatMap(m=>{
  const i=Math.min(path.length-2,Math.round(m/step)),[x,v]=path[i],yaw=Math.atan2(path[i+1][0]-x,path[i+1][1]-v);through(eye,goingBy(q,x,v,yaw,ground,span).e,0)
  return outline.flatMap(([on,up])=>{const d=seen([x+on*Math.sin(yaw),ground+up,-v-on*Math.cos(yaw)],eye);return d?[[d[0]/innerWidth,d[1]/innerHeight] as const]:[]})})
 return hold(plates,dots)
}
// The time for the page has come. In a class the fence that decided the round comes first.
export function arrive(){
 if(!out||left)return
 left=true;onward()
 if(again.coming())again.enter(()=>!!out);else stop()
}
onScreen('away',{open:()=>goOn(),frame(now,dt){
 const run=app.run,s=run.s;if(!out)return
 if(document.hidden)return
 // The page that comes next is counted meanwhile, so that it is there with the press.
 ahead(app.lastResult)
 if(again.showing()){
  spent+=Math.min(dt,.1)*120
  again.frame(now,dt,stop)
  app.audio.loop(false,s,false,app.course)
  return
 }
 carry+=Math.min(dt,.1)*120
 app.audio.impacts.listen(app.view.listener())
 for(;carry>=1;carry--){
  if(carry<2)motion.previous.set(s)
  out.tick(e=>{
   if(e.type===1)app.view.land.step(e.u,e.v,s[3],e.tick,e.limb,e.value,e.impression)
   if(e.type===1&&run.version>=realAids)feel(pulse.event(e,s,true))
   app.audio.play(e,app.course,s,app.horse)
  })
  hand()
  app.audio.impacts.step(app.course,s,run.rails);besides(run)
 }
 app.audio.impacts.blows(s,puffOf(app.view.actor),heaveOf(app.view.actor));app.audio.impacts.pats(s,palmOf(app.view.actor));app.audio.flush(s[0],app.course);app.ghost?.flush(app.audio,s,s[0])
 if(run.version>=realAids)feel(pulse.palm(palmOf(app.view.actor)))
 if(run.version>=realAids)reins(input.motor,pulse.reins(s),app.cfg.rumble)
 if(out.at>=cuts.end&&!again.coming()){stop();return}
 if(!canDraw())return
 discardDraw()
 const at=motion.sample(s,carry,run.rec.version),room=beside()
 // Behind the horse the picture moves over before the plate is read.
 moved=app.cfg.reduced?1:Math.min(1,moved+dt*3.5);app.view.optics.side=moved*(room.x-.5)
 const next=app.cam===2?'':out.at>=cuts.face&&out.at<cuts.by&&long?'face':(shot||high)&&out.at>=cuts.by?'by':on,cut=next!==on;if(cut){on=next;wordless();app.view.reset()}
 if(on==='face'&&long){
  // The operator holds the rider, not the canter: the picture stays where it is while he goes
  // up and down in it.
  // An upright picture is narrow, and in the middle of it is the rider rather than the neck.
  const slim=innerWidth<innerHeight,fore=slim?-.12:.3
  const x=pan[0].to(at[1]+fore*Math.sin(at[3]),dt,4,cut),z=pan[1].to(-at[2]-fore*Math.cos(at[3]),dt,4,cut),e=longPicture(long,x,z,at[33],slim,!!app.course.land),q=light(app.course),d=[e.at[0]-e.to[0],e.to[2]-e.at[2]],from=q?(q[0]*d[0]+q[1]*d[1])/Math.hypot(...d):0
  // Where he comes out of the sun his face would be black, and so would a dark horse.
  soft?.beside(e.at,e.to,1.45+2.4*Math.max(0,-from))
  through(eye,e,0);if(!app.lastResult.result.score&&!app.course.land)word(eye,e.away)
  onWall(eye)
  app.view.lend(eye,{focus:e.away,aperture:e.open*Number(app.cfg.depth),...runs(eye,at,cut)})
 }else if(on==='by'&&high){
  soft?.off()
  const e=high.see(out.at,at[1],at[2]);through(eye,{...e,open:.004},0);app.view.lend(eye,{focus:e.away,aperture:.004*Number(app.cfg.depth),...runs(eye,at,cut)})
 }else if(on==='by'&&shot){
  soft?.off()
  const span=spanFor(room.span,innerWidth/innerHeight),{e,away}=goingBy(shot,at[1],at[2],at[3],at[33],span)
  if(cut)held=heldFor(shot,out.path,at[33],span)
  through(eye,e,0)
  eye.setViewOffset(innerWidth,innerHeight,(.5-room.x-held.x)*innerWidth,(.5-room.y+held.y)*innerHeight,innerWidth,innerHeight);eye.updateProjectionMatrix()
  app.view.lend(eye,{focus:away,aperture:e.open*Number(app.cfg.depth),...runs(eye,at,cut)})
 }
 shownBeside(at)
 app.view.draw(at,dt,at[0]/120,app.cam,app.cfg.reduced,app.cfg.dist,app.cfg.fov,0,moved*(1-2*room.y),run.sinceTouchdown(at),false,false,run.prepared,run.leanAt(at),run.lookAt(at),run.rec.version,run.travelAt(at),run.shoesAt(at),run.rails)
 app.lastView=now
 if(app.view.software)app.pendingDraw=firstView(app.view.r)
 app.audio.loop(false,s,false,app.course)
}})
