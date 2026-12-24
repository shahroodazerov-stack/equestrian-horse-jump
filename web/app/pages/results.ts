import {say,tr} from '../../../content/text'
import {coursesAt,visit} from '../../../content/circuit'
import {Course} from '../../../content/courses'
import {lessonTitle} from '../../coach'
import {strength} from '../../interface/level-page'
import {todayField} from '../../interface/today-page'
import {isFirstClass,starters} from '../../interface/first-class'
import {minutes,rider,seconds} from '../../interface/names'
import {convert} from '../../competition'
import {splitSheet} from '../../field'
import {coreOf} from '../../riding-core'
import {Run} from '../../run'
import {field,placed,ranked,twoRounds,type Line} from '../../show'
import {empty} from '../../sim'
import {below,cover,report} from '../../interface/report'
import {btn,panel} from '../../ui'
import {Ride} from '../../vault'
import {ceremony} from '../../show/honour/stage'
import {page} from '../flow'
import {entrant,entryName,ordinal,primary,stat,table,teamFlag,titleOf} from '../format'
import {drawn,dueFrame} from '../loop'
import {canDraw} from '../preview'
import {onScreen} from '../screens'
import {app,endings,type Outcome} from '../state'
import {career} from './career'
import {finalRank,standings} from './championships'
const season=()=>app.disk.career?.season??1
const jumpOffCourse=(c:Course)=>visit(coursesAt(c.circuit!.site)[1],c.circuit!.site,c.circuit!.mount,c.circuit!.sand,!!c.circuit!.floodlights,!!c.circuit!.hour,c.conditions)
export const rivals=()=>{
 // The class of the day has a field of its own, drawn from its date.
 const day=todayField();if(day)return field(day.day.course,app.horse,day.day.n,day.day.off,day.level)
 if(isFirstClass(app.course))return starters(strength())
 return app.grandPrix&&!twoRounds(app.course)?field(app.grandPrix.course,app.horse,season(),app.course,strength()):field(app.course,app.horse,season(),twoRounds(app.course)?jumpOffCourse(app.course):undefined,strength())
}
export function classResult(r:{status:number,score:number,time:number}):Outcome{
 const p=entrant(),done=r.status===1
 let me:Line={name:p.name,team:p.team,horse:entryName(app.course,app.horse),faults:r.score,time:r.time,you:true}
 if(!done)me.out=true
 const rows=rivals(),of=app.grandPrix&&!twoRounds(app.course)?app.grandPrix.course:app.course
 if(twoRounds(app.course)&&done&&!r.score){
  app.grandPrix={course:app.course,line:me}
  const first=rows.map(({off,...q})=>q)
  return {rows:[...first,me],place:0,waiting:true,class:app.course}
 }
 if(of!==app.course){me={...app.grandPrix!.line,off:{faults:done?r.score:99,time:r.time}};app.grandPrix=undefined}
 rows.push(me)
 const place=me.out?0:placed(rows),career=app.disk.career??={season:1,cash:0,places:{}},old=career.places[of.id]
 if(place&&!todayField()&&(!old||place<old))career.places[of.id]=place
 return {rows,place,waiting:false,class:of}
}
export function fieldReport(ride:Ride){
 const rows=splitSheet(ride)
 if(rows.length<2)return ''
 const lines=rows.map(v=>{
  const path=v.wide.map(i=>tr`Wide ${i}`).concat(v.stops.map(i=>tr`Refusal ${i}`)).join(' · ')
  return `<tr><td>${btn('moment'+Math.max(0,v.tick-210),v.first===v.last?tr`Fence ${v.first}`:ride.c.land?tr`Fences ${v.first} to ${v.last}`:v.name,'link')}</td><td>${minutes(v.duration)}</td><td>${Math.round(v.pace)}</td><td>${(v.load===undefined?'':Math.round(v.load*100)+'%')}</td><td>${v.penalty}</td><td>${(path||tr`Direct`)}</td></tr>`
 })
 const header=`<span class="tag">${tr`Sectors`}</span>`
 return header+table([tr`Sector`,tr`Split`,tr`m/min`,tr`Fatigue`,tr`Faults`,tr`Line`],lines,tr`Cross-country sector splits`)
}
// Jumping and cross-country are written on the report of web/interface. The
// sheet of marks below is for dressage.
export function results(){
 // First the horses come back in, if there is a prize to give. web/show/honour.
 if(ceremony())return
 // After a career round Esc leads back to the show, not out of the career.
 page('results',app.course.entry?'career':'home')
 if(app.course.mode===1)marks();else report()
}
function marks(){
 const r=app.lastResult,res=r.result,q=app.round,lesson=app.lessonAt,own=app.course.entry?career.after():undefined
 const analysis=!r.marks.length?'':table([tr`Movement`,tr`Coef.`,tr`Mark`,tr`Notes`],r.marks.map(m=>`<tr><td>${btn('moment'+Math.max(0,m.tick-450),m.name,'link')}</td><td>${m.coef}</td><td>${m.mark.toFixed(1)}</td><td>${say(m.reason)}</td></tr>`),tr`Test marks`)
 const musical=app.course.id==='music'&&r.marks.length?stat(tr`Timing`,(100*r.marks.reduce((total,m)=>total+m.metrics[5]*m.coef,0)/r.marks.reduce((total,m)=>total+m.coef,0)).toFixed(1)+'%'):''
 const headline=res.status!==1?endings[res.status]:res.score.toFixed(2)+'%',final=q?.reason==='Championship complete'?finalRank(q):0
 const facts=(own?.facts??'')+(final&&final<Infinity?stat(tr`Place`,ordinal(final)):'')+stat(tr`Time`,minutes(res.time))+musical+(app.course.id==='event'?stat(tr`Eventing penalties`,String(convert(res.score))):'')
 const go=own?own.actions:lesson>=0?primary('start',tr`Ride again`)+btn('train',tr`Training`):q?.reason==='Championship complete'?primary('salute',tr`Closing salute`):q&&!q.ended?primary('resume',tr`Next round`):!q?primary('start',tr`Ride again`):primary('comp',tr`Championships`)
 panel(headline,(lesson>=0?lessonTitle(lesson)+' · ':'')+titleOf(app.course)+' · '+entryName(app.course,app.horse),`<div class="${q?'grid':''}"><div><div class="stats">${facts}</div>${analysis}${own?.body??''}</div>${q?standings(q):''}</div>`,
 go+(r.steps.length?btn('last',tr`Replay`):'')+(own?'':btn('home',tr`Main menu`)),true,'')
}
type JumpMark={grade:number,tick:number,height:number}
export function leaders(out:Outcome){
 const rows=ranked(out.rows),mine=rows.findIndex(q=>q.you),two=twoRounds(out.class)&&!out.waiting
 const shown=rows.map((q,i)=>({q,i})).filter(({i})=>i<(mine<8?8:7)||i===mine)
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
 r.at=Math.max(1,r.ticks[r.i]-85);r.run.seek(r.at);app.view.reset();app.view.land.clear()
}
export function drawReel(dt:number){
 const r=app.reel!,s=r.run.s
 r.at+=Math.min(dt,.05)*120*.4;app.view.optics.side=Math.min(.4,cover/2)
 while(s[0]<r.at&&!r.run.finished&&s[0]<r.run.rec.ticks)r.run.step(empty(),e=>{if(e.type===1)app.view.land.step(e.u,e.v,s[3],e.tick,e.limb,e.value,e.impression)})
 app.view.draw(s,dt,s[0]/120,reelCams[r.i],false,app.cfg.dist,app.cfg.fov,0,below,r.run.sinceTouchdown(),false,false,r.run.prepared,r.run.leanAt(),r.run.lookAt(),r.run.rec.version,r.run.travelAt(),r.run.shoesAt(),r.run.rails)
 if(r.at>r.ticks[r.i]+125||s[0]>=r.run.rec.ticks||r.run.finished){r.i=(r.i+1)%r.ticks.length;cueReel()}
}
onScreen('results',{open:results})
onScreen('results',{frame(now,dt){if(app.reel&&dueFrame(now)&&canDraw()){drawReel(dt);drawn(now)}}})
