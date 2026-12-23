// The first page stands in the barn: a horse looks over the door of his box to
// see who comes. The page is there at once with a still picture of the same
// view, and the living barn fades in over it when its first picture is drawn.
// On the software renderer, with "Performance" and with reduced motion the
// still stays.
import {low} from '../app/apply'
import {gaps} from '../app/loop'
import {canDraw,discardDraw} from '../app/preview'
import {app,canvas} from '../app/state'
import {intro} from '../../content/courses'
import {firstView} from '../present'
import {ui} from '../ui'
import {dressed,lifeIn,moodOf,stalls} from '../yard/pages/stalls'
import {barnScene,type BarnScene,type Guest} from './barn-front-scene'
import './barn-front.css'
import './loading'
export type BarnFront={
 // Puts up the still picture and starts to build the living one behind it.
 // Safe to call again while it is open: it looks whether another horse came.
 open():void
 // One picture further. Call it from the frame of the page that is in front.
 frame(now:number,dt:number):void
 // Everything goes, at once. Safe to call when nothing is open. Call it before
 // the arena draws its first picture: the barn bends light in shared shaders.
 close():void
 // The living horse is on the page.
 readonly alive:boolean
 readonly on:boolean
}
// Who looks over the door: the first horse of the career that is at home, else
// the horse of the last ride, else Thalia.
export function guest():Guest&{key:string}{
 const all=stalls(app.disk.career),last=app.disk.rides.find(q=>q.c!==intro),s=all.saved?all.list.find(q=>!q.away)??all.list[0]:all.list[last?.c.circuit?.mount??last?.horse??0]??all.list[0]
 const look=dressed(s.horse),mood=moodOf(lifeIn(s,all.at),all.at)
 return {look,who:{seed:mood.seed,lively:mood.lively},key:JSON.stringify([look,mood.seed])}
}
// The still of the last horse is kept, so that the next start opens on him and
// not on Thalia. Read at once: the sign of the load shows the same picture.
const shelf='last-stride-barn'
let kept=''
const hangUp=(key:string,picture:string)=>{kept=key;document.documentElement.style.setProperty('--barn',`url("${picture}")`)}
try{const [key,picture]=JSON.parse(localStorage.getItem(shelf)??'[]');if(key&&/^data:image\/(webp|jpeg);base64,[\w+/=]+$/.test(picture))hangUp(key,picture)}catch{}
// There is one barn, whoever opens it.
let scene:BarnScene|undefined,turn=0,key='',open=false,alive=false,drawn=false,ready=false,last=0,since=0,plate:Element|undefined
const layer=document.createElement('div');layer.id='barn';canvas.before(layer)
const lives=()=>!app.cfg.reduced&&!matchMedia('(prefers-reduced-motion:reduce)').matches&&app.cfg.quality!==1&&!low()&&!app.view.software&&!!app.view.models()
const rich=()=>app.cfg.quality!==1
function drop(){
 turn++;if(scene){discardDraw();scene.dispose()}
 scene=undefined;alive=drawn=ready=false;since=0;document.body.classList.remove('barn-alive')
}
async function build(who:ReturnType<typeof guest>){
 const mine=++turn,v=app.view
 try{
  const made=await barnScene(v.r,v.models(),app.idle,{low:low(),rich:rich(),software:v.software},who)
  if(mine!==turn){made.dispose();return}
  scene=made;made.step(0,innerWidth,innerHeight);await made.ready();if(mine===turn)ready=true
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
  document.body.classList.add('barn');open=true
  if(!lives()){if(scene)drop();return}
  const who=guest(),k=who.key+low()
  if(scene&&k===key||!scene&&k===key&&turn&&since)return
  drop();key=k;since=1;void build(who)
 },
 frame(now,dt){
  if(!open||!scene||!ready)return
  if(!alive){
   // The first picture is drawn out of sight.
   if(!drawn){scene.draw(innerWidth,innerHeight);app.pendingDraw=firstView(app.view.r);drawn=true;return}
   if(!canDraw())return
   discardDraw();alive=true;last=now;document.body.classList.add('barn-alive')
  }
  void dt
  if(now-last<gaps[app.cfg.fps]-1.5||!canDraw())return
  discardDraw()
  const here=ui.querySelector('.here')
  if(here&&here!==plate){if(plate){const b=here.getBoundingClientRect();scene.notice((b.left+b.right)/2/innerWidth,(b.top+b.bottom)/2/innerHeight)}plate=here}
  const took=Math.min(.1,(now-last)/1000);last=now;since+=took
  scene.step(took,innerWidth,innerHeight);scene.draw(innerWidth,innerHeight)
  if(since>4&&kept!==key&&since<1e6){since=1e6;remember()}
 },
 close(){
  if(!open)return
  open=false;drop();key='';plate=undefined;document.body.classList.remove('barn');app.menuDirty=true;app.lastView=0
 },
 get alive(){return alive},get on(){return open}
}
// `still` keeps the photograph: nothing is built, nothing moves.
export function barnFront(still=false):BarnFront{
 if(!still)return barn
 return {open(){document.body.classList.add('barn');open=true},frame(){},close:barn.close,alive:false,get on(){return open}}
}
// For the tests and for whoever takes the still.
export const peek=()=>({scene,open,alive,ready,key,kept})
