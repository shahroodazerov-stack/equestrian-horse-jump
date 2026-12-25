// The replay on the air: which cut is on, which camera takes the picture, how
// fast it runs and what is drawn over it. The loop asks once before a picture
// (aim) and once after it (mark), and the ride tells every tick. The rules are
// in web/director.ts, pace.ts, why.ts and decisive.ts. This file only plays them.
import {PerspectiveCamera} from 'three'
import {tr} from '../../../content/text'
import {analysis,cutAt,cuts,plain,type Cut} from '../../director'
import {coreOf} from '../../riding-core'
import {Run} from '../../run'
import {announce,el,icon,ui} from '../../ui'
import type {Ride} from '../../vault'
import {on} from '../../app/actions'
import {camName} from '../../app/ride/hud'
import {onRide} from '../../app/ride/listen'
import {actionStop,seek} from '../../app/ride/replay'
import {app,canvas} from '../../app/state'
import {input} from '../../app/input'
import {against} from './against'
import {chosen,decisive,type Decisive} from './decisive'
import {Lines} from './lines'
import {taken as recorded} from './live'
import {pace,speedAt,type Mark} from './pace'
import type {Eye} from './shots'
import {Stock,type At} from './stock'
import {wipe,type Plate} from './wipe'
import {carriage,tilting} from '../../view/tv'
type Scene={d:Decisive,marks:Mark[],list:Cut[],after:'stop'|'round',auto:boolean,speed:number,hud:boolean,over:boolean}
let ride:Ride|undefined,film:Stock|undefined,round:Cut[]|undefined,told:Decisive|undefined,scene:Scene|undefined,encore=false,cut:Cut|undefined,busy=false
let orbit=0,tilt=0
// The man behind the tripod goes up and down with the jump a moment later than the horse, and
// his picture doesn't stop dead when it lands. `held` is the tick of his last picture.
const operator=carriage();let held=-1e9
const eye=new PerspectiveCamera(30,1,.04,1800),lines=new Lines()
// The camera and the tick of the picture that is being drawn. The tick can lie
// between two of the ride.
let taken:PerspectiveCamera|undefined,moment=0
const measured=(r:Ride)=>r.c.mode!==1&&r.steps.length>0
// The film of a ride is made once, when somebody first asks for it.
function develop(){
 if(!ride||!measured(ride))return
 if(!film){const r=ride;film=recorded(r)?.film??new Stock(new Run(coreOf(r.version),r.c,r.horse,r.help,r.fatigue,r.start,r) as never)}
 return film
}
// Loads a ride. `whole` is a round from its start: it is cut like a broadcast,
// and at its end comes the fence that decided it.
export function load(r:Ride,whole:boolean):Cut[]|undefined{
 off();ride=r;film=undefined;told=undefined;round=undefined;encore=false
 if(!whole)return
 const free=measured(r)&&r.c.mode!==2&&!app.cfg.reduced
 round=free?cuts(develop()!):plain(r);encore=free&&!!film!.efforts.length
 return round
}
export const roundCuts=()=>scene?.list??round??(ride&&measured(ride)&&ride.c.mode!==2&&!app.cfg.reduced?cuts(develop()!):ride&&plain(ride))
// The button beside the moments. It stands there when there is a fence to show.
export function button(){
 const at=el('bookmark');if(!at||!ride||!measured(ride)||app.lesson)return
 at.insertAdjacentHTML('afterend',`<button class="plain" data-act="decisive" aria-pressed="false"><kbd>D</kbd>${tr`Decisive fence`}</button>`)
}
function press(on:boolean){ui.querySelector('[data-act=decisive]')?.setAttribute('aria-pressed',String(on))}
// Plays one fence. Without a number it is the one that decided the round.
export function fence(at?:number,direct=false){
 const f=develop();if(!f||!ride||busy)return
 const e=at===undefined?undefined:f.efforts.find(q=>q.gate>=0&&at>=q.lift-6&&at<=q.down+60)
 if(at!==undefined&&!e)return
 told??=decisive(f,ride.result.status===1,against(ride))
 const d=e&&e!==told?.study.effort?chosen(f,e):told;if(!d)return
 show(d,round&&!encored?'round':'stop',direct)
}
let encored=false
function show(d:Decisive,after:Scene['after'],direct=false){
 const f=film!,calm=app.cfg.reduced,start=()=>{
  if(app.screen!=='replay')return
  const hud=scene?.hud??app.hud
  scene={d,marks:calm?[[0,.25]]:pace(d),list:calm?still(d):ride!.c.mode===2?country(d):analysis(f,d),after,auto:true,speed:0,hud,over:false}
  app.hud=true;app.directed=scene.list;cut=undefined;app.audio.clear()
  seek(d.from);scene.speed=app.seekSpeed=speedAt(scene.marks,app.run.s[0]);options(true);press(true)
  if(!app.play){app.play=true;playIcon()}
  app.tickTime=performance.now()
  lines.begin(d,f,el('hud'));el('camname').textContent=camName()
  announce(d.head+'. '+d.say.map(q=>q.text).join(' '))
 }
 if(calm||direct)start();else sweep(start,{no:d.label,word:tr`Replay`})
}
function sweep(change:()=>void,q:Plate){busy=true;wipe(canvas,()=>{busy=false;change()},q)}
// With little motion one camera stands still beside the fence.
const still=(d:Decisive):Cut[]=>ride!.c.mode===2?country(d):[analysis(film!,{...d,kind:'last'}).find(c=>c.shot?.name==='side')!].map(c=>({...c,from:0}))
// In open country the ground rises and falls, and the cameras of the game know it.
const country=(d:Decisive):Cut[]=>[{from:0,cam:0},{from:d.study.effort.lift-58,cam:3}]
const playIcon=()=>{const b=ui.querySelector<HTMLElement>('[data-act="play"]');if(b)b.innerHTML=icon(app.play?'pause':'ride')}
// While the replay sets the speed itself the list says so. Any other choice
// takes the speed into the hand of the player.
function options(own:boolean){
 const s=el('speedplay') as HTMLSelectElement|null;if(!s)return
 s.querySelector('[value="0"]')?.remove()
 if(own)s.insertAdjacentHTML('afterbegin',`<option value="0">${tr`Slow motion`}</option>`)
 s.value=own?'0':String(app.seekSpeed)
}
// Back to the round, from the tick where the fence ends.
export function leave(){
 if(!scene)return
 const {auto,hud}=scene;scene=undefined
 if(auto)app.seekSpeed=1
 app.hud=hud;lines.end();options(false);press(false);cut=undefined
 if(app.directed)app.directed=round
 if(!app.directed)app.cam=3
 if(el('camname'))el('camname').textContent=camName()
 app.view.reset();app.lastView=0
}
export const over=()=>!!scene?.over
// Play after the last picture: the fence again, or the whole round.
export function again(){
 if(!scene)return
 if(encored){encored=false;encore=true;leave();seek(0)}
 else{scene.over=false;scene.auto=true;seek(scene.d.from);scene.speed=app.seekSpeed=speedAt(scene.marks,scene.d.from);options(true)}
}
export function off(){
 if(scene){scene=undefined;lines.end()}
 cut=undefined;taken=undefined;encored=false;busy=false;app.view?.lend()
}
// A seek is a new picture, and until the next frame the camera of the game has it.
export function sought(){app.view.lend();taken=undefined}
// --- Every tick, every picture ----------------------------------------------------
function tick(t:number){
 if(scene&&!scene.over){
  if(scene.auto){
   if(app.seekSpeed!==scene.speed)scene.auto=false
   else{const was=scene.speed;scene.speed=app.seekSpeed=speedAt(scene.marks,t);if(was===1&&scene.speed<1)app.audio.clear()}
  }
  if(t>=scene.d.to){
   if(scene.after==='round')queueMicrotask(leave)
   else{scene.over=true;queueMicrotask(()=>{if(app.screen==='replay'&&scene)actionStop()})}
  }
 }else if(!scene&&encore&&!busy&&app.directed&&app.directed===round&&t>=app.run.rec.ticks-34){
  encore=false;encored=true;told??=decisive(film!,ride!.result.status===1,against(ride!))
  if(told)show(told,'stop')
 }
}
export function aim(pose:Float32Array){
 rest();moment=pose[0]
 // Somebody went to another place in the round.
 if(scene&&!busy&&(app.run.s[0]<scene.d.from-3||app.run.s[0]>scene.d.to+3))leave()
 // "Slow motion" was chosen in the list again.
 if(scene&&app.seekSpeed===0){scene.auto=true;scene.speed=app.seekSpeed=speedAt(scene.marks,app.run.s[0])}
 if(app.directed){
  const now=cutAt(app.directed,app.run.s[0])
  if(now&&now!==cut){cut=now;app.cam=now.cam;orbit=tilt=0;held=-1e9;app.view.reset()}
 }else cut=undefined
 taken=undefined
 if(!cut?.shot?.eye){app.view.lend();return}
 const dt=(moment-held)/120,up=operator.to(pose[17],dt,tilting,dt<0||dt>.55);held=moment
 const horse:At=[pose[1],pose[33]+1.24+up,-pose[2]],e=turned(cut.shot.eye(horse,innerWidth/innerHeight,app.bottomInset))
 through(eye,e,app.bottomInset);taken=eye
 app.view.lend(eye,{focus:Math.hypot(...e.to.map((v,i)=>v-e.at[i])),aperture:app.cfg.reduced?0:e.open*Number(app.cfg.depth),travel:undefined})
}
export function through(c:PerspectiveCamera,e:Eye,inset:number){
 c.aspect=innerWidth/innerHeight;c.fov=e.fov;c.position.set(...e.at);c.up.set(0,1,0);c.lookAt(...e.to)
 // The middle of the picture is the middle of what the bar leaves free.
 if(inset>0)c.setViewOffset(innerWidth,innerHeight,0,.5*innerHeight*inset,innerWidth,innerHeight);else c.clearViewOffset()
 c.updateProjectionMatrix();c.updateMatrixWorld()
}
// While a replay runs and nobody touches anything the bar with the buttons goes,
// and the picture takes its place. Any key, the pad or the pointer brings it back.
let touched=0,framed=0,known:Element|undefined
const stir=()=>{touched=performance.now()}
function rest(){
 const bar=ui.querySelector('.ride-ui'),now=performance.now(),dt=(now-framed)/1000;framed=now
 if(!bar)return
 // Its time begins with its first picture, however long the ring took to load.
 if(bar!==known){known=bar;stir()}
 const pad=input.index>=0?navigator.getGamepads()[input.index]:null
 if(!app.play||app.filming||pad?.buttons.some(b=>b.pressed)||pad?.axes.some(a=>Math.abs(a)>.4))stir()
 const asleep=!app.cfg.reduced&&!app.lesson&&now-touched>2800,full=Math.min(.52,Math.max(0,1-bar.getBoundingClientRect().top/innerHeight))
 bar.classList.toggle('asleep',asleep)
 const want=asleep?0:full,d=want-app.bottomInset
 app.bottomInset=app.cfg.reduced||Math.abs(d)<.002?want:app.bottomInset+d*Math.min(1,dt*7)
 // A replay that stands draws no more pictures. It gets a few until the frame has
 // made room for the bar, or the words would lie over the buttons.
 if(!app.play&&app.bottomInset!==want)queueMicrotask(()=>{app.lastView=0})
}
for(const kind of ['pointermove','keydown','wheel'])window.addEventListener(kind,stir,{passive:true})
// A finger has not seen the buttons that it lands on. Its first touch only wakes them.
let waking=false
window.addEventListener('pointerdown',e=>{waking=e.pointerType==='touch'&&!!ui.querySelector('.ride-ui.asleep');stir()},true)
window.addEventListener('click',e=>{if(waking&&(e.target as HTMLElement).closest?.('.ride-ui')){e.stopImmediatePropagation();e.preventDefault()}waking=false},true)
// A finger or the mouse walks a tripod round what it looks at, until the next cut.
function turned(e:Eye):Eye{
 if(!orbit&&!tilt)return e
 const [x,y,z]=e.at.map((v,i)=>v-e.to[i]),c=Math.cos(orbit),s=Math.sin(orbit)
 return {...e,at:[e.to[0]+x*c-z*s,Math.max(.35,e.to[1]+y+tilt),e.to[2]+x*s+z*c]}
}
canvas.addEventListener('pointermove',m=>{if(taken&&m.buttons&&app.screen==='replay'&&!app.photo){orbit-=m.movementX*.005;tilt+=m.movementY*.02;app.lastView=0}})
export function mark(){
 const bar=innerHeight*app.bottomInset
 el('hud')?.style.setProperty('--bar',Math.max(bar,innerHeight*.034).toFixed(1)+'px')
 if(scene&&app.hud)lines.draw(taken??app.view.camera,moment,cut?.shot?.name??'',bar)
}
on('decisive',()=>{if(busy)return;if(scene&&!scene.over)leave();else if(scene)again();else fence()})
onRide({step(run,live){if(!live&&app.screen==='replay'&&run===app.run)tick(run.s[0])},leave:off})
