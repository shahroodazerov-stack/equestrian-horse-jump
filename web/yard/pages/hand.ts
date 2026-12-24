// The page of the hand on the flank. A dark box, a wide mare, one sentence at a
// time, and nothing to win.
import '../yard.css'
import './hand.css'
import {tr} from '../../../content/text'
import {hand as words} from '../../../content/yard/waiting'
import {on} from '../../app/actions'
import {low,persist,quality} from '../../app/apply'
import {page} from '../../app/flow'
import {input} from '../../app/input'
import {gaps} from '../../app/loop'
import {canDraw,discardDraw} from '../../app/preview'
import {onScreen,screenOf} from '../../app/screens'
import {app,canvas} from '../../app/state'
import {land,take} from '../../focus'
import {firstView} from '../../present'
import {announce,legend,ui} from '../../ui'
import {rumble} from '../../haptics'
import {input as handOf,type Input} from '../barn/input'
import {ears,type Ears} from '../barn/sound'
import {stage,type Stage} from '../barn/stage'
import {loadThings,restThings} from '../barn/things'
import {seasonOf} from '../life'
import {now} from '../shelf'
import {felt,kicker,type Waiting} from '../waiting'
import {flank,type Flank} from './flank'
import {bodyIn,dressed,lifeIn,moodOf,stalls,type Stall} from './stalls'

let from='yard',w:Waiting|undefined,set:Stage|undefined,play:Flank|undefined,hands:Input|undefined,hear:Ears|undefined,turn=0,running=false,showing=false,ended=false,steer:typeof input.steerCam|undefined,acts:typeof input.action|undefined,timers:number[]=[]
const later=(ms:number,f:()=>void)=>{const t=turn;timers.push(window.setTimeout(()=>{if(t===turn&&app.screen==='yard-hand')f()},ms))}

