// One half of the screen of a race: who rides there, his clock, what he has to do now, and the
// word after a fence. The other half has the same, with the keys of the other rider.
import {tr} from '../../content/text'
import {label} from '../../content/courses'
import type {Lane} from '../../content/parallel'
import {Happens} from '../../content/ride-events'
import {Astray} from '../interface/astray'
import {Beat,pulls,runsOn} from '../interface/beat'
import {LostLine} from '../interface/lost-line'
import {ofHorse} from '../interface/she'
import {judge,liftOf,phrase,words,falls} from '../interface/verdict'
import {Quiet} from '../ride/cue'
import type {RideEvent} from '../sim'
import {say} from '../../content/text'
import type {Hands} from './hands'
import {enough,version,type Racer} from './rules'
const seconds=(t:number)=>t.toFixed(2)
// What he has learned stays for the next race of the match.
export class Learns{readonly beat=new Beat(version,false);readonly quiet=new Quiet({leg:0,hand:0,turn:0});steered=0}
export const halfHtml=(side:Lane)=>`<section class="half" data-side="${side}"><div class="top"><b class="name"></b><span class="wins"></span><b class="clock"></b><span class="owes"></span></div>
 <div class="big" role="status"></div><div class="word"></div>
 <div class="low"><div class="beat" hidden><span class="key"></span><span class="run"><i></i><i></i></span><b></b></div><div class="cue"></div></div></section>`
