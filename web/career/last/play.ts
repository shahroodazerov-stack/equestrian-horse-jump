// The farewell of a horse in the running game: after the last class of its last show, and
// before the evening. It has the ring for itself. Any key, a click or any button of the
// controller goes on, at any moment.
//
//   farewell(career,horse,done)   false where there is nothing to show; otherwise `done`
//                                 is called once, when it is over or somebody goes on
import type {Course} from '../../../content/courses'
import {tr} from '../../../content/text'
import {places} from '../../../content/season-plan'
import {cityName} from '../../../content/season-wishes'
import {tongue} from '../../../content/season-weekend'
import * as K from '../../career'
import {classes,courseOf} from '../../contest'
import {firstView} from '../../present'
import {coreOf,ensureCore} from '../../riding-core'
import {travel} from '../../travel'
import {announce,btn,ui} from '../../ui'
import {on} from '../../app/actions'
import {prepareRide,quality} from '../../app/apply'
import {page} from '../../app/flow'
import {scenery} from '../../app/format'
import {input} from '../../app/input'
import {canDraw,discardDraw} from '../../app/preview'
import {onScreen} from '../../app/screens'
import {ownGround} from '../../interface/pictures'
import {standIn} from '../../interface/taken'
import {app} from '../../app/state'
import {today} from '../showday'
import {cuts,lasts} from './shots'
import {Stage} from './stage'
import {deeds} from './when'
import {biggest,rounds,together} from './words'
import './ring.css'

type Play={
 course:Course,horse:K.Horse,career:K.Career,facts:[string,string][],done:()=>void
 // With reduced motion one picture with all three facts.
 still:boolean
 since:number,there:boolean,painted:number,stage?:Stage,first?:ReturnType<typeof firstView>,seen:boolean,clock:number,pad:boolean,fact:number,clapped:number}
let now_:Play|undefined,held=false
const clean=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;')
// The one picture is the walk past the stand, and it stays as long as one reads three facts.
const frozen=lasts(cuts.slice(0,4))+3.2,looked=9
// Each fact is read out in a shot of its own and is gone before the next cut.
const says=cuts.slice(0,3).map((c,i)=>{const from=lasts(cuts.slice(0,i));return {from:from+(i===2?.6:.9),to:from+min(c.long-.3,6.2)}})
function min(a:number,b:number){return a<b?a:b}