export function openHand(who:Waiting,back:string){
 guard();down();w=who;from=back;ended=false;page('yard-hand','hand-out');quality(true)
 const mine=++turn;document.body.classList.add('in-flank','flank-dark');canvas.classList.add('away')
 app.audio.clear();hear=ears(app.audio,()=>app.cfg.horseMix);hands=handOf(canvas,()=>!!hands?.hand.down);steer??=input.steerCam;acts??=input.action;input.steerCam=(x,y)=>{if(!hands)return;const h=hands.hand;h.on=true;h.x=Math.max(-1,Math.min(1,h.x+x*.5));h.y=Math.max(-1,Math.min(1,h.y-y*.5))}
 ui.innerHTML=`<div class="yard flank"><p class="said" role="status"></p><footer><div class="ways"><button class="plain" data-act="hand-done" data-first>${words.skip()}</button><button class="crumb" data-act="back"><i>${legend.back}</i>${tr`Back`}</button></div></footer></div>`
 speak(words.begins(who.mare.name),20000);later(60,()=>void build(mine))
}
// Who she is: one from a box, or one that has been in the field for years.
function mare(){
 const c=app.disk.career!,at=now(c),all=stalls(c),own=all.list.find(s=>s.horse.id===w!.mare.id),l=w!.mare.life
 const s=own??{seed:c.state!.seed,horse:{id:w!.mare.id,name:w!.mare.name,look:l.frame%6,sex:0,age:seasonOf(at)-seasonOf(l.born),grade:120,scope:130,rides:0,clear:0,fit:60,record:{life:l}}} as unknown as Stall,m=moodOf(lifeIn(s,at),at)
 return {look:{...dressed(s.horse,at),clip:'none' as const},who:{seed:m.seed,lively:m.lively*.5},body:bodyIn(s,true)}
}
async function build(mine:number){
 const models=app.view?.models();if(!models){later(700,()=>end(words.failed(w!.mare.name)));return}
 try{
  const v=app.view,cinematic=app.cfg.quality===3||app.cfg.quality!==1&&!v.software,[s]=await Promise.all([stage(v.r,models,app.idle,{low:low(),rich:cinematic,software:v.software}),loadThings()])
  if(mine!==turn){s.dispose();return}
  set=s;play=flank(s,models.light??models.full,{mare:mare(),kick:kicker(w!.due),say:k=>speak(words[k](),k==='kick'?4200:6000),hears:k=>{
   if(k==='thump'){hear?.thud(.62,0);const g=navigator.getGamepads?.().find(q=>q?.connected);if(g)rumble(g.index,'land',app.cfg.rumble)}else hear?.play('blow',.34,-.3,.86)
  }})
  await s.ready().catch(()=>{});if(mine===turn)running=true;app.lastView=0
 }catch(error){console.error(error);if(mine===turn){document.body.classList.remove('flank-dark');end(words.failed(w!.mare.name))}}
}
function down(){
 turn++;for(const t of timers.splice(0))clearTimeout(t)
 play?.dispose();play=undefined;if(set){set.dispose();set=undefined;restThings()}hands?.dispose();hands=undefined;hear?.dispose();hear=undefined;running=showing=false
 if(steer){input.steerCam=steer;steer=undefined}if(acts){input.action=acts;acts=undefined}
 document.body.classList.remove('in-flank','flank-dark');canvas.classList.remove('away');app.menuDirty=true;app.lastView=0
}
let guarded=false
function guard(){if(guarded)return;guarded=true;new MutationObserver(()=>{if(app.screen!=='yard-hand'&&document.body.classList.contains('in-flank'))down()}).observe(ui,{childList:true})}
let quiet=0
function speak(text:string,ms=6000){const p=ui.querySelector<HTMLElement>('.flank .said');if(!p||!text)return;clearTimeout(quiet);p.textContent=text;p.classList.add('on');quiet=window.setTimeout(()=>p.classList.remove('on'),ms);announce(text)}
// It has kicked, or you were told that it has. Either way it is written down.
function end(text:string){
 if(ended||!w)return
 ended=true;felt(app.disk.career!,w.due);persist();speak(text,60000);const b=ui.querySelector<HTMLElement>('[data-act=hand-done]');if(b){b.textContent=words.on();if(app.byHand)take(b,false)}
}
onScreen('yard-hand',{open:()=>{if(w)openHand(w,from)},frame(t,dt){
 if(!play||!set||!running)return
 const software=app.view.software,none={x:0,y:0,on:false,down:false};hands?.step(dt)
 if(showing){
  play.step(dt,hands?.hand??none,innerWidth,innerHeight,app.cfg.reduced);hear?.bed('wind',.4);hear?.bed('chew',play.state.kicks<2&&play.state.since>1.5?.42:0,.96)
  if(play.over)end(words.end(w!.mare.name))
 }else if(!app.pendingDraw){play.step(1e-3,none,innerWidth,innerHeight,app.cfg.reduced);play.draw(innerWidth,innerHeight,true);app.pendingDraw=firstView(app.view.r);return}
 if(!showing){if(!canDraw())return;discardDraw();showing=true;canvas.classList.remove('away');document.body.classList.remove('flank-dark');app.lastView=0;later(2600,()=>{if(!play?.state.laid)speak(words.hint[input.device==='pad'?'pad':input.device==='touch'?'touch':app.byHand?'keys':'mouse'](),12000)})}
 if(t-app.lastView<(software?40:gaps[app.cfg.fps]-1.5)||!canDraw())return
 discardDraw();play.draw(innerWidth,innerHeight);app.lastView=t
 if(software)app.pendingDraw=firstView(app.view.r)
}})
onScreen('hand-out',{open(){const back=screenOf(from);down();if(back?.open&&from!=='yard-hand')back.open();else screenOf('yard')!.open!()}})
// Whoever does not want to wait does not have to.
on('hand-done',()=>{screenOf('hand-out')!.open!()})
addEventListener('resize',()=>{if(app.screen==='yard-hand')app.lastView=0})
export const peekHand=()=>({play,set,showing,running,ended,hands})
void land
