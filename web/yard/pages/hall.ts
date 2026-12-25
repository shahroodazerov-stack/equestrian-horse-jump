// The last evening before the Grand Prix in Paris. One leads the horse through the empty
// hall, past the fences of tomorrow, while the lamps go out row by row. The picture is the
// page. It is opened by the evening page (`tonight`) in place of the walk down the aisle.
// What there is to see and what it is worth: hall/rules.ts. The light: hall/hall.ts. The
// walk: hall/walk.ts.
import './hall.css'
import {habitsOf} from '../habits'
import {places} from '../../../content/season-plan'
import {visit} from '../../../content/circuit'
import {hallWords as words} from '../../../content/yard/hall'
import {evening} from '../../../content/yard/evening'
import {tr} from '../../../content/text'
import {on} from '../../app/actions'
import {persist,quality} from '../../app/apply'
import {page} from '../../app/flow'
import {toast} from '../../app/format'
import {input} from '../../app/input'
import {gaps} from '../../app/loop'
import {canDraw,discardDraw} from '../../app/preview'
import {onScreen,screenOf} from '../../app/screens'
import {app,canvas} from '../../app/state'
import {days} from '../../contest'
import {land,take} from '../../focus'
import {firstView} from '../../present'
import {announce,ui} from '../../ui'
import {presetOf} from '../../view/presets'
import {input as handOf,type Input} from '../barn/input'
import {loadThings,restThings} from '../barn/things'
import {echo,type Echo} from '../hall/echo'
import {hall,type Hall} from '../hall/hall'
import {ends,looksOf,patience,saw} from '../hall/rules'
import {walking,type Walk} from '../hall/walk'
import {didOnce,isNew} from '../known'
import {keep} from '../record'
import {tonight,two} from './evening'

let t:NonNullable<typeof tonight.now>|undefined,back='career',set:Hall|undefined,play:Walk|undefined,hands:Input|undefined,hear:Echo|undefined,turn=0,running=false,showing=false,ended=false,booked:ReturnType<typeof tonight.walked>|undefined,seen:number[]=[],lay:number|undefined,steer:typeof input.steerCam|undefined,acts:typeof input.action|undefined,timers:number[]=[]
const later=(ms:number,f:()=>void)=>{const n=turn;timers.push(window.setTimeout(()=>{if(n===turn&&app.screen==='yard-hall')f()},ms))}
const q=<E extends HTMLElement=HTMLElement>(k:string)=>ui.querySelector<E>('.nave '+k)
// It is a quarter to eleven when he goes in.
const starts=22*60+45,clock=(m:number)=>String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(Math.floor(m%60)).padStart(2,'0')
const when=(m:number)=>evening.head(days[t!.e.day],clock(m))

function open(){
 const now=tonight.now;if(!now)return
 guard();tonight.leave();t=now;back=now.from;ended=false;booked=undefined;seen=[];lay=undefined
 page('yard-hall','hall-out');quality(true);const mine=++turn;document.body.classList.add('in-hall');canvas.classList.add('away')
 app.audio.clear();hear=echo(app.audio,()=>app.cfg.horseMix);hands=handOf(canvas,()=>!ended)
 steer??=input.steerCam;acts??=input.action
 // The stick turns the head and the big button walks.
 input.steerCam=()=>{};input.action=a=>{if(a==='enter'&&input.device==='pad'&&!ended)return;acts!(a)}
 ui.innerHTML=`<div class="nave panel stage"><header><h1>${words.name()}</h1><p class="when">${when(starts)}</p></header><footer><p class="tells" role="status"></p><div class="bar"><div class="actions"><button data-act="back" data-first>${words.leave()}</button></div></div></footer></div>`
 announce(words.name()+', '+when(starts));if(app.byHand)land('yard-hall')
 // The box of the evening is taken down before the hall is built.
 later(80,()=>void build(mine))
}
async function build(mine:number){
 try{
  const v=app.view,at=t!.e.at,course=visit(t!.course,places.paris.site!,t!.e.h.look,places.paris.sand);await loadThings();if(mine!==turn)return
  const h=await hall(v,course,{look:t!.look,who:{seed:t!.mood.seed,lively:t!.mood.lively},body:t!.body},{preset:presetOf(app.cfg.quality,v.software)});if(mine!==turn){h.dispose();return}
  set=h;play=walking(h,{looks:looksOf(course,t!.l,at),patience:g=>patience(t!.l,g),lively:t!.mood.lively,seed:t!.mood.seed,habit:habitsOf(t!.e.h.id),say:(k,p,g,pulled)=>{
   const c=v.camera,side=()=>{const d=p.clone().project(h.camera);void c;return Math.max(-.8,Math.min(.8,d.z<1?d.x:-d.x))}
   if(k==='step')hear?.step(.8,.15)
   else if(k==='out')hear?.switch_(1,side())
   else if(k==='stops'){tells(isNew('hall')?words.stops():words.fence(g!.num));hear?.play('blow',.55,.1,1.15)}
   else if(k==='pulled')tells(words.slack())
   else if(k==='touch')hear?.sniff(.9,.1)
   else if(k==='seen'){
    hear?.play('blow',.8,.1,.85);didOnce('hall')
    // What he has seen is his from now on, wherever the walk ends.
    const c=app.disk.career!;t!.l=saw(t!.l,g!,pulled!,at);keep(c.state!,t!.e.h,t!.l,at);persist();seen.push(g!.num);tells(words.fence(g!.num))
   }else if(k==='end')later(1500,finish)
  }})
  void h.sweeps(pan=>{if(set===h)hear?.broom(.5,pan)}).catch(()=>{})
  running=true;app.lastView=0
 }catch(error){console.error(error);if(mine===turn){down();toast(words.failed());tonight.without()}}
}
function down(){
 turn++;for(const n of timers.splice(0))clearTimeout(n)
 play?.dispose();play=undefined;if(set){set.dispose();set=undefined;restThings()}hands?.dispose();hands=undefined;hear?.dispose();hear=undefined;running=showing=false
 if(steer){input.steerCam=steer;steer=undefined}if(acts){input.action=acts;acts=undefined}
 document.body.classList.remove('in-hall','hall-dark');canvas.classList.remove('away');app.menuDirty=true;app.lastView=0
}
let guarded=false
function guard(){if(guarded)return;guarded=true;new MutationObserver(()=>{if(app.screen!=='yard-hall'&&document.body.classList.contains('in-hall'))down()}).observe(ui,{childList:true})}
let quiet=0
function tells(text:string,ms=3600){const p=q('.tells');if(!p||ended)return;clearTimeout(quiet);p.textContent=text;p.classList.add('on');quiet=window.setTimeout(()=>p.classList.remove('on'),ms);announce(text)}