// The ring of its last class here. A court of dressage has no gate and no stand like that,
// and open country has no ring at all.
function ringOf(c:K.Career,h:K.Horse):Course|undefined{
 const v=c.state?.visit,s=v&&K.visiting(c);if(!v||!s)return
 const list=classes(s);for(let i=list.length-1;i>=0;i--)if(v.done[i]?.horse===h.id){
  const base=courseOf(s,v.season,list[i],0);if(base.mode===0||base.mode===3)return K.rideOf(c,{show:s,cls:list[i],stage:0,course:base,horse:h,fatigue:0})
 }
}
const padDown=()=>!!(input.index>=0&&navigator.getGamepads()[input.index]?.buttons.some(b=>b.pressed))
export function farewell(career:K.Career|undefined,h:K.Horse,done:()=>void):boolean{
 // Without a graphics card the ring takes longer to build than anybody would wait here.
 // The page tests have a view with nothing in it.
 if(!career||now_||app.view.software&&!held||!app.view.scene.children)return false
 const course=ringOf(career,h),d=deeds(career,h),day=today(career,h.name);if(!course||course.land||!d||!day)return false
 const most=biggest(d),facts=[together(d,h,career.state!.name),rounds(d),...(most?[most]:[])] as [string,string][]
 page('farewell','results')
 now_={course,horse:h,career,facts,done,still:app.cfg.reduced,since:performance.now(),there:false,painted:0,seen:false,clock:0,pad:padDown(),fact:-1,clapped:-1}
 const plate=([big,small]:[string,string],i:number)=>`<div class="fact${app.cfg.reduced?' on':''}" data-i="${i}"><b>${clean(big)}</b><span>${clean(small)}</span></div>`
 // The photograph of the place stays until the ring has been drawn behind it.
 const ground=standIn(scenery(course),h.name,'pair')
 ui.innerHTML=`<div class="lastring${app.cfg.reduced?' still':''}"><img ${ownGround(ground)} alt="" src="${ground}">${app.cfg.reduced?`<div class="list">${facts.map(plate).join('')}</div>`:facts.map(plate).join('')}${btn('ledout',tr`Continue`,'all')}</div>`
 for(const k of ['keydown','click'])addEventListener(k,press,{capture:true})
 announce(facts.flat().join('. '))
 const w=now_
 Promise.all([travel(course),ensureCore(day.version)]).then(()=>{w.there=true},()=>{if(now_===w)end()})
 return true
}
// The press that closed the page before is not a wish to go on.
const go=()=>{if(now_&&performance.now()-now_.since>500)end()}
const press=(e:Event)=>{
 if(!now_)return
 // Not the keys that belong to the computer.
 if(e instanceof KeyboardEvent&&(e.repeat||/^(Shift|Control|Alt|Meta|CapsLock|PrintScreen|Tab|F\d+|Audio.*)$/.test(e.key)))return
 e.preventDefault();e.stopImmediatePropagation();go()
}
on('ledout',go)
function end(){
 const w=now_;if(!w)return
 now_=undefined
 for(const k of ['keydown','click'])removeEventListener(k,press,{capture:true})
 w.first?.dispose();discardDraw()
 if(w.stage){w.stage.end();app.view.land.clear();app.audio.endRide()}
 w.done()
}
function build(w:Play){
 const {course,horse:h,career}=w,day=today(career,h.name)!,d=deeds(career,h)!,s=K.visiting(career)!
 quality();prepareRide(course,h.look%3)
 // The stand is silent after a fall. This is another hour, and they have come for him.
 app.audio.clear();app.audio.enter(course)
 w.stage=new Stage(app.view,course,{wasm:coreOf(day.version),horse:h.look%3,version:day.version,mount:day.mount},
  {name:h.name,place:cityName(places[s.place].city,tongue()),years:d.wins?tr`${d.shows} shows, ${d.wins} wins`:tr`${d.shows} shows`},h.id)
}
const draw=(w:Play,dt:number)=>{w.stage!.draw(dt,{calm:w.still,depth:Number(app.cfg.depth),aspect:innerWidth/innerHeight});app.lastView=performance.now()}
function heard(w:Play){
 return (e:Parameters<typeof app.audio.play>[0],s:Float32Array)=>{
  if(e.type===1)app.view.land.step(e.u,e.v,s[3],e.tick,e.limb,e.value,e.impression)
  app.audio.play(e,w.course,s,w.course.entry!.mount%3)
 }
}
// What stands on the picture, and the hands of the stand. They clap for the pair when it
// stands there alone, and from the moment the saddle is off until the gate is shut.
function follow(w:Play){
 const t=w.stage!.at,i=says.findIndex((q,i)=>i<w.facts.length&&t>=q.from&&t<q.to)
 if(i!==w.fact){w.fact=i;for(const e of ui.querySelectorAll<HTMLElement>('.lastring .fact'))e.classList.toggle('on',Number(e.dataset.i)===i)}
 const k=claps.filter(q=>t>=q).length-1;if(k>w.clapped){w.clapped=k;if(!held)app.audio.farewell({clean:true,faults:0,lead:true,home:true})}
}
const claps=[.8,16,21.5,27,32.5,38,43.5]
onScreen('farewell',{open:go,frame(_,dt){
 const w=now_;if(!w||document.hidden)return
 const pad=padDown();if(pad&&!w.pad){go();return}
 w.pad=pad
 // The photograph has to be seen before anything takes time behind it.
 if(!w.there||w.painted++<2)return
 if(!w.stage){build(w);if(w.still)while(w.stage!.at<frozen)w.stage!.step(1/60,heard(w));draw(w,0);w.first=firstView(app.view.r);return}
 if(!w.seen){
  if(w.first!.poll()==='pending')return
  w.first!.dispose();w.first=undefined;w.seen=true;ui.querySelector('.lastring .ground')?.remove();return
 }
 if(held)return
 const step=Math.min(dt,.1)
 if(w.still){w.clock+=step;if(w.clock>=looked)end();return}
 const {stage}=w
 app.audio.impacts.listen(app.view.listener())
 stage.step(step,heard(w));app.audio.flush(stage.clock,w.course)
 if(stage.at>=stage.seconds){end();return}
 follow(w);if(!canDraw())return
 discardDraw();draw(w,dt);app.audio.loop(false,stage.horse,false,w.course)
 if(app.view.software)app.pendingDraw=firstView(app.view.r)
}})
// For the pictures of a test: hold the clock, and show one moment.
export const trial={
 hold(on:boolean){held=on},
 get state(){return now_&&{seen:now_.seen,at:now_.stage?.at,still:now_.still,shot:now_.stage?.shot,fact:now_.fact,seconds:now_.stage?.seconds}},
 to(t:number){
  const w=now_;if(!w?.stage||!w.seen||w.still)return
  while(w.stage.at<t-1e-6){const was=w.stage.index;w.stage.step(Math.min(1/60,t-w.stage.at),heard(w));if(w.stage.index!==was||w.stage.at>t-.05){discardDraw();draw(w,1/60)}}
  follow(w);return this.state
 }
}
