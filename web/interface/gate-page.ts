// The page at the gate. It stands in place of the long briefing the first time
// a course is ridden: horse, plan, three fences, one sentence, one press.
import {suggested,type Course} from '../../content/courses'
import {tr} from '../../content/text'
import {entryName,entrant,mountOf,primary,scenery,titleOf} from '../app/format'
import {app} from '../app/state'
import {headOf} from '../portraits'
import {canter} from '../stride'
import {btn,panel,ui} from '../ui'
import {advice,deciders,type Decider,type Spoken} from './gate'
import {plan} from './plan'
import {trainer} from './trainer'
import './gate.css'
// What she said at the last gates. Kept, so that it also holds the next evening.
const book='last-stride-gate'
let heard:string[]=[],here:{course:string,said:Spoken}|undefined
try{const q=JSON.parse(localStorage.getItem(book)??'[]');if(Array.isArray(q))heard=q.filter(s=>typeof s==='string').slice(-12)}catch{}
// The same gate says the same thing, also after a look at the course guide.
function speak(c:Course,list:readonly Decider[],horse:string){
 const course=place(c)
 if(here?.course!==course){
  here={course,said:advice(list,horse,heard)};heard=[...heard,here.said.id].slice(-12)
  try{localStorage.setItem(book,JSON.stringify(heard))}catch{}
 }
 return here.said.text
}
const place=(c:Course)=>c.id+'/'+(c.circuit?.site??'')
// The long briefing was asked for, for this course.
export const gate={full:''}
export const asked=(c:Course)=>{gate.full=place(c)}
export const firstRide=(c:Course)=>(c.mode===0||c.mode===3)&&!c.entry&&!app.round&&gate.full!==place(c)&&c.g.filter(g=>g.k).length>4&&!app.disk.rides.some(r=>place(r.c)===place(c))
export function atGate(stage:string,back:string){
 const c=app.course,horse=entryName(c,app.horse),p=entrant(),list=deciders(c,canter(app.horse)*.6),way=app.planned||suggested(c,app.wide)
 let metres=0
 const line=way.map((q,i)=>{if(i)metres+=Math.hypot(q[0]-way[i-1][0],q[1]-way[i-1][1]);return {x:q[0],y:q[1],tick:i,speed:6,metres}})
 panel(titleOf(c),stage,`<div class="gate"><figure class="planned paper">${plan(c,line,5.8,new Map())}</figure><section>
 <div class="pairrow">${headOf(mountOf(c,app.horse))}<div><h3>${horse}</h3><small>${tr`with ${p.name}`}</small></div></div>
 <ol>${list.map(q=>`<li data-index="${q.index}"><b>${q.name}</b><span>${q.why}</span></li>`).join('')}</ol>
 <blockquote>${speak(c,list,horse)}<cite>${tr`${trainer}, trainer`}</cite></blockquote></section></div>`,primary('start',tr`Ride`)+btn('details',tr`Horse, aids and prizes`),true,back,scenery(c))
 for(const q of list)ui.querySelector(`.jump[data-at="${q.index}"]`)?.classList.add('on')
}
