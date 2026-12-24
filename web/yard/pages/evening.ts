// The evening at a show, before the next day of it. The picture is the box with
// one lamp. Beside it stand the name, four legs and what there is time for.
//   data-act="yard-evening"   opens it, from any page, and goes back to that page
//   eveningDue(c)             whether there is one (web/yard/evening.ts)
import './evening.css'
import {tr} from '../../../content/text'
import {evening as words,legName} from '../../../content/yard/evening'
import {on} from '../../app/actions'
import {low,persist,quality} from '../../app/apply'
import {page} from '../../app/flow'
import {input} from '../../app/input'
import {gaps} from '../../app/loop'
import {canDraw,discardDraw} from '../../app/preview'
import {onScreen,screenOf} from '../../app/screens'
import {app,canvas} from '../../app/state'
import {days} from '../../contest'
import {land,take} from '../../focus'
import {firstView} from '../../present'
import {announce,legend,ui} from '../../ui'
import {rumble} from '../../haptics'
import {input as handOf,type Input} from '../barn/input'
import {ears,type Ears} from '../barn/sound'
import {stage,type Stage} from '../barn/stage'
import {loadThings,restThings} from '../barn/things'
import {energyOf} from '../effect'
import {cared,cares,eveOf,eveningDue,finds,findOf,habitOf,minutes,nearness,sensible,type Care,type Evening,type Find} from '../evening'
import {didOnce,isNew} from '../known'
import type {Life} from '../life'
import {keep,lifeOf} from '../record'
import {dusk,type Dusk} from './dusk'
import {bodyIn,dressed,moodOf,type Stall} from './stalls'

let e:Evening|undefined,l:Life,find:Find='well',leg=0,from='career',felt=[false,false,false,false],chosen:Care|undefined
let set:Stage|undefined,play:Dusk|undefined,hands:Input|undefined,hear:Ears|undefined,turn=0,running=false,showing=false,steer:typeof input.steerCam|undefined,acts:typeof input.action|undefined,timers:number[]=[]
const later=(ms:number,f:()=>void)=>{const t=turn;timers.push(window.setTimeout(()=>{if(t===turn&&app.screen==='yard-evening')f()},ms))}
const q=<T extends HTMLElement=HTMLElement>(k:string)=>ui.querySelector<T>('.evening '+k)
// The horses are fed at eight, and at twenty to nine somebody goes round.
const starts=20*60+40,clock=(m:number)=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
const known=()=>felt.every(Boolean)||find==='leg'&&felt[leg]

// --- Coming and going -------------------------------------------------------------
function open(){
 const c=app.disk?.career,due=c&&eveningDue(c);if(!c?.state||!due)return
 guard();down();if(app.screen!=='yard-evening')from=screenOf(app.screen)?.open?app.screen:'career'
 e=due;l=lifeOf(c.state,e.h,e.at);const old=eveOf(l,e);[find,leg]=old?[finds[old[2]],old[3]]:findOf(l,e.at,e.day,{rounds:e.rounds,down:e.down,energy:energyOf(l,e.at)})
 felt=[false,false,false,false];chosen=undefined;page('yard-evening','evening-out');quality(true)
 const mine=++turn;document.body.classList.add('in-evening');canvas.classList.add('away')
 app.audio.clear();hear=ears(app.audio,()=>app.cfg.horseMix);hands=handOf(canvas,()=>!!hands?.hand.down);steer??=input.steerCam;acts??=input.action
 input.steerCam=(x,y)=>{if(!hands)return;const h=hands.hand;h.on=true;h.x=Math.max(-1,Math.min(1,h.x+x*.5));h.y=Math.max(-1,Math.min(1,h.y-y*.5))}
 render();later(60,()=>void build(mine))
}
async function build(mine:number){
 const models=app.view?.models();if(!models)return
 try{
  const v=app.view,rich=app.cfg.quality===3||app.cfg.quality!==1&&!v.software,[s]=await Promise.all([stage(v.r,models,app.idle,{low:low(),rich,software:v.software}),loadThings()])
  if(mine!==turn){s.dispose();return}
  const mood=moodOf(l,e!.at),stall={seed:app.disk.career!.state!.seed,horse:e!.h} as Stall
  set=s;play=dusk(s,models.light??models.full,{horse:{look:dressed(e!.h,e!.at),who:{seed:mood.seed,lively:mood.lively*(find==='hot'?1:.6)},body:bodyIn(stall,true)},find,leg,habit:habitOf(l),near:nearness(l),few:low(),page:()=>(q('section')?.offsetWidth??0)/innerWidth,felt:touched,
   hears:k=>{if(k==='thud')hear?.thud(.8,0);else hear?.play('blow',.5,.1,.9)}})
  await s.ready().catch(()=>{});if(mine===turn)running=true;app.lastView=0
 }catch(error){console.error(error);if(mine===turn)note(words.failed())}
}
function down(){
 turn++;for(const t of timers.splice(0))clearTimeout(t)
 play?.dispose();play=undefined;if(set){set.dispose();set=undefined;restThings()}hands?.dispose();hands=undefined;hear?.dispose();hear=undefined;running=showing=false
 if(steer){input.steerCam=steer;steer=undefined}if(acts){input.action=acts;acts=undefined}
 document.body.classList.remove('in-evening');canvas.classList.remove('away');app.menuDirty=true;app.lastView=0
}
let guarded=false
function guard(){if(guarded)return;guarded=true;new MutationObserver(()=>{if(app.screen!=='yard-evening'&&document.body.classList.contains('in-evening'))down()}).observe(ui,{childList:true})}

