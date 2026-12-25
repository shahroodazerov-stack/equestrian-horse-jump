// What stands at the top right during a ride, as a show is put on television: the number on
// the saddle cloth, faults and time. Under it, before the start and after the finish, who rides
// which horse, and one line that comes and goes: the time to beat, or the gap to it after a
// fence. What is said to the rider stands at the top in the middle, under the next fence.
import './strap.css'
import {tr} from '../../content/text'
import {el} from '../ui'
import {clockOf,parts,surname} from './names'

export type Tone='ahead'|'behind'|''
export type Line={text:string,value?:string,tone?:Tone}
export type Reading={
 seconds:number,running:boolean
 minutes:boolean     // across country the watch shows minutes and whole seconds
 fault:string,points:number,score:boolean
 late:boolean        // over the time allowed
 brief?:boolean     // between the start line and the finish the name is not there
 letter?:string      // where a dressage test goes next, in the place of the time
 line?:Line
}
// Without a number on the cloth the flag has its place.
export const strapHtml=(flag:string,team:string,name:string,horse:string,score:boolean,bib?:number|string)=>{
 const family=surname(name),{first}=parts(name),image=`<img src="${flag}" alt="${team}" width="60" height="40">`
 return `<div class="strap${score?' test':''}"><div class="me">${bib===undefined?`<span class="bib flag">${image}</span>`:`<span class="bib">${bib}</span>`}<span class="pens" id="pens"><span class="sr">${score?tr`Score`:tr`Faults`}</span><b id="fault"></b></span><span class="time" id="timer"><span class="sr">${score?tr`Next letter`:tr`Time`}</span><b id="clock"></b></span></div>
 <div class="who">${bib===undefined?'':image}<b${family.length>11?' class="long"':''}>${first?`<i>${first}</i> `:''}${family}</b><small>${horse}</small></div>
 <div class="above" id="clocktag" hidden><span></span><b></b></div></div>`
}
const put=(e:Element,text:string)=>{if(e.textContent!==text)e.textContent=text}
let points=0,line=''
export function strap(r:Reading){
 const clock=el('clock')
 if(!clock)return
 clock.closest('.strap')!.classList.toggle('brief',!!r.brief)
 put(clock,r.letter??clockOf(r));el('timer').classList.toggle('late',r.late)
 const pens=el('pens');put(el('fault'),r.fault)
 // The number jumps once.
 if(!r.score&&r.points>points+.01){pens.classList.remove('hit');void pens.offsetWidth;pens.classList.add('hit')}
 points=r.points
 const tag=el('clocktag'),l=r.line,is=l?`${l.tone??''}|${l.text}|${l.value??''}`:''
 if(is!==line||tag.hidden===!!l){
  line=is;tag.hidden=!l
  if(l){put(tag.children[0],l.text);put(tag.children[1],l.value??'');tag.className='above'+(l.tone?' '+l.tone:'')}
 }
}
// A new ride begins without faults and without a memory.
export function restart(){points=0;line=''}
