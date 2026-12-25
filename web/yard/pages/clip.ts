// A week at home on which the winter coat comes off. It is the first word in the row at
// the box of that horse, once, and whoever leaves it out loses nothing: the groom does it
// by the end of the week. Which week it is stands in `happens.ts`, what one sees in
// `barn/clipping.ts`, and what is seen of it afterwards in `horse/shorn.ts`.
import '../yard.css'
import './clip.css'
import {clipHint,clipName,clipWords as words,cuts} from '../../../content/yard/clip'
import {on} from '../../app/actions'
import {low,persist,quality} from '../../app/apply'
import {page} from '../../app/flow'
import {toast} from '../../app/format'
import {input} from '../../app/input'
import {gaps} from '../../app/loop'
import {canDraw,discardDraw} from '../../app/preview'
import {onScreen,screenOf} from '../../app/screens'
import {app,canvas} from '../../app/state'
import {dayAt} from './today'
import {land} from '../../focus'
import {firstView} from '../../present'
import {announce,ui} from '../../ui'
import type {Loose} from '../loose'
import {buzz,type Buzz} from '../barn/buzz'
import {clipping,type ClipSay,type Clipping} from '../barn/clipping'
import {input as handOf,type Input} from '../barn/input'
import {ears,type Ears} from '../barn/sound'
import {stage,type Stage} from '../barn/stage'
import {loadThings,restThings} from '../barn/things'
import {did,thisWeek} from '../happens'
import {didOnce,isNew} from '../known'
import {feeling,type Life,type Moment} from '../life'
import {bodyIn,dressed,front,lifeIn,moodOf,stalls,store,type Stall} from './stalls'
import {way} from './ways'

let who:Stall|undefined,life:Life|undefined,at:Moment=0,set:Stage|undefined,horse:Loose|undefined,play:Clipping|undefined,hands:Input|undefined,hear:Ears|undefined,motor:Buzz|undefined,turn=0,running=false,showing=false,left=false,over=false,offered=false,cutting=false,style=1,clock=0,steer:typeof input.steerCam|undefined,acts:typeof input.action|undefined,timers:number[]=[]
const id='yard-clip',later=(ms:number,f:()=>void)=>{const t=turn;timers.push(window.setTimeout(()=>{if(t===turn&&app.screen===id)f()},ms))}
const inFront=()=>{const c=app.disk?.career,q=c&&thisWeek(c);if(!q||q.done||q.kind!=='clip'||q.id!==front.horse?.id)return;const all=stalls(c),s=all.list.find(b=>b.horse===front.horse);return s&&!s.away&&all.saved?{all,s,life:lifeIn(s,all.at)}:undefined}

