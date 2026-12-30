// Shows the last fences of somebody else's round, with the cameras of the replay, the
// clock running and the faults as they fall. Then the horse canters on, and over the
// strap stands what it means for you. After somebody who has ridden against your time the last
// picture is yours: web/show/finish/verdict.ts. Where a rail decides it, one sees that rail and
// not the rest of his round, and then whoever has won. Any key, click or button of the pad ends it.
import {PerspectiveCamera} from 'three'
import {counted,tr} from '../../../content/text'
import {page} from '../../app/flow'
import {quality,prepareRide} from '../../app/apply'
import {on} from '../../app/actions'
import {boardLine,colours,entryName} from '../../app/format'
import {timeOf} from '../../interface/names'
import {arrive} from '../../app/pages/brief'
import {canDraw,discardDraw} from '../../app/preview'
import {onScreen} from '../../app/screens'
import {app,motion} from '../../app/state'
import {cutAt,cuts,plain,shows,undone,type Cut} from '../../director'
import {restart,strap,strapHtml} from '../../interface/strap'
import {firstView} from '../../present'
import {coreOf,ensureCore,hasCore} from '../../riding-core'
import {Run} from '../../run'
import {Verdict} from '../../show/finish/verdict'
import {Winner} from '../../show/finish/winner'
import {invite,waits} from '../../show/opening/rival'
import {fetching,looksOf} from '../../show/honour/company'
import * as voices from '../../show/last'
import {lent} from '../../faces/kin'
import {through} from '../../show/replay/film'
import type {At} from '../../show/replay/stock'
import {Stock} from '../../show/replay/stock'
import {RideOut} from '../../show/way-out'
import {empty,type RideEvent} from '../../sim'
import {arrived} from '../../travel'
import {announce,el,ui} from '../../ui'
import {hang,lookOf,wardrobe} from '../../wardrobe'
import {label,type Course} from '../../../content/courses'
import {heaveOf,palmOf,puffOf} from '../../horse/reactions'
import type {Found} from './find'
import type {Mine} from './last'
import {nameOf,teamOf} from '../../career'
import type {Leader} from '../../show/opening/leader'
import {leads,wear} from '../armband'
import {Strides,around,clock,meant,opening,passes,settled,shown} from './stretch'
import type {Round} from './watch'
import './play.css'

// What belongs to the player and is put back at the end.
type Own={yard:ReturnType<typeof wardrobe>,course:Course,horse:number,run:Run,cam:number}
type Film={r:Round,f:Found,run:Run,list:Cut[],cut?:Cut,out?:RideOut,carry:number,mine?:Mine,done:()=>void,own:Own,held:boolean,age:number,strides:Strides,said?:string,
 // The tick at which he is left when a rail has decided it, who has won when it is not you, and the last picture.
 leaves?:number,winner?:Leader,you?:Verdict|Winner}
let film:Film|undefined
const eye=new PerspectiveCamera(30,1,.04,1800)
// How long the board stands when nobody presses anything, in seconds.
const stands=4.2
// And how long one still sees him before the last picture.
const crosses=1.1

