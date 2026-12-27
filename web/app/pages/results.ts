import {say,tr} from '../../../content/text'
import {Course} from '../../../content/courses'
import {chosen,strength} from '../../interface/level-page'
import {todayField} from '../../interface/today-page'
import {isFirstClass,isFirstNight,jumpOffOf,others,starters} from '../../interface/first-class'
import {minutes,rider,seconds} from '../../interface/names'
import {splitSheet} from '../../field'
import {coreOf} from '../../riding-core'
import {Run} from '../../run'
import {field,placed,ranked,twoRounds,type Line} from '../../show'
import {noteOf} from '../../interface/test-words'
import {lastToGo} from '../../career/watch/page'
import {after} from '../../interface/after'
import {walkFrame,walking} from '../../interface/cooldown'
import {report,reporting} from '../../interface/report'
import {btn} from '../../ui'
import {Ride} from '../../vault'
import * as hear from '../../show/replay/hear'
import {ceremony} from '../../show/honour/stage'
import {page} from '../flow'
import {clocked,dueling,entrant,entryName,table,teamFlag} from '../format'
import {board} from '../../interface/clock'
import {matchOf} from '../match'
import {drawn,dueFrame} from '../loop'
import {canDraw} from '../preview'
import {onScreen} from '../screens'
import {app,type Outcome} from '../state'
import {career} from './career'
const season=()=>app.disk.career?.season??1
export const rivals=()=>{
 const here=matchOf(app.course);if(here)return here.others()
 if(clocked())return board(app.course).map(q=>({...q}))
 // The class of the day has a field of its own, drawn from its date.
 const day=todayField();if(day)return field(day.day.course,app.horse,day.day.n,day.day.off,day.level)
 if(isFirstClass(app.course))return starters(strength())
 // The first night in Paris, both rounds: riders of a national class for whoever has not chosen.
 if(isFirstNight(app.course))return others(chosen()?strength():50,app.grandPrix?.line.time)
 return app.grandPrix&&!twoRounds(app.course)?field(app.grandPrix.course,app.horse,season(),app.course,strength()):field(app.course,app.horse,season(),twoRounds(app.course)?jumpOffOf(app.course):undefined,strength())
}
export function classResult(r:{status:number,score:number,time:number}):Outcome{
 const p=entrant(),done=r.status===1
 let me:Line={name:p.name,team:p.team,horse:entryName(app.course,app.horse),faults:r.score,time:r.time,you:true}
 if(!done)me.out=true
 const rows=rivals(),of=app.grandPrix&&!twoRounds(app.course)?app.grandPrix.course:app.course
 // The only clear round has won the class, and there is no jump-off.
 if(twoRounds(app.course)&&done&&!r.score&&rows.some(q=>!q.out&&!q.faults)){
  app.grandPrix={course:app.course,line:me}
  const first=rows.map(({off,...q})=>q)
  return {rows:[...first,me],place:0,waiting:true,class:app.course}
 }
 const first=of===app.course?undefined:app.grandPrix
 if(first){me={...first.line,off:{faults:done?r.score:99,time:r.time}};app.grandPrix=undefined}
 rows.push(me)
 const place=me.out?0:placed(rows),career=app.disk.career??={season:1,cash:0,places:{}},old=career.places[of.id]
 if(place&&!todayField()&&!dueling()&&(!old||place<old))career.places[of.id]=place
 return {rows,place,waiting:false,class:of,...(first?{first:{...first,off:app.course}}:{})}
}
export function fieldReport(ride:Ride){
 const rows=splitSheet(ride)
 if(rows.length<2)return ''
 return table([tr`Sector`,tr`Split`,tr`m/min`,tr`Fatigue`,tr`Faults`,tr`Line`],rows.map(v=>{
  const path=v.wide.map(i=>tr`Wide ${i}`).concat(v.stops.map(i=>tr`Refusal ${i}`)).join(', ')
  return `<tr><td>${btn('moment'+Math.max(0,v.tick-210),v.first===v.last?tr`Fence ${v.first}`:ride.c.land?tr`Fences ${v.first} to ${v.last}`:v.name,'link')}</td><td>${minutes(v.duration)}</td><td>${Math.round(v.pace)}</td><td>${(v.load===undefined?'':Math.round(v.load*100)+'%')}</td><td>${v.penalty}</td><td>${(path||tr`Direct`)}</td></tr>`
 }),tr`Cross-country sector splits`)
}
// One page after every ride: web/interface/after.ts. The report lies behind it, and
// whoever comes back from the replay finds the one that was open.
export function results(){
 // Somebody is still to go who can pass you. web/career/watch.
 if(app.course.entry&&lastToGo(results))return
 // The horses that came in for the prize-giving go out again: web/show/honour.
 const prizes=app.screen==='honour';if(prizes)ceremony()
 // After a career round Esc leads back to the show, not out of the career.
 page('results',app.course.entry?'career':'home')
 if(prizes&&app.course.entry&&career.after().actions.includes('c-prize')){career.act('c-prize');return}
 if(reporting())report();else after()
}
// The movements of a dressage test as the judge marked them.
export function marks(ride:Ride){
 return !ride.marks.length?'':table([tr`Movement`,tr`Coef.`,tr`Mark`,tr`Notes`],ride.marks.map(m=>`<tr><td>${btn('moment'+Math.max(0,m.tick-450),say(m.name),'link')}</td><td>${m.coef}</td><td>${m.mark.toFixed(1)}</td><td>${noteOf(m.reason)}</td></tr>`),tr`Test marks`)
}
type JumpMark={grade:number,tick:number,height:number}
export function leaders(out:Outcome){
 const rows=ranked(out.rows),two=twoRounds(out.class)&&!out.waiting
 const shown=rows.map((q,i)=>({q,i}))
 const cell=(faults:number,t:number)=>`<td>${faults===99?'':faults}</td><td>${faults===99?tr`EL`:seconds(t)}</td>`
 return table(['',tr`Rider`,tr`Horse`,...two?[tr`Round`,'',tr`Jump-off`,'']:[tr`Faults`,tr`Time`]],shown.map(({q,i})=>`<tr class="${q.you?'me':''}"><td>${q.out?'':i+1}</td><td>${teamFlag(q.team)}${rider(q.name)}</td><td>${q.horse}</td>${q.out?`<td></td><td>${tr`EL`}</td>${(two?'<td></td><td></td>':'')}`:cell(q.faults,q.time)+(two?q.off?cell(q.off.faults,q.off.time):'<td></td><td></td>':'')}</tr>`),tr`Standings`).replace('class="scroll"','class="scroll leaders"')
}
const reelCams=[3,7,5]
export function rollReel(jumps:JumpMark[]){
 if(!jumps.length)return
 const order=[...jumps].sort((a,b)=>Number(b.grade===0)-Number(a.grade===0)||b.height-a.height).slice(0,3)
 app.reel={run:new Run(coreOf(app.lastResult.version),app.course,app.horse,app.lastResult.help,app.lastResult.fatigue,app.lastResult.start,app.lastResult),ticks:order.map(q=>q.tick),i:0,at:0}
 cueReel()
}
function cueReel(){
 const r=app.reel!
 r.at=Math.max(1,r.ticks[r.i]-85);r.run.seek(r.at);hear.hush();app.view.reset();app.view.land.clear()
}
// A slow picture is heard as well, deeper and with more time between the feet.
const slow=.4
export function drawReel(dt:number){
 const r=app.reel!,s=r.run.s
 r.at+=Math.min(dt,.05)*120*slow;app.view.optics.side=innerWidth/innerHeight<1.1?0:.2
 while(s[0]<r.at&&!r.run.finished&&s[0]<r.run.rec.ticks)hear.step(r.run,e=>{if(e.type===1)app.view.land.step(e.u,e.v,s[3],e.tick,e.limb,e.value,e.impression)})
 hear.sound(r.run,slow)
 app.view.draw(s,dt,s[0]/120,reelCams[r.i],false,app.cfg.dist,app.cfg.fov,0,innerWidth/innerHeight<1.1?.55:0,r.run.sinceTouchdown(),false,false,r.run.prepared,r.run.leanAt(),r.run.lookAt(),r.run.rec.version,r.run.travelAt(),r.run.shoesAt(),r.run.rails)
 if(r.at>r.ticks[r.i]+125||s[0]>=r.run.rec.ticks||r.run.finished){r.i=(r.i+1)%r.ticks.length;cueReel()}
}
onScreen('results',{open:results})
// The pair walks on in the ring, or the fences that decided run once more.
onScreen('results',{frame(now,dt){if(app.run)app.audio.linger(app.run.s,app.course);if(walking())walkFrame(now,dt);else if(app.reel&&dueFrame(now)&&canDraw()){drawReel(dt);drawn(now)}}})
