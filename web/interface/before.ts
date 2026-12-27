// The page before a ride. The arena itself is the page, see before-scene.ts. In it your pair and
// the one to beat stand face to face, with the course between them and the figure one rides
// against below it. RIDE is not another page but the way down from the crane, at whose end the
// player has the reins.
import {say,tr} from '../../content/text'
import {test} from '../../content/tests'
import {suggested,type Course} from '../../content/courses'
import * as K from '../career'
import {old,ready} from '../career/watch/watch'
import {programs} from '../competition'
import {personal} from '../field'
import {button} from '../glyph'
import {twoRounds} from '../show'
import {everWet,conditionsOf} from '../light/conditions'
import {announce,btn,legend,ui} from '../ui'
import {on} from '../app/actions'
import {onScreen} from '../app/screens'
import {entrant,entryName,mountOf,roaming,scenery,tall,teamFlag,titleOf,townOf} from '../app/format'
import {input} from '../app/input'
import {hourOf,hours} from '../../content/circuit'
import {times} from './times'
import {arrive} from '../app/pages/brief'
import {career} from '../app/pages/career'
import {begin} from '../app/ride/ride'
import {low} from '../app/apply'
import {app} from '../app/state'
import {horseAt} from './pictures'
import {allowed,minutes,parts,rider,seconds,surname} from './names'
import {planHtml} from './course-plan'
import {fieldOf,worn,type Field} from './opposite'
import {colourBeside,colourOf,teamStyle} from './team'
import {looksOf} from '../show/honour/company'
import {recordOf} from './records'
import {wildFacts,wildRule} from './wild-page'
import {dayRidden} from './today-page'
import {chooses} from './tack'
import {task} from './ladder-page'
import {neverAtShow} from './first-class'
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
let more=false,seen=0,of=''
const line=(faults:number,time:number,country:boolean)=>`${faults} / ${country?minutes(time):seconds(time)}`
// Your best round here, out of the save: ten thousand for each fault and the time.
function mine(c:Course){
 const all=Object.entries(app.disk.best).filter(([k])=>k===c.id||k.startsWith(c.id+'-')||k.startsWith(c.id+'w-')||k.startsWith(c.id+'m')).map(([,v])=>v)
 if(!all.length)return
 const v=Math.min(...all);if(c.mode===1)return (-v).toFixed(2)+'%'
 const f=Math.floor(v/10000);return line(f,v-f*10000,c.mode===2)
}
// The figure that the page is about, large and in the middle: the one to beat, or as long as nobody
// has one, how many are clear, your own best or the record of the arena.
function goal(c:Course,f:Field):[string,string]|undefined{
 const country=c.mode===2,best=f.him?.best;if(best)return [tr`To beat`,line(best.faults,best.time,country)]
 if(roaming(c))return wildFacts(c)[0]
 if(f.clear)return [tr`No faults so far`,String(f.clear)]
 const own=mine(c);if(own)return [tr`Your best`,own]
 if(c.circuit&&!twoRounds(c)&&!app.grandPrix&&!everWet(conditionsOf(c))){const r=recordOf(c);if(r)return [tr`Record, ${rider(r.name)}`,line(0,r.time,false)]}
}
// Somebody who has never ridden at a show reads who, where and how high, and then he rides. All the rest is
// one press further, under More, but for the assists: they are his first question.
const newcomer=()=>neverAtShow(app.disk)
// The course in figures, each with what it is counted in.
function facts(c:Course):[string,string][]{
 if(c.mode===1)return [[String(test(c.id).length),tr`movements`]]
 const n=c.g.filter(g=>g.k&&!g.alt).length,out:[string,string][]=[[tall(c),tr`metres`],[String(n),n===1?tr`fence`:tr`fences`]]
 if(!newcomer())out.push(c.len>=1500?[(c.len/1000).toFixed(1),tr`kilometres`]:[String(Math.round(c.len)),tr`metres long`])
 if(c.limit)out.push([allowed(c).replace(/ s$/,''),c.mode===2?tr`minutes`:tr`seconds`])
 return out
}
function under(f:Field){
 const c=app.course,name=titleOf(c).replace(/,? \d\.\d\d m$/,''),round=app.round?tr`${say(programs.find(a=>a.id===app.round!.id)!.name)}, round ${app.round.stage+1}`:name===townOf(c)?tr`Cross-country`:name
 return round+(!newcomer()&&f.ridden&&f.ridden[1]>1?'. '+(f.ridden[0]?tr`${f.ridden[0]} of ${f.ridden[1]} have ridden`:tr`First of ${f.ridden[1]} to go`):'')
}
// Flag, horse and the place in the world stand under the name, on the side where it stands.
const world=(n?:number)=>n&&!newcomer()?`<span>${tr`World`} ${n}</span>`:''
function pairHtml(kind:'me'|'him',tag:string,name:string,team:string,horse:string,rank?:number,colour?:string,clear=false){
 const {first,family}=parts(name)
 return `<div class="${kind}"${colour?` style="${teamStyle(colour)}"`:''}>${tag?`<i class="team${clear?' clear':''}">${tag}</i>`:''}<h2>${first?`<small>${first}</small>`:''}<b style="--len:${Math.max(7,family.length)}">${surname(name)}</b></h2><p>${teamFlag(team)}<b>${horse}</b>${world(rank)}</p></div>`
}
function pairs(c:Course,f:Field){
 const me=entrant(),life=app.disk.career,own=colourOf(mountOf(c,app.horse)),g=goal(c,f),him=f.him
 return `<div class="pairs">${pairHtml('me',f.ridden||him?tr`You ride next`:'',me.name,me.team,entryName(c,app.horse),c.entry&&life?.state?K.placeOf(life):0,own)}${g?`<div class="goal"><small>${g[0]}</small><b>${g[1].replace(' / ','<i>/</i>')}</b></div>`:'<div></div>'}${him?pairHtml('him',him.tag,him.who.name,him.who.team,him.who.horse,him.world,colourBeside(looksOf(him.who,worn(),c.entry?.rider),own),him.tag===tr`Clear`):'<div></div>'}</div>`
}
type Choice=[act:string,name:string,state?:string]
function choices():[Choice[],Choice[]]{
 const c=app.course,d=c.mode===1,xc=c.mode===2,list=!!(c.entry||app.round),sheet=c.entry?'before-list':'draw'
 const horse:Choice[]=c.entry||app.round&&app.round.stage||dayRidden(c)?[]:[[c.circuit&&!app.round?'circuit':'pair',tr`Horse`]]
 const life=c.entry?app.disk.career:undefined,y=life?.state,seen=life&&(y!.log.length||y!.visit?.live?.me.length)?ready(life):undefined,mine=life&&old(life),aids:Choice=['aids',tr`Assists`]
 // At the first show the horse and the tack are given, and all of it can be changed on the second page.
 const plain=newcomer(),tack:Choice[]=chooses(c)?[['tack',tr`Equipment`]]:[]
 // A free ride can be at any time of the day.
 const time:Choice[]=app.briefFrom==='circuit'&&c.circuit&&!app.round&&!app.grandPrix&&hours(c.circuit.site).length>1?[['before-time',tr`Time of day`,times[hourOf(c.circuit)]]]:[]
 const walk:Choice=d?['guide',tr`The test`]:['walk',tr`Walk the course`]
 // Whoever has to be beaten can be watched, and so can a horse that was yours, and that stands beside the ride.
 const first:Choice[]=[...(seen?[['watch-lead',seen.text] as Choice]:[]),...(mine?[['watch-old',mine.text] as Choice]:[]),...(mine?[]:[walk]),...(plain?[]:horse),...(list&&!horse.length&&!plain?[[sheet,tr`Start list`] as Choice]:[]),...(plain?[]:[...tack,...time]),...(seen?[]:[aids])]
 const rest:Choice[]=[...(mine?[walk]:[]),...(plain?[...horse,...tack,...time]:[]),...(seen?[aids]:[]),...(list&&(horse.length||plain)?[[sheet,tr`Start list`] as Choice]:[]),...(d?[]:[['guide',tr`Course guide`] as Choice]),
  ...(xc&&c.g.some(g=>g.alt)?[['before-way',tr`Route`,app.wide?longer(c)>1?tr`Wide, ${longer(c)} s longer`:tr`Wide`:tr`Direct`] as Choice]:[]),...(d||xc?[]:[['design',tr`Plan the turns`] as Choice]),
  ...(app.rehearsal&&xc&&personal(app.disk,c)?[['before-ghost',tr`Best ride`,app.withGhost?tr`On`:tr`Off`] as Choice]:[]),...(d||xc?[]:[['before-walkin',tr`Walk in`] as Choice]),['controls',tr`Controls`]]
 return [first.slice(0,room),[...first.slice(room),...rest]]
}
const one=([act,name,state]:Choice)=>btn(act,`${name}${state?`<small>${state}</small>`:''}`,'secondary')
const keys=(k:string,pad:number)=>`<i class="k">${k?`<kbd>${k}</kbd>`:''}</i><i class="p">${button(input.pad,pad)}</i>`
const rows=()=>{const [first,rest]=choices();return more?rest.map(one).join(''):btn('before-ride',tr`Ride`,'primary')+first.map(one).join('')}
const foot=()=>`<div class="actions">${rows()}</div><div class="legend prompts tabs" data-main>${newcomer()?'':`<button data-act="enter" tabindex="-1">${keys(tr`Enter|key`,0)}${tr`Select`}</button>`}<button data-act="before-less" class="${more?'':'active'}" aria-pressed="${!more}" tabindex="-1" ${more?'':'hidden'}>${keys('E',5)}${tr`Less`}</button><button data-act="before-more" class="${more?'active':''}" aria-pressed="${more}" tabindex="-1" ${more?'hidden':''}>${keys('E',5)}${tr`More`}</button><button class="crumb" data-act="back" tabindex="-1"><i>${legend.back}</i>${tr`Back`}</button></div>`
// The last show of a horse is said before the ride in one line, web/career/last.
const lastOne=()=>{const c=app.disk.career,t=app.course.entry&&c?.state?.visit?.live?beforeLine(c):'';return t?`<p>${t.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</p>`:''}
export function before(){
 const c=app.course,pic=scenery(c),town=townOf(c),f=fieldOf(c),faced=c.mode===0||c.mode===3,him=f.him?.who
 // Another ride begins with the first row, where RIDE stands.
 if(of!==town+c.id){of=town+c.id;more=false}
 if(!more)room=Infinity
 // An arena that is built already stands there with the page. No still between.
 const there=standsBuilt()&&!low(),horse=entryName(c,app.horse)+(faced&&him?'/'+him.name:''),own=seenAt('before',pic,horse),gate=own??gateOf(pic)
 ui.innerHTML=`<div class="cover stage before${faced?' faced':''}${there?' alive':''}" style="${teamStyle(colourOf(mountOf(c,app.horse)))}"><img class="ground${own?' own':''}" alt="" style="--hx:${gate?.5:horseAt(pic)}" src="${gate??`./venues/${pic}.webp`}"><div id="boards" aria-hidden="true"></div>
 <header><div><h1${town.length>11?' class="long"':''}>${town}</h1><p>${under(f)}</p>${lastOne()}${roaming(c)?`<p class="rule">${wildRule(c)}</p>`:''}</div><dl>${facts(c).map(([n,unit])=>`<div><dd>${n}</dd><dt>${unit}</dt></div>`).join('')}</dl></header>
 <div class="mid">${faced?planHtml(c,app.planned||suggested(c,app.wide),app.wide):''}<div class="word">${newcomer()?'':c.entry&&app.disk.career?.state?.visit?.live?career.word():task()}</div></div>${pairs(c,f)}<footer class="bar">${foot()}</footer></div>`
 even();announce(town+'. '+under(f))
 // The first time here the place has the picture to itself for some seconds.
 if(!low()){expect(c);ask();if(!there)approach(c,ui.querySelector<HTMLElement>('.before'))}
 // As soon as the crane stands there, before the line has been drawn, this place has its picture.
 const mine=++seen,stands=()=>alive()&&!arriving(),look=()=>{if(mine!==seen||!ui.querySelector('.before'))return;if(stands())takeSoon('before',pic,horse,0,stands);else setTimeout(look,60)}
 if(!own)look()
}
// What finds no room in the first row stands under More. A row there that breaks does so in its middle, so
// that no button ever stands alone under the others. A phone has its buttons in rows anyway.
let room=Infinity
function even(){
 const box=ui.querySelector<HTMLElement>('.before .bar .actions');if(!box||innerWidth<700)return
 const all=[...box.children] as HTMLElement[],mid=(e:HTMLElement)=>e.offsetTop+e.offsetHeight/2,over=all.findIndex(e=>Math.abs(mid(e)-mid(all[0]))>8);if(over<0)return
 if(!more&&over>1){room=over-1;box.closest('.bar')!.innerHTML=foot();return}
 const gap=document.createElement('i');gap.className='turn';all[Math.ceil(all.length/2)].before(gap)
}
const redo=(act?:string)=>{const f=ui.querySelector('.before>.bar');if(!f)return;if(!more)room=Infinity;f.innerHTML=foot();even();(act?f.querySelector<HTMLElement>(`[data-act="${act}"]`):f.querySelector<HTMLElement>('.actions button'))?.focus({preventScroll:true})}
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
