// The arena before a ride, alive: the crane at the gate, your pair at the start,
// the course as a line on the ground. And the way from there behind the horse,
// which is the beginning of the ride. The page over it is before.ts.
import {PerspectiveCamera} from 'three'
import {tr} from '../../content/text'
import {schoolmaster,traitsOf} from '../../content/horses'
import {neutral} from '../../content/horse'
import {suggested,type Course} from '../../content/courses'
import {test} from '../../content/tests'
import {prepareRide,quality} from '../app/apply'
import {boardLine} from '../app/format'
import {input} from '../app/input'
import {app} from '../app/state'
import {firstView} from '../present'
import {groundOf} from '../ride/ground'
import {coreOf,newest} from '../riding-core'
import {Run} from '../run'
import {empty} from '../sim'
import {canter} from '../stride'
import * as arrival from '../show/arrival/play'
import {welcome} from '../show/ring/welcome'
import {ui} from '../ui'
import {heightOn} from '../wild-relief'
import {boards,courseLine,place,raise,type Board} from './before-line'
import {down,drift,lasts,standOf,type Stand,type V3} from './before-view'
import {besideIn} from './clock-beside'
import {deciders} from './gate'
type Place={c:Course,horse:number,run:Run,rest:Float32Array,stand:Stand,win:{w:number,h:number},line?:ReturnType<typeof courseLine>,list:Board[],lifts:number[],at:number,carry:number,shown:number,drawn:number,ready?:ReturnType<typeof firstView>,on:boolean}
let now:Place|undefined
// The arena that is built and has been seen, so that a page that comes back does
// not begin with the still again.
let built:{c:Course,horse:number,scene:unknown}|undefined
const eye=new PerspectiveCamera(44,1,.3,1800)
const floorOf=(c:Course)=>c.mode===2?(x:number,v:number)=>heightOn(c,x,v):()=>0
const calm=()=>app.cfg.reduced||matchMedia('(prefers-reduced-motion:reduce)').matches
// For the pictures of a test: seconds more that go by with each picture.
export const trial={skip:0}
const draws=2.5 // seconds for the line from start to finish
export const alive=()=>!!now?.on
// Another page may have had its own place built since.
export const standsBuilt=()=>built?.c===app.course&&built.horse===app.horse&&!app.view.steps.open&&built.scene===app.view.scene
// The way that is shown: what was planned, or the suggested one. A dressage test
// goes over itself all the time, so there only its first figures.
function wayOf(c:Course){
 if(c.mode!==1)return app.planned||suggested(c,app.wide)
 const out=[];for(const m of test(c.id)){out.push(...m.path);if(out.length>520)break}
 return out
}
function lay(p:Place){
 p.line?.dispose();const c=p.c,floor=floorOf(c),sc=app.view.scene
 const keys=c.mode===0||c.mode===3?deciders(c,canter(app.horse)*.6).map(q=>q.index):[]
 p.line=courseLine(c,wayOf(c),p.stand,p.win,((sc.userData.white as number|undefined)??1)*2.4,app.wide,floor,c.mode===2?460:Infinity)
 sc.add(p.line.mesh)
 p.list=c.mode===1?[]:boards(c,p.stand,p.win,keys,app.wide,floor)
 let from=0;for(const b of p.list){const at=p.line.passes(b.foot[0],-b.foot[2],from);b.from=at??2;if(at!==undefined)from=at}
 p.list=p.list.filter(b=>b.from<=1);p.lifts=raise(p.list,p.stand,p.win)
 p.shown=calm()?1:0
}
// The line again, after another way was chosen.
export function relay(){if(now?.on){lay(now);now.shown=calm()?1:.001;now.at=Math.max(now.at,.01);label()}}
// Builds the arena and puts the crane up. The page has been drawn before, and it is
// drawn again and answers between two parts of the work.
let raising=0
export function raiseCrane(){
 const c=app.course,horse=app.horse,mine=++raising,{steps}=app.view
 quality();prepareRide(c,horse,true)
 const on=()=>{
  if(mine!==raising)return
  if(steps.open){steps.next();later()}else stand(c,horse)
 },later=()=>{setTimeout(()=>requestAnimationFrame(on))}
 later()
}
function stand(c:Course,horse:number){
 app.view.reset()
 app.view.land.board('0.00','0',boardLine(),tr`NEXT   1`)
 now=placeOf(c,horse)
 built={c,horse,scene:app.view.scene}
 lay(now);app.view.steps.shaders()
}
function placeOf(c:Course,horse:number):Place{
 const version=newest(c.mode),win={w:innerWidth,h:innerHeight}
 const run=new Run(coreOf(version),c,horse,1,0,0,undefined,{version,mount:{...neutral,...c.entry?schoolmaster:traitsOf(c.circuit?.mount??horse)},ground:groundOf(c),things:app.view.things})
 return {c,horse,run,rest:run.s.slice(),win,stand:standOf(c,win.w/win.h,floorOf(c)),list:[],lifts:[],at:0,carry:0,shown:0,drawn:0,on:false}
}
// The same out of sight, as long as `on` says so: a ring that will be wanted soon, built and
// made ready up to its first pictures.
// `far` hears how much of it is done, from 0 to 1.
export async function rehearse(c:Course,horse:number,on:()=>boolean,far=(_:number)=>{}){
 const {steps}=app.view,breath=()=>new Promise<void>(go=>setTimeout(()=>requestAnimationFrame(()=>go())))
 prepareRide(c,horse,true);app.view.expectGhost(besideIn(c,horse))
 let parts=0;while(steps.open){await breath();if(!on())return;steps.next();far(.3*(1-1/(1+ ++parts/12)))}
 if(steps.done)return
 steps.shaders()
 while(!steps.linked()||steps.lay()){far(.3+.6*steps.share());await breath();if(!on())return}
 far(.9);app.view.reset();const p=placeOf(c,horse),e=standOf(c,p.win.w/p.win.h,floorOf(c))
 while(!steps.done){
  // The pair names its shaders last, and his coat is the longest of them all.
  if(!steps.linked()){far(.9+.09*steps.share());await breath();if(!on())return;continue}
  look(e);try{show(p,1/60)}finally{app.view.lend()}await breath();if(!on())return
 }
 app.view.reset()
}
function look(e:Stand,near=.3){
 eye.aspect=innerWidth/innerHeight;eye.fov=e.fov;eye.near=near;eye.position.set(...e.at);eye.up.set(0,1,0);eye.lookAt(...e.to);eye.updateProjectionMatrix();eye.updateMatrixWorld()
}
// The boards belong to the page, their places to the picture under it.
let marks:HTMLElement[]=[]
function label(){
 const box=document.getElementById('boards');marks=[]
 if(!box||!now)return
 box.replaceChildren(...now.list.map(b=>{const e=document.createElement('b');e.className=b.key?'key':'';e.innerHTML=`<i></i><span>${b.name}</span>`;marks.push(e);return e}))
}
function put(p:Place,e:Stand){
 if(!marks.length||!marks[0].isConnected)label()
 place(p.list,e,p.win,p.lifts).forEach((q,i)=>{
  const m=marks[i],show=!!q&&p.shown>=p.list[i].from;if(!m)return
  if(m.classList.contains('up')!==show)m.classList.toggle('up',show)
  if(!q)return
  const size=q.size.toFixed(1)+'px',stem=q.stem.toFixed(1)+'px'
  if(m.style.fontSize!==size){m.style.fontSize=size;m.style.zIndex=String(1000-Math.round(q.away))}
  m.style.setProperty('--stem',stem);m.style.transform=`translate(${q.x.toFixed(2)}px,${q.y.toFixed(2)}px)`
 })
}
export function frame(time:number,dt:number){
 const p=now;if(!p||document.hidden)return
 // The first picture is on its way to the screen. Until then the still stands.
 if(!p.on&&(!app.view.steps.linked()||app.view.steps.lay()))return
 if(p.ready){if(p.ready.poll()==='pending')return;p.ready.dispose();p.ready=undefined;if(p.drawn>2&&!p.on&&app.view.steps.done){p.on=true;app.audio.clear();arrival.begin({stand:p.stand,aspect:p.win.w/p.win.h,floor:floorOf(p.c)});label();ui.querySelector('.before')?.classList.add('alive')}}
 const gap=app.cfg.fps?[0,1000/60,25,1000/30][app.cfg.fps]-1.5:0
 if(time-p.drawn<gap)return
 if(innerWidth!==p.win.w||innerHeight!==p.win.h){quality();p.win={w:innerWidth,h:innerHeight};p.stand=standOf(p.c,innerWidth/innerHeight,floorOf(p.c));const s=p.shown;lay(p);p.shown=s;label()}
 const step=Math.min(dt,.05)+trial.skip
 p.carry+=step*120;for(;p.carry>=1;p.carry--)p.run.step(empty(),()=>{})
 // Whoever is here for the first time sees the place before the letters come.
 const first=p.on?arrival.picture(step):undefined
 if(p.on&&!first){p.at+=step;p.shown=Math.min(1,p.shown+step/draws)}
 const e=first??(calm()?p.stand:drift(p.stand,p.at)),k=p.shown
 p.line?.draw(k*k*(3-2*k))
 if(p.line)p.line.mesh.visible=!first
 look(e,first?.06:.3);show(p,step,first);p.drawn=p.on?time:p.drawn+1
 if(p.on){if(!first)put(p,e)}else p.ready=firstView(app.view.r)
 if(p.on){app.audio.loop(false,p.run.s,false,p.c);welcome.step?.(arrival.gone()+p.at)}
}
const show=(p:Place,dt:number,first?:{focus:number,open:number})=>{
 const s=first?arrival.behind(p.run.s,p.rest,floorOf(p.c)):p.run.s,r=p.run
 app.view.lend(eye,{focus:first?.focus??Math.hypot(eye.position.x-s[1],eye.position.y,eye.position.z+s[2]),aperture:(first?.open??0)*Number(app.cfg.depth),travel:undefined})
 // Until the page shows it, what the ride will need is made ready a part with each picture.
 app.view.optics.patient=!p.on
 try{app.view.draw(s,dt,s[0]/120,0,true,app.cfg.dist,app.cfg.fov,0,0,Infinity,false,false,r.prepared,r.leanAt(s),r.lookAt(s),r.rec.version,r.travelAt(s),r.shoesAt(s),r.rails)}finally{app.view.optics.patient=false}
}
// Another page, or the ride.
export function strike(){
 raising++;arrival.finish()
 if(!now)return
 if(now.on)app.audio.clear()
 now.ready?.dispose();now.line?.dispose();now=undefined;marks=[];app.view.lend()
}
// --- The way down ---
// `held`: the button that pressed RIDE has to be let go before it can skip.
type Flight={from:Stand,line?:Place['line'],still?:Place,t:number,begun:boolean,held:boolean}
let flight:Flight|undefined
// Called before the page of the ride is made: what is up there now goes along.
export function hold():Flight{
 arrival.finish()
 const p=now,c=app.course,aspect=innerWidth/innerHeight,f:Flight={from:p?.on&&!calm()?drift(p.stand,p.at):standOf(c,aspect,floorOf(c)),t:0,begun:false,held:true}
 if(p?.on){f.line=p.line;f.still=p;p.line=undefined;now=undefined;marks=[];app.view.lend()}
 return f
}
export function fly(f:Flight){
 flight=f;app.opening=true;app.openUntil=Infinity
 if(f.line&&!f.line.mesh.parent)app.view.scene.add(f.line.mesh)
}
// The ride begins somewhere else: this view stays until its first picture is there.
export function stay(f:Flight){look(f.from);app.view.lend(eye,{focus:Math.hypot(...f.from.at),aperture:0,travel:undefined})}
export const flying=()=>!!flight
export const skip=()=>{if(flight?.begun)app.openUntil=1}
// The picture of the ride is there: now the time of the way down runs.
export function depart(){if(flight)flight.begun=true;return Infinity}
export function flightFrame(dt:number){
 const f=flight;if(!f)return
 if(f.begun)f.t=Math.min(1,f.t+(Math.min(dt,.1)+trial.skip)/lasts)
 const again=!!navigator.getGamepads?.()[input.index]?.buttons[0]?.pressed;if(again&&!f.held)skip();f.held=again
 // Where the camera of the ride stands: the picture before this one has put it there.
 const c=app.view.camera,m=c.matrixWorld.elements,reach=9,end:Stand={at:[c.position.x,c.position.y,c.position.z],to:[c.position.x-m[8]*reach,c.position.y-m[9]*reach,c.position.z-m[10]*reach] as V3,fov:c.fov}
 const e=f.t?down(f.from,end,f.t):f.from
 look(e,.3-.26*f.t);f.line?.fade(Math.max(0,1-Math.max(0,f.t-.12)/.5));f.line?.draw(1)
 app.view.lend(eye,{focus:9+18*(1-f.t),aperture:0,travel:undefined})
 if(f.t>=1)app.openUntil=1
 // The strap comes while the camera is still on its way, so that it stands there
 // when the reins are his.
 if(f.t>.66)strapIn()
 // Flags and stands go on from where they were, and change over to the clock of
 // the ride while everything rushes by, or with the first stride the horse takes:
 // whoever has the leg on already does not have to wait for the camera.
 const run=f.still&&f.t<.42&&!app.run.s[5]?f.still.run:app.run
 return {s:run.s,run}
}
function strapIn(){const h=document.getElementById('hud');if(h?.classList.contains('coming'))h.classList.replace('coming','came')}
export function landed(){if(!flight)return false;strapIn();flight.line?.dispose();flight=undefined;app.view.lend();return true}
addEventListener('keydown',e=>{if(flight&&!e.repeat&&(e.code==='Enter'||e.code==='Space'))skip()})
addEventListener('pointerdown',()=>skip())
