// A ride at home with the trainer, in the picture: five marks, what is asked next,
// and one sentence after each try. It only looks on. The courses and what counts as
// right are in content/exercises.ts.
import {tr} from '../../content/text'
import {answers,skillOf,tries,type Answer,type Told} from '../../content/exercises'
import {onRide} from '../app/ride/listen'
import {trainer} from '../show/voice/shared'
import {announce} from '../ui'
import {ownBody} from '../ride/core'
import type {Course} from '../../content/courses'
import type {Ride} from '../vault'
import {ask,sayTry} from './words'
import './training.css'
let course:Course|undefined,list:Answer[]=[],hide=0
const put=(id:string,html:string,cls='')=>{
 const hud=document.getElementById('hud');if(!hud)return
 let e=document.getElementById(id);if(!e){e=document.createElement('div');e.id=id;hud.append(e)}
 e.innerHTML=html;e.className=cls
}
function plate(){
 if(!course)return
 const next=list.length<tries?ask(course,list.length+1):''
 put('tries',`<i role="img" aria-label="${tr`${list.filter(a=>a.right).length} of ${tries}`}">${Array.from({length:tries},(_,i)=>`<u class="${list[i]?list[i].right?'on':'off':i===list.length?'now':''}"></u>`).join('')}</i>${next?`<span>${next}</span>`:''}`)
}
const clear=()=>{course=undefined;list=[];clearTimeout(hide);for(const id of ['tries','try'])document.getElementById(id)?.remove();document.body.classList.remove('athome')}
onRide({
 begin(run,c){clear();if(run.replaying||!skillOf(c))return;course=c;document.body.classList.add('athome');plate()},
 event(_e,run,live){
  if(!live||!course||run.course!==course)return
  const now=answers(course,run.rec.events as Told[]);if(now.length===list.length)return
  list=now;const a=now.at(-1)!,said=sayTry(course,a,run.version>=ownBody)
  put('try',`<b>${said}</b>`,a.right?'right':'wrong');announce(said);trainer.hear(said);plate()
  clearTimeout(hide);hide=window.setTimeout(()=>document.getElementById('try')?.remove(),4200)
 },
 leave:clear
})
export const tried=(ride:Ride):Answer[]|undefined=>skillOf(ride.c)?answers(ride.c,ride.events as Told[]):undefined
