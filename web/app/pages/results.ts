import {say,tr} from '../../../content/text'
import {coursesAt,visit} from '../../../content/circuit'
import {Course,label} from '../../../content/courses'
import {lessons as course4} from '../../../content/lessons'
import {challenge,goldTime} from '../../../content/pace'
import {awards} from '../../awards'
import {lastToGo} from '../../career/watch/page'
import {lessonTitle} from '../../coach'
import {strength} from '../../interface/level-page'
import {todayField} from '../../interface/today-page'
import {isFirstClass,starters} from '../../interface/first-class'
import {conditionsOf,everWet} from '../../light/conditions'
import {convert} from '../../competition'
import {splitSheet} from '../../field'
import {reduceSheet} from '../../judging'
import {stepOf} from '../../ride/help'
import {coreOf} from '../../riding-core'
import {Run} from '../../run'
import {field,judgeJump,placed,ranked,styleScore,twoRounds,type Line,type Mark} from '../../show'
import {empty} from '../../sim'
import {cover,report} from '../../interface/report'
import {btn,panel} from '../../ui'
import {Ride} from '../../vault'
import {ceremony} from '../../show/honour/stage'
import {page} from '../flow'
import {entrant,entryName,eventLabel,ordinal,primary,stat,table,teamFlag,time,titleOf} from '../format'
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
  return `<tr><td>${btn('moment'+Math.max(0,v.tick-210),v.first===v.last?tr`Fence ${v.first}`:ride.c.land?tr`Fences ${v.first} to ${v.last}`:v.name,'link')}</td><td>${time(v.duration)}</td><td>${Math.round(v.pace)}</td><td>${(v.load===undefined?'—':Math.round(v.load*100)+'%')}</td><td>${v.penalty}</td><td>${(path||tr`Direct`)}</td></tr>`
 })
 const header=`<span class="tag">${tr`Sectors`}</span><p class="splits">${tr`A circle lowers the speed of its sector. Load is how tired the horse is at the end of it.`}</p>`
 return header+table([tr`Sector`,tr`Split`,tr`m/min`,tr`Load`,tr`Faults`,tr`Line`],lines,tr`Cross-country sector splits`)
}
// Jumping and cross-country are written on the report of web/interface. The
// sheet of marks below is for dressage.
export function results(){
 // Somebody is still to go who can pass you. web/career/watch.
 if(app.course.entry&&lastToGo(results))return
 // First the horses come back in, if there is a prize to give. web/show/honour.
 if(ceremony())return
 // After a career round Esc leads back to the show, not out of the career.
 page('results',app.course.entry?'career':'home')
 if(app.course.mode===1)marks();else report()
}
function marks(){
 const r=app.lastResult,d=app.course.mode===1,res=r.result,q=app.round,out=app.outcome,lesson=app.lessonAt,own=app.course.entry?career.after():undefined
 const sheet=reduceSheet(r.events,r.marks,d)
 const miss=sheet.events.find(e=>[6,7,8,14,15].includes(e.type))
 const jumps=d?[]:jumpMarks(r)
 const analysis=d?!r.marks.length?'':table([tr`Movement`,tr`Coef.`,tr`Mark`,tr`Notes`],r.marks.map(m=>`<tr><td>${btn('moment'+Math.max(0,m.tick-450),m.name,'link')}</td><td>${m.coef}</td><td>${m.mark.toFixed(1)}</td><td>${say(m.reason)}</td></tr>`),tr`Test marks`):
 jumps.length?`<div class="fences" role="group" aria-label="${tr`Fences. Select one to watch it.`}">${jumps.map(q=>`<button class="g${q.grade}" data-act="moment${Math.max(0,q.tick-160)}">${q.fence}<small>${q.name}</small></button>`).join('')}</div>`:''
 const takeoff=miss&&r.events.find(e=>e.type===3&&e.attempt===miss.attempt)
 const approach=takeoff?.approach||miss?.approach
 const late=miss?.type===6&&approach&&approach[4]>.25&&approach[1]>=.72
 const reason=!miss?'':miss.type===7?({pace:tr`Too slow. Build a steady canter first.`,line:tr`Too far from the middle. Aim for the centre earlier.`,angle:tr`Too much of an angle. Leave room to straighten after the turn.`,request:tr`No aid at the spot. ${(stepOf(r)<2&&app.course.mode!==2?tr`Ask when the front feet reach the white mark.`:tr`Ask on the last stride, ${(app.course.mode===2?'6–10':challenge(app.course)?'4–5.5':'3–6')} m out.`)}`} as Record<string,string>)[miss.decision||'request']:
 miss.type===6?(approach&&approach[1]<.72?tr`The balance went in the turn. Collect before it.`:late?tr`The aid came a stride too soon. Wait for the last stride.`:tr`Let the canter settle and ask a little later.`):
 miss.type===8?tr`Keep the canter forward to the far edge.`:tr`Jump the fences in order, with the red flag on your right.`
 const musical=d&&app.course.id==='music'&&r.marks.length?stat(tr`Timing`,(100*r.marks.reduce((total,m)=>total+m.metrics[5]*m.coef,0)/r.marks.reduce((total,m)=>total+m.coef,0)).toFixed(1)+'%'):''
 const coaching=miss?`<p class="why"><b>${eventLabel(miss)}</b>${reason} ${btn('inspect'+Math.max(0,(takeoff?.tick||miss.tick)-125),tr`Watch it`,'link')}</p>`:''
 const gold=challenge(app.course)&&res.status===1&&!everWet(conditionsOf(app.course))?goldTime(app.course,app.horse):0
 const reward=gold&&!res.score?res.time<=gold?tr`Gold`:tr`${(res.time-gold).toFixed(2)} s from gold`:''
 const headline=res.status!==1?endings[res.status]:d?res.score.toFixed(2)+'%':res.score?res.score===1?tr`1 fault`:tr`${+res.score.toFixed(2)} faults`:tr`Clear`
 const final=q?.reason==='Championship complete'?finalRank(q):out?.place??0
 const facts=(own?.facts??'')+(final&&final<Infinity?stat(tr`Place`,ordinal(final)):'')+stat(tr`Time`,time(res.time))+(jumps.length?stat(tr`Style`,String(styleScore(jumps.map(q=>q.grade)))):'')+musical+(app.course.id==='event'?stat(tr`Eventing penalties`,String(convert(res.score))):'')+(!d&&res.status===1&&res.score&&sheet.timeFaults?stat(tr`Time faults`,String(sheet.timeFaults)):'')
 const sectorsRidden=app.course.mode===2?fieldReport(r):''
 const clear=res.status===1&&!res.score,after=lesson>=0&&clear?lesson+1:lesson
 const go=own?own.actions:lesson>=0?after===course4.length?primary('circuit',tr`Enter a Grand Prix`)+btn('train',tr`Training`):after>lesson?primary('lesson'+after,tr`Next: ${course4[after].name}`)+btn('start',tr`Ride again`):primary('start',tr`Try again`)+btn('train',tr`Training`):
 (out?.waiting?primary('jumpOff',tr`Ride the jump-off`):q?.reason==='Championship complete'?primary('salute',tr`Closing salute`):q&&!q.ended?primary('resume',tr`Next round`):!q?primary('start',tr`Ride again`):primary('comp',tr`Championships`))+(app.course.circuit?btn('circuit',tr`Choose a class`):'')+(app.rehearsal&&app.course.mode===2?btn('practicebrief',tr`Practice options`):'')
 panel(headline,(lesson>=0?lessonTitle(lesson)+' · ':'')+titleOf(app.course)+' · '+entryName(app.course,app.horse),`<div class="${q?'grid':''}"><div>${reward?`<div class="goldgoal">${reward}</div>`:''}<div class="stats">${facts}</div>${app.earned.map(id=>`<p class="earned"><b>${awards[id][0]}</b>${awards[id][1]}</p>`).join('')}${coaching}${analysis}${own?.body??''}${sectorsRidden}${out?leaders(out):''}</div>${q?standings(q):''}</div>`,
 go+(r.steps.length?btn('last',tr`Replay`):'')+(own?'':btn('home',tr`Main menu`)),!!q||d||!!sectorsRidden||!!own?.wide,'')
 if(!app.view.software&&!app.cfg.reduced&&!d&&r.steps.length)rollReel(jumps)
}
type JumpMark=Mark&{fence:string,tick:number,name:string,height:number}
function jumpMarks(r:Ride):JumpMark[]{
 const list:JumpMark[]=[]
 app.course.g.forEach((g,i)=>{
  if(!g.k)return
  const lift=r.events.filter(e=>e.type===3&&e.index===i).at(-1),bad=r.events.find(e=>[6,7,8,14].includes(e.type)&&e.index===i)
  if(!lift&&!bad)return
  const mark=lift?judgeJump(lift.approach,g.w):{label:tr`Refusal`,grade:0}
  if(bad){mark.grade=0;mark.label=({6:tr`Rail`,7:tr`Refusal`,8:tr`Water`,14:tr`Hit`} as Record<number,string>)[bad.type]}
  list.push({...mark,fence:label(g),tick:(bad??lift)!.tick,name:mark.label,height:g.h})
 })
 return list
}
export function leaders(out:Outcome){
 const rows=ranked(out.rows),mine=rows.findIndex(q=>q.you),two=twoRounds(out.class)&&!out.waiting
 const shown=rows.map((q,i)=>({q,i})).filter(({i})=>i<(mine<8?8:7)||i===mine)
 const cell=(faults:number,t:number)=>`<td>${faults===99?'':faults}</td><td>${faults===99?tr`Eliminated`:time(t)}</td>`
 return table(['',tr`Rider`,tr`Horse`,...two?[tr`Round`,'',tr`Jump-off`,'']:[tr`Faults`,tr`Time`]],shown.map(({q,i})=>`<tr class="${q.you?'me':''}"><td>${q.out?'':i+1}</td><td>${teamFlag(q.team)}${q.name}</td><td>${q.horse}</td>${q.out?`<td></td><td>${tr`Eliminated`}</td>${(two?'<td></td><td></td>':'')}`:cell(q.faults,q.time)+(two?q.off?cell(q.off.faults,q.off.time):'<td></td><td></td>':'')}</tr>`),tr`Standings`).replace('class="scroll"','class="scroll leaders"')
}
const reelCams=[3,7,5]
export function rollReel(jumps:Pick<JumpMark,'grade'|'tick'|'height'>[]){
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
 app.view.draw(s,dt,s[0]/120,reelCams[r.i],false,app.cfg.dist,app.cfg.fov,0,0,r.run.sinceTouchdown(),false,false,r.run.prepared,r.run.leanAt(),r.run.lookAt(),r.run.rec.version,r.run.travelAt(),r.run.shoesAt(),r.run.rails)
 if(r.at>r.ticks[r.i]+125||s[0]>=r.run.rec.ticks||r.run.finished){r.i=(r.i+1)%r.ticks.length;cueReel()}
}
onScreen('results',{open:results})
onScreen('results',{frame(now,dt){if(app.reel&&dueFrame(now)&&canDraw()){drawReel(dt);drawn(now)}}})
