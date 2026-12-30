// The arrival in the running game. Between the page where the journey is booked and the
// page of the show the ring itself is in the picture for some seconds, with the horse
// being led in. Any key, a click or any button of the controller goes on.
//
//   arrival(career,memory,done)   false where there is nothing to show; otherwise `done`
//                                 is called once, when it is over or somebody goes on
//   known(course)                 the ring that already stands, for the ride after it
//
//   signed(career,done)           the evening of a win: the board has the new name, and the pair
//                                 stands beside it. Works like arrival()
//
// The venue is built once. The course of the first class is the one that the ride will
// ask for, so that begin() finds its ring standing.
import type {Course} from '../../../content/courses'
import {spelt,tr} from '../../../content/text'
import {firstView} from '../../present'
import {coreOf,ensureCore} from '../../riding-core'
import {travel} from '../../travel'
import {announce,btn,ui} from '../../ui'
import {on} from '../../app/actions'
import {low,prepareRide,quality} from '../../app/apply'
import {page} from '../../app/flow'
import {scenery} from '../../app/format'
import {input} from '../../app/input'
import {canDraw,discardDraw} from '../../app/preview'
import {onScreen} from '../../app/screens'
import {ownGround} from '../../interface/pictures'
import {standIn} from '../../interface/taken'
import {app} from '../../app/state'
import {today} from '../showday'
import type {Career} from '../../career'
import {onRide} from '../../app/ride/listen'
import {stateSize} from '../../../content/ride-events'
import {leads,wear} from '../armband'
import type {Memory} from '../facts'
import {freeze,looked,photograph} from './still'
import {Stage} from './stage'
import {plates} from './plates'
import {arrivalOf,namedOf,type Arrival} from './what'
import './arrival.css'

type Play={
 a:Arrival,career:Career,done:()=>void
 // The board with your own name: one shot, and nothing else to say.
 own:boolean
 // One picture instead of three shots: with reduced motion, and on machines that need
 // all their time for the ride.
 still:boolean
 since:number,there:boolean,painted:number,stage?:Stage,first?:ReturnType<typeof firstView>,seen:boolean,clock:number,puff:number,pad:boolean,cut:number
}
const here=new Float32Array(stateSize)
let now_:Play|undefined,stands:Course|undefined,held=false
export function known(c:Course):Course{return stands&&(stands===c||JSON.stringify(stands)===JSON.stringify(c))?stands:c}

