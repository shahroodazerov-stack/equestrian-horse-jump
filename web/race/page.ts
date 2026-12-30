// The race on the screen: both ride at once, each in one half. One press of the leg is all that
// anybody needs: it takes a side, says that he is ready, and after the race asks for the next.
import {bothLanes,heights,type Lane} from '../../content/parallel'
import {Happens} from '../../content/ride-events'
import {stops} from '../../content/circuit'
import {tr} from '../../content/text'
import {on} from '../app/actions'
import {budget,prepareRide,quality} from '../app/apply'
import {action,page} from '../app/flow'
import {toast} from '../app/format'
import {goHome} from '../app/pages/home'
import {arrive} from '../app/pages/brief'
import {input} from '../app/input'
import {onScreen} from '../app/screens'
import {app} from '../app/state'
import {reins,rumble} from '../haptics'
import {Pulse,type Felt} from '../hands/pulse'
import {Impacts} from '../impacts'
import {presetAids} from '../interface/aids'
import type {Setup} from '../interface/duel'
import {puffOf} from '../horse/reactions'
import {PoseBuffer} from '../pose'
import {coreOf,ensureCore,hasCore} from '../riding-core'
import {empty,type RideEvent} from '../sim'
import {announce,btn,panel,ui} from '../ui'
import type {Run} from '../run'
import {lookOf} from '../wardrobe'
import {button} from '../glyph'
import {keyname} from '../controls'
import {Half,Learns,halfHtml} from './half'
import {Hands,Watch,deviceOf,legOf,seatFor,type Device} from './hands'
import {Race,champion,nextPlace,opens,placeOf,version,type Which} from './rules'
import './race.css'
type Phase='join'|'race'|'after'|'leaving'
// Each in the colour of the coat that he rides in, light enough for a black plate.
const colours=['#3f8cff','#ff4b3a','#2fb574']
const step=1/120,sides=[0,1] as const
let setup:Setup,which:Which,race:Race|undefined,halves:Half[]=[],hands:(Hands|undefined)[]=[undefined,undefined],learns:Learns[]=[]
let phase:Phase='join',paused=false,carry=0,wins=[0,0],ready=[false,false],since=0,choice:''|'tall'|'site'='',watch=new Watch(),said=0,ring=0
const poses=[new PoseBuffer(),new PoseBuffer()],ears=[new Impacts(),new Impacts()],pulses=[new Pulse(),new Pulse()]
const other=(i:Lane):Lane=>i?0:1,name=(i:number)=>setup.sides[i].name,metres=(cm:number)=>tr`${(cm/100).toFixed(2)} m`
export const raceOf=(q:Setup):Which=>({site:placeOf(q.race?.site??0),tall:heights.includes(q.race?.tall??0)?q.race!.tall:heights[1]})
export function startRace(q:Setup){
 setup=q;const [a,b]=q.sides;if(a.horse===b.horse)setup={...q,sides:[a,{...b,horse:(b.horse+1)%3}]}
 which=raceOf(q);wins=[0,0];learns=[new Learns(),new Learns()];hands=[undefined,undefined];watch=new Watch()
 raise('join')
}
// A new race. The ring stays as it is unless the place or the height is another one.
function fresh(){const o=opens(wins,which,raceOf(setup));wins=o.wins;which=o.which;if(o.fresh)choice=''}
function raise(next:Phase){
 fresh()
 const lanes=bothLanes(which.site,which.tall),course={...lanes,circuit:{...lanes.circuit!,mount:setup.sides[0].horse}},ticket=++ring
 const launch=()=>{
  if(ticket!==ring)return
  Object.assign(app,{lessonAt:-1,round:undefined,grandPrix:undefined,duel:undefined,clock:undefined,rehearsal:false,course,horse:setup.sides[0].horse,ghost:undefined,ghostPose:undefined,outcome:undefined,cam:0,opening:false})
  page('race');quality();prepareRide(course,app.horse);app.view.together(setup.sides[1].horse)
  race=new Race(coreOf(version),which,[setup.sides[0].horse,setup.sides[1].horse],[presetAids[setup.sides[0].help],presetAids[setup.sides[1].help]],app.view.things)
  ui.innerHTML=`<div class="hud race" id="race" style="--mine:${colours[setup.sides[0].horse]};--his:${colours[setup.sides[1].horse]}">${sides.map(halfHtml).join('')}<div class="middle" aria-hidden="true"><i></i><i></i></div></div>`
  halves=sides.map(i=>new Half(ui.querySelector('#race')!,i,race!.riders[i],()=>hands[i],learns[i],name(i),lookOf(setup.sides[i].horse).horse.name,wins[i]))
  sides.forEach(i=>{poses[i].reset();ears[i].clear();pulses[i].clear(version);hands[i]?.input.clear();hands[i]?.forget()})
  phase=next;paused=false;carry=0;ready=[false,false];choice='';said=0;since=performance.now();app.lastView=0;budget.skip()
  if(next==='race')race.count();words()
 }
 arrive(course,()=>{
  if(ticket!==ring)return
  if(!hasCore(version)){void ensureCore(version).then(launch,()=>{if(ticket===ring)toast(tr`Unable to load ${stops[which.site].city}. Check the connection and try again.`)});return}
  launch()
 })
}
// --- Who rides ------------------------------------------------------------------
function sit(d:Device){
 const i=seatFor(d,hands.map(h=>h?.device));if(i===undefined)return
 hands[i]=new Hands(d,app.cfg,()=>race?.riders[i],a=>pause(a==='lost'?tr`Controller disconnected.`:''))
 app.audio.touch('press');announce(tr`${name(i)} is ready`)
 if(hands[0]&&hands[1]){phase='race';race!.count()}
 words()
}
const cap=(d:'letters'|'arrows')=>`<kbd>${keyname(legOf(d))}</kbd>`
const pads=()=>[...navigator.getGamepads?.()??[]].filter(g=>!!g?.connected) as Gamepad[]
function words(){
 if(phase!=='join')return
 for(const i of sides){
  if(hands[i]){halves[i].big(tr`Ready`);continue}
  // One key is enough to read, the nearer one where both would do.
  const free=(i?['arrows','letters'] as const:['letters','arrows'] as const).filter(d=>seatFor(d,hands.map(h=>h?.device))===i).slice(0,1),pad=pads().find(g=>!hands.some(h=>h?.device===g.index))
  halves[i].big([...free.map(cap),...pad?[button(pad.id,0)]:[]].join(`<small>${tr`or`}</small>`),tr`Press to ride`)
 }
}
// --- The ride -------------------------------------------------------------------
const feel=(i:Lane,f:Felt|undefined)=>{const h=hands[i];if(f&&h)rumble(h.motor,f.kind,app.cfg.rumble,f.hands,f.much)}
function heard(i:Lane,e:RideEvent,run:Run){
 const s=run.s,c=run.course,{land}=app.view
 if(e.type===Happens.Step)land.step(e.u,e.v,s[3],e.tick,e.limb,e.value,e.impression)
 ears[i].event(e,c,s,setup.sides[i].horse);feel(i,pulses[i].event(e,s,true,false));halves[i].hear(e)
 if(e.type===Happens.Finish&&!race!.riders[other(i)].home)app.audio.signal(e,app.course,s)
}
function advance(dt:number){
 const r=race!;carry+=dt/step
 while(carry>=1){
  const now=performance.now()-(carry-1)*1000*step,before=r.left,sent=r.going
  for(const i of sides)if(carry<2)poses[i].previous.set(r.riders[i].run.s)
  const aids=sides.map(i=>hands[i]&&r.going?hands[i]!.input.read(0,now):empty()) as [ReturnType<typeof empty>,ReturnType<typeof empty>]
  r.step(aids,heard)
  for(const i of sides){const {run}=r.riders[i];ears[i].step(run.course,run.s,run.rails);if(!r.riders[i].over)feel(i,pulses[i].step(run.s))}
  if(r.left&&r.left!==said){said=r.left;app.audio.note(392,.05,.12)}
  if(!sent&&r.going){app.audio.ring();for(const h of hands)h?.forget()}
  else if(before&&r.counting)halves.forEach(h=>h.big(String(r.left)))
  if(r.over&&phase==='race')decided()
  carry--
 }
 for(const i of sides){const q=r.riders[i],h=hands[i];if(h)reins(h.motor,r.going&&!q.over?pulses[i].reins(q.run.s):undefined,app.cfg.rumble)}
}
function decided(){
 phase='after';since=performance.now();const w=race!.winner;if(w>=0)wins[w]++
 for(const h of hands)h?.forget();for(const h of halves)h.quiet()
 announce(w<0?tr`Level`:tr`${name(w)} wins`)
}
function after(now:number){
 const r=race!,w=r.winner,all=champion(wins),t=now-since
 for(const i of sides){
  const q=r.riders[i],mine=w===i
  halves[i].wins(wins[i],mine)
  const head=w<0?tr`Level`:mine?all!==undefined?tr`Champion`:tr`Winner`:q.home!==undefined?tr`+${r.by!.toFixed(2)} s`:tr`Not home`
  if(t<1500){halves[i].big(head,'');continue}
  const h=hands[i]!,loser=w>=0&&!mine&&all===undefined,pick=(k:'tall'|'site',text:string,side:'left'|'right')=>`<em${choice===k?' class="on"':''}>${h.mark(side)}${text}</em>`
  const higher=heights.find(x=>x>which.tall)
  // Who has lost chooses: the bars higher, or another city.
  const more=loser?`<span class="picks">${higher?pick('tall',metres(higher),'left'):''}${pick('site',stops[nextPlace(which.site)].city,'right')}</span>`:''
  halves[i].big(head,(ready[i]?tr`Ready`:h.mark('jump')+(all!==undefined?tr`New match`:tr`Ride again`))+more)
  const yes=h.yes,side=h.side
  if(loser&&side){const k=side<0?'tall':'site';if(k!=='tall'||higher)choice=choice===k?'':k}
  if(yes)ready[i]=true
 }
 if(ready[0]&&ready[1]){ready=[false,false];again()}
}
function again(){
 phase='leaving'
 fresh()
 if(choice==='tall')which={...which,tall:heights.find(x=>x>which.tall)!}
 if(choice==='site')which={...which,site:nextPlace(which.site)}
 raise('race')
}
function sounds(){
 const {audio}=app,all=audio.impacts
 sides.forEach(i=>{
  const ear=ears[i];ear.blows(race!.riders[i].run.s,puffOf(app.view.actor))
  // Each is heard on his own side.
  for(const h of ear.hits.splice(0))all.hits.push({...h,pan:Math.max(-1,Math.min(1,h.pan*.35+(i?.6:-.6))),level:h.level*.8})
  all.answers.list.push(...ear.answers.list.splice(0))
 })
 audio.flush(race!.riders[0].run.s[0],app.course);audio.loop(false,race!.riders[race!.done(0)>race!.done(1)?0:1].run.s,false,app.course)
}
function frame(now:number,dt:number){
 const r=race;if(!r||paused)return
 for(const h of hands)h?.poll(Math.min(dt,.09))
 if(phase==='join')for(const n of watch.look())sit(n)
 if(app.lastView&&dt>3&&phase==='race'&&r.going){pause(tr`Display interrupted. The clock is stopped.`);return}
 // The first pictures of a new place can take long. That must not eat the count.
 if(app.lastView)advance(Math.min(dt,r.going?3:.1))
 if(race!==r||paused)return
 if(app.cfg.quality===0&&app.lastView){
  const next=budget.frame(now,app.cfg.fps===2||app.cfg.fps===3,r.riders.some(q=>q.run.s[19]>=0),app.view.card);if(next){app.view.land.load(next.level);if(Math.abs(app.view.scale-next.scale)>.001)app.view.resize(next.scale)}
 }
 const show=(i:Lane)=>{const {run}=r.riders[i];return {run,s:poses[i].sample(run.s,carry),line:!r.riders[i].over&&setup.sides[i].help!=='expert',cam:app.cam}}
 app.view.drawTwo([show(0),show(1)],dt)
 for(const h of halves)h.frame(r.clock,r.going)
 if(phase==='race'&&r.going)halves.forEach((h,i)=>{const home=r.riders[i].home;h.big(r.clock<.9?tr`Go`:'',home===undefined||r.over?'':seconds(home))})
 else if(phase==='after')after(now)
 // Who is ahead, for both and for everybody who looks on: two marks that climb the line between them.
 ui.querySelectorAll<HTMLElement>('#race .middle i').forEach((e,i)=>{e.style.bottom=(100*r.done(i as Lane)).toFixed(2)+'%'})
 sounds();app.lastView=now
}
const seconds=(t:number)=>tr`Home in ${t.toFixed(2)}`
// --- Stopping -------------------------------------------------------------------
function pause(reason=''){
 if(!race||paused||app.screen!=='race')return
 paused=true;input.answered();app.audio.clear();for(const h of hands)h?.input.clear()
 const box=document.createElement('div');box.id='race-pause';ui.append(box)
 box.innerHTML=`<div class="held"><h1>${tr`Paused`}</h1>${reason?`<p>${reason}</p>`:''}<div class="actions">${btn('race-on',tr`Continue`,'primary')}${btn('race-new',tr`Start again`)}${btn('duel',tr`Change riders`)}${btn('race-out',tr`Main menu`)}</div></div>`
 box.querySelector<HTMLElement>('[data-act="race-on"]')?.focus()
}
function goOn(){document.getElementById('race-pause')?.remove();paused=false;carry=0;app.lastView=0;budget.skip()
 // Whose controller is gone may take up another one.
 for(const i of sides){const d=hands[i]?.device;if(typeof d==='number'&&!pads().some(g=>g.index===d)){hands[i]=undefined;if(phase==='race'||phase==='after')raise('join');return}}
}
const leave=()=>{ring++;race=undefined;app.view.alone()}
on('race-on',()=>goOn())
on('race-new',()=>raise(hands[0]&&hands[1]?'race':'join'))
on('race-out',()=>{leave();goHome()})
onScreen('race',{
 frame,
 rides:()=>!paused,
 key(e,down){
  if(paused||!race)return false
  if(e.code==='Escape'){if(down&&!e.repeat)pause();return true}
  if(phase==='after'&&down&&e.code==='Enter'&&!e.repeat&&performance.now()-since>1500){again();return true}
  const d=deviceOf(e.code);if(!d)return false
  if(phase==='join'&&down&&!e.repeat&&e.code===legOf(d)&&!hands.some(h=>h?.device===d)){sit(d);return true}
  if(!e.repeat)for(const h of hands)h?.key(e.code,down,e.timeStamp)
  return true
 },
 back(){if(paused)goOn();else pause();return true},
 away(){if(phase==='race')pause(tr`The clock is stopped.`)}
})