// The clothes are those of the prize-giving, so everybody is known again by them. There the
// horse is never of the same colour as yours, so it is not here either.
function pairOf(r:Round):{course:Course,yard:unknown,l:ReturnType<typeof looksOf>}{
 const mine=app.course.entry,l=looksOf({place:1,name:r.name,horse:r.horse,team:r.team},mine?[lookOf(mine.mount).horse.coat]:[],mine?.rider),up=r.dress?.mount??l.mount,horses:unknown[]=[],riders:unknown[]=[]
 horses[up]={...r.dress?.horse??l.horse,rider:l.who};riders[l.who]=l.rider
 for(const list of [horses,riders])for(let i=0;i<list.length;i++)list[i]??={}
 return {course:{...r.job.course,entry:{mount:up,rider:l.who,name:r.name,team:r.team,horse:r.horse}},yard:{horses,riders},l}
}
// Without `mine` it is the round that you have to beat. With it, yours stands in the book
// and this one is still to go.
export function show(r:Round,f:Found,done:()=>void,mine?:Mine,won?:Round){
 const {course,yard,l}=pairOf(r)
 if(!arrived(course)){arrive(course,()=>show(r,f,done,mine,won));return}
 if(!hasCore(f.ride.version)){const from=app.screen;void ensureCore(f.ride.version).then(()=>{if(app.screen===from)show(r,f,done,mine,won)},()=>done());return}
 // A rival with a body of his own is fetched first. Whoever has gone on in that moment is left alone.
 const winner:Leader|undefined=won&&!app.view.software?{name:won.name,team:won.team,horse:won.horse,time:won.job.want.time,faults:mine?.first?.faults??won.job.want.faults}:undefined;invite(winner)
 const on_=()=>fetching({place:1,name:r.name,horse:r.horse,team:r.team},app.course.entry?.rider);if(on_()){const from=app.screen,wait=()=>{if(app.screen!==from)return;if(on_())setTimeout(wait,50);else show(r,f,done,mine,won)};wait();return}
 // The wardrobe is lent for these seconds and never saved.
 const own:Own={yard:wardrobe(),course:app.course,horse:app.horse,run:app.run,cam:app.cam};page('watch','watched');hang(yard);lent.clear();lent.set(l.who,{skin:l.rider.skin,...(l.rider.like?{like:l.rider.like}:{})})
 const rec={...f.ride,c:course},make=()=>new Run(coreOf(rec.version),course,rec.horse,rec.help,rec.fatigue,rec.start,rec)
 app.course=course;app.horse=course.entry!.mount%3;app.run=make();app.cam=3
 const reel=new Stock(make() as never),all=app.cfg.reduced?plain({...rec}):cuts(reel,!!mine),lifts=reel.efforts.map(e=>e.lift),rail=mine&&settled(reel.efforts,mine.his,mine.faults),list=rail&&!app.cfg.reduced?undone(reel,all,rail.e):all,sees=(t:number)=>{const {shot}=cutAt(list,t);return !shot||shows(course,shot,reel,t,t+90,6)>.95},part=rail&&around(rail.tick,lifts,list,rec.ticks,sees),start=r.whole?0:part?.from??opening(lifts,list,rec.ticks,sees)
 quality();prepareRide(course,app.horse);wear(app.view.actor,leads(app.disk.career,r.id));app.view.reset();app.view.land.clear();motion.reset()
 film={r,f,run:app.run,list,carry:0,done,own,held:true,age:0,strides:new Strides(course),...(mine?{mine}:{}),...(part?{leaves:part.to}:{}),...(winner?{winner}:{})}
 go(start);draw(r)
 if(mine){const w=r.job.want,life=app.disk.career?.state;voices.begin({name:r.name,horse:r.horse,from:start,to:part?.to??rec.ticks,...(part?{early:true}:{}),...(winner?{wins:winner.name}:{}),before:mine.his,ends:{faults:w.faults+mine.his,time:w.time},against:{faults:mine.faults,time:mine.time,name:life?nameOf(life,0):''},front:!!mine.front,film:reel,id:r.job.course.id})}
 app.lastView=0;app.tickTime=performance.now()
}
// Hoof prints of the last seconds are there when the picture begins.
function go(tick:number){
 const {run}=film!;run.seek(Math.max(0,tick-360))
 if(app.view.land.footing)run.restoreFooting(app.view.land.footing.stepAt)
 while(run.s[0]<tick&&!run.finished)run.step(empty(),e=>heard(e,true))
 motion.previous.set(run.s)
}
function heard(e:RideEvent,quiet=false){
 const s=film!.run.s;film!.strides.hear(e)
 if(e.type===1)app.view.land.step(e.u,e.v,s[3],e.tick,e.limb,e.value,e.impression)
 else if(e.type===8)app.view.land.crossed(s,e.index,e.limb,e.plane)
 if(!quiet)app.audio.play(e,app.course,s,app.horse)
}
function draw(r:Round){
 // The whole picture is the button.
 ui.innerHTML=`<div class="hud" id="hud">${strapHtml(colours(r.team),r.team,r.name,r.horse,false)}</div><button class="onward" data-act="watched" data-first aria-label="${tr`Go on`}"></button>`
 restart();read()
}
// Faults and time as they are at this tick.
function read(){
 const {r,f,run,mine}=film!,s=run.s,{faults,time,from}=r.job.want,seconds=film!.out?time:clock(f,time,s[0],from),got=(mine?.his??0)+(film!.out?faults:s[27]),limit=r.job.course.limit,g=app.course.g[s[24]]
 strap({seconds,running:!film!.out,minutes:false,fault:String(+got.toFixed(1)),points:got,score:false,late:from===undefined&&seconds>limit,...(film!.said?{line:{text:film!.said}}:mine?{line:{text:mine.faults||mine.his?tr`Your round`:tr`Your time`,value:(mine.faults||mine.his?mine.faults+' / ':'')+shown(mine.time)}}:{})})
 app.view.land.board(timeOf(app.course,seconds),String(+got.toFixed(1)),boardLine(),film!.out?tr`FINISH`:tr`NEXT   ${g?label(g):tr`FINISH`}`)
}
function board(){
 const {r,mine,strides}=film!,{faults,time}=r.job.want,say=!mine&&strides.text||r.whole&&(faults?counted(faults,'fault'):tr`No faults`)||meant({faults:faults+(mine?.his??0),time},mine)
 film!.said=say;announce(`${r.name}, ${timeOf(app.course,time)}, ${say}`)
}
// A round that was not known yet goes on to its board first: the result is why one looks.
// A press that was still meant for the page before does not take the picture away.
function press(){
 const q=film;if(!q)return
 q.held=true;if(q.age<48)return
 if(q.you)end();else if(q.leaves!==undefined)last();else if(q.mine&&!q.out)finish();else end()
}
function finish(){
 const {run}=film!;if(film!.out)return
 if(run.s[0]<run.rec.ticks){run.seek(run.rec.ticks);film!.cut=undefined}
 film!.out=new RideOut(run,app.course);film!.age=0;board();read();if(film!.mine)voices.decided()
}
export function end(){
 const q=film;if(!q)return
 film=undefined;q.you?.drop();voices.end();app.view.lend();app.audio.clear();if(!q.you)back(q)
 q.done()
}
// The picture leaves him, and it is yours, or that of whoever has won. After a rail he is not home
// yet, so the strap goes on to the one who is seen.
function last(){
 const q=film!,{want}=q.r.job,mine=q.mine!,version=q.run.rec.version,won=!passes({faults:want.faults+mine.his,time:want.time},mine);q.held=true;back(q)
 const coat=lookOf(app.course.entry?.mount??app.horse).horse.coat,first=won&&q.winner&&waits(app.course)&&!invite(q.winner)?q.winner:undefined
 q.you=first?new Winner(app.course,first,coat,version):new Verdict(app.course,won,lookOf(app.horse).rider.name??'you',version);app.lastView=0
 if(q.leaves!==undefined)voices.decided()
 if(q.leaves===undefined&&!first)return
 const life=app.disk.career?.state,who=first??{name:life?nameOf(life,0):'',team:life?teamOf(life,0):'',horse:entryName(app.course,app.horse),faults:mine.faults,time:mine.time}
 document.querySelector('.strap')!.outerHTML=strapHtml(colours(who.team),who.team,who.name,who.horse,false);restart()
 strap({seconds:who.time,running:false,minutes:false,fault:String(who.faults),points:who.faults,score:false,late:false,line:{text:mine.ends&&(first||mine.front)?tr`Winner`:first?tr`In front`:meant({faults:want.faults+mine.his,time:want.time},mine)}})
 announce(`${who.name}, ${timeOf(app.course,who.time)}`)
}
// The page of the result shows your round and the prize-giving your horse. The page
// before the start builds what it needs itself.
function back({own:{yard,...own},mine}:Film){
 hang(yard);lent.clear();Object.assign(app,own)
 if(mine){prepareRide(own.course,own.horse);wear(app.view.actor,leads(app.disk.career));app.view.reset();app.view.land.clear()}
}
function aim(pose:Float32Array){
 const q=film!,s=q.run.s;let shot
 // The camera that brought the horse home stays with it for the first second.
 if(!q.out||!q.out.shot||q.out.at<1.1){
  const now=cutAt(q.list,s[0]);if(now!==q.cut){q.cut=now;app.cam=now.cam;app.view.reset()}
  const horse:At=[pose[1],pose[33]+1.24+pose[17],-pose[2]];shot=now.shot?.eye?.(horse,innerWidth/innerHeight,0)
 }else{
  // From the ground, as after every round of your own.
  const {at}=q.out.shot,to:At=[pose[1]+.5*Math.sin(pose[3]),1.42+pose[33],-pose[2]-.5*Math.cos(pose[3])],away=Math.hypot(to[0]-at[0],to[2]-at[2])
  shot={at,to,fov:Math.min(34,2*Math.atan(1.95/away)*180/Math.PI),open:.03}
 }
 if(!shot){app.view.lend();return}
 through(eye,shot,0)
 app.view.lend(eye,{focus:Math.hypot(...shot.to.map((v,i)=>v-shot.at[i])),aperture:app.cfg.reduced?0:shot.open*Number(app.cfg.depth),travel:undefined})
}
// Where the loop of the game has a pad, any button of it counts, but not one that is
// still held from the press that brought us here.
function pressed(){
 const down=[...navigator.getGamepads?.()??[]].some(p=>p?.buttons.some(b=>b.pressed)),q=film!
 if(!down)q.held=false;else if(!q.held){q.held=true;return true}
 return false
}
addEventListener('keydown',e=>{
 if(app.screen!=='watch'||!film||e.metaKey||e.ctrlKey||e.altKey)return
 // Not the keys that belong to the computer: a picture of the screen is no answer.
 if(/^(Shift|Control|Alt|Meta|CapsLock|PrintScreen|Tab|F\d+|Audio.*)$/.test(e.key))return
 e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)press()
},true)
on('watched',press)
onScreen('watched',{open:press})
onScreen('watch',{open:press,frame(now,dt){
 const q=film;if(!q||document.hidden)return
 if(pressed()){press();return}
 const {run}=q,s=run.s
 // He is over the line, and it is yours or it is not.
 if(q.mine&&q.out&&!q.you&&q.out.at>=crosses){
  last()
 }
 if(q.leaves!==undefined&&!q.you&&s[0]>=q.leaves)last()
 if(q.mine)voices.step(q.leaves!==undefined?q.you?q.leaves+120*q.you.time:s[0]:q.out?run.rec.ticks+120*(q.you?crosses+q.you.time:q.out.at):s[0])
 if(q.you){
  if(canDraw()){discardDraw();const on=q.you.draw(app.lastView?Math.min(dt,.1):0);app.lastView=now;if(app.view.software)app.pendingDraw=firstView(app.view.r);if(!on)end()}
  app.audio.flush(q.own.run.s[0],app.course);app.audio.loop(false,q.own.run.s,false,app.course);return
 }
 // The first picture may take a second to be made. The ride waits for it.
 q.carry+=app.lastView?Math.min(dt,.1)*120:0
 app.audio.impacts.listen(app.view.listener())
 for(;q.carry>=1&&film===q;q.carry--){
  q.age++
  if(q.carry<2)motion.previous.set(s)
  if(q.out)q.out.tick(e=>heard(e));else run.step(empty(),e=>heard(e))
  app.audio.impacts.step(app.course,s,run.rails)
  if(!q.out&&(run.finished||s[0]>=run.rec.ticks))finish()
 }
 app.audio.impacts.blows(s,puffOf(app.view.actor),heaveOf(app.view.actor));app.audio.impacts.pats(s,palmOf(app.view.actor));app.audio.flush(s[0],app.course)
 if(q.out&&q.out.at>=stands){end();return}
 if(!canDraw())return
 discardDraw();if(!q.out)read()
 const at=motion.sample(s,q.carry%1,run.rec.version);aim(at)
 app.view.draw(at,dt,at[0]/120,app.cam,app.cfg.reduced,app.cfg.dist,app.cfg.fov,0,0,run.sinceTouchdown(at),false,false,run.prepared,run.leanAt(at),run.lookAt(at),run.rec.version,run.travelAt(at),run.shoesAt(at),run.rails)
 app.lastView=now
 if(app.view.software)app.pendingDraw=firstView(app.view.r)
 app.audio.loop(false,s,false,app.course)
}})
