// The next name on the board rides beside you, on their own horse and with the round that stands
// there. Whoever has beaten them gets the next one. In front of the first there is nobody, and
// then it is your own best round.
import type {Course} from '../../content/courses'
import {clocked} from '../app/format'
import {bring,type Guest} from '../career/home/guest'
import {coreOf,newest} from '../riding-core'
import type {Ride} from '../vault'
import {lookOf} from '../wardrobe'
import {app} from '../app/state'
import {bestOf,board,clockCourse,nextTo,places,total,type Name} from './clock'
import {riding} from './clock-rider'
import {rider} from './names'
// How long it holds up the page at a time, and how long it waits in between, in milliseconds.
const slice=4,pause=10
// What the two may not both wear.
const mine=()=>{const l=lookOf(app.horse);return [l.horse.coat,l.rider.jacket,l.horse.pad]}
const placed=(name:Name)=>({place:1,name:name.name,team:name.team,horse:name.horse})
// Who will ride beside you in this course, for a ring that is built before you come. Without a
// name it is your own best round. Nothing where nobody rides against the clock.
export function besideIn(c:Course,horse:number):{who?:Guest['who'],taken?:string[]}|undefined{
 const site=places.find(p=>p.site===c.circuit?.site)?.site;if(site===undefined||c.id!==clockCourse(horse,site).id)return
 const b=bestOf(app.disk,c.id),name=nextTo(board(c),b&&total(b));return name?{who:placed(name),taken:mine()}:{}
}
type Work={guest:Guest,key:string,steps?:Generator<undefined,Ride>,name:Name}
let work:Work|undefined
const go=(w:Work,until=Infinity)=>{
 w.steps??=riding(coreOf(newest(w.guest.course.mode)),w.guest.course,w.name.round)
 while(!w.guest.ride&&performance.now()<until){const n=w.steps.next();if(n.done)w.guest.ride=n.value}
}
// Called as soon as it is known who that is, so that nobody waits for it at the start.
export function invite(c:Course,name:Name|undefined){
 if(!name){work=undefined;return}
 const key=c.id+'/'+name.name;if(work?.key===key&&work.guest.course===c)return
 const w:Work={key,name,guest:{course:c,time:name.time,faults:0,short:rider(name.name),who:placed(name),taken:mine()}}
 work=w
 const on=()=>{
  if(work!==w)return
  if(w.guest.ride){meet();return}
  // The riding itself is not there yet on the way from the menu. Then it is ridden at the start.
  try{go(w,performance.now()+slice)}catch{return}
  setTimeout(on,pause)
 }
 // Whoever is next because the last name is beaten comes into the ring while the page of the
 // result stands, once its lines have found their places.
 let read=0
 const meet=()=>{
  if(work!==w||app.course!==c||!['away','results'].includes(app.screen))return
  if(app.screen==='results'&&++read>4){app.view.nextGhost(w.guest.who,w.guest.taken);return}
  setTimeout(meet,300)
 }
 setTimeout(on,pause)
}
bring(c=>{
 if(!clocked()||!work||work.guest.course!==c)return
 if(!work.guest.ride)try{go(work)}catch{}
 return work.guest
})
