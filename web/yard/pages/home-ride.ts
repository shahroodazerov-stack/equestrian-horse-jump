// RIDE. One press at the box and one sits on this horse in the ring at home, inside the
// gate, in the light of this hour. No course, no clock, no score, no page before it and
// none after it. The way out is the pause, and it leads back to his box.
import './home-ride.css'
import {counted,tr} from '../../../content/text'
import {metres,newHeight} from '../../../content/yard/hole'
import {standingOf} from '../../../content/yard/words'
import type {Course} from '../../../content/courses'
import {rising} from '../../../content/home'
import {on} from '../../app/actions'
import {persist} from '../../app/apply'
import {input} from '../../app/input'
import {free} from '../../app/ride/free'
import {onRide} from '../../app/ride/listen'
import {begin,resume} from '../../app/ride/ride'
import {bodyOf,type Horse} from '../../career'
import {today} from '../../career/showday'
import {newest} from '../../riding-core'
import {screenOf} from '../../app/screens'
import {announce} from '../../ui'
import {app,motion} from '../../app/state'
import {rideFrom} from '../../interface/lesson-again'
import {carried} from '../../stride'
import {travel} from '../../travel'
import {HomeRide,enough,firstRide,mayRide,mounted,outside,ridden,round,warmth} from '../homeride'
import {learned} from '../growth'
import {knownOf,ownRing,readyFor,startAt,tallOf,took,type Tall} from '../hole'
import {moment,tenth,type Life} from '../life'
import {asHorse,type Young} from '../shelf'
import {front,home as back,lifeIn,stalls,store,type Stall} from './stalls'
import {way} from './ways'
import {St} from '../../../content/ride-events'

// The film of riding out of the barn, as soon as there is one. The ride does not wait for it.
const film=Object.values(import.meta.glob<{goRiding?:(horse:Stall['horse'],then:()=>void)=>void}>('./riding-out.ts'))[0]
const goOut=(horse:Stall['horse'],then:()=>void)=>{if(!film){then();return}film().then(m=>m.goRiding?m.goRiding(horse,then):then()).catch(e=>{console.error(e);then()})}

const inFront=(horse=front.horse)=>{const all=stalls(app.disk?.career),s=all.list.find(q=>q.horse===horse);return s&&!s.away?{all,s,life:lifeIn(s,all.at)}:undefined}
// While a class is open the rider sits on another horse.
export const mayRideNow=(horse=front.horse)=>{const q=inFront(horse);return !!q&&!(q.all.saved&&app.disk.career?.state?.visit?.live)&&mayRide(q.life,q.all.at,q.s.horse as {fresh?:number,hurt?:unknown})}
// What the career says he is ready for, or his own work where there is no career.
// What it has learned at this fence it is ready for here, a centimetre a week.
const gradeOf=(s:Stall,l:Life)=>((s.horse as {grade?:number}).grade??readyFor(l))+knownOf(l,stalls(app.disk?.career).at)
let ours:Course|undefined,who:Stall|undefined,ride:HomeRide|undefined
export function rideHome(){
 const q=inFront();if(!q||!mayRideNow())return
 const y=q.all.saved?app.disk.career!.state!:undefined,h=q.s.horse,course=mounted(y?{mount:h.look,rider:y.rider,name:y.name,team:y.team,horse:h.name}:undefined,undefined,startAt(gradeOf(q.s,q.life),tallOf(q.life)?.[0])/100)
 void travel(course).catch(()=>{});back.line=''
 goOut(h,()=>{
  // The classes are ridden on the riding that the rivals were measured on. At home nobody is measured.
  const day=y&&today(app.disk.career!,h.name);if(day)free.lent={...day,version:newest(0),mount:ownRing(day.mount,knownOf(q.life,q.all.at)),horse:h as Horse}
  ours=course;who=q.s;app.lessonAt=-1;app.round=app.grandPrix=undefined;app.rehearsal=true;app.wide=app.withGhost=false;app.planned=round();app.course=course;app.horse=h.look;app.briefFrom='yard';app.rideStart=0
  begin(true)
 })
}
// The first ride. The horse still lives in the field, so the ride borrows it. Whoever walks
// or stands after a minute is home, and nobody has to look for the pause.
let green:Young|undefined
export function rideFirst(q:Young){
 const y=app.disk.career?.state;if(!y||y.visit||!q.name||learned(q.life,'back'))return
 const at=moment(app.disk.career!.season,y.week),h=asHorse(y,q,at),course=mounted({mount:h.look,rider:y.rider,name:y.name,team:y.team,horse:h.name},[-37,-45])
 void travel(course).catch(()=>{})
 ours=course;who=undefined;green=q;free.lent={version:newest(0),mount:bodyOf(y,h),fatigue:0,horse:h}
 app.lessonAt=-1;app.round=app.grandPrix=undefined;app.rehearsal=true;app.wide=app.withGhost=false;app.planned=outside();app.course=course;app.horse=h.look;app.briefFrom='yard';app.rideStart=0
 begin(true)
}
way({act:'yard-ride',name:()=>tr`Ride`,order:.9,when:()=>mayRideNow()})
on('yard-ride',rideHome)

