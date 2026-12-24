// The line of the next show, ridden at home: four marks at the edge and one short line
// after each try. The same plates as with the trainer (web/training/feature.ts).
import {tr} from '../../../content/text'
import {isLine,lineTries,partsOf,told} from '../../../content/home-line'
import {onRide} from '../../app/ride/listen'
import type {Course} from '../../../content/courses'
import {announce} from '../../ui'
import {sayTry} from './say'
import {tries,type Try} from './weeks'
import '../../training/training.css'

let course:Course|undefined,list:Try[]=[],hide=0
const put=(id:string,html:string,cls='')=>{
 const hud=document.getElementById('hud');if(!hud)return
 let e=document.getElementById(id);if(!e){e=document.createElement('div');e.id=id;hud.append(e)}
 e.innerHTML=html;e.className=cls
}
// What the line asks: "Four strides, then a treble".
const asks=(c:Course)=>{const s=told(c,{from:1,to:partsOf(c)}).strides;return s[0].toUpperCase()+s.slice(1)}
const marks=()=>put('tries',`<i role="img" aria-label="${tr`${list.filter(t=>t.right).length} of ${lineTries}`}">${Array.from({length:lineTries},(_,i)=>`<u class="${list[i]?list[i].right?'on':'off':i===list.length?'now':''}"></u>`).join('')}</i><span>${asks(course!)}</span>`)
const clear=()=>{course=undefined;list=[];clearTimeout(hide);for(const id of ['tries','try'])document.getElementById(id)?.remove();document.body.classList.remove('athome')}
onRide({
 begin(run,c){if(run.replaying||!isLine(c))return;
  // The trainer's marks take theirs away as a ride begins, and these have the same place.
  queueMicrotask(()=>{clear();course=c;document.body.classList.add('athome');marks()})
 },
 event(_e,run,live){
  if(!live||!course||run.course!==course)return
  const now=tries(course,run.rec.events);if(now.length===list.length)return
  list=now;const t=now.at(-1)!,said=sayTry(t);put('try',`<b>${said}</b>`,t.right?'right':'wrong');announce(said);marks()
  clearTimeout(hide);hide=window.setTimeout(()=>document.getElementById('try')?.remove(),3200)
 },
 leave(){if(course)clear()}
})
