import {say,tr} from '../../../content/text'
import {liveCore} from '../../riding-core'
import {Course,label,len,suggested} from '../../../content/courses'
import {test} from '../../../content/tests'
import {Session} from '../../competition'
import {map} from '../../map'
import {planner} from '../../planner'
import {Run} from '../../run'
import {canter} from '../../stride'
import {arrived,travel} from '../../travel'
import {btn,el,panel,ui} from '../../ui'
import {on} from '../actions'
import {prepareRide,quality} from '../apply'
import {page} from '../flow'
import {entryName,guideCanvas,primary,reveal,rules,spoken,table,titleOf,toast,townOf} from '../format'
import {previewArena} from '../preview'
import {pause} from '../ride/ride'
import {before,fresh} from '../../interface/before'
import {onScreen} from '../screens'
import {app} from '../state'
import {career} from './career'
import {stable} from './stable'
export function pairing(){app.stableFrom='brief';stable(3)}
export function pick(c:Course,from:string,training=false,session?:Session){
 app.lessonAt=-1;app.round=session;app.course=c;app.briefFrom=from;app.rehearsal=training;if(app.round)app.horse=app.round.horse
 app.rideStart=0;app.wide=false;app.planned=undefined;app.withGhost=false;fresh();brief()
}
export function brief(){
 // The career writes its start list first and then asks for the arena, see preview.ts.
 if(app.course.entry)return career.starting()
 page('brief',app.briefFrom)
 before();previewArena()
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
  return `<tr><td>${g.k?label(g):''}</td><td>${g.k?['',g.l?tr`Oxer`:tr`Vertical`,tr`Open water`,tr`Timber`,tr`Bank`,tr`Brush`,tr`Ditch`,g.h>0?tr`Step up`:tr`Drop`][g.k]:say(label(g))}</td><td>${g.h&&g.k!==2?g.h.toFixed(2):''}</td><td>${g.k&&g.l?g.l.toFixed(2):''}</td><td>${distance?distance.toFixed(1)+' m':''}</td>${app.course.mode===2?'':`<td>${count?count.toFixed(1):''}</td>`}</tr>`}),tr`Fences`)
 panel(tr`Course guide`,titleOf(app.course),`<div class="grid"><div><div class="card">${guideCanvas}</div><p class="under">${d?tr`Enter at A, ride towards C.`:app.course.mode===2?app.course.g.some(g=>g.alt)?tr`Two pairs of flags: jump either one.`:'':tr`${entryName(app.course,app.horse)}: canter stride ${stride.toFixed(2)} m. 1.80 m to land, 1.80 m to take off.`}</p></div><div>${entries}<details><summary>${tr`Rules`}</summary>${rules()}</details></div></div>`,(!d?btn('walk',tr`Walk the course`):'')+(!d&&app.course.mode!==2&&app.guideFrom==='brief'?btn('design',tr`Plan the turns`):'')+btn('controls','Controls'),true)
 ui.querySelector('details')!.ontoggle=reveal
 map(el('course') as HTMLCanvasElement,app.course,app.guideFrom==='pause'?app.run.s:undefined,d?moves.flatMap(m=>m.path):app.planned||suggested(app.course,app.wide),true,true)
}
export function design(){
 page('design',app.screen==='guide'?'guide':'brief')
 const path=(app.planned||app.course.route).slice(),pace=canter(app.horse).toFixed(1)
 panel(tr`Plan the turns`,titleOf(app.course),`<div class="grid"><div class="card">${guideCanvas}</div><section><p>${tr`Drag the line to widen or tighten a turn. The marks follow it.`}</p><label class="opt" for="designpace"><span>${tr`Speed`}</span><input id="designpace" type="range" min="4" max="9" step=".1" value="${pace}"></label><p id="radius" class="coach"></p><p>${tr`The dashed circle is the tightest turn at this speed. Orange parts need more room or less pace.`}</p></section></div>`,primary('back',tr`Use this line`)+btn('redraw',tr`Reset`)+btn('walk',tr`Walk the course`),true,'')
 planner(app.course,path,app.horse,()=>app.planned=path)
}
let inspectionPose:Float32Array
export function walk(){
 if(!arrived(app.course)){arrive(app.course,walk);return}
 page('walk',app.screen==='brief'?'brief':'guide');app.walkPos=0;inspectionPose=new Run(liveCore(app.course.mode),app.course,app.horse,0).s.slice();quality();prepareRide(app.course,app.horse);app.view.reset()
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
 note.id='preparing';note.setAttribute('role','status');note.textContent=town
 document.body.append(note)
 travel(c).then(()=>{note.remove();if(ticket===journey)then()},()=>{note.remove();if(ticket===journey)toast(tr`Unable to load ${town}. Check the connection and try again.`)})
}
// What the buttons do.
on('pair',()=>pairing())
on('guide map',()=>{if(app.screen==='riding')pause();app.guideFrom=app.screen;guide()})
on('walk',()=>walk())
on('design',()=>design())
on('redraw',()=>{app.planned=undefined;design()})
on('practicebrief',()=>brief())
onScreen('brief',{open:brief})
onScreen('guide',{open:guide})
