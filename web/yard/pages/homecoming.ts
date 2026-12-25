// Sunday night after a big class: the lorry stands in the yard, and he comes home. It opens
// in place of the button that leaves the show, and what that button does comes afterwards.
// When it is shown stands in homecoming/rules.ts, what one sees in homecoming/coming.ts.
import {Color} from 'three'
import './homecoming.css'
import {homeWords as words} from '../../../content/yard/homecoming'
import {low,quality} from '../../app/apply'
import {page} from '../../app/flow'
import {input} from '../../app/input'
import {gaps} from '../../app/loop'
import {canDraw,discardDraw} from '../../app/preview'
import {onScreen} from '../../app/screens'
import {app,canvas} from '../../app/state'
import {dayAt} from './today'
import {land} from '../../focus'
import {firstView} from '../../present'
import {announce,ui} from '../../ui'
import {input as handOf,type Input} from '../barn/input'
import {stage,type Stage} from '../barn/stage'
import {loadThings,restThings} from '../barn/things'
import {coming,type Coming,type Said} from '../homecoming/coming'
import {clock,gate,nightOf,type Night} from '../homecoming/rules'
import {voices} from '../homecoming/voices'
import {didOnce,isNew} from '../known'
import {habitsOf} from '../habits'
import {besides,bodyIn,dressed,lifeIn,moodOf,stalls,type Stall} from './stalls'

