// The strap, lower left: who rides, faults, time. Above it, in the same
// columns, one line to hold the round against: the time to beat, the gap to the
// leader when it is measured, or what the clock allows. Television, so it is
// flat and calm: what does not change steps back after four seconds.
import './strap.css'
import {tr} from '../../content/text'
import {el} from '../ui'

export type Tone='ahead'|'behind'|'warn'|''
export type Line={text:string,value?:string,tone?:Tone,wide?:boolean}
export type Reading={
 seconds:number,running:boolean
 minutes:boolean     // across country and in a dressage test the watch shows minutes and whole seconds
 fault:string,points:number,score:boolean
 left?:number        // 1 the whole time is there, 0 it is gone
 hurry:boolean,late:boolean
 line?:Line
}
export const strapHtml=(flag:string,team:string,name:string,horse:string,score:boolean)=>`<div class="strap${score?' test':''}"><div class="above" id="clocktag" hidden><span></span><b></b></div>
 <div class="me"><span class="who"><img src="${flag}" alt="${team}" width="60" height="40"><b>${name}</b><small>${horse}</small></span><span class="pens" id="pens"><span class="sr">${score?tr`Score`:tr`Faults`}</span><b id="fault"></b></span><span class="time" id="timer"><span class="sr">${tr`Time`}</span><b id="clock"><i></i><span></span><i></i></b><i class="left"></i></span></div></div>`

// What has not changed for four seconds gives way to the picture.
const rest=4000
const seen=new WeakMap<HTMLElement,{is:string,at:number}>()
export function calm(e:HTMLElement|null,is:string,now=performance.now()){
 if(!e)return
 const old=seen.get(e)
 if(!old||old.is!==is){seen.set(e,{is,at:now});e.classList.remove('calm')}
 else if(now-old.at>rest)e.classList.add('calm')
}
const put=(e:Element,text:string)=>{if(e.textContent!==text)e.textContent=text}
let points=0,line=''
export function strap(r:Reading){
 const clock=el('clock')
 if(!clock)return
 // The hundredths run too fast to be read. They keep their place and appear
 // when the clock stands.
 const ticks=Math.round(r.seconds*100),m=Math.floor(ticks/6000),n=Math.floor(ticks%6000/100),bare=!m&&!r.minutes,zero=n<10?'0':'',[min,sec,hun]=clock.children
 put(min,m+':'+(bare?zero:''));const part=String(ticks%100).padStart(2,'0')
 // There whole seconds are enough.
 put(sec,(bare?'':zero)+n+(r.minutes?'':'.'+part[0]));put(hun,r.minutes?'.'+part:part[1])
 min.classList.toggle('gone',bare)
 clock.classList.toggle('stands',!r.running);clock.classList.toggle('whole',r.minutes)
 const time=el('timer')
 time.classList.toggle('late',r.late);time.classList.toggle('hurry',r.hurry&&!r.late)
 time.classList.toggle('open',r.left===undefined)
 time.style.setProperty('--left',String(r.left??0))
 const pens=el('pens')
 put(el('fault'),r.fault)
 pens.classList.toggle('some',!r.score&&r.points>0)
 if(!r.score&&r.points>points+.01){
  const strap=pens.closest<HTMLElement>('.strap')!
  pens.dataset.more='+'+String(+(r.points-points).toFixed(1));strap.classList.remove('hit');void strap.offsetWidth;strap.classList.add('hit')
 }
 points=r.points
 calm(pens,r.fault);calm(document.querySelector<HTMLElement>('.strap .who'),'who')
 const tag=el('clocktag'),l=r.line,is=l?`${l.tone??''}|${l.text}|${l.value??''}`:''
 if(is!==line||tag.hidden===!!l){
  line=is;tag.hidden=!l
  if(l){put(tag.children[0],l.text);put(tag.children[1],l.value??'');tag.className='above'+(l.tone?' '+l.tone:'')+(l.wide?' wide':'')}
 }
 if(l)calm(tag,is.replace(/\d+ s$/,''))
}
// A new ride begins without faults and without a memory.
export function restart(){points=0;line=''}