const put=(e:HTMLElement,html:string)=>{if(e.dataset.now!==html){e.dataset.now=html;e.innerHTML=html}}
export class Half{
 private readonly at:HTMLElement
 private readonly part:(q:string)=>HTMLElement
 private astray=new Astray(true);private found=new LostLine;private asks:ReturnType<Astray['look']>|undefined
 private until=0;private tick=-1;private late=0
 constructor(root:HTMLElement,readonly side:Lane,readonly rider:Racer,readonly hands:()=>Hands|undefined,private readonly learns:Learns,name:string,private readonly horse:string,wins:number){
  this.at=root.querySelector(`[data-side="${side}"]`)!;this.part=q=>this.at.querySelector<HTMLElement>(q)!
  this.part('.name').textContent=name;this.wins(wins)
 }
 wins(n:number,first=false){this.at.classList.toggle('won',first);put(this.part('.wins'),Array.from({length:enough},(_,i)=>`<i${i<n?' class="on"':''}></i>`).join(''))}
 big(html:string,small=''){put(this.part('.big'),(html?`<b>${html}</b>`:'')+(small?`<span>${small}</span>`:''))}
 // The horse keeps to the line for one who has lost it, and gives the reins back behind the fence.
 private leads(){
  const {run}=this.rider,s=run.s;if(s[0]===this.tick||s[0]%15)return;this.tick=s[0]
  this.asks=s[29]?undefined:this.astray.look(s,run.hand,run.path,run.j,run.course.g[s[25]<0?0:s[24]],false)
  if(!this.rider.over&&this.found.look(this.asks,!!run.round,{tick:s[0],stops:s[28],follows:run.follow,novice:this.rider.helps.eye>0}))run.follow=true
  this.learns.steered+=Math.abs(run.hand)>.2?.125:0
 }
 hear(e:RideEvent){
  const {run,rec}=this.rider,all=rec.events,s=run.s
  if(this.rider.out)return
  if(e.type===Happens.Refusal&&e.side&&e.index===s[24])this.astray.ranOut(e.side)
  else if(e.type===Happens.TakeOff||e.type===Happens.Landing){this.astray.jumped();if(e.type===Happens.Landing&&this.found.landed(!!run.round))run.follow=false}
  const lift=e.type===Happens.Refusal?e:[Happens.Rail,Happens.Water,Happens.Jumped].includes(e.type as 6)?liftOf(all,e):undefined;if(!lift)return
  const j=judge(rec,run.course,lift),cost=e.type===Happens.Rail||e.type===Happens.Refusal,why=j.why==='none'?'':phrase(j.why)
  if(!cost&&(j.touched??0)>=falls)return
  const text=cost?say(words[j.word]):j.good?say(words[j.word]):why||say(words[j.word])
  this.word(`<b>${text}</b>${cost&&e.value?`<em>${tr`+${e.value} s`}</em>`:''}`,cost?'bad':j.good?'good':'')
 }
 private word(html:string,kind=''){const e=this.part('.word');e.innerHTML=ofHorse(html);e.className='word show '+kind;this.until=performance.now()+(kind==='bad'?1900:1300)}
 private ended=false
 // The race is decided: from here on a key means what the page after it says, and nothing else.
 quiet(){this.until=1;this.ended=true}
 frame(clock:number,going:boolean){
  const {run,home,lost}=this.rider,s=run.s,hands=this.hands(),now=performance.now()
  if(this.until&&now>this.until){this.until=0;this.part('.word').className='word'}
  this.part('.clock').textContent=seconds(home??clock+(this.rider.over?0:lost))
  put(this.part('.owes'),lost?`+${lost}`:'')
  if(!going||!hands||this.ended){this.bars(undefined);put(this.part('.cue'),'');return}
  this.leads();this.bars(hands);put(this.part('.cue'),this.rider.over?'':ofHorse(this.cue(hands)))
 }
 private bars(hands:Hands|undefined){
  const box=this.part('.beat'),b=hands&&!this.rider.over&&!this.rider.helps.takeOff?this.learns.beat.look(this.rider.run.s,this.rider.run.rec.steps.at(-1)?.input[3]):undefined
  box.hidden=!b||this.learns.beat.known&&b.hit!=='met'&&!b.runs||!!b.own;if(!b||box.hidden)return
  box.classList.toggle('runs',!!b.runs);box.classList.toggle('pulls',!!b.pulls)
  if(b.pulls)put(box.querySelector('.key')!,hands!.mark('collect'))
  if(b.runs){put(box.querySelector('b')!,b.pulls?pulls(this.horse):runsOn(this.horse));return}
  const text=b.hit==='soon'?tr`Too soon`:b.hit==='late'?tr`Too late`:'',[x,y]=box.querySelectorAll<HTMLElement>('.run i'),off=b.apart*(b.apart<0?1.5:3.3)
  put(box.querySelector('.key')!,hands!.mark('jump'));put(box.querySelector('b')!,text);box.className='beat '+(b.still?b.hit:'')
  x.style.transform=`translateX(${(-off).toFixed(3)}em)`;y.style.transform=`translateX(${off.toFixed(3)}em)`
 }
 private cue(h:Hands):string{
  const {run,helps}=this.rider,s=run.s,c=run.course,next=s[25]<0?0:s[24],g=c.g[next];if(!g)return ''
  const ask=this.learns.quiet.ask(c,s,next,helps,true),both=h.mark('left')+h.mark('right')
  if(ask==='back')return h.mark('back')+tr`Hold to step back`
  if(ask==='canter')return h.mark('jump')+tr`Squeeze`
  const turn=!run.follow&&this.asks?.turn
  if(turn)return h.mark(turn<0?'left':'right')+(g.k?turn<0?tr`Turn left to fence ${label(g)}`:tr`Turn right to fence ${label(g)}`:turn<0?tr`Turn left, to the flags`:tr`Turn right, to the flags`)
  if(run.follow&&this.found.lent)return tr`The horse keeps to the line for you.`
  if(!run.follow&&this.learns.steered<1.5&&s[26]>1.5&&s[26]<9)return both+tr`You steer now.`
  if(ask==='hands')return h.mark('collect')+tr`Pull, then let go`
  // The bars say when. This says what, until he has had it right three times.
  if(ask==='leg'&&this.part('.beat').hidden)return h.mark('jump')+tr`Squeeze on the third beat`
  return ''
 }
}
