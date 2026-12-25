// The evening at a show, before the next day of it. The picture is the page: the
// box with one lamp, the name and the time over it, what the hand has found on
// the leg itself, and three things in one row. Whichever you take, you see it
// done (deed.ts), and then what it is worth tomorrow.
//   data-act="yard-evening"   opens it, from any page, and goes back to that page
//   eveningDue(c)             whether there is one (web/yard/evening.ts)
import './evening.css'
import {tr} from '../../../content/text'
import {evening as words,legName} from '../../../content/yard/evening'
import {stock,type Horse} from '../../../content/wardrobe'
import {on} from '../../app/actions'
import {low,persist,quality} from '../../app/apply'
import {hallWords} from '../../../content/yard/hall'
import {eveOfParis} from '../hall/rules'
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
import {loadLeader} from '../barn/leader'
import {energyOf} from '../effect'
import {aheadOf,cared,cares,eveOf,eveningDue,finds,findOf,habitOf,met,minutes,nearness,takes,type Care,type Evening,type Find} from '../evening'
import {didOnce,isNew} from '../known'
import type {Life} from '../life'
import {keep,lifeOf} from '../record'
import {dusk,type Dusk} from './dusk'
import {bodyIn,dressed,moodOf,type Stall} from './stalls'

let e:Evening|undefined,l:Life,find:Find='well',leg=0,from='career',felt=[false,false,false,false],chosen:Care|undefined,ended=false,known_=false
let set:Stage|undefined,play:Dusk|undefined,hands:Input|undefined,hear:Ears|undefined,turn=0,running=false,showing=false,steer:typeof input.steerCam|undefined,acts:typeof input.action|undefined,timers:number[]=[]
const later=(ms:number,f:()=>void)=>{const t=turn;timers.push(window.setTimeout(()=>{if(t===turn&&app.screen==='yard-evening')f()},ms))}
const q=<T extends HTMLElement=HTMLElement>(k:string)=>ui.querySelector<T>('.evening '+k)
const top_=()=>ui.querySelector('.evening')!
// The horses are fed at eight, and at twenty to nine somebody goes round.
const starts=20*60+40,clock=(m:number)=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
const known=()=>felt.every(Boolean)||find==='leg'&&felt[leg]

