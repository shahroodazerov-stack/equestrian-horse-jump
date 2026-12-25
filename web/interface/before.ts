// The page before a ride. The arena itself is the page, see before-scene.ts: the
// letters stand on its upper and lower edge and nowhere else. RIDE is not another
// page but the way down from the crane, at whose end the player has the reins.
import {tr} from '../../content/text'
import {test} from '../../content/tests'
import type {Course} from '../../content/courses'
import {theirs} from '../career/start'
import * as K from '../career'
import {old,ready} from '../career/watch/watch'
import {programs} from '../competition'
import {personal} from '../field'
import {button} from '../glyph'
import {ranked,toBeat,twoRounds} from '../show'
import {everWet,conditionsOf} from '../light/conditions'
import {announce,btn,legend,ui} from '../ui'
import {on} from '../app/actions'
import {onScreen} from '../app/screens'
import {entryName,roaming,scenery,tall,titleOf,townOf} from '../app/format'
import {input} from '../app/input'
import {arrive} from '../app/pages/brief'
import {career} from '../app/pages/career'
import {rivals} from '../app/pages/results'
import {begin} from '../app/ride/ride'
import {low} from '../app/apply'
import {app} from '../app/state'
import {horseAt} from './pictures'
import {allowed,minutes,rider,seconds} from './names'
import {recordOf} from './records'
import {wildFacts,wildRule} from './wild-page'
import {dayRidden} from './today-page'
import {chooses} from './tack'
import {task} from './ladder-page'
import {isFirstNight,neverAtShow} from './first-class'
import {gateOf,seenAt,takeSoon} from './taken'
import {ask,walksOut} from '../show/entrance'
import {approach} from '../show/arrival/approach'
import {arriving,expect} from '../show/arrival/play'
import {air,dark} from '../show/shot'
import {alive,fly,hold,relay,standsBuilt,stay} from './before-scene'
import {beforeLine} from '../career/last/page'
import {longer} from '../ride/brave'
import './stage.css'
import './before.css'
// The second row of choices is open.
let more=false,seen=0
const line=(faults:number,time:number,country:boolean)=>`${faults} / ${country?minutes(time):seconds(time)}`
// Your best round here, out of the save: ten thousand for each fault and the time.
function mine(c:Course){
 const all=Object.entries(app.disk.best).filter(([k])=>k===c.id||k.startsWith(c.id+'-')||k.startsWith(c.id+'w-')||k.startsWith(c.id+'m')).map(([,v])=>v)
 if(!all.length)return
 const v=Math.min(...all);if(c.mode===1)return (-v).toFixed(2)+'%'
 const f=Math.floor(v/10000);return line(f,v-f*10000,c.mode===2)
}
function leads(c:Course):{name:string,time:number,faults?:number}|undefined{
 if(c.entry){
  const life=app.disk.career,y=life?.state,t=life&&K.ticket(life),l=y?.visit?.live,q=y&&t&&l?K.chase(y,t.cls,l,t.stage):undefined
  return q&&{name:K.nameOf(y!,q.id),time:q.time}
 }
 if(!c.circuit||app.rehearsal||twoRounds(c)&&!app.grandPrix)return
 const rows=rivals(),best=toBeat(rows),first=ranked(rows).find(q=>!q.you);return !best||!first?undefined:{name:first.name,...best}
}
// At most three, each a fact of this course and this day. The record of the arena stands
// there as long as nobody has a time to beat today.
function facts():[string,string][]{
 const c=app.course,out:[string,string][]=[]
 if(c.mode===1)out.push([tr`Movements`,String(test(c.id).length)]);else if(c.limit)out.push([tr`Time allowed`,allowed(c).replace(/ s$/,'')])
 if(roaming(c))return [...out,...wildFacts(c)]
 const first=leads(c);if(first)out.push([tr`Best today, ${rider(first.name)}`,line(first.faults??0,first.time,c.mode===2)])
 else if(c.circuit&&!c.entry&&!app.rehearsal&&twoRounds(c)&&!app.grandPrix)out.push([tr`No faults so far`,String(rivals().filter(q=>q.off).length)])
 // And before the first round of a career the one who was next to you in Paris.
 const known=c.entry?theirs(app.disk.career):undefined;if(known&&known.name!==first?.name)out.push([tr`From Paris, ${rider(known.name)}`,line(known.faults,known.time,false)])
 const own=mine(c);if(own)out.push([tr`Your best`,own])
 else if(!first&&c.circuit&&!twoRounds(c)&&!app.grandPrix&&!everWet(conditionsOf(c))){const r=recordOf(c);if(r)out.push([tr`Record, ${rider(r.name)}`,line(0,r.time,false)])}
 return out
}
function under(){
 const c=app.course,name=titleOf(c).replace(/ (\d\.\d\d m)$/,', $1'),jumps=c.g.filter(g=>g.k&&!g.alt),with_=c.mode===0||c.mode===3?/\d m\b/.test(name)?'':', '+tall(c)+' m':c.mode===2?', '+tr`${jumps.length} fences`:''
 if(app.round)return tr`${programs.find(a=>a.id===app.round!.id)!.name}, round ${app.round.stage+1}`+with_
 return (name===townOf(c)?tr`Cross-country`:name)+with_
}
type Choice=[act:string,name:string,state?:string]
function choices():[Choice[],Choice[]]{
 const c=app.course,d=c.mode===1,xc=c.mode===2,list=!!(c.entry||app.round),sheet=c.entry?'before-list':'draw'
 const horse:Choice[]=c.entry||app.round&&app.round.stage||dayRidden(c)?[]:[[c.circuit&&!app.round?'circuit':'pair',tr`Horse`]]
 const life=c.entry?app.disk.career:undefined,y=life?.state,seen=life&&(y!.log.length||y!.visit?.live?.me.length)?ready(life):undefined,mine=life&&old(life),aids:Choice=['aids',tr`Assists`]
 // On the first evening the horse and the tack are given, and both can be changed on the second page.
 const plain=isFirstNight(c)&&neverAtShow(app.disk),tack:Choice[]=chooses(c)?[['tack',tr`Equipment`]]:[]
 const walk:Choice=d?['guide',tr`The test`]:['walk',tr`Walk the course`]
 // Whoever has to be beaten can be watched, and so can a horse that was yours, and that stands beside the ride.
 const first:Choice[]=[...(seen?[['watch-lead',seen.text] as Choice]:[]),...(mine?[['watch-old',mine.text] as Choice]:[]),...(mine?[]:[walk]),...(plain?[]:horse),...(list&&!horse.length?[[sheet,tr`Start list`] as Choice]:[]),...(plain?[]:tack),...(seen?[]:[aids])]
 const rest:Choice[]=[...(mine?[walk]:[]),...(plain?[...horse,...tack]:[]),...(seen?[aids]:[]),...(list&&horse.length?[[sheet,tr`Start list`] as Choice]:[]),...(d?[]:[['guide',tr`Course guide`] as Choice]),
  ...(xc&&c.g.some(g=>g.alt)?[['before-way',tr`Route`,app.wide?longer(c)>1?tr`Wide, ${longer(c)} s longer`:tr`Wide`:tr`Direct`] as Choice]:[]),...(d||xc?[]:[['design',tr`Plan the turns`] as Choice]),
  ...(app.rehearsal&&xc&&personal(app.disk,c)?[['before-ghost',tr`Best ride`,app.withGhost?tr`On`:tr`Off`] as Choice]:[]),...(d||xc?[]:[['before-walkin',tr`Walk in`] as Choice]),['controls',tr`Controls`]]
 return [first,rest]
}
const one=([act,name,state]:Choice)=>btn(act,`${name}${state?`<small>${state}</small>`:''}`,'secondary')
const keys=(k:string,pad:number)=>`<i class="k">${k?`<kbd>${k}</kbd>`:''}</i><i class="p">${button(input.pad,pad)}</i>`
const rows=()=>{const [first,rest]=choices();return more?rest.map(one).join(''):btn('before-ride',tr`Ride`,'primary')+first.map(one).join('')}
const foot=()=>`<div class="actions">${rows()}</div><div class="legend prompts tabs" data-main><button data-act="enter" tabindex="-1">${keys(tr`Enter|key`,0)}${tr`Select`}</button><button data-act="before-less" class="${more?'':'active'}" aria-pressed="${!more}" tabindex="-1" ${more?'':'hidden'}>${keys('E',5)}${tr`Less`}</button><button data-act="before-more" class="${more?'active':''}" aria-pressed="${more}" tabindex="-1" ${more?'hidden':''}>${keys('E',5)}${tr`More`}</button><button class="crumb" data-act="back" tabindex="-1"><i>${legend.back}</i>${tr`Back`}</button></div>`
// The last show of a horse is said before the ride in one line, web/career/last.
const lastOne=()=>{const c=app.disk.career,t=app.course.entry&&c?.state?.visit?.live?beforeLine(c):'';return t?`<p>${t.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</p>`:''}
export function before(){
 const c=app.course,pic=scenery(c),town=townOf(c)
 // An arena that is built already stands there with the page. No still between.
 const there=standsBuilt()&&!low(),horse=entryName(c,app.horse),own=seenAt('before',pic,horse),gate=own??gateOf(pic)
 ui.innerHTML=`<div class="cover stage before${there?' alive':''}"><img class="ground" alt="" style="--hx:${gate?.5:horseAt(pic)}" src="${gate??`./venues/${pic}.webp`}"><div id="boards" aria-hidden="true"></div><header><div><h1${town.length>11?' class="long"':''} style="--len:${Math.max(...town.split(/[ -]/).map(w=>w.length))}">${town}</h1><p>${under()}</p>${lastOne()}${roaming(c)?`<p class="rule">${wildRule(c)}</p>`:''}</div><dl>${facts().map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></header>${c.entry&&app.disk.career?.state?.visit?.live?`<div class="word">${career.word()}</div>`:`<div class="word">${task()}</div>`}<footer class="bar">${foot()}</footer></div>`
 announce(town+'. '+under())
 // The first time here the place has the picture to itself for some seconds.
 if(!low()){expect(c);ask();if(!there)approach(c,ui.querySelector<HTMLElement>('.before'))}
 // As soon as the crane stands there, before the line has been drawn, this place has its picture.
 const mine=++seen,stands=()=>alive()&&!arriving(),look=()=>{if(mine!==seen||!ui.querySelector('.before'))return;if(stands())takeSoon('before',pic,horse,0,stands);else setTimeout(look,60)}
 if(!own)look()
}
const redo=(act?:string)=>{const f=ui.querySelector('.before>.bar');if(!f)return;f.innerHTML=foot();(act?f.querySelector<HTMLElement>(`[data-act="${act}"]`):f.querySelector<HTMLElement>('.actions button'))?.focus({preventScroll:true})}
// RIDE. The arena may still be on its way; the page waits for it.
function ride(walkIn:number){
 more=false
 arrive(app.course,()=>{
  if(app.screen!=='brief')return
  const up=hold(),cover=ui.querySelector<HTMLElement>('.before')
  app.rideStart=walkIn
  if(app.course.entry)career.act(walkIn?'c-warm':'c-ride');else begin()
  if((app.screen as string)!=='riding')return
  // The great classes begin in the lane behind the gate, see web/show/entrance.ts, and there
  // the card says who comes in. In all others the page before the ride has said it.
  const lane=walksOut()&&!low(),card=document.getElementById('card');if(card&&!lane)card.hidden=true
  if(!up.still)dark()
  // A slow machine and whoever wants no movement get a cut.
  if(low()||app.cfg.reduced||matchMedia('(prefers-reduced-motion:reduce)').matches){app.opening=false;up.line?.dispose();return}
  // Until the lane has been drawn the crane keeps the picture, and nothing stands on it.
  if(lane){up.line?.dispose();stay(up);air('alone')}else{fly(up);document.getElementById('hud')?.classList.add('coming')}
  // The letters leave the picture while the camera sets off. A page that still stood on its
  // photograph leaves that behind, see curtain.ts.
  if(cover){cover.classList.add('leaving');cover.querySelectorAll('.ground').forEach(e=>e.remove());cover.inert=true;cover.querySelectorAll('[data-act]').forEach(b=>b.removeAttribute('data-act'));document.body.append(cover);setTimeout(()=>cover.remove(),240)}
 })
}
export const fresh=()=>{more=false}
// The round of the leader or of a horse that was yours has been found meanwhile: it is one of the choices now.
export const again=()=>{if(ui.querySelector('.before')&&(!ui.querySelector('[data-act=watch-lead]')||!ui.querySelector('[data-act=watch-old]')))redo((document.activeElement as HTMLElement)?.dataset?.act)}
on('before-ride',()=>ride(0))
on('before-walkin',()=>ride(1))
on('before-more',()=>{more=true;redo()})
on('before-less',()=>{more=false;redo()})
// The way back leads from the second row to the first before it leaves the page.
onScreen('brief',{back:()=>{if(!more||!ui.querySelector('.before'))return false;more=false;redo();return true}})
on('before-way',()=>{app.wide=!app.wide;relay();redo('before-way')})
on('before-ghost',()=>{app.withGhost=!app.withGhost;redo('before-ghost')})
// The whole of it, also for the first round of a career.
on('before-list',()=>career.act('c-list'))
