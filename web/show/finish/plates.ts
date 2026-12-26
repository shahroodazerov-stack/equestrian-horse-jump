// The seconds after the finish: who it is at the left, with the number that hangs on the saddle cloth, and at the
// right the faults, the time and what they are worth. Nothing else stands in the picture.
import type {Course} from '../../../content/courses'
import {tr} from '../../../content/text'
import {teamFlag} from '../../app/format'
import {capitals,faults as points,parts,seconds,surname,timeOf} from '../../interface/names'
import {twoRounds} from '../../show'
import './plates.css'
export type Worth={text:string,value?:string,tone:'ahead'|'behind'}
export type Ends={no:string,name:string,team:string,horse:string,faults:number,time:number,worth?:Worth}
const safe=(s:string)=>s.replace(/[&<"]/g,q=>({'&':'&amp;','<':'&lt;','"':'&quot;'})[q]!)
export function plates(c:Course,host:Element,q:Ends){
 const {first,family}=parts(q.name),w=q.worth
 host.querySelector('.ends')?.remove()
 host.insertAdjacentHTML('beforeend',`<div class="ends"><div class="who"><b>${safe(q.no)}</b><p><small>${safe(first)}</small><strong>${safe(capitals(family))}</strong></p><p><small>${teamFlag(q.team)}</small><em>${safe(q.horse)}</em></p></div><div class="got"><b>${points(q.faults)}</b><b>${timeOf(c,q.time)}</b>${w?`<p class="${w.tone}"><small>${safe(w.text)}</small>${w.value?`<strong>${w.value}</strong>`:''}</p>`:''}</div></div>`)
}
const by=(n:number)=>(n<0?'−':'+')+seconds(Math.abs(n))
type Score={score:number,time:number}
// Whether nobody can beat this round any more. The three are the same as below.
export const wins=(c:Course,led:unknown,leads:boolean,last:boolean)=>leads&&last&&(!!led||!twoRounds(c))
// What your round is worth. `led` is whoever led before it in a jump-off, `leads` whether nobody is in front of you now, and
// `last` whether nobody rides after you.
export function worth(c:Course,you:Score,led:{name:string,faults:number,time:number}|undefined,leads:boolean,last:boolean):Worth|undefined{
 const gap=led&&led.faults===you.score?you.time-led.time:undefined
 if(leads&&(led||!twoRounds(c)))return {text:last?tr`Winner`:tr`In front`,tone:'ahead',...(gap!==undefined?{value:by(gap)}:{})}
 if(led)return gap===undefined||you.score?undefined:{text:surname(led.name),value:by(gap),tone:'behind'}
 return twoRounds(c)&&!you.score?{text:tr`Into the jump-off`,tone:'ahead'}:undefined
}
