// The lesson in the picture: the goal at the lower edge, where otherwise the
// name and the clock are, and the short dip when the pair stands a few seconds
// back. Her words go through web/coach.ts to the line that is there anyway.
import {ofHorse} from './she'
import {tr} from '../../content/text'
import {lessons} from '../../content/lessons'
import {on} from '../app/actions'
import {entryName} from '../app/format'
import {input} from '../app/input'
import {startLesson} from '../app/pages/home'
import {training} from '../app/pages/training'
import {onRide} from '../app/ride/listen'
import {app,motion} from '../app/state'
import {saddle} from '../coach'
import {easeOf,lendHelp} from './aids'
import {first,firstFrame,firstPad,leaveFirst} from './first'
import {Lesson,helpOf,honest} from './lesson'
import {carried} from './lesson-again'
import './lesson.css'
const look=()=>input.device==='pad'?tr`The right stick looks around.`:input.device==='touch'?tr`Drag to look around.`:tr`Drag with the mouse to look around.`
let html='',pulled=false
onRide({
 begin(run,course){
  const n=app.lessonAt
  saddle.lesson=n>=0&&lessons[n]===course&&!run.judge?new Lesson(run,course,n,entryName(course,app.horse),look,(ask,turning)=>lendHelp(run,helpOf(n,ask,turning)),easeOf(app.cfg)):undefined
  html='';gaits()
  // The horse looks at the player until the reins are taken up.
  if(first.waiting&&!first.barn)app.cam=5
  document.body.classList.toggle('lesson',!!saddle.lesson&&n!==honest)
 },
 event(e,run,live){if(live&&saddle.lesson?.run===run)saddle.lesson.event(e)},
 leave(){leaveFirst();saddle.lesson=undefined;document.body.classList.remove('lesson')}
})
// In the first lesson one press is one gait: walk, trot, canter.
let usual:(()=>number)|undefined
function gaits(){
 if(!usual){const act=input.action;usual=input.ups;input.action=a=>{if(!firstPad(a))act(a)}}
 input.ups=saddle.lesson?.number===0?()=>1:usual
}
// The trigger of a controller gives a gait as well, once for each pull.
function trigger(){
 const on=saddle.lesson!.number===0&&input.device==='pad'&&input.triggers>.4
 if(on&&!pulled&&app.run.s[5]<3)input.steps.push(1)
 pulled=on
}
// After every picture. The simulation stands still here.
export function lessonFrame(){
 const l=saddle.lesson
 if(!l||app.screen!=='riding'||l.run!==app.run)return
 // The pull that takes up the reins does not walk on as well.
 const waited=first.waiting;firstFrame()
 if(waited)pulled=input.triggers>.4
 if(first.waiting)return
 trigger()
 if(l.frame())back(l.hold)
 show(l)
}
function back(seconds:number){
 motion.reset();app.carry=0;app.asked=-1;app.streak=0;app.aidOn=carried();app.lastView=0
 input.steps.length=0;input.queue=0
 app.grace=Math.round(seconds*1000);app.view.reset()
 const dip=document.createElement('div');dip.id='dip';dip.onanimationend=()=>dip.remove();document.getElementById('hud')?.append(dip)
}
function show(l:Lesson){
 const hud=document.getElementById('hud');if(!hud||l.number===honest)return
 let box=document.getElementById('goal')
 if(!box){box=document.createElement('div');box.id='goal';box.className='task';hud.append(box);html=''}
 const g=l.goal(),done=g.done>=g.of
 // The value of now is a figure and no gauge: how much of what is needed, in steps of five.
 const full=g.level!==undefined?Math.min(100,Math.round(g.level/g.enough!*20)*5):0
 const live=g.number!==undefined?`<strong>${g.number||'0'}</strong>`:g.level!==undefined?`<strong${full>=100?' class="enough"':''}>${full}%</strong>`:''
 const next=`<span>${ofHorse(g.text)}</span>${live}<b class="${done?'done':''}" role="img" aria-label="${tr`${g.done} of ${g.of}`}">${g.done}/${g.of}</b>`
 if(next!==html)box.innerHTML=html=next
}
on('skip',()=>{const n=app.lessonAt+1;if(n<lessons.length)startLesson(n);else training()})
