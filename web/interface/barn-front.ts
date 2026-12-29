// The first page stands in the barn: a horse looks over the door of his box to
// see who comes. The page is there at once with a still picture of the same
// view, and the living barn fades in over it when its first picture is drawn.
// On the software renderer, with "Performance" and with reduced motion the
// still stays.
import {low} from '../app/apply'
import {calm,gaps} from '../app/pace'
import {ringReady,stopReady} from '../app/coming'
import {canDraw,discardDraw} from '../app/preview'
import {app,canvas} from '../app/state'
import {intro} from '../../content/courses'
import {firstView} from '../present'
import {ui} from '../ui'
import {slateOf} from '../../content/yard/box'
import {dressed,front,lifeIn,moodOf,papersIn,stalls} from '../yard/pages/stalls'
import {frames,barnScene,type BarnScene,type Guest,type Spot} from './barn-front-scene'
import {won} from './rosette-won'
import {door} from './door'
import './barn-front.css'
import './loading'
import './leaf'
export type BarnFront={
 // Puts up the still picture and starts to build the living one behind it.
 // Safe to call again while it is open: it looks whether another horse came.
 open():void
 // One picture further. Call it from the frame of the page that is in front.
 frame(now:number,dt:number):void
 // Another page has come to the front: the player walks to its place.
 page():void
 // Everything goes, at once. Safe to call when nothing is open. Call it before
 // the arena draws its first picture: the barn bends light in shared shaders.
 close():void
 // The living barn gives the canvas free behind a page that covers it. It stays where it is, and the
 // horse is there again with the next page that shows him.
 rest():void
 // It has rested and is wanted again: nothing may be built under it now.
 readonly rested:boolean
 // The living horse is on the page.
 readonly alive:boolean
 readonly on:boolean
}
// Who looks over the door: the horse that a page of the career is about (door.ts), the
// first horse of the career that is at home, the horse of the last ride, or Thalia.
const boxes=()=>stalls(app.disk.career)
export function atDoor(all=boxes()){
 const last=app.disk.rides.find(q=>q.c!==intro)
 return door.met&&['career','found'].includes(app.screen)?door.met:all.saved?all.list.find(q=>!q.away)??all.list[0]:all.list[last?.c.circuit?.mount??last?.horse??0]??all.list[0]
}
export function guest():Guest&{key:string}{
 const all=boxes(),s=atDoor(all)
 const life=lifeIn(s,all.at),look=dressed(s.horse),mood=moodOf(life,all.at),ribbons=won(app.disk,s.horse)
 // The papers remember before whose box one stands, and that is the yard's to say.
 const before=front.horse,slate=slateOf(s.horse,life,all.at,papersIn(s,all.at));front.horse=before
 return {look,who:{seed:mood.seed,lively:mood.lively},slate,won:ribbons,key:JSON.stringify([look,mood.seed,...(ribbons.length?[ribbons]:[])])}
}
// The still of the last horse is kept, so that the next start opens on him and
// not on Thalia. Read at once: the sign of the load shows the same picture.
const shelf='last-stride-barn'
let kept=''
const hangUp=(key:string,picture:string)=>{kept=key;document.documentElement.style.setProperty('--barn',`url("${picture}")`)}
try{const [key,picture]=JSON.parse(localStorage.getItem(shelf)??'[]');if(key&&/^data:image\/(webp|jpeg);base64,[\w+/=]+$/.test(picture))hangUp(key,picture)}catch{}
// --- Where each page stands -----------------------------------------------------
// The first page looks him in the face. One step back is everything else. Shows
// and training are out through the barn door, and what one sets by hand is close
// to the wall. A page that is not named here leaves the player where he is.
const stands:Record<string,Spot>={home:'face',morning:'face',career:'face',found:'face',level:'face',comp:'aisle',archive:'light',circuit:'light',rides:'light',train:'light',field:'light',settings:'wall',aids:'wall'}
let spot:Spot='face'
// How long one is on the way. Nobody runs through a barn, and nobody waits.
const pace=(a:Spot,b:Spot)=>{const [p,q]=[frames[a].wide,frames[b].wide],way=Math.hypot(...p.from.map((v,i)=>v-q.from[i]));return Math.min(1,.7+.06*way)}
// There is one barn, whoever opens it.
let scene:BarnScene|undefined,turn=0,key='',open=false,alive=false,drawn=false,ready=false,last=0,since=0,plate:Element|undefined
const layer=document.createElement('div');layer.id='barn';layer.innerHTML='<i class="face"></i>';canvas.before(layer)
// The photograph of a place, over the one before it, in a fifth of a second.
let hangs:Spot='face'
function hangStill(to:Spot,soft=!alive){
 if(to===hangs)return
 hangs=to;const i=document.createElement('i');i.className=to;layer.append(i)
 const old=()=>{while(layer.firstChild!==i&&i.isConnected)layer.firstChild!.remove()}
 if(soft)void i.animate([{opacity:0},{opacity:1}],{duration:200,easing:'ease-in-out'}).finished.then(old,old);else old()
}
let asked=false
// So that a photograph is there when somebody presses, and nobody waited for it.
function fetchStills(){if(asked||innerWidth<innerHeight*1.1)return;asked=true;for(const s of ['aisle','light','wall'])new Image().src=`./barn-${s}.webp`}
// The next room opens under the last picture of this one.
function dissolve(){
 let last:HTMLElement
 if(alive&&scene){const c=last=document.createElement('canvas'),k=Math.min(1,1600/innerWidth);c.width=Math.round(innerWidth*k);c.height=Math.round(innerHeight*k);scene.draw(innerWidth,innerHeight);c.getContext('2d')!.drawImage(canvas,0,0,c.width,c.height)}
 else last=layer.cloneNode(true) as HTMLElement
 last.id='barn-leaves';last.setAttribute('aria-hidden','true');document.getElementById('barn-leaves')?.remove();canvas.after(last)
 const off=()=>last.remove();void last.animate([{opacity:1},{opacity:1,offset:.12},{opacity:0}],{duration:620,easing:'ease-in-out'}).finished.then(off,off)
}
let walks=0
const lives=()=>!app.cfg.reduced&&!matchMedia('(prefers-reduced-motion:reduce)').matches&&app.cfg.quality!==1&&!!app.view&&!low()&&!app.view.software&&!!app.view.models()
const rich=()=>app.cfg.quality!==1
function drop(){
 turn++;waking++;if(scene){discardDraw();scene.dispose()}
 scene=undefined;alive=drawn=ready=false;since=0;document.body.classList.remove('barn-alive')
}
// These pages show the photograph of a place over everything.
const covered=['circuit','cities','rides']
let resting=false,waking=0,stirred=0
if(typeof addEventListener==='function')for(const e of ['pointermove','pointerdown','keydown','wheel'])addEventListener(e,()=>{stirred=performance.now()},{passive:true})
// The place that is still being built is left at its next pause, and then the canvas is his again.
async function wake(){
 const mine=++waking;stopReady();await ringReady();if(mine!==waking||!scene)return
 app.view.lend();scene.wake();drawn=false;ready=true
}
async function build(who:ReturnType<typeof guest>){
 const mine=++turn,v=app.view
 try{
  await ringReady();if(mine!==turn)return
  const made=await barnScene(v.r,v.models(),app.idle,{low:low(),rich:rich(),software:v.software},who)
  if(mine!==turn){made.dispose();return}
  scene=made;made.step(0,innerWidth,innerHeight);made.go(spot);await made.ready();if(mine===turn)ready=true
 }catch(error){console.error(error);if(mine===turn)drop()}
}
// A picture of him for the next start, once per horse.
function remember(){
 const c=document.createElement('canvas'),k=Math.min(1,1000/innerHeight,1800/innerWidth);if(innerWidth<innerHeight*1.5)return
 c.width=Math.round(innerWidth*k);c.height=Math.round(innerHeight*k);c.getContext('2d')!.drawImage(canvas,0,0,c.width,c.height)
 const picture=c.toDataURL('image/webp',.82);if(picture.length>9e5)return
 kept=key;try{localStorage.setItem(shelf,JSON.stringify([key,picture]))}catch{}
}
const barn:BarnFront={
 open(){
  document.body.classList.add('barn');open=true;this.page();setTimeout(fetchStills,1500)
  if(!lives()){if(scene)drop();return}
  const who=guest(),k=who.key+low()
  if(scene&&k===key||!scene&&k===key&&turn&&since)return
  drop();key=k;since=1;resting=false;void build(who)
 },
 frame(now,dt){
  if(!open||!scene||!ready)return
  this.page()
  if(!alive){
   // The first picture is drawn out of sight.
   if(!drawn){scene.draw(innerWidth,innerHeight);app.pendingDraw=firstView(app.view.r);drawn=true;return}
   if(!canDraw())return
   discardDraw();alive=true;last=now;document.body.classList.add('barn-alive')
  }
  void dt
  if(now-last<(now-stirred>6000&&!scene.walking?calm(gaps[app.cfg.fps]):gaps[app.cfg.fps])-1.5||!canDraw())return
  discardDraw()
  const here=ui.querySelector('.here')
  if(here&&here!==plate){stirred=now;if(plate){const b=here.getBoundingClientRect();scene.notice((b.left+b.right)/2/innerWidth,(b.top+b.bottom)/2/innerHeight)}plate=here}
  const took=Math.min(.1,(now-last)/1000);last=now;since+=took
  scene.step(took,innerWidth,innerHeight);scene.draw(innerWidth,innerHeight)
  if(since>4&&spot==='face'&&!scene.walking&&kept!==key&&since<1e6){since=1e6;remember()}
 },
 rest(){
  if(!open||resting)return;resting=true
  // Not all of him has come yet, the cat for one.
  if(!alive||since<4){drop();return}
  waking++;discardDraw();scene!.sleep();alive=ready=false;document.body.classList.remove('barn-alive')
 },
 page(){
  if(open&&resting&&!covered.includes(app.screen)){resting=false;if(scene)void wake();this.open();return}
  const to=stands[app.screen]??spot;if(!open||to===spot)return
  const long=alive?pace(spot,to):0;spot=to;document.body.dataset.stand=to;stirred=performance.now();scene?.go(to,long);hangStill(to)
  // A page with a photograph of its own shows it when one has come to the door.
  if(long){document.body.classList.add('barn-walk');clearTimeout(walks);walks=window.setTimeout(()=>document.body.classList.remove('barn-walk'),1000*long+250)}
 },
 close(){
  if(!open)return
  if(app.screen==='yard'&&!app.cfg.reduced)try{dissolve()}catch(e){console.warn(e)}
  open=resting=false;drop();spot='face';hangStill('face',false);delete document.body.dataset.stand;clearTimeout(walks);document.body.classList.remove('barn-walk');key='';plate=undefined;document.body.classList.remove('barn');app.menuDirty=true;app.lastView=0
 },
 get alive(){return alive},get rested(){return resting&&!!scene},get on(){return open}
}
door.barn=barn
// `still` keeps the photograph: nothing is built, nothing moves.
export function barnFront(still=false):BarnFront{
 if(!still)return barn
 return {open(){document.body.classList.add('barn');open=true},frame(){},page(){},rest(){},close:barn.close,alive:false,rested:false,get on(){return open}}
}
// For the tests and for whoever takes the still.
export const peek=()=>({scene,open,alive,ready,key,kept,spot})
