// The last round at night. One walks through the barn once more with a torch and
// looks in on this horse. It is the last word in the row, once a week, and
// whoever leaves it out loses nothing. What one finds stands in `lastround.ts`,
// what one sees in `barn/rest.ts`.
import '../yard.css'
import './last-round.css'
import {roundHint,roundName,roundWords as words} from '../../../content/yard/lastround'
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
import {input as handOf,type Input} from '../barn/input'
import {rest,type Finds,type Rest,type RestSay} from '../barn/rest'
import {ears,type Ears} from '../barn/sound'
import {stage,type Stage} from '../barn/stage'
import {loadThings,restThings} from '../barn/things'
import {didOnce,isNew} from '../known'
import {finds,visited,went} from '../lastround'
import type {Life,Moment} from '../life'
import {habitsOf} from '../habits'
import {bodyIn,dressed,front,lifeIn,moodOf,stalls,store,type Stall} from './stalls'
import {way} from './ways'

let who:Stall|undefined,life:Life|undefined,at:Moment=0,found:Finds='dozes',set:Stage|undefined,play:Rest|undefined,hands:Input|undefined,hear:Ears|undefined,turn=0,running=false,showing=false,left=false,clock=0,snore=2,steps=0,breaths=0,sighed=false,steer:typeof input.steerCam|undefined,acts:typeof input.action|undefined,timers:number[]=[]
const later=(ms:number,f:()=>void)=>{const t=turn;timers.push(window.setTimeout(()=>{if(t===turn&&app.screen==='yard-round')f()},ms))}
const inFront=()=>{const all=stalls(app.disk?.career),s=all.list.find(q=>q.horse===front.horse);return s&&!s.away&&all.saved?{all,s,life:lifeIn(s,all.at)}:undefined}