// Whoever fell, or wants to begin again, gets on at the gate. One blink and no word.
function atGate(){
 const {run}=ride!;rideFrom(run,0);ride!.again();motion.reset()
 app.carry=0;app.asked=-1;app.streak=0;app.aidOn=carried();app.lastView=0;input.steps.length=0;input.queue=0;app.grace=0;app.view.reset();app.noticeUntil=0;app.tickTime=performance.now()
 const hud=document.getElementById('hud'),dip=document.createElement('div');dip.id='dip';dip.onanimationend=()=>dip.remove();hud?.append(dip)
}
let went=false,calm=false,lifted=-99
on('hole-keep',()=>{ride?.keep();resume()})
// The height it stands at now, once and small, where the strap stands at a show.
let hide=0
function tell(cm:number,text=metres(cm)){
 const hud=document.getElementById('hud');if(!hud)return
 let e=document.getElementById('holeup');if(!e){e=document.createElement('b');e.id='holeup';hud.append(e)}
 e.textContent=text;announce(text);clearTimeout(hide);hide=window.setTimeout(()=>e!.remove(),2600)
}
const dress=(on:boolean)=>document.body.classList.toggle('free-ride',on)
onRide({
 begin(run){
  if(run.course!==ours){drop();return}
  went=calm=false;ride=green||!who?new HomeRide(run):(l=>new HomeRide(run,gradeOf(who!,l),tallOf(l)?.[0]))(lifeIn(who,stalls(app.disk?.career).at));ride.raised=cm=>{tell(cm);lifted=run.s[0]};ride.stays=(cm,again,went)=>{tell(cm,again?tr`${metres(cm)} again`:tr`Stays at ${metres(cm)}`);if(went==='rail')lifted=run.s[0]};lifted=-99;free.now={run,over:atGate,act:'ride-home',name:()=>green?tr`Back to the field`:tr`Back to the stable`,more:()=>ride?.hole&&!ride.hole.shut&&ride.hole.tries?[['hole-keep',tr`Leave it at ${metres(ride.hole.cm)}`]]:[]};dress(true)
 },
 event(e,run,live){if(live&&ride?.run===run)ride.event(e)},
 step(run,live){
  if(!live||ride?.run!==run)return
  ride.step()
  // One hears it from behind: first one end of the pole, then the other.
  if(run.s[0]===lifted||run.s[0]===lifted+38){const g=run.course.g[rising],e=run.s[0]===lifted?-2:2;app.audio.impacts.cupped(run.s,g.p[0]+e*g.d[1],g.p[1]-e*g.d[0])}
  if(green&&(ride.seconds>enough+4&&run.s[6]<2||ride.seconds>enough*1.6)){const r=ride;setTimeout(()=>{if(ride===r&&app.screen==='riding')goHome()});return}
  // Once he has cantered nobody has to be told how. What stays is the way out of a stop.
  if(!went&&run.s[5]>=3&&run.s[4]>4){went=true;if(ride.hole)tell(ride.hole.cm)}
  const on=went&&!run.s[28];if(on!==calm)document.body.classList.toggle('under-way',calm=on)
 },
 leave:drop
})
function drop(){ride=undefined;free.now=free.lent=undefined;ours=green=undefined;dress(false);document.body.classList.remove('under-way');clearTimeout(hide);document.getElementById('holeup')?.remove()}
// Home again: what stays of it is written down, and he stands in his box as warm as he is.
on('ride-home',goHome)
function goHome(){
 const r=ride,s=who,q=green;drop()
 if(r&&q){const c=app.disk.career!,l=firstRide(q.life,moment(c.season,c.state!.week),r.seconds);if(l){q.life=l;persist()}screenOf('yard-field-page')!.open!();return}
 if(!r||!s){screenOf('yard')!.open!();return}
 const all=stalls(app.disk.career),was=lifeIn(s,all.at),week=ridden(was,all.at,r.seconds,r.jumps),q_=r.hole,now=q_?.tries?took(week??was,all.at,q_,!!week):week,said:string[]=[]
 const tall=now&&tallOf(now) as Tall|undefined,old=tallOf(was)
 if(tall&&tall[0]>(old?.[0]??0))said.push(newHeight(tall));else if(q_?.best)said.push(tr`${metres(q_.best)} today`)
 if(r.jumps)said.push([counted(r.jumps,'fence'),r.rails?counted(r.rails,'rail'):''].filter(Boolean).join(', '))
 if(now){const by=tenth(now.trust-was.trust);store(s,now,all.at);if(all.saved)persist();if(Math.abs(by)>=.3)said.push(`${standingOf()} ${Math.round(now.trust)}, ${by<0?'−':'+'}${Math.abs(by)}`)}
 Object.assign(back,{horse:s.horse,line:said.length?said.join('. ')+'.':'',warm:warmth(r.seconds,r.run.s[St.Tank]),since:Date.now()});front.horse=s.horse
 screenOf('yard')!.open!()
}
// For the tests and the pictures.
export const peekRide=()=>ride
