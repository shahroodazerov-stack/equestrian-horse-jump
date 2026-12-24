import {say,tr} from '../../../content/text'
import {liveCore} from '../../riding-core'
import {stops} from '../../../content/circuit'
import {Course,label,len,suggested} from '../../../content/courses'
import {challenge} from '../../../content/pace'
import {test} from '../../../content/tests'
import {Session,programs} from '../../competition'
import {map} from '../../map'
import {planner} from '../../planner'
import {headOf} from '../../portraits'
import {Run} from '../../run'
import {ranked,thousands,toBeat,twoRounds} from '../../show'
import {canter} from '../../stride'
import {arrived,travel} from '../../travel'
import {btn,el,panel,tabs,ui} from '../../ui'
import {on} from '../actions'
import {prepareRide,quality,settings} from '../apply'
import {page} from '../flow'
import {entrant,entryName,guideCanvas,hint,kindOf,mountOf,primary,reveal,rules,scenery,spoken,stat,table,title,titleOf,toast,townOf} from '../format'
import {previewArena} from '../preview'
import {pause} from '../ride/ride'
import {aidsOf,presetAids,presetNames,presetOf,setAids} from '../../interface/aids'
import {asked,atGate,firstRide,gate} from '../../interface/gate-page'
import {allowed,rider,seconds} from '../../interface/names'
import {recordOf} from '../../interface/records'
import {conditionsOf,everWet} from '../../light/conditions'
import {onScreen} from '../screens'
import {app,assists} from '../state'
import {career} from './career'
import {rivals} from './results'
import {stable} from './stable'
import {ghostControl} from './training'
export function pairing(){app.stableFrom='brief';stable(3)}
export function pick(c:Course,from:string,training=false,session?:Session){
 app.lessonAt=-1;app.round=session;app.course=c;app.briefFrom=from;app.rehearsal=training;if(app.round)app.horse=app.round.horse
 app.rideStart=0;app.wide=false;app.planned=undefined;app.withGhost=false;gate.full='';brief()
}
export function brief(){
 if(app.course.entry)return career.starting()
 page('brief',app.briefFrom)
 const p=entrant(),d=app.course.mode===1,xc=app.course.mode===2,open=!!app.course.circuit
 const stage=open?stops[app.course.circuit!.site].city+' · '+kindOf(app.course)+' · '+(app.course.circuit!.sand?tr`Sand`:tr`Grass`)+(app.course.circuit!.floodlights?` · ${tr`Floodlights`}`:app.course.circuit!.hour?` · ${tr`Evening`}`:''):app.round?tr`${programs.find(a=>a.id===app.round!.id)!.name} · Round ${(app.round.stage+1)}`:title(app.course)
 // The first time only what decides. Everything else is one press away.
 if(firstRide(app.course)){atGate(stage,tr`Back`);previewArena();return}
 const timed=challenge(app.course),leader=open?rivals():undefined,lead=leader&&toBeat(leader),first=leader&&ranked(leader)[0]
 // Where one round decides, the record of the course on dry ground.
 const record=open&&!twoRounds(app.course)&&!app.grandPrix&&!everWet(conditionsOf(app.course))?recordOf(app.course):undefined
 const route=d?test(app.course.id).flatMap(m=>m.path):app.planned||suggested(app.course,app.wide)
 const jumps=app.course.g.filter(g=>g.k&&!g.alt),high=Math.max(...jumps.map(g=>g.h))
 const facts=d?stat(tr`Movements`,String(test(app.course.id).length))+stat(tr`Arena`,'20 × 60 m'):stat(xc?jumps.length===1?tr`Fence`:tr`Fences`:jumps.length===1?tr`Effort`:tr`Efforts`,String(jumps.length))+(xc?'':stat(tr`Height`,high.toFixed(2)+' m'))+stat(tr`Length`,thousands(app.course.len)+' m')+stat(tr`Time allowed`,allowed(app.course))
 const goal=(name:string,note:string,value:string,kind='')=>`<div class="${kind}"><b>${name}</b><small>${note}</small><strong>${value}</strong></div>`
 // No time leads the first round of a Grand Prix. Every clear round rides again.
 const openingRound=open&&twoRounds(app.course)&&!app.grandPrix
 const race=(open&&first&&lead&&!openingRound?goal(rider(first.name),first.horse,seconds(lead)):'')+(record?goal(tr`Record`,`${rider(record.name)}, ${record.year}`,seconds(record.time)):'')
 const target=(race?'<div class="goals">'+race+'</div>':'')+(openingRound?`<p>${tr`${leader!.filter(q=>q.off).length} clear so far. Clear goes to the jump-off.`}</p>`:'')
 const fresh=app.disk.rides.length<3,own=!d&&!presetOf(aidsOf(app.cfg))
 const pressed=(k:string,verb:string)=>hint(k)&&`<span>${hint(k)}${verb}</span>`
 const keysline=!fresh?'':d?pressed('up',tr`Trot`)+pressed('halt',tr`Halt`)+pressed('jump',tr`Salute`)+pressed('line',tr`Line help`):`${pressed('up',xc?tr`Canter, gallop`:tr`Canter`)}<span>${tr`${hint('left')}${hint('right')}Turn`}</span>${(app.cfg.help?pressed('jump',tr`Jump`):'')}${pressed('long',tr`Lengthen`)}${pressed('collect',tr`Collect`)}`
 panel(titleOf(app.course),stage,`<div class="grid event"><section><div class="stats">${facts}</div>${app.course.question?`<p>${say(app.course.question)}</p>`:''}${target}
 <div class="pairrow">${headOf(mountOf(app.course,app.horse))}<div><h3>${p.name} &amp; ${entryName(app.course,app.horse)}</h3><small>${p.team} ${p.bib}</small></div>${open?btn('circuit',tr`Change`,'link push'):app.round&&app.round.stage?'':btn('pair',tr`Change`,'link push')}</div>
 <span class="tag">${tr`Riding aids`}</span>${tabs(assists,own?-1:app.cfg.help,'help')}<p>${own?tr`Your own choice of assists.`:d?[tr`The horse follows the pattern. You ask for the gaits and movements.`,tr`You ride the pattern. Prompts name each aid.`,tr`No prompts.`][app.cfg.help]:[tr`The horse follows the line and jumps. You set the pace.`,tr`You steer and ask for each jump. A white mark shows the spot.`,tr`No marks, no plan.`][app.cfg.help]}${d?'':' '+btn('aids',tr`Each assist`,'link')}</p>
 ${xc&&app.course.g.some(g=>g.alt)?`<span class="tag">${tr`At split fences`}</span>${tabs([tr`Direct`,tr`Wide`],Number(app.wide),'route')}`:''}
 ${ghostControl()}${keysline?`<div class="keys">${keysline}</div>`:''}${app.round?btn('draw',tr`Start list and standings`,'link'):''}${app.round&&app.round.stage?`<p>${tr`Carried score ${app.round.field.find(q=>q.player)!.total.toFixed(2)}${app.round.id==='dress'?'%':''}`}</p>`:''}</section><section class="card">${timed?`<div class="maptabs" role="group" aria-label="${tr`Show course section`}">${[tr`Whole`,tr`Start`,tr`Middle`,tr`Finish`].map((name,i)=>`<button data-stage="${i}" aria-pressed="${!i}">${name}</button>`).join('')}</div>`:''}${guideCanvas}${timed?`<div class="keyline"><span>${tr`Lengthen`}</span><span>${tr`Settle`}</span></div>`:''}</section></div>`,
 primary('start',tr`Ride`)+(!d&&!xc?btn('warm',tr`Walk in`):'')+btn('guide',tr`Course guide`)+btn('controls','Controls'),true,tr`Back`,scenery(app.course))
 const plan=el('course') as HTMLCanvasElement
 map(plan,app.course,undefined,route,true,true)
 const parts=ui.querySelectorAll<HTMLButtonElement>('[data-stage]')
 parts.forEach((b,i)=>b.onclick=()=>{
  parts.forEach(item=>item.setAttribute('aria-pressed',String(item===b)))
  map(plan,app.course,undefined,route,true,true,undefined,i)
 })
 previewArena()
}
export function guide(){
 page('guide',app.guideFrom)
 const d=app.course.mode===1,moves=d?test(app.course.id):[],stride=canter(app.horse)*.6
 const entries=d?table(['',tr`Movement`,tr`Aid`,tr`Coef.`],moves.map((m,i)=>`<tr><td>${i+1}</td><td>${say(m.name)}</td><td>${spoken(m.aid)}</td><td>${m.coef}</td></tr>`),tr`Movements`):table(['',tr`Fence`,tr`Height`,tr`Spread`,tr`From the last`,...app.course.mode===2?[]:[tr`Strides`]],app.course.g.map((g,i)=>{
  let prev=i-1
  while(prev>0&&(app.course.g[prev].num===g.num&&g.alt||app.course.g[prev].alt&&!app.wide))prev--
  const last=app.course.g[prev],distance=i?len(last.p,g.p):0
  const straight=i&&last.k&&g.k&&last.d[0]*g.d[0]+last.d[1]*g.d[1]>.96&&app.course.mode!==2
  const count=straight?Math.max(0,(distance-last.l-3.6)/stride):0
  return `<tr><td>${g.k?label(g):''}</td><td>${g.k?['',g.l?tr`Oxer`:tr`Vertical`,tr`Open water`,tr`Timber`,tr`Bank`,tr`Brush`,tr`Ditch`][g.k]:say(label(g))}</td><td>${g.h&&g.k!==2?g.h.toFixed(2):''}</td><td>${g.k&&g.l?g.l.toFixed(2):''}</td><td>${distance?distance.toFixed(1)+' m':''}</td>${app.course.mode===2?'':`<td>${count?count.toFixed(1):''}</td>`}</tr>`}),tr`Fences`)
 panel(tr`Course guide`,titleOf(app.course),`<div class="grid"><div><div class="card">${guideCanvas}</div><p class="under">${d?tr`Enter at A and ride towards C. X, in the middle, is marked on the plan only.`:app.course.mode===2?app.course.g.some(g=>g.alt)?tr`Where a fence has two pairs of flags, jump either one.`:'':tr`${entryName(app.course,app.horse)} covers ${stride.toFixed(2)} m in a canter stride, with 1.80 m to land and 1.80 m to take off. Strides are counted on straight lines only.`}</p></div><div>${entries}<details><summary>${tr`Rules`}</summary>${rules()}</details></div></div>`,(!d?btn('walk',tr`Walk the course`):'')+(!d&&app.course.mode!==2&&app.guideFrom==='brief'?btn('design',tr`Plan the turns`):'')+btn('controls','Controls'),true)
 ui.querySelector('details')!.ontoggle=reveal
 map(el('course') as HTMLCanvasElement,app.course,app.guideFrom==='pause'?app.run.s:undefined,d?moves.flatMap(m=>m.path):app.planned||suggested(app.course,app.wide),true,true)
}
export function design(){
 page('design','guide')
 const path=(app.planned||app.course.route).slice(),pace=canter(app.horse).toFixed(1)
 panel(tr`Plan the turns`,titleOf(app.course),`<div class="grid"><div class="card">${guideCanvas}</div><section><p>${tr`Drag the line sideways to widen or tighten a turn. The last metres in front of a fence stay straight. Guided aids and the marks follow your line.`}</p><label class="opt" for="designpace"><span>${tr`Speed`}</span><input id="designpace" type="range" min="4" max="9" step=".1" value="${pace}"></label><p id="radius" class="coach"></p><p>${tr`The dashed circle is the tightest turn at this speed. Orange parts need more room or less pace.`}</p></section></div>`,primary('back',tr`Use this line`)+btn('redraw',tr`Reset`)+btn('walk',tr`Walk the course`),true,'')
 planner(app.course,path,app.horse,()=>app.planned=path)
}
let inspectionPose:Float32Array
export function walk(){
 if(!arrived(app.course)){arrive(app.course,walk);return}
 page('walk','guide');app.walkPos=0;inspectionPose=new Run(liveCore(app.course.mode),app.course,app.horse,0).s.slice();quality();prepareRide(app.course,app.horse);app.view.reset()
 ui.innerHTML=`<div class="ride-ui"><div class="inline"><b>${titleOf(app.course)}</b><strong id="metres"></strong>${btn('back',`<kbd>${tr`Esc`}</kbd>${tr`Back`}`,'plain push')}</div><input aria-label="${tr`Position on course`}" id="walk" type="range" min="0" max="${app.course.route.length-2}" value="0" step="1"></div>`
 walkFrame()
}
export function walkFrame(){
 const path=app.planned||suggested(app.course,app.wide),[x,y]=path[app.walkPos],b=path[app.walkPos+1],s=inspectionPose
 s[1]=x;s[2]=y;s[3]=Math.atan2(b[0]-x,b[1]-y)
 s[33]=app.course.mode===2?2.7*Math.sin(x*.016)*Math.cos(y*.011)+1.9*Math.sin(y*.022)+.43*Math.sin((x+y)*.045):0
 el('metres').textContent=Math.round(app.walkPos/(path.length-1)*app.course.len)+' m'
 app.view.actor.root.visible=false;app.view.draw(s,0,0,2,true);app.view.actor.root.visible=true
}
// Bring in the map, horizon and sky of a distant venue, then carry on.
let journey=0
export function arrive(c:Course,then:()=>void){
 if(arrived(c))return then()
 const ticket=++journey,note=document.createElement('div'),town=townOf(c)
 document.getElementById('preparing')?.remove()
 note.id='preparing';note.setAttribute('role','status');note.textContent=tr`Travelling to ${town}…`
 document.body.append(note)
 travel(c).then(()=>{note.remove();if(ticket===journey)then()},()=>{note.remove();if(ticket===journey)toast(tr`Unable to load ${town}. Check the connection and try again.`)})
}
// What the buttons do.
on('pair',()=>pairing())
on('details',()=>{asked(app.course);brief()})
on('route*',id=>{app.wide=!!id;brief()})
on('help*',id=>{setAids(app.cfg,presetAids[presetNames[id]]);settings();brief()})
on('guide map',()=>{if(app.screen==='riding')pause();app.guideFrom=app.screen;guide()})
on('walk',()=>walk())
on('design',()=>design())
on('redraw',()=>{app.planned=undefined;design()})
on('practicebrief',()=>brief())
onScreen('brief',{open:brief})
onScreen('guide',{open:guide})