function open(){
 const q=inFront();if(!q)return
 guard();down();who=q.s;life=q.life;at=q.all.at;found=finds(life,at,(q.s.horse as {fresh?:number}).fresh);left=false;clock=0;snore=2;steps=breaths=0;sighed=false
 page('yard-round','round-out');quality(true)
 const mine=++turn;document.body.classList.add('in-round','round-dark');canvas.classList.add('away')
 app.audio.clear();hear=ears(app.audio,()=>app.cfg.horseMix);hands=handOf(canvas,true);steer??=input.steerCam;acts??=input.action
 // The stick is the torch and the big button walks.
 input.steerCam=()=>{};input.action=a=>{if(a==='enter'&&input.device==='pad')return;acts!(a)}
 ui.innerHTML=`<div class="lastly panel stage"><header><h1>${q.s.horse.name}</h1><p class="tells" role="status"></p></header><footer><div class="bar"><div class="actions"><button class="primary" data-act="back" data-first>${words.off()}</button></div></div></footer></div>`
 announce(q.s.horse.name);if(app.byHand)land('yard-round')
 // The barn of the yard is taken down before this one is built.
 later(60,()=>void build(mine))
}
async function build(mine:number){
 const models=app.view?.models();if(!models)return
 try{
  const v=app.view,cinematic=app.cfg.quality===3||app.cfg.quality!==1&&!v.software,[s]=await Promise.all([stage(v.r,models,app.idle,{low:low(),rich:cinematic,software:v.software}),loadThings()])
  if(mine!==turn){s.dispose();return}
  const m=moodOf(life!,at);set=s
  play=rest(s,models.light??models.full,{look:dressed(who!.horse,at),who:{seed:m.seed,lively:m.lively},body:bodyIn(who!,true),trust:life!.trust,finds:found,few:low(),habit:habitsOf(who!.horse.id),say:tells,hears:k=>{if(k==='thump')hear?.thud(1,.1);else if(k==='shake')hear?.play('blow',.5,.1,1.3);else hear?.play('blow',.7,.1,.95)}})
  await s.ready().catch(()=>{});if(mine===turn)running=true;app.lastView=0
 }catch(error){console.error(error);if(mine===turn){document.body.classList.remove('round-dark');toast(words.failed())}}
}
function down(){
 turn++;for(const t of timers.splice(0))clearTimeout(t)
 play?.dispose();play=undefined;if(set){set.dispose();set=undefined;restThings()}hands?.dispose();hands=undefined;hear?.dispose();hear=undefined;running=showing=false
 if(steer){input.steerCam=steer;steer=undefined}if(acts){input.action=acts;acts=undefined}
 document.body.classList.remove('in-round','round-dark');canvas.classList.remove('away');app.menuDirty=true;app.lastView=0
}
let guarded=false
function guard(){if(guarded)return;guarded=true;new MutationObserver(()=>{if(app.screen!=='yard-round'&&document.body.classList.contains('in-round')){settle();down()}}).observe(ui,{childList:true})}
let quiet=0
function speak(text:string,ms=5000){const p=ui.querySelector<HTMLElement>('.lastly .tells');if(!p||!text)return;clearTimeout(quiet);p.textContent=text;p.classList.add('on');quiet=window.setTimeout(()=>p.classList.remove('on'),ms);announce(text)}
// What went wrong is said while there is still time to do it better.
function tells(k:RestSay){if(k==='light')speak(words.light(),3200);else if(k==='fast')speak(words.fast(),3200)}
// What the horse made of it goes into its life, once.
function settle(){
 if(left||!who||!life||!play){left=true;return 0}
 left=true;const s=play.state,all=stalls(app.disk?.career);if(all.at!==at)return 0
 const o=visited(life,at,{found,near:s.came,hand:s.told,up:play.up,seconds:s.t});if(!o)return 0
 store(who,o.life,at);life=o.life;persist();return o.by
}
const back=()=>{settle();down();screenOf('yard')!.open!()}
// The light goes out, one stands in the dark for a moment, and then one is outside.
function out(){
 if(left||!play||!showing){back();return}
 const by=settle();hands?.dispose();hands=undefined;if(acts)input.action=acts;play.off();hear?.play('bolt2',.35,.4,1.5);ui.querySelector('.lastly footer')?.remove()
 if(by>0)speak(words.trust(Math.round(life!.trust),by),4000)
 later(by>0?2300:1300,back)
}
onScreen('yard-round',{open,frame(t,dt){
 if(!play||!set||!running)return
 const software=app.view.software,none={x:0,y:0,on:false,down:false};hands?.step(dt)
 if(showing){
  play.step(dt,hands?.hand??none,innerWidth,innerHeight,app.cfg.reduced);clock+=dt;listen(dt)
  if(clock>1.4&&clock-dt<=1.4&&play.state.came<.02&&isNew('round'))speak(roundHint[input.device==='pad'?'pad':input.device==='touch'?'touch':app.byHand?'keys':'mouse'](),7000)
  if(play.state.came>.5)didOnce('round')
 }else if(!app.pendingDraw){play.step(1e-3,none,innerWidth,innerHeight,app.cfg.reduced);play.draw(innerWidth,innerHeight,true);app.pendingDraw=firstView(app.view.r);return}
 if(!showing){if(!canDraw())return;discardDraw();showing=true;hear?.play('bolt1',.30,-.2,.9);canvas.classList.remove('away');document.body.classList.remove('round-dark');app.lastView=0}
 if(t-app.lastView<(software?40:gaps[app.cfg.fps]-1.5)||!canDraw())return
 discardDraw();play.draw(innerWidth,innerHeight);app.lastView=t
 if(software)app.pendingDraw=firstView(app.view.r)
}})
// The barn at night: the wind in the boards, this one chewing, and somebody two
// boxes further on who snores.
function listen(dt:number){
 if(!hear||!play)return
 const s=play.state,near=s.came,sleeps=s.woke<1&&found==='sleeps';hear.air('box',dayAt(22.4),.40);hear.bed('chew',(.35+.45*near)*s.chews,.92)
 // Your own boots in the straw, two steps for each metre.
 const foot=Math.floor(s.off*2.35);if(foot!==steps){steps=foot;hear.rustle(.5+.5*Math.min(1,s.pace),foot%2?.12:-.12)}
 // Its breath, once you stand near enough. And when your hand is on its neck, the long one.
 const breath=Math.floor(s.breath);if(breath!==breaths){breaths=breath;if(near>.35||sleeps)hear.play('blow',(sleeps?.16:.035)+.05*near,.15,sleeps?.50:.62)}
 if(s.laid>1.6&&!sighed){sighed=true;hear.play('blow',.42,.15,.70)}
 if((snore-=dt)<=0){snore=4.6+1.2*Math.random();hear.play('blow',.16,-.75,.55)}
}
onScreen('round-out',{open:out})
way({act:'yard-round',name:roundName,order:99,when:()=>{const q=inFront();return !!q&&!went(q.life,q.all.at)}})
on('yard-round',open)
addEventListener('resize',()=>{if(app.screen==='yard-round')app.lastView=0})
export const peekRound=()=>({play,set,showing,running,found,life,hands})
