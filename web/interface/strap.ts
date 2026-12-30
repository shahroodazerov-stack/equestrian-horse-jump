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
let points=0
let clockEl:HTMLElement|null=null,strapEl:HTMLElement|null=null,timerEl:HTMLElement|null=null,pensEl:HTMLElement|null=null,faultEl:HTMLElement|null=null,tagEl:HTMLElement|null=null,tagTextEl:Element|null=null,tagValEl:Element|null=null
let lastBrief:boolean|null=null,lastLate:boolean|null=null,lastClock='',lastClockBucket=-1,lastClockMode=-1,lastFault=''
let lastTagShown:boolean|null=null,lastTagTone='',lastTagText='',lastTagVal=''
function resetState(){
 lastBrief=lastLate=lastTagShown=null
 lastClock=lastFault=lastTagTone=lastTagText=lastTagVal=''
 lastClockBucket=lastClockMode=-1
}
function retrigger(target:HTMLElement,cls:string){
 if(!target.classList.contains(cls)){target.classList.add(cls);return}
 const anims=target.getAnimations?.({subtree:true})
 if(anims&&anims.length){for(let i=0;i<anims.length;i++){anims[i].currentTime=0;anims[i].play()}}
 else{target.classList.remove(cls);requestAnimationFrame(()=>{if(target.isConnected)target.classList.add(cls)})}
}
function bind(clock:HTMLElement){
 clockEl=clock;strapEl=clock.closest<HTMLElement>('.strap');timerEl=el('timer');pensEl=el('pens');faultEl=el('fault');tagEl=el('clocktag')
 tagTextEl=tagEl?.children[0]??null;tagValEl=tagEl?.children[1]??null
 resetState()
 if(pensEl){
  const p=pensEl
  p.onanimationend=(ev:AnimationEvent)=>{if(ev.target===p&&ev.animationName==='strap-red')p.classList.remove('hit')}
 }
}
export function strap(r:Reading){
 if(!clockEl||!clockEl.isConnected){
  const c=el('clock');if(!c)return
  bind(c)
 }
 const brief=!!r.brief
 if(brief!==lastBrief&&strapEl){lastBrief=brief;strapEl.classList.toggle('brief',brief)}
 let clockText:string
 if(r.letter!==undefined){
  clockText=r.letter;lastClockMode=-1;lastClockBucket=-1
 }else{
  const mode=r.minutes?2:r.running?1:0
  const bucket=mode===2?Math.floor(r.seconds+1e-6):mode===1?Math.floor(r.seconds*10+1e-6):Math.round(r.seconds*100)
  if(mode!==lastClockMode||bucket!==lastClockBucket){lastClockMode=mode;lastClockBucket=bucket;clockText=clockOf(r)}
  else clockText=lastClock
 }
 if(clockText!==lastClock){lastClock=clockText;put(clockEl!,clockText)}
 if(r.late!==lastLate&&timerEl){lastLate=r.late;timerEl.classList.toggle('late',r.late)}
 if(r.fault!==lastFault&&faultEl){lastFault=r.fault;put(faultEl,r.fault)}
 // The number jumps once.
 if(!r.score&&r.points>points+.01&&pensEl)retrigger(pensEl,'hit')
 points=r.points
 const tag=tagEl;if(!tag)return
 const l=r.line,show=!!l
 if(show!==lastTagShown){lastTagShown=show;tag.hidden=!show}
 if(l){
  const tone=l.tone??'',val=l.value??''
  if(tone!==lastTagTone){lastTagTone=tone;tag.className=tone?'above '+tone:'above'}
  if(l.text!==lastTagText&&tagTextEl){lastTagText=l.text;put(tagTextEl,l.text)}
  if(val!==lastTagVal&&tagValEl){lastTagVal=val;put(tagValEl,val)}
 }
}
export function pulseStrapBeat(){
 const s=strapEl?.isConnected?strapEl:el('clock')?.closest<HTMLElement>('.strap')
 if(s)retrigger(s,'beat')
}
// A new ride begins without faults and without a memory.
export function restart(){
 points=0
 clockEl=strapEl=timerEl=pensEl=faultEl=tagEl=null;tagTextEl=tagValEl=null
 resetState()
}