const id='yard-homecoming',none={x:0,y:0,on:false,down:false}
let n:Night|undefined,then:(()=>void)|undefined,seen='',set:Stage|undefined,play:Coming|undefined,hands:Input|undefined,hear:ReturnType<typeof voices>|undefined,turn=0,running=false,showing=false,told=false,black=false,left=false,waits=0,shut=false,quiet=9,ends:AbortController|undefined,steer:typeof input.steerCam|undefined,acts:typeof input.action|undefined,timers:number[]=[]
const later=(ms:number,f:()=>void)=>{const t=turn;timers.push(window.setTimeout(()=>{if(t===turn&&app.screen===id)f()},ms))}
// Shown where the barn is drawn at all: not on the smallest setting, and in software only for whoever has asked for everything.
const can=()=>!shut&&!low()&&!!app.view?.models()&&(!app.view.software||app.cfg.quality===3)
gate.open=(on,night)=>{
 const q=can()?night??nightOf(app.disk?.career):undefined;if(!q||q.key===seen||app.screen===id)return false
 n=q;then=on;seen=q.key;open();return true
}
function open(){
 guard();page(id,'homecoming-out');quality(true);const mine=++turn;running=showing=told=black=left=false;waits=0
 document.body.classList.add('in-nightyard','nightyard-dark');canvas.classList.add('away')
 app.audio.clear();hear=voices(app.audio,()=>app.cfg.horseMix);hands=handOf(canvas,true);steer??=input.steerCam;acts??=input.action
 // The big button of the pad leads him, and only the way back leaves the page.
 input.steerCam=()=>{};input.action=a=>{if(a==='enter'&&input.device==='pad')return;acts!(a)}
 ui.innerHTML=`<div class="nightyard panel stage"><header><h1>${n!.horse.name}</h1><p class="when">${clock}</p></header><footer><p class="tells" role="status"></p><div class="bar"><div class="actions"><button data-act="back" data-first>${words.leave()}</button></div></div></footer></div>`
 watched();announce(n!.horse.name+', '+clock);if(app.byHand)land(id)
 later(60,()=>void build(mine))
}
// The picture has the page for itself. The way out shows when somebody moves something, and goes
// again when nothing has moved for a while. The first press of Enter only brings it up.
const rests=5
function watched(){
 ends?.abort();ends=new AbortController();quiet=rests;const o={signal:ends.signal,capture:true}
 addEventListener('keydown',e=>{const first=quiet>=rests;quiet=0;if(first&&e.code==='Enter'){e.preventDefault();e.stopImmediatePropagation()}},o)
 addEventListener('pointerdown',()=>{quiet=0},o);addEventListener('pointermove',e=>{if(Math.hypot(e.movementX,e.movementY)>2)quiet=0},o)
}
function says(k:Said,loud:number,pan:number){
 const h=hear;if(!h)return
 if(k==='call'){h.call(pan);later(5200,()=>hear?.dog())}else if(k==='answer')h.answer(loud);else if(k==='nicker')h.answer(.4+.5*loud,-.35)
 else if(k==='step')h.hoof('stone',loud,pan);else if(k==='ramp')h.hoof('wood',Math.min(1,.35+loud),pan)
 else if(k==='bolt')h.play('bolt2',.8,-.2);else if(k==='scrape')h.rustle(1,pan);else if(k==='down')h.thud(loud,pan)
 else if(k==='grunt'){h.rustle(.9*loud,pan);h.play('blow',.45*loud,pan,.72)}else if(k==='up'){h.thud(.7,pan);h.rustle(1,pan)}
 else if(k==='shake'){h.rustle(.7,pan);later(900,()=>hear?.play('blow',.9,pan,.9))}else if(k==='blow')h.play('blow',loud,pan)
 else if(k==='snap'){h.play('bolt1',.5,pan,1.75);h.click(pan)}
 else if(k==='click')h.click()
 else if(k==='rolls')h.rolls()
 else if(k==='dark'){h.knock(.8,.35);later(130,()=>hear?.play('bolt1',.6,.3,.86));blacken()}
 else if(k==='home')later(0,out)
}
// The door is shut and there is nothing to see. From here on he is only heard.
function blacken(){black=true;discardDraw();document.body.classList.add('nightyard-black')}
// Skip, and the way back: the light goes out at once, one hears him for a moment, and it goes on from the same dark.
function leaves(){
 if(!then||app.screen!==id){out();return}
 if(left)return
 if(!showing){out();return}
 left=true;if(!black){hear?.click();blacken()}later(1500,out)
}
async function build(mine:number){
 try{
  const v=app.view,models=v?.models(),c=app.disk?.career,g=n!.guest;if(!models||g===undefined&&!c)throw Error('No picture of the yard')
  const all=stalls(g===undefined?c:undefined),i=g??all.list.findIndex(s=>s.horse.id===n!.horse.id),me=all.list[i] as Stall,mood=moodOf(lifeIn(me,n!.at),n!.at),look=dressed(me.horse,n!.at)
  const [s]=await Promise.all([stage(v.r,models,app.idle,{low:false,rich:app.cfg.quality===3||app.cfg.quality!==1&&!v.software,software:v.software}),loadThings()])
  if(mine!==turn){s.dispose();return}
  set=s;const p=await coming(s,{look,who:{seed:mood.seed,lively:mood.lively},body:bodyIn(me,all.saved),others:besides(all,i,q=>dressed(q.horse,all.at)),leather:look.leather==='black'?'black':'oak',won:n!.won,few:v.software,still:app.cfg.reduced,habit:g===undefined?habitsOf(me.horse.id):undefined,say:(k,l,pan)=>{if(showing)says(k,l,pan)}})
  if(mine!==turn){p.dispose();return}
  play=p;await s.ready().catch(()=>{});if(mine===turn){running=true;app.lastView=0}
 // Without the picture the show is left as it always was.
 }catch(error){console.error(error);if(mine===turn){shut=true;out()}}
}
function down(softly=false){
 turn++;for(const t of timers.splice(0))clearTimeout(t)
 play?.dispose();play=undefined;if(set){set.dispose();set=undefined;restThings()}hands?.dispose();hands=undefined;hear?.dispose(softly);hear=undefined;running=showing=black=left=false
 ends?.abort();ends=undefined;if(steer){input.steerCam=steer;steer=undefined}if(acts){input.action=acts;acts=undefined}
 document.body.classList.remove('in-nightyard','nightyard-dark','nightyard-black');canvas.classList.remove('away');app.menuDirty=true;app.lastView=0
}
// The next page comes out of the dark: the last picture on the canvas is a black one, nothing fades back, and the last one hears is him.
function out(){
 const on=then,r=app.view?.r;then=undefined;if(r&&(showing||black)){const was=r.getClearColor(new Color()),much=r.getClearAlpha();r.setRenderTarget(null);r.setClearColor(0,1);r.clear();r.setClearColor(was,much)}
 down(true);on?.()
}
let guarded=false
function guard(){if(guarded)return;guarded=true;new MutationObserver(()=>{if(app.screen!==id&&document.body.classList.contains('in-nightyard')){then=undefined;seen='';down()}}).observe(ui,{childList:true})}
function hint(on:boolean){const p=ui.querySelector<HTMLElement>('.nightyard .tells');if(!p)return;if(on&&!p.textContent){p.textContent=words.hint[input.device==='pad'?'pad':input.device==='touch'?'touch':app.byHand||hands?.by==='keys'?'keys':'mouse']();announce(p.textContent)}p.classList.toggle('on',on)}
onScreen(id,{open:()=>{if(then)open()},frame(now,dt){
 if(!play||!set||!running)return
 const software=app.view.software;hands?.step(dt)
 {const pad=hands?.by==='pad'&&hands.hand.down||[...navigator.getGamepads?.()??[]].some(q=>q?.buttons.some(b=>b.pressed)),e=ui.querySelector('.nightyard');quiet=pad?0:showing?quiet+dt:quiet;e?.classList.toggle('used',showing&&quiet<rests);e?.classList.toggle('watching',showing&&play.state.t>4)}
 if(left){hear?.bed('chew',1);hear?.air('box',dayAt(23,true),.1);return}
 if(showing){
  const hand=hands?.hand??none,s=play.state;play.step(dt,hand,innerWidth,innerHeight)
  // How to walk is said once in a life, and again to whoever stands there and waits.
  if(s.place==='ramp'){waits+=dt;if(!told&&waits>(isNew('homecoming')?4.6:9)){told=true;hint(true)}}else if(told&&hand.down){told=false;hint(false)}
  if(s.place==='aisle')didOnce('homecoming')
  {const out=s.place==='ramp'||s.place==='yard';hear?.air(out?'yard':'box',dayAt(23,true),out?.5:black?.1:.2)};hear?.bed('chew',black?1:s.doing==='eats'&&s.phase>1.2?.8:0)
  if(black)return
 }else if(!app.pendingDraw){play.step(1e-3,none,innerWidth,innerHeight);play.draw(innerWidth,innerHeight);app.pendingDraw=firstView(app.view.r);return}
 if(!showing){if(!canDraw())return;discardDraw();showing=true;hear?.cools();canvas.classList.remove('away');document.body.classList.remove('nightyard-dark');app.lastView=0}
 if(now-app.lastView<(software?40:gaps[app.cfg.fps]-1.5)||!canDraw())return
 discardDraw();play.draw(innerWidth,innerHeight);app.lastView=now
 if(software)app.pendingDraw=firstView(app.view.r)
}})
onScreen('homecoming-out',{open:leaves})
addEventListener('resize',()=>{if(app.screen===id)app.lastView=0})
export const peekHomecoming=()=>({play,set,showing,running,n,hands})
