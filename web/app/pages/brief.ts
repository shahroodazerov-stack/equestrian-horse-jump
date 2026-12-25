import {tr} from '../../../content/text'
import {liveCore} from '../../riding-core'
import {type Course,suggested} from '../../../content/courses'
import {Session} from '../../competition'
import {Run} from '../../run'
import {arrived,travel} from '../../travel'
import {btn,el,ui} from '../../ui'
import {on} from '../actions'
import {prepareRide,quality} from '../apply'
import {page} from '../flow'
import {titleOf,toast,townOf} from '../format'
import {previewArena} from '../preview'
import {pause} from '../ride/ride'
import {before,fresh} from '../../interface/before'
import {courseGuide,turnPlan} from '../../interface/course-guide'
import {stands} from '../../interface/course-map'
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
export function guide(){page('guide',app.guideFrom);courseGuide(app.guideFrom)}
export function design(){page('design',app.screen==='guide'?'guide':'brief');turnPlan()}
let inspectionPose:Float32Array
// The whole course from the start, or from a few strides before one fence.
export function walk(gate=-1){
 if(!arrived(app.course)){arrive(app.course,()=>walk(gate));return}
 page('walk',app.screen==='brief'?'brief':'guide');app.walkPos=gate<0?0:Math.max(0,stands(app.course,app.course.route)[gate]-26);inspectionPose=new Run(liveCore(app.course.mode),app.course,app.horse,0).s.slice();quality();prepareRide(app.course,app.horse);app.view.reset()
 ui.innerHTML=`<div class="ride-ui"><div class="inline"><b>${titleOf(app.course)}</b><strong id="metres"></strong>${btn('back',`<kbd>${tr`Esc`}</kbd>${tr`Back`}`,'plain push')}</div><input aria-label="${tr`Position on course`}" id="walk" type="range" min="0" max="${app.course.route.length-2}" value="${app.walkPos}" step="1"></div>`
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
on('walk-*',i=>walk(i))
on('design',()=>design())
on('redraw',()=>{app.planned=undefined;design()})
on('practicebrief',()=>brief())
onScreen('brief',{open:brief})
onScreen('guide',{open:guide})