// The last row is out, or somebody goes back earlier. What it was worth stands on the
// dark picture, in the same figures as on every other evening.
function finish(){
 if(ended||!t||!booked)return
 ended=true;hands?.dispose();hands=undefined;if(acts)input.action=acts
 const root=ui.querySelector('.nave')!,w=q('.when')!;root.classList.add('afterwards');document.body.classList.add('hall-dark');w.textContent=when(starts+20)
 const line=words.seen(seen),p=q('.tells')!;clearTimeout(quiet);p.textContent=line;p.classList.toggle('on',!!line);p.insertAdjacentHTML('afterend',`<p class="worth">${two(booked.then,booked.was)}</p>`)
 q('.actions')!.innerHTML=`<button class="primary" data-act="back">${tr`Back`}</button>`;take(q('.actions button')!,false);if(line)announce(line)
}
function out(){
 if(!ended&&booked){finish();if(app.screen!=='yard-hall')app.screen='yard-hall';return}
 down();const p=screenOf(back);if(p?.open&&back!=='yard-hall'&&back!=='yard-evening')p.open();else screenOf('career')!.open!()
}
onScreen('yard-hall',{open,back(){if(ended||!booked)return false;finish();return true},frame(now,dt){
 if(!play||!set||!running)return
 const software=app.view.software,none={x:0,y:0,on:false,down:false};hands?.step(dt)
 // Whoever steers with the arrows looks straight ahead again when he lets go of them, and does not walk in circles.
 if(hands?.by==='keys'&&!hands.steering)hands.hand.x*=Math.exp(-dt*5)
 // The pointer still lies on the button that opened the page. It steers once it has moved.
 let hand=hands?.hand??none;if(hand.on&&input.device!=='touch'){lay??=hand.x;if(Math.abs(hand.x-lay)>.05)lay=9;if(lay<9)hand={...hand,x:0}}
 if(showing){
  play.step(dt,hand,app.cfg.reduced);const s=play.state
  if(!ended){
   const m=Math.floor(starts+20*Math.min(1,s.t/ends)),c=when(m),w=q('.when');if(w&&w.textContent!==c)w.textContent=c;set.clock(m)
   if(s.t>.9&&s.t-dt<=.9&&isNew('hall'))tells(words.hint[input.device==='pad'?'pad':input.device==='touch'?'touch':app.byHand||hands?.by==='keys'?'keys':'mouse'](),6000)
  }
  set.attend(dt,play.noseAt())
  hear?.bed('wind',.22)
 }else if(!app.pendingDraw){play.step(1e-3,none,true);play.draw(innerWidth,innerHeight,true);app.pendingDraw=firstView(app.view.r);return}
 if(!showing){if(!canDraw())return;discardDraw();showing=true;booked=tonight.walked();t!.l=booked.life;canvas.classList.remove('away');app.lastView=0}
 if(now-app.lastView<(software?40:gaps[app.cfg.fps]-1.5)||!canDraw())return
 discardDraw();play.draw(innerWidth,innerHeight,false,Math.min(.1,(now-app.lastView)/1000));app.lastView=now
 if(software)app.pendingDraw=firstView(app.view.r)
}})
onScreen('hall-out',{open:out})
on('eve-hall',open)
addEventListener('resize',()=>{if(app.screen==='yard-hall')app.lastView=0})
export const peekHall=()=>({play,set,showing,running,ended,seen,t,booked,hands})
