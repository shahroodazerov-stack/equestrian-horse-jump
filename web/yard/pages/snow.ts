// The first snow of a winter. The same press that opens the gate calls him afterwards.
// It is the first word in the row at the box of the horse that
// has seen it from the window, once. One opens the gate, watches, and may call. Which week
// it is stands in `happens.ts`, what one sees in `barn/firstsnow.ts`.
import '../yard.css'
import './snow.css'
import {snowHint,snowName,snowWords as words} from '../../../content/yard/snow'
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
import {firstSnow,type FirstSnow,type SnowSay} from '../barn/firstsnow'
import {input as handOf,type Input} from '../barn/input'
import type {Grazer} from '../barn/out'
import {ears,type Ears} from '../barn/sound'
import {did,thisWeek} from '../happens'
import {didOnce} from '../known'
import {weekOf,type Life,type Moment} from '../life'
import {besides,bodyIn,dressed,front,lifeIn,moodOf,stalls,store,type Stall} from './stalls'
import {way} from './ways'

let who:Stall|undefined,life:Life|undefined,at:Moment=0,play:FirstSnow|undefined,hands:Input|undefined,hear:Ears|undefined,turn=0,running=false,showing=false,left=false,may=false,over=false,pressed=false,clock=0,steer:typeof input.steerCam|undefined,acts:typeof input.action|undefined,timers:number[]=[]
const id='yard-snow',none={x:0,y:0,on:false,down:false},later=(ms:number,f:()=>void)=>{const t=turn;timers.push(window.setTimeout(()=>{if(t===turn&&app.screen===id)f()},ms))}
const inFront=()=>{const c=app.disk?.career,q=c&&thisWeek(c);if(!q||q.done||q.kind!=='snow'||q.id!==front.horse?.id)return;const all=stalls(c),s=all.list.find(b=>b.horse===front.horse);return s&&!s.away&&all.saved?{all,s,life:lifeIn(s,all.at)}:undefined}
const row=()=>`${may&&!over?`<button class="primary" data-act="snow-call" data-first>${words.call()}</button>`:''}<button class="${may&&!over?'secondary':'primary'}" data-act="back"${may&&!over?'':' data-first'}>${over?words.done():words.back()}</button>`
const relight=()=>{const q=ui.querySelector('.firstsnow .actions');if(q)q.innerHTML=row();if(app.byHand)land(id)}
// Yours in front. Those who stand beside him in the barn go out with him.
function herd():Grazer[]{
 const c=app.disk!.career!,all=stalls(c),i=Math.max(0,all.list.findIndex(s=>s.horse===who!.horse)),m=moodOf(life!,at)
 return [{id:who!.horse.id,look:dressed(who!.horse,at),who:{seed:m.seed,lively:m.lively},body:bodyIn(who!,true),trust:Math.max(life!.trust/100,life!.trust>=30?.5:0)}, // After a roll in the snow almost every horse is in the mood to come.
  ...besides(all,i,s=>dressed(s.horse,at)).map((b,k):Grazer=>({id:-1-k,look:b.look,who:{seed:b.mood.seed,lively:b.mood.lively},...(b.body?{body:b.body}:{}),trust:.6}))]
}
function open(){
 const q=inFront();if(!q)return
 guard();down();who=q.s;life=q.life;at=q.all.at;left=may=over=false;clock=0
 page(id,'snow-out');quality(true)
 const mine=++turn;document.body.classList.add('in-firstsnow','firstsnow-dark');canvas.classList.add('away')
 app.audio.clear();hear=ears(app.audio,()=>app.cfg.horseMix);hands=handOf(canvas,()=>!may);steer??=input.steerCam;acts??=input.action
 input.steerCam=()=>{};input.action=a=>{if(a==='enter'&&input.device==='pad'){if(over)back();else if(may)call();return}acts!(a)}
 ui.innerHTML=`<div class="firstsnow panel stage"><header><h1>${q.s.horse.name}</h1><p class="tells" role="status"></p></header><footer><div class="bar"><div class="actions">${row()}</div></div></footer></div>`
 announce(q.s.horse.name);if(app.byHand)land(id)
 later(60,()=>void build(mine))
}
async function build(mine:number){
 const models=app.view?.models();if(!models)return
 try{
  const v=app.view,rich=app.cfg.quality===3||app.cfg.quality!==1&&!v.software
  const made=await firstSnow(v.r,models,{low:low(),rich,software:v.software},{herd:herd(),week:weekOf(at),seed:app.disk!.career!.state!.seed,calm:app.cfg.reduced,say:tells,hears(k,loud,pan){
   if(k==='hoof')hear?.thud(Math.min(.5,loud*.7),pan);else if(k==='blow')hear?.play('blow',Math.min(1,loud),pan);else if(k==='nicker')hear?.play('blow',.5,pan,.8);else if(k==='latch')hear?.play('bolt2',.8,pan,1.1);else if(k==='gate')hear?.play('bolt1',.10*loud,pan,.62)
   else if(k==='down')hear?.thud(1,pan);else if(k==='shake')hear?.rustle(1,pan)}})
  if(mine!==turn){made.dispose();return}
  play=made;await made.ready().catch(()=>{});if(mine===turn){running=true;app.lastView=0}
 }catch(error){console.error(error);if(mine===turn){document.body.classList.remove('firstsnow-dark');toast(words.failed())}}
}
function down(){
 turn++;for(const t of timers.splice(0))clearTimeout(t)
 play?.dispose();play=undefined;hands?.dispose();hands=undefined;hear?.dispose();hear=undefined;running=showing=false
 if(steer){input.steerCam=steer;steer=undefined}if(acts){input.action=acts;acts=undefined}
 document.body.classList.remove('in-firstsnow','firstsnow-dark');canvas.classList.remove('away');app.menuDirty=true;app.lastView=0
}
let guarded=false
function guard(){if(guarded)return;guarded=true;new MutationObserver(()=>{if(app.screen!==id&&document.body.classList.contains('in-firstsnow')){settle();down()}}).observe(ui,{childList:true})}
let quiet=0
function speak(text:string,ms=3600){const p=ui.querySelector<HTMLElement>('.firstsnow .tells');if(!p||!text)return;clearTimeout(quiet);p.textContent=text;p.classList.add('on');quiet=window.setTimeout(()=>p.classList.remove('on'),ms);announce(text)}
function tells(k:SnowSay){
 if(k==='open'){didOnce('snow');ui.querySelector('.firstsnow .tells')?.classList.remove('on')}
 else if(k==='may'){may=true;relight()}
 else if(k==='stays'){speak(words.stays());end()}
 else if(k==='here')later(2600,end)
}
function end(){if(over)return;over=true;const by=settle();relight();if(life&&by>0)later(400,()=>speak(words.trust(Math.round(life!.trust),by),6000))}
function call(){if(!play||!may||over)return;if(play.call()){may=false;relight()}}
// It was there as soon as the gate was open. Whoever leaves before may come again this week.
function settle(){
 if(left||!who||!life||!play||play.live.since<0)return 0
 left=true;const all=stalls(app.disk?.career);if(all.at!==at)return 0
 const was=life.trust,l=did(life,'snow',at,play.how());store(who,l,at);life=l;persist();return l.trust-was
}
const back=()=>{settle();down();screenOf('yard')!.open!()}
onScreen(id,{open,frame(t,dt){
 if(!play||!running)return
 const software=app.view.software;hands?.step(dt)
 if(showing){
  const press=!!hands?.hand.down;if(press&&!pressed&&may)call();pressed=press
  play.step(dt,hands?.hand??none,innerWidth,innerHeight);clock+=dt;hear?.air('field',dayAt(10.2,true),.35)
  if(clock>1.2&&clock-dt<=1.2&&play.live.phase==='gate')speak(snowHint[input.device==='pad'?'pad':input.device==='touch'?'touch':app.byHand?'keys':'mouse'](),6500)
 }else if(!app.pendingDraw){play.step(1e-3,none,innerWidth,innerHeight);play.draw();app.pendingDraw=firstView(app.view.r);return}
 if(!showing){if(!canDraw())return;discardDraw();showing=true;canvas.classList.remove('away');document.body.classList.remove('firstsnow-dark');app.lastView=0}
 if(t-app.lastView<(software?40:gaps[app.cfg.fps]-1.5)||!canDraw())return
 discardDraw();play.draw();app.lastView=t
 if(software)app.pendingDraw=firstView(app.view.r)
}})
onScreen('snow-out',{open:back})
way({act:id,name:snowName,order:-2,when:()=>!!inFront(),lit:()=>true})
on(id,open)
on('snow-call',call)
addEventListener('resize',()=>{if(app.screen===id)app.lastView=0})
export const peekSnow=()=>({play,showing,running,life,hands,may,over})
