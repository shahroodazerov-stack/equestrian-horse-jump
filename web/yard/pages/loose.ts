// The week in which somebody has opened the bolt. It is the first word in the row at the
// box of that horse, once, and whoever leaves it out loses nothing. Which week it is
// stands in `happens.ts`, what one sees in `barn/catching.ts`.
import '../yard.css'
import './loose.css'
import {looseHint,looseName,looseWords as words} from '../../../content/yard/loose'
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
import {cat,loadCat,type Cat} from '../barn/cat'
import {catching,type CatchSay,type Catching} from '../barn/catching'
import {daylight} from '../barn/hour'
import {input as handOf,type Input} from '../barn/input'
import {ears,type Ears} from '../barn/sound'
import {stage,type Stage} from '../barn/stage'
import {loadThings,restThings} from '../barn/things'
import {habitsOf} from '../habits'
import {did,thisWeek} from '../happens'
import {didOnce,isNew} from '../known'
import {weekOf,type Life,type Moment} from '../life'
import type {Loose} from '../loose'
import {bodyIn,dressed,front,lifeIn,moodOf,stalls,store,type Stall} from './stalls'
import {way} from './ways'

let who:Stall|undefined,life:Life|undefined,at:Moment=0,set:Stage|undefined,horse:Loose|undefined,play:Catching|undefined,puss:Cat|undefined,hands:Input|undefined,hear:Ears|undefined,turn=0,running=false,showing=false,left=false,over=false,clock=0,steer:typeof input.steerCam|undefined,acts:typeof input.action|undefined,timers:number[]=[]
const id='yard-loose',none={x:0,y:0,on:false,down:false},later=(ms:number,f:()=>void)=>{const t=turn;timers.push(window.setTimeout(()=>{if(t===turn&&app.screen===id)f()},ms))}
const inFront=()=>{const c=app.disk?.career,q=c&&thisWeek(c);if(!q||q.done||q.kind!=='loose'||q.id!==front.horse?.id)return;const all=stalls(c),s=all.list.find(b=>b.horse===front.horse);return s&&!s.away&&all.saved?{all,s,life:lifeIn(s,all.at)}:undefined}
const row=()=>`<button class="primary" data-act="back" data-first>${over?words.done():words.back()}</button>`
function open(){
 const q=inFront();if(!q)return
 guard();down();who=q.s;life=q.life;at=q.all.at;left=over=false;clock=0
 page(id,'loose-out');quality(true)
 const mine=++turn;document.body.classList.add('in-looselead','looselead-dark');canvas.classList.add('away')
 app.audio.clear();hear=ears(app.audio,()=>app.cfg.horseMix);hands=handOf(canvas,true);steer??=input.steerCam;acts??=input.action
 input.steerCam=()=>{};input.action=a=>{if(a==='enter'&&input.device==='pad'){if(over)back();return}acts!(a)}
 ui.innerHTML=`<div class="looselead panel stage"><header><h1>${q.s.horse.name}</h1><p class="tells" role="status"></p></header><footer><div class="bar"><div class="actions">${row()}</div></div></footer></div>`
 announce(q.s.horse.name);if(app.byHand)land(id)
 later(60,()=>void build(mine))
}
async function build(mine:number){
 const models=app.view?.models();if(!models)return
 try{
  const v=app.view,cinematic=app.cfg.quality===3||app.cfg.quality!==1&&!v.software,[s]=await Promise.all([stage(v.r,models,app.idle,{low:low(),rich:cinematic,software:v.software}),loadThings()])
  if(mine!==turn){s.dispose();return}
  const m=moodOf(life!,at),look=dressed(who!.horse,at);set=s;horse=s.add(look,{seed:m.seed,lively:m.lively},undefined,0,bodyIn(who!,true));s.shine(daylight({at:8.2,wet:0},weekOf(at)))
  play=catching(s,horse,{who:{seed:m.seed,lively:m.lively},trust:life!.trust,leather:look.leather==='black'?'black':'oak',still:app.cfg.reduced,habit:habitsOf(who!.horse.id),say:tells,hears(k,loud,pan){
   if(k==='hoof')hear?.knock(loud*.7,pan,.6);else if(k==='blow')hear?.play('blow',loud,pan);else if(k==='bolt')hear?.play('bolt2',1,pan);else if(k==='chain')hear?.play('bolt1',.55,pan,1.6);else if(k==='collar')hear?.play('bolt1',.25,0,1.9)}})
  // The cat has seen all of it. A phone held upright does not see that far.
  void loadCat().then(c=>{if(mine!==turn||!play)return;puss=cat(s,c);puss.face(play.box);puss.shown()}).catch(()=>{})
  await s.ready().catch(()=>{});if(mine===turn)running=true;app.lastView=0
 }catch(error){console.error(error);if(mine===turn){document.body.classList.remove('looselead-dark');toast(words.failed())}}
}
function down(){
 turn++;for(const t of timers.splice(0))clearTimeout(t)
 puss?.dispose();puss=undefined;play?.dispose();play=undefined;if(set&&horse)set.remove(horse);horse=undefined;if(set){set.dispose();set=undefined;restThings()}hands?.dispose();hands=undefined;hear?.dispose();hear=undefined;running=showing=false
 if(steer){input.steerCam=steer;steer=undefined}if(acts){input.action=acts;acts=undefined}
 document.body.classList.remove('in-looselead','looselead-dark');canvas.classList.remove('away');app.menuDirty=true;app.lastView=0
}
let guarded=false
function guard(){if(guarded)return;guarded=true;new MutationObserver(()=>{if(app.screen!==id&&document.body.classList.contains('in-looselead'))down()}).observe(ui,{childList:true})}
let quiet=0
function speak(text:string,ms=3600){const p=ui.querySelector<HTMLElement>('.looselead .tells');if(!p||!text)return;clearTimeout(quiet);p.textContent=text;p.classList.add('on');quiet=window.setTimeout(()=>p.classList.remove('on'),ms);announce(text)}
function tells(k:CatchSay){
 if(k==='in'){caught();return}
 speak(words[k]());if(k==='got')didOnce('loose')
}
// He is in, the bolt is shut, and it goes into his life. Whoever leaves before has not
// caught him: he stands there all week, and at the end of it Tomek has done it.
function caught(){
 if(left||!who||!life||!play)return
 left=over=true;const all=stalls(app.disk?.career);if(all.at!==at)return
 const was=life.trust,l=did(life,'loose',at,play.how());store(who,l,at);life=l;persist();speak(words.inside(),2600);later(2900,()=>speak(words.trust(Math.round(l.trust),l.trust-was),5000))
 const q=ui.querySelector('.looselead .actions');if(q)q.innerHTML=row();if(app.byHand)land(id)
}
const back=()=>{down();screenOf('yard')!.open!()}
onScreen(id,{open,frame(t,dt){
 if(!play||!set||!running)return
 const software=app.view.software;hands?.step(dt)
 if(showing){
  play.step(dt,hands?.hand??none,innerWidth,innerHeight);puss?.step(dt,play.lens.from,play.face,false);clock+=dt;hear?.air('box',dayAt(8.2,true),.45);hear?.bed('chew',play.state.doing==='eat'?.8*(1-Math.min(1,play.state.near/6)):.45)
  if(clock>1.5&&clock-dt<=1.5&&isNew('loose'))speak(looseHint[input.device==='pad'?'pad':input.device==='touch'?'touch':app.byHand?'keys':'mouse'](),6500)
 }else if(!app.pendingDraw){play.step(1e-3,none,innerWidth,innerHeight);play.draw(innerWidth,innerHeight,true);app.pendingDraw=firstView(app.view.r);return}
 if(!showing){if(!canDraw())return;discardDraw();showing=true;canvas.classList.remove('away');document.body.classList.remove('looselead-dark');app.lastView=0}
 if(t-app.lastView<(software?40:gaps[app.cfg.fps]-1.5)||!canDraw())return
 discardDraw();play.draw(innerWidth,innerHeight);app.lastView=t
 if(software)app.pendingDraw=firstView(app.view.r)
}})
onScreen('loose-out',{open:back})
way({act:id,name:looseName,order:-2,when:()=>!!inFront(),lit:()=>true})
on(id,open)
addEventListener('resize',()=>{if(app.screen===id)app.lastView=0})
export const peekLoose=()=>({play,set,showing,running,life,hands,over})