// The three cuts until the first band is off, then only the way out.
const row=()=>`${offered&&!over?`<button class="primary" data-act="clip-rest" data-first>${words.rest()}</button>`:over?`<button class="primary" data-act="back" data-first>${words.done()}</button>`:cutting?'':cuts.map((q,i)=>i?`<button class="${i===style?'primary':'secondary'}" data-act="clip-cut${i}" aria-pressed="${i===style}">${q()}</button>`:'').join('')}${over?'':`<button class="secondary" data-act="back">${cutting?words.done():words.later()}</button>`}`
const relight=()=>{const q=ui.querySelector('.shearing .actions');if(q)q.innerHTML=row()}
function open(){
 const q=inFront();if(!q)return
 guard();down();who=q.s;life=q.life;at=q.all.at;left=over=offered=cutting=false;clock=0;style=1+Math.abs(life.seed)%3
 page(id,'clip-out');quality(true)
 const mine=++turn;document.body.classList.add('in-shearing','shearing-dark');canvas.classList.add('away')
 app.audio.clear();hear=ears(app.audio,()=>app.cfg.horseMix);motor=buzz(app.audio,()=>app.cfg.horseMix);hands=handOf(canvas,true);steer??=input.steerCam;acts??=input.action
 // The stick is the hand, the big button presses, and the shoulders change the cut.
 input.steerCam=()=>{};input.action=a=>{if(a==='enter'&&input.device==='pad'){if(over)back();return}if(a==='tab-prev'||a==='tab-next'){if(!cutting)choose((style+(a==='tab-next'?0:1))%3+1);return}if(a==='pad-y'){rest();return}acts!(a)}
 ui.innerHTML=`<div class="shearing panel stage"><header><h1>${q.s.horse.name}</h1><p class="tells" role="status"></p></header><footer><div class="bar"><div class="actions">${row()}</div></div></footer></div>`
 announce(q.s.horse.name);if(app.byHand)land(id)
 later(60,()=>void build(mine))
}
async function build(mine:number){
 const models=app.view?.models();if(!models)return
 try{
  const v=app.view,cinematic=app.cfg.quality===3||app.cfg.quality!==1&&!v.software,[s]=await Promise.all([stage(v.r,models,app.idle,{low:low(),rich:cinematic,software:v.software}),loadThings()])
  if(mine!==turn){s.dispose();return}
  const m=moodOf(life!,at),look={...dressed(who!.horse,at),clip:'none'};set=s;horse=s.add(look,{seed:m.seed,lively:m.lively},undefined,0,bodyIn(who!,true))
  play=clipping(s,horse,models.light??models.full,m.manner,{style,coat:look.coat,seed:m.seed,afraid:life!.fears.includes('clippers')&&feeling(life!,'clippers',at)<40,say:tells,hears:k=>{if(k==='blow')hear?.play('blow',.7,-.2,.95);else if(k==='sniff')hear?.sniff(.9,-.2);else hear?.thud(.5,.2)}})
  await s.ready().catch(()=>{});if(mine===turn)running=true;app.lastView=0
 }catch(error){console.error(error);if(mine===turn){document.body.classList.remove('shearing-dark');toast(words.failed())}}
}
function down(){
 turn++;for(const t of timers.splice(0))clearTimeout(t)
 play?.dispose();play=undefined;if(set&&horse)set.remove(horse);horse=undefined;if(set){set.dispose();set=undefined;restThings()}hands?.dispose();hands=undefined;motor?.dispose();motor=undefined;hear?.dispose();hear=undefined;running=showing=false
 if(steer){input.steerCam=steer;steer=undefined}if(acts){input.action=acts;acts=undefined}
 document.body.classList.remove('in-shearing','shearing-dark');canvas.classList.remove('away');app.menuDirty=true;app.lastView=0
}
let guarded=false
function guard(){if(guarded)return;guarded=true;new MutationObserver(()=>{if(app.screen!==id&&document.body.classList.contains('in-shearing')){settle();down()}}).observe(ui,{childList:true})}
let quiet=0
function speak(text:string,ms=4200){const p=ui.querySelector<HTMLElement>('.shearing .tells');if(!p||!text)return;clearTimeout(quiet);p.textContent=text;p.classList.add('on');quiet=window.setTimeout(()=>p.classList.remove('on'),ms);announce(text)}
function tells(k:ClipSay){
 if(k==='offer'){offered=true;relight();return}
 if(k!=='itch')speak(words[k]())
}
// The cut goes into his life, once. Whoever has only looked has clipped nothing.
function settle(){
 if(left||!who||!life||!play||!play.begun){left=true;return 0}
 left=true;const all=stalls(app.disk?.career);if(all.at!==at)return 0
 const was=life.trust,l=did(life,'clip',at,play.how(),play.made);store(who,l,at);life=l;persist();didOnce('clip');return l.trust-was
}
const back=()=>{settle();down();screenOf('yard')!.open!()}
// Tomek takes the clippers and does the legs of the line and the other side.
function rest(){
 if(!play||over||!showing||!play.begun)return
 over=true;const by=settle();play.finish();hands?.dispose();hands=undefined;motor?.step(false,0,0);relight();if(app.byHand)land(id)
 later(1900,()=>speak(words.trust(Math.round(life!.trust),by),6000))
}
function out(){if(!over&&play?.begun&&showing)rest();else back()}
function choose(k:number){if(cutting||over)return;style=k;play?.choose(k);relight()}
onScreen(id,{open,frame(t,dt){
 if(!play||!set||!running)return
 const software=app.view.software,none={x:0,y:0,on:false,down:false};hands?.step(dt)
 if(showing){
  play.step(dt,hands?.hand??none,innerWidth,innerHeight);clock+=dt;const s=play.live;motor?.step(!over,s.fear>.5?0:s.press,s.load,s.skate);hear?.air('box',dayAt(9.6),.35)
  if(!cutting&&play.begun){cutting=true;relight()}
  if(clock>.9&&clock-dt<=.9&&s.fear<=0&&isNew('clip'))speak(clipHint[input.device==='pad'?'pad':input.device==='touch'?'touch':app.byHand?'keys':'mouse'](),6500)
  if(clock>.9&&clock-dt<=.9&&s.fear>0)speak(words.afraid(),6500)
 }else if(!app.pendingDraw){play.step(1e-3,none,innerWidth,innerHeight);play.draw(innerWidth,innerHeight,true);app.pendingDraw=firstView(app.view.r);return}
 if(!showing){if(!canDraw())return;discardDraw();showing=true;canvas.classList.remove('away');document.body.classList.remove('shearing-dark');app.lastView=0}
 if(t-app.lastView<(software?40:gaps[app.cfg.fps]-1.5)||!canDraw())return
 discardDraw();play.draw(innerWidth,innerHeight);app.lastView=t
 if(software)app.pendingDraw=firstView(app.view.r)
}})
onScreen('clip-out',{open:out})
way({act:id,name:clipName,order:-2,when:()=>!!inFront(),lit:()=>true})
on(id,open)
on('clip-cut*',choose)
on('clip-rest',rest)
addEventListener('resize',()=>{if(app.screen===id)app.lastView=0})
export const peekClip=()=>({play,set,showing,running,life,hands,style,over,offered,cutting,motor})
