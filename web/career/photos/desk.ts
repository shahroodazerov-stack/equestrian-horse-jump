// The photographer at work. When a round of the career is over his pictures are chosen, and
// they are taken while the player reads a page that covers the canvas: the ring still
// stands, so nothing is built for it, and each step takes a few milliseconds between two
// pictures of the display. The best comes first. Whoever goes on before he is done has
// fewer pictures on Monday and has waited for nothing.
//
// Without a graphics card there are no pictures. Then `offered` is empty, and the pages are
// as they were before.
import {stamp} from '../../rivals'
import {coreOf} from '../../riding-core'
import {dice} from '../../../content/people'
import {places} from '../../../content/season-plan'
import {onRide} from '../../app/ride/listen'
import {prepareRide} from '../../app/apply'
import {canvas,app} from '../../app/state'
import {ui} from '../../ui'
import * as K from '../../career'
import type {Ride} from '../../vault'
import {shots,type Shot} from './moments'
import {sunOf} from './sun'
import {cutOut,develop,jpeg,size} from './shoot'
import type {Style} from './places'
import {put,type Print} from './store'

export type Of=Omit<Print,'id'|'shot'|'nr'|'made'>
type Job={ride:Ride,shot:Shot,turn:number,print:Print}
let queue:Job[]=[],ring:unknown,angles:Style[]=[],now_:{job:Job,steps:ReturnType<typeof develop>,scale:number}|undefined,timer=0,made=0
// For the pictures of a test, where nobody waits and the processor draws.
export const trial={always:false,get left(){return queue.length+(now_?1:0)}}
const able=()=>!!app.view&&(!app.view.software||trial.always)&&!!app.view.scene?.children

// What the round was, out of the class that is being ridden. Asked before the result is
// written, because the ticket is gone afterwards.
export function describe(c:K.Career):Of|undefined{
 const t=K.ticket(c),y=c.state;if(!t||!y)return
 return {of:y.seed,h:t.horse.id,horse:t.horse.name,at:stamp(c.season,t.show.week),season:c.season,week:t.show.week,place:t.show.place,level:t.show.level,cls:t.cls.kind,name:t.cls.name,tall:t.cls.tall,day:t.cls.day,stage:t.stage}
}
// The number on the edge: the show and the picture on his card, which counts on.
const number=(o:Of,ride:Ride,i:number)=>places[o.place].city.replace(/[^A-Za-z]/g,'').slice(0,3).toUpperCase()+' '+String(1000+Math.floor(dice(o.of,o.at,ride.id,i)()*8900))
export function after(ride:Ride,of:Of){
 if(!able())return
 const id=[of.of,of.at,of.day,of.stage,ride.id].join('.')
 // Of the round before only what is still to be taken in the same ring would be left, and
 // the fences are others now.
 ring=undefined;angles=[]
 // Each of a round from another place.
 const from=Math.floor(dice(id)()*6)
 queue=shots(ride,3,sunOf(app.view.scene)).map((shot,i)=>({ride,shot,turn:from+i,print:{...of,id:id+'.'+i,shot,nr:number(of,ride,i),made:++made}}))
 wake()
}
export function stop(){
 queue=[];if(now_)end()
 if(timer){clearTimeout(timer);timer=0}
}
// A new ride takes the ring, and he packs up.
onRide({begin:stop})
function end(){
 const w=now_;now_=undefined;if(!w)return
 app.view.lend();app.view.reset();app.view.land.clear();app.view.optics.still=false
 // A ride that begins has set the size of its picture already.
 if(page()&&app.view.scale!==w.scale)app.view.resize(w.scale)
}
// Only behind a page of the career that hides the canvas from edge to edge. The page before
// the jump-off is one of them: the ring of the first round still stands until he rides in,
// and a clear round goes straight there.
const page=()=>app.screen==='career'||app.screen==='brief'
const hidden=()=>page()&&!!ui.querySelector('.cover.panel')&&!ui.querySelector('.cover.over')
function wake(){if(!timer&&(queue.length||now_))timer=window.setTimeout(()=>{timer=0;requestAnimationFrame(work)},now_?0:240)}
function work(){
 if(document.hidden||!hidden()){if(now_){queue.unshift(now_.job);end()}wake();return}
 if(!now_){
  const job=queue.shift();if(!job)return
  // The first page after the round still has its ring, whoever was shown in it meanwhile.
  // Once that is pulled down nothing is built again for a picture.
  ring??=app.view.scene;if(app.view.scene!==ring){queue=[];return}
  prepareRide(job.ride.c,job.ride.horse);if(app.view.scene!==ring){queue=[];return}
  const scale=app.view.scale,least=size.w/Math.min(innerWidth,innerHeight*size.w/size.h)
  app.view.optics.still=true;app.view.land.clear();if(scale<least)app.view.resize(Math.min(3,least))
  now_={job,scale,steps:develop(app.view,coreOf(job.ride.version),job.ride,job.shot,{turn:job.turn,sun:sunOf(app.view.scene),not:angles})}
 }
 const {job,steps}=now_
 try{
  const n=steps.next()
  if(!n.done){wake();return}
  const c=n.value&&cutOut(canvas,n.value.cut);if(n.value){angles.push(n.value.place.style);job.print.shot={...job.shot,style:n.value.place.style}}end()
  if(c)void jpeg(c).then(b=>{if(b)put(job.print,b)},()=>{})
 }catch(error){console.error(error);end();queue=[]}
 wake()
}