// --- What stands beside the picture --------------------------------------------------
// Tomorrow as the ride will read it, for each thing that could be done.
function tomorrow(care:Care){
 const then=cared(l,e!.at,e!.day,find,leg,care,true),h=keep({seed:app.disk.career!.state!.seed},{...e!.h},then,e!.at)
 return {energy:energyOf(then,e!.at),supple:h.record!.training.suppleness}
}
const row=(name:string,small:string,n:{energy:number,supple:number},act='')=>{const cells=`<b>${name}${small?` <small>${small}</small>`:''}</b><span>${n.energy}</span><span>${n.supple}</span>`;return act?`<button class="row" data-act="${act}">${cells}</button>`:`<div class="row">${cells}</div>`}
const hint=()=>isNew('evening')?words.hint[input.device==='pad'?'pad':input.device==='touch'?'touch':app.byHand?'keys':'mouse']():''
function render(){
 ui.innerHTML=`<div class="evening"><section><h2>${e!.h.name}</h2><p class="when">${words.head(days[e!.day],clock(starts))}</p><dl class="legs">${[1,3,0,2].map(k=>`<div data-leg="${k}"><dt>${legName(k)}</dt><dd></dd></div>`).join('')}</dl><p class="found" role="status">${hint()}</p><div class="picks"><button class="row" data-act="eve-legs" data-first><b>${words.all()}</b></button></div></section><footer><button class="crumb" data-act="back"><i>${legend.back}</i>${tr`Back`}</button></footer></div>`
 announce([e!.h.name,words.head(days[e!.day],clock(starts))].join('. '));if(app.byHand)land('yard-evening')
}
function note(t:string){const p=q('.found');if(p){p.textContent=t;announce(t)}}
function touched(k:number){
 if(felt[k]||chosen)return
 felt[k]=true;const warm=find==='leg'&&k===leg,d=q(`[data-leg="${k}"]`);if(d){d.classList.toggle('warm',warm);d.lastElementChild!.textContent=warm?words.warm():words.cold()}
 const g=navigator.getGamepads?.().find(p=>p?.connected);if(warm&&g)rumble(g.index,'land',app.cfg.rumble)
 if(known())offer()
}
function offer(){
 if(chosen||q('[data-act^="eve-do-"]'))return
 didOnce('evening');note(words.found[find]())
 const box=q('.picks')!,held=app.byHand||box.contains(document.activeElement)
 box.innerHTML=`<div class="cols"><b>${tr`${days[e!.next]}`}</b><span>${words.energy()}</span><span>${words.supple()}</span></div>`+cares.map(k=>row(words.care[k](),words.minutes(minutes[k]),tomorrow(k),'eve-do-'+k)).join('')
 if(held)take(box.querySelector<HTMLElement>('button')!,false)
}
// One thing is done. A cut, and it is later.
function done(care:Care){
 if(!e||chosen||!known())return
 chosen=care;const c=app.disk.career!,n=tomorrow(care);l=cared(l,e.at,e.day,find,leg,care,true);keep(c.state!,e.h,l,e.at);persist()
 const good=care===sensible(find)||find==='well'&&care==='walk',cut=()=>{
  play?.after(care,good);const w=q('.when');if(w)w.textContent=words.head(days[e!.day],clock(starts+Math.max(5,minutes[care])))
  q('.legs')?.remove();q('.found')?.remove();const box=q('.picks');if(box)box.innerHTML=`<div class="cols"><b>${tr`${days[e!.next]}`}</b><span>${words.energy()}</span><span>${words.supple()}</span></div>`+row(words.care[care](),'',n)
  canvas.classList.remove('away');app.lastView=0;take(q('footer button')!,false)
 }
 if(play&&showing){canvas.classList.add('away');later(240,cut)}else cut()
}
onScreen('yard-evening',{open,frame(t,dt){
 if(!play||!set||!running)return
 const software=app.view.software,none={x:0,y:0,on:false,down:false};hands?.step(dt)
 if(showing){
  // Whoever reaches for a leg does not have to wait for the greeting.
  if(hands?.hand.down)play.begin()
  play.step(dt,hands?.hand??none,innerWidth,innerHeight,app.cfg.reduced);hear?.bed('wind',.35);hear?.bed('chew',find==='well'&&play.state.phase!=='after'?.35:0)
 }else if(!app.pendingDraw){play.step(1e-3,none,innerWidth,innerHeight,app.cfg.reduced);play.draw(innerWidth,innerHeight,true);app.pendingDraw=firstView(app.view.r);return}
 if(!showing){if(!canDraw())return;discardDraw();showing=true;canvas.classList.remove('away');app.lastView=0}
 if(t-app.lastView<(software?40:gaps[app.cfg.fps]-1.5)||!canDraw())return
 discardDraw();play.draw(innerWidth,innerHeight);app.lastView=t
 if(software)app.pendingDraw=firstView(app.view.r)
}})
onScreen('evening-out',{open(){const back=screenOf(from);down();if(back?.open&&from!=='yard-evening')back.open();else screenOf('career')!.open!()}})
on('yard-evening',open)
on('eve-legs',()=>{if(play)play.all();else [3,2,1,0].forEach(k=>touched(k))})
on('eve-do-*',(_,a)=>done(a.slice(7) as Care))
addEventListener('resize',()=>{if(app.screen==='yard-evening')app.lastView=0})
export const peekEvening=()=>({play,set,showing,running,find,leg,felt,chosen,e,hands})
