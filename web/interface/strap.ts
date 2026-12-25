// What stands on the picture during a ride, lower left, as a show is put on
// television: flag, family name, horse, faults, and the time on white. Above it
// one line that comes and goes: the gap to the leader, the time to beat, the
// movement of a test. Above that the next aid or the word after a fence.
import './strap.css'
import {tr} from '../../content/text'
import {el} from '../ui'
import {clockOf,surname} from './names'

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
export const strapHtml=(flag:string,team:string,name:string,horse:string,score:boolean)=>{
 const family=surname(name)
 return `<div class="lower" id="lower"><div id="prompt"><div id="cue"></div></div><div class="strap${score?' test':''}"><div class="above" id="clocktag" hidden><span></span><b></b></div>
 <div class="me"><span class="who"><img src="${flag}" alt="${team}" width="60" height="40"><b${family.length>11?' class="long"':''}>${family}</b><small>${horse}</small><span class="sign" id="sign" hidden></span></span><span class="pens" id="pens"><span class="sr">${score?tr`Score`:tr`Faults`}</span><b id="fault"></b></span><span class="time" id="timer"><span class="sr">${score?tr`Next letter`:tr`Time`}</span><b id="clock"></b></span></div></div></div>`
}
const put=(e:Element,text:string)=>{if(e.textContent!==text)e.textContent=text}
let points=0,line=''
// The plate of the name closes from the width that it has.
function shorten(on:boolean){
 const all=document.querySelector('.strap'),who=all?.querySelector<HTMLElement>('.who');if(!all||!who||all.classList.contains('brief')===on)return
 if(on){who.style.width=who.offsetWidth+'px';void who.offsetWidth}
 all.classList.toggle('brief',on);who.style.width=''
}
export function strap(r:Reading){
 const clock=el('clock')
 if(!clock)return
 shorten(!!r.brief)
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
// What is said to the rider stands beside the strap, and the strap is as long as his name.
let long:ResizeObserver|undefined
// A new ride begins without faults and without a memory.
export function restart(){
 points=0;line=''
 long?.disconnect();const me=document.querySelector('.strap .me'),hud=el('hud');if(!me||!hud)return
 // Without a strap the place stays where it was.
 long=new ResizeObserver(()=>{const w=me.getBoundingClientRect().width;w?hud.style.setProperty('--strap',w.toFixed(1)+'px'):hud.style.removeProperty('--strap')})
 long.observe(me)
}