// --- Coming and going -------------------------------------------------------------
function open(){
 const c=app.disk?.career,due=c&&eveningDue(c);if(!c?.state||!due)return
 guard();down();if(app.screen!=='yard-evening')from=screenOf(app.screen)?.open?app.screen:'career'
 e=due;l=lifeOf(c.state,e.h,e.at);const old=eveOf(l,e);[find,leg]=old?[finds[old[2]],old[3]]:findOf(l,e.at,e.day,{rounds:e.rounds,down:e.down,energy:energyOf(l,e.at)},aheadOf(e))
 felt=[false,false,false,false];chosen=undefined;ended=false;page('yard-evening','evening-out');quality(true)
 const mine=++turn;document.body.classList.add('in-evening');canvas.classList.add('away')
 app.audio.clear();hear=ears(app.audio,()=>app.cfg.horseMix);hands=handOf(canvas,()=>!!hands?.hand.down);steer??=input.steerCam;acts??=input.action
 input.steerCam=(x,y)=>{if(!hands)return;const h=hands.hand;h.on=true;h.x=Math.max(-1,Math.min(1,h.x+x*.5));h.y=Math.max(-1,Math.min(1,h.y-y*.5))}
 render();later(60,()=>void build(mine))
}
// Whoever looks over a door on the way of the evening walk. One sees a grey best at night.
const across=(own:Horse):Horse=>({...stock.horses[/dapple|steel|white|flea|cremello/.test(own.coat)?2:3],mane:'long',bonnet:'none'})
async function build(mine:number){
 const models=app.view?.models();if(!models)return
 try{
  const v=app.view,rich=app.cfg.quality===3||app.cfg.quality!==1&&!v.software,[s]=await Promise.all([stage(v.r,models,app.idle,{low:low(),rich,software:v.software}),loadThings(),...(low()?[]:[loadLeader().catch(()=>{})])])
  if(mine!==turn){s.dispose();return}
  const mood=moodOf(l,e!.at),stall={seed:app.disk.career!.state!.seed,horse:e!.h} as Stall
  set=s;play=dusk(s,models.light??models.full,{horse:{look:dressed(e!.h,e!.at),who:{seed:mood.seed,lively:mood.lively*(find==='hot'?1:.6)},body:bodyIn(stall,true)},find,leg,habit:habitOf(l),near:nearness(l),other:across(dressed(e!.h,e!.at)),few:low(),felt:touched,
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

// --- What stands on the picture ---------------------------------------------------------
// Tomorrow as the ride will read it, for each thing that could be done. What you
// have never done with this one is worth what it is worth with any horse.
function tomorrow(care:Care,guess=!met(l,care)){
 const then=cared(l,e!.at,e!.day,find,leg,care,true,guess,aheadOf(e!)),h=keep({seed:app.disk.career!.state!.seed},{...e!.h},then,e!.at)
 return {energy:energyOf(then,e!.at),supple:h.record!.training.suppleness}
}
type Two=ReturnType<typeof tomorrow>
export const two=(n:Two,was?:Two)=>`<span class="two">${([['energy',words.energy()],['supple',words.supple()]] as const).map(([k,name])=>`<span>${name} <i>${n[k]}</i>${was&&was[k]!==n[k]?` <em>${n[k]>was[k]?'+':'\u2212'}${Math.abs(n[k]-was[k])}</em>`:''}</span>`).join('')}</span>`
const hint=()=>isNew('evening')?words.hint[input.device==='pad'?'pad':input.device==='touch'?'touch':app.byHand?'keys':'mouse']():''
const back=()=>`<button class="crumb" data-act="back"><i>${legend.back}</i>${tr`Back`}</button>`
function render(){
 const [day,which]=words.class(days[e!.next],e!.to),when=words.head(days[e!.day],clock(starts))
 ui.innerHTML=`<div class="evening panel stage"><header><h1>${e!.h.name}</h1><p class="when">${when}</p></header><p class="next"><span>${day}</span> <b>${which}</b></p><div class="felt" aria-live="polite">${[1,3,0,2].map(k=>`<b data-leg="${k}" hidden></b>`).join('')}</div><footer><p class="found" role="status">${hint()}</p><div class="bar"><div class="actions"><button class="primary" data-act="eve-legs" data-first>${words.all()}</button></div><div class="legend">${back()}</div></div></footer></div>`
 announce([e!.h.name,when,day,which].join('. '));if(app.byHand)land('yard-evening')
}
const row=(html:string)=>{const box=q('.actions')!,held=app.byHand||box.contains(document.activeElement);box.innerHTML=html;const first=box.querySelector<HTMLElement>('button');if(first&&held)take(first,false);return first}
function note(t:string){const p=q('.found');if(p){p.textContent=t;announce(t)}}
function touched(k:number){
 if(felt[k]||chosen)return
 felt[k]=true;const warm=find==='leg'&&k===leg,d=q(`[data-leg="${k}"]`);if(d){d.hidden=false;d.classList.toggle('warm',warm);d.textContent=warm?words.warm():words.cold();d.setAttribute('aria-label',legName(k)+', '+d.textContent)}
 const g=navigator.getGamepads?.().find(p=>p?.connected);if(warm&&g)rumble(g.index,'land',app.cfg.rumble)
 if(known())offer()
}
// The word hangs on the leg, wherever the leg is in the picture.
function follow(){
 if(!play||chosen)return
 for(let k=0;k<4;k++)if(felt[k]){const d=q(`[data-leg="${k}"]`),[x,y]=play.where(k);if(d)d.style.transform=`translate(${Math.max(0,Math.min(innerWidth-d.offsetWidth*1.6,(x+1)/2*innerWidth)).toFixed(1)}px,${((1-y)/2*innerHeight).toFixed(1)}px)`}
}
// On the last evening in Paris the walk leads through the empty hall (pages/hall.ts). A
// machine that draws the least has the walk down the aisle, and so has one that could
// not load the hall.
let shut=false
const hallNow=()=>{const c=app.disk?.career;return !shut&&!low()&&(!app.view?.software||app.cfg.quality===3)&&!!c&&!!e?eveOfParis(c,e):undefined}
// What the page of the hall needs to know, and what it does here.
export const tonight={
 get now(){const h=hallNow();return e&&h&&known()&&!chosen?{e,l,find,...h,look:dressed(e.h,e.at),body:bodyIn({seed:app.disk.career!.state!.seed,horse:e.h} as Stall,true),mood:moodOf(l,e.at),from}:undefined},
 leave:down,
 // The walk is done, for tomorrow as any other walk.
 walked(){const was=tomorrow('walk',true),then=tomorrow('walk',false),old=met(l,'walk');l=cared(l,e!.at,e!.day,find,leg,'walk',true,false,aheadOf(e!));keep(app.disk.career!.state!,e!.h,l,e!.at);persist();return {life:l,then,was:old?undefined:was}},
 // It could not be loaded: the same evening once more, with the other walk.
 without(){shut=true;app.screen='career';open()}
}
function offer(){
 if(chosen||q('[data-act^="eve-do-"]'))return
 didOnce('evening');note(words.found[find]());top_().classList.add('choosing')
 row(cares.map(k=>`<button class="primary pick" data-act="${k==='walk'&&hallNow()?'eve-hall':'eve-do-'+k}">${k==='walk'&&hallNow()?hallWords.way():words.care[k]()}${two(tomorrow(k))}</button>`).join(''))
}
// It is done, and one sees it. Any press goes on to the end of it.
let plain:Two|undefined,then_:Two|undefined
function done(care:Care){
 if(!e||chosen||!known())return
 plain=tomorrow(care,true);then_=tomorrow(care,false);known_=met(l,care);chosen=care;const c=app.disk.career!,how=takes(l,care);l=cared(l,e.at,e.day,find,leg,care,true,false,aheadOf(e));keep(c.state!,e.h,l,e.at);persist()
 q('.felt')?.remove();note('');top_().classList.add('afterwards')
 if(!play||!showing){finish();return}
 play.after(care,how||'takes');if(app.cfg.reduced)play.skip()
 const skip=document.createElement('button');skip.className='skip';skip.dataset.act='eve-skip';skip.setAttribute('aria-label',tr`Skip`);q('.actions')!.replaceChildren();top_().append(skip);take(skip,false);app.lastView=0
}
// The clock runs while it happens.
function runs(){
 if(!chosen||ended)return
 const all=chosen==='peace'?150:minutes[chosen],w=q('.when'),t=words.head(days[e!.day],clock(starts+5+Math.round(all*(play?.gone??1))));if(w&&w.textContent!==t)w.textContent=t
 if(play?.over)finish()
}
function finish(){
 if(!chosen||ended)return
 ended=true;const how=takes(l,chosen),w=q('.when');if(w)w.textContent=words.head(days[e!.day],clock(starts+5+(chosen==='peace'?150:minutes[chosen])));q('.skip')?.remove()
 note(how?words.took[how][chosen]():'');const at=q('.found')!;at.insertAdjacentHTML('afterend',`<p class="worth">${two(then_!,known_?undefined:plain)}</p>`)
 row(`<button class="primary" data-act="back">${tr`Back`}</button>`);take(q('.actions button')!,false);q('.legend')?.replaceChildren()
}
onScreen('yard-evening',{open,frame(t,dt){
 if(!play||!set||!running)return
 const software=app.view.software,none={x:0,y:0,on:false,down:false};hands?.step(dt)
 if(showing){
  // Whoever reaches for a leg does not have to wait for the greeting.
  if(hands?.hand.down)play.begin()
  play.step(dt,hands?.hand??none,innerWidth,innerHeight,app.cfg.reduced);runs();hear?.bed('wind',.35);hear?.bed('chew',play.chews?.5:0)
 }else if(!app.pendingDraw){play.step(1e-3,none,innerWidth,innerHeight,app.cfg.reduced);play.draw(innerWidth,innerHeight,true);app.pendingDraw=firstView(app.view.r);return}
 if(!showing){if(!canDraw())return;discardDraw();showing=true;canvas.classList.remove('away');app.lastView=0}
 if(t-app.lastView<(software?40:gaps[app.cfg.fps]-1.5)||!canDraw())return
 discardDraw();play.draw(innerWidth,innerHeight);follow();app.lastView=t
 if(software)app.pendingDraw=firstView(app.view.r)
}})
onScreen('evening-out',{open(){const back=screenOf(from);down();if(back?.open&&from!=='yard-evening')back.open();else screenOf('career')!.open!()}})
on('yard-evening',open)
on('eve-legs',()=>{if(play)play.all();else [3,2,1,0].forEach(k=>touched(k))})
on('eve-skip',()=>{if(play&&chosen&&!ended)play.skip();else finish()})
on('eve-do-*',(_,a)=>done(a.slice(7) as Care))
addEventListener('resize',()=>{if(app.screen==='yard-evening')app.lastView=0})
export const peekEvening=()=>({ended,play,set,showing,running,find,leg,felt,chosen,e,hands})