const padDown=()=>!!(input.index>=0&&navigator.getGamepads()[input.index]?.buttons.some(b=>b.pressed))
export const arrival=(career:Career|undefined,memory:Memory,done:()=>void)=>play(career,c=>arrivalOf(c,memory),done)
export const signed=(career:Career|undefined,done:()=>void)=>play(career,c=>namedOf(c,app.course),done)
function play(career:Career|undefined,ask:(c:Career)=>Arrival|undefined,done:()=>void):boolean{
 // Without a graphics card the ring takes longer to build than anybody would wait here.
 // The page tests have a view with nothing in it.
 if(app.view.software&&!held||!app.view.scene.children)return false
 const a=career&&!now_&&ask(career);if(!career||!a)return false
 page('arrival','arrival')
 now_={a,career,done,own:!!a.scene.board?.yours,still:app.cfg.reduced||low(),since:performance.now(),there:false,painted:0,seen:false,clock:0,puff:0,pad:padDown(),cut:-1}
 // The photograph of the place stays until the ring has been drawn behind it.
 const ground=standIn(scenery(a.course),career.state!.horses.find(q=>q.id===a.horse)?.name??'',a.scene.board?.yours?'pair':'before')
 ui.innerHTML=`<div class="arrival"${w_own(a)}><img ${ownGround(ground,.74)} alt="" src="${ground}">${plates(a)}${btn('arrived',tr`Continue`,'all')}</div>`
 for(const k of ['keydown','click'])addEventListener(k,press,{capture:true})
 announce([spelt(a.city),a.name,a.days,...a.had?[a.had.name+' '+a.had.says]:[],a.says].join('. '))
 const w=now_
 Promise.all([travel(a.course),ensureCore(today(career,career.state!.horses.find(q=>q.id===a.horse)!.name)!.version)]).then(()=>{w.there=true},()=>{if(now_===w)end()})
 return true
}
// Before the first picture the plate of that shot stands on the photograph.
const w_own=(a:Arrival)=>a.scene.board?.yours?' data-cut="wall"':''
// The press that booked the journey is not a wish to go on.
const go=()=>{if(now_&&performance.now()-now_.since>500)end()}
const press=(e:Event)=>{
 if(!now_)return
 // Not the keys that belong to the computer.
 if(e instanceof KeyboardEvent&&(e.repeat||/^(Shift|Control|Alt|Meta|CapsLock|PrintScreen|F\d+|Audio.*)$/.test(e.key)))return
 e.preventDefault();e.stopImmediatePropagation();go()
}
on('arrived',go)
function end(){
 const w=now_;if(!w)return
 now_=undefined
 for(const k of ['keydown','click'])removeEventListener(k,press,{capture:true})
 w.first?.dispose();discardDraw()
 if(w.stage){w.stage.end();app.view.land.clear();app.audio.endRide()}
 w.done()
}
function build(w:Play){
 const {a}=w,y=w.career.state!,h=y.horses.find(q=>q.id===a.horse)!,day=today(w.career,h.name)!
 quality();prepareRide(a.course,h.look%3);stands=a.course
 w.stage=new Stage(app.view,a.course,{wasm:coreOf(day.version),horse:h.look%3,version:day.version,mount:day.mount},w.still?photograph(a.scene):a.scene)
 wear(app.view.actor,leads(w.career))
 if(w.still)w.stage.step(freeze)
}
// The first of the world has the band on in every ride of the career.
onRide({begin(_,course){wear(app.view.actor,!!course.entry&&leads(app.disk.career))}})
const aspect=()=>innerWidth/innerHeight
const draw=(w:Play,dt:number)=>{w.stage!.draw(dt,{calm:w.still,depth:Number(app.cfg.depth),aspect:aspect()});app.lastView=performance.now()}
// Which plate is up: the place with the first shot, the horse with the last one.
function plate(w:Play){
 const i=w.stage!.index;if(i===w.cut)return
 w.cut=i;const box=ui.querySelector<HTMLElement>('.arrival');if(!box)return
 box.dataset.cut=w.own?'wall':w.still?'still':w.stage!.part.kind==='wall'?'wall':i===w.stage!.last?'last':i?'':'first'
}
// The place is heard as well, behind a photograph of it too. Its clock goes on through the cuts.
function around(w:Play,at:number){
 here.set(w.stage!.horse.subarray(0,here.length));here[0]=Math.round(at*120);app.audio.loop(false,here,false,w.a.course)
}
function heard(w:Play){
 return (e:Parameters<typeof app.audio.play>[0],s:Float32Array)=>{
  if(e.type===1)app.view.land.step(e.u,e.v,s[3],e.tick,e.limb,e.value,e.impression)
  app.audio.play(e,w.a.course,s,w.a.course.entry!.mount%3)
 }
}
onScreen('arrival',{open:go,frame(_,dt){
 const w=now_;if(!w||document.hidden)return
 const pad=padDown();if(pad&&!w.pad){go();return}
 w.pad=pad
 // The photograph has to be seen before anything takes time behind it.
 if(!w.there||w.painted++<2)return
 if(!w.stage){build(w);draw(w,0);w.first=firstView(app.view.r);return}
 if(!w.seen){
  if(w.first!.poll()==='pending')return
  w.first!.dispose();w.first=undefined;w.seen=true;plate(w);ui.querySelector('.arrival .ground')?.remove();return
 }
 if(held)return
 const step=Math.min(dt,.1)
 if(w.still){w.clock+=step;if(w.clock>=looked)end();else around(w,w.clock);return}
 const {stage}=w
 app.audio.impacts.listen(app.view.listener())
 stage.step(step,heard(w));app.audio.flush(stage.ticks,w.a.course)
 if(stage.at>=stage.seconds){end();return}
 around(w,stage.at)
 plate(w);if(!canDraw())return
 discardDraw();draw(w,dt)
 // One hears it when he blows.
 if(stage.puff>.3&&w.puff<=.3)app.audio.impacts['nose'](stage.horse,.05,{how:'snort'})
 w.puff=stage.puff
 if(app.view.software)app.pendingDraw=firstView(app.view.r)
}})
// For the pictures of a test: hold the clock, and show one moment.
export const trial={
 hold(on:boolean){held=on},
 get state(){return now_&&{seen:now_.seen,at:now_.stage?.at,still:now_.still,cut:now_.cut,says:now_.a.says}},
 to(t:number){
  const w=now_;if(!w?.stage||!w.seen||w.still)return
  // The last pictures before it are drawn one after the other: each rests on the one before.
  while(w.stage.at<t-1e-6){w.stage.step(Math.min(1/60,t-w.stage.at),heard(w));if(w.stage.at>t-.12){discardDraw();draw(w,1/60)}}
  plate(w);return this.state
 }
}
