// Going for a ride: the girth, and out through the door of the barn into the
// light in which the ride begins (barn/rideout.ts).
//   goRiding(horse, then)   plays it for a horse that stands in the yard, then calls `then`
// `then` is called once, whatever happens: when the film is over, on any press,
// and at once when there is no barn to be seen, no time for it, or anything
// fails. Nothing in here knows where the ride goes.
import './riding-out.css'
import {tr} from '../../../content/text'
import {nowAtHome,yard as home} from '../../home/light'
import {on} from '../../app/actions'
import {low} from '../../app/apply'
import {page} from '../../app/flow'
import {input} from '../../app/input'
import {gaps} from '../../app/loop'
import {canDraw,discardDraw} from '../../app/preview'
import {onScreen} from '../../app/screens'
import {app} from '../../app/state'
import {firstView} from '../../present'
import {announce,ui} from '../../ui'
import {lookOf} from '../../wardrobe'
import {gait} from '../barn/gait'
import {outside} from '../barn/meadow-set'
import {loadMorning} from '../barn/morning'
import {film,rideOut,type RideOut} from '../barn/rideout'
import {didOnce,isNew} from '../known'
import {wornBy,type Kept} from '../record'
import {bodyIn,front,lifeIn,moodOf,stalls,type Stall} from './stalls'
import {frame as box,onceShown,peek} from './yard'

// So long one waits for the first picture, in milliseconds. Then the ride begins without it.
export const patience={ms:3500}
type On={ride?:RideOut,then:()=>void,horse:Kept,time:number,began:number,short:boolean,shown:boolean,ready:boolean,steps:number[],heard:Set<string>,acts:typeof input.action,timer:number}
let now:On|undefined
const hour=()=>{const h=home.read?.()??nowAtHome();return {hour:{at:h.at,wet:h.wet},week:h.week,seed:h.seed}}
// The sky and the ground outside are fetched while one still stands at the box.
export function saddleUp(){const h=hour();void loadMorning(outside(h.hour,h.week,h.seed)).catch(()=>{});void app.audio.packs.load().catch(()=>{})}
onceShown.push(saddleUp)
// And while he stands at the box longer than somebody who only passes, the film is built
// as well, unseen, so that a press on RIDE is answered with a picture and not with a wait.
// Once for each horse in front. If another horse steps up, or the barn goes, so does it.
export const early={after:5000,on:(low:boolean,software:boolean)=>!low&&!software}
type Ready={horse:Kept,made:object,key:string,ride?:RideOut,work:Promise<RideOut|undefined>,over:boolean}
let ready:Ready|undefined,looking=0
// The hour, and the coat as it is now: whoever has groomed since rides a clean horse.
const keyOf=(horse:Kept|undefined)=>horse?JSON.stringify([hour(),wornBy(horse,front.at)]):''
function letGo(){const r=ready;ready=undefined;if(!r)return;r.over=true;if(r.ride)try{r.ride.dispose()}catch(error){console.error(error)}}
const make=(horse:Kept,made:NonNullable<ReturnType<typeof peek>['made']>,stall:Stall,at:number,saved:boolean)=>{
 const h=hour(),mood=moodOf(lifeIn(stall,at),at),own=lookOf(horse.look),y=app.disk.career?.state,rider={...own.rider,team:y?.team??own.rider.team,number:0}
 return rideOut(made.set,app.view.models()!,app.idle,{horse:{look:{...own,rider,who:y?.rider??own.who,horse:wornBy(horse,at)},body:bodyIn(stall,saved),seed:mood.seed,lively:mood.lively},...h})
}
function ahead(){
 clearTimeout(looking);looking=window.setTimeout(ahead,1500)
 const {made,showing,mode}=peek()
 if(now)return
 if(ready&&(ready.made!==made||!made.work&&(ready.horse!==front.horse||ready.key!==keyOf(front.horse))))letGo()
 if(!made){clearTimeout(looking);return}
 // Never while the hands work, and only for a horse that may go today.
 if(ready||!showing||mode!=='box'||app.screen!=='yard'||made.work||!made.settled||document.hidden||app.cfg.reduced||!early.on(low(),app.view.software)||performance.now()-since<early.after||!document.querySelector('[data-act="yard-ride"],[data-act="monday-first"]'))return
 const all=stalls(app.disk.career),horse=front.horse,stall=all.list.find(s=>s.horse===horse);if(!horse||!stall||stall.away)return
 const r:Ready={horse,made,key:keyOf(horse),over:false,work:Promise.resolve(undefined)};ready=r
 r.work=make(horse,made,stall,all.at,all.saved).then(async q=>{if(r.over||peek().made!==made){q.dispose();return undefined}r.ride=q;await made.set.ready().catch(()=>{});return q}).catch(error=>{console.error(error);if(ready===r)ready=undefined;return undefined})
}
let since=0
onceShown.push(()=>{since=performance.now();clearTimeout(looking);looking=window.setTimeout(ahead,1500)})
export const riding=()=>now
export function goRiding(horse:Kept,then:()=>void){
 if(now){finish();return}
 const {made,showing}=peek(),models=app.view?.models(),all=stalls(app.disk.career),stall=all.list.find(s=>s.horse===horse)
 if(!made||!showing||!models||!stall||app.cfg.reduced){then();return}
 const seed=(stall as Stall).seed,tries=['ride-out-1-'+seed,'ride-out-2-'+seed],times=tries.filter(k=>!isNew(k)).length
 const mine:On=now={then,horse,time:0,began:0,short:times>1,shown:false,ready:false,steps:[],heard:new Set(),acts:input.action,timer:window.setTimeout(()=>{if(now===mine&&!mine.shown)finish()},patience.ms)}
 page('yard-riding','riding-on');ui.innerHTML=`<div class="riding-out"><button data-act="riding-on" aria-label="${tr`Skip`}"></button></div>`;announce(tr`${horse.name} goes out`)
 input.action=()=>finish();addEventListener('keydown',press,true);sound('creak',.55,-.1)
 const had=ready?.horse===horse&&ready.made===made&&ready.key===keyOf(horse)?ready:undefined;if(had)ready=undefined;else letGo()
 // One picture first, so that the press has its answer, then the work.
 requestAnimationFrame(()=>setTimeout(async()=>{
  if(now!==mine)return
  try{
   // Whoever rides for this career, in the colours of its nation, and no number at home.
   const ride=await had?.work??await make(horse,made,stall,all.at,all.saved)
   if(now!==mine){if(peek().made===made)ride.dispose();return}
   mine.ride=ride;await made.set.ready().catch(()=>{});if(now!==mine)return
   mine.ready=true;for(const k of tries)if(isNew(k)){didOnce(k);break}
   app.lastView=0
  }catch(error){console.error(error);if(now===mine)finish()}
 }))
}
// Any press ends it, and does nothing else.
function press(e:KeyboardEvent){if(e.repeat||['Shift','Control','Alt','Meta'].includes(e.key))return;e.preventDefault();e.stopImmediatePropagation();finish()}
function finish(){
 const n=now;if(!n)return
 now=undefined;clearTimeout(n.timer);removeEventListener('keydown',press,true);input.action=n.acts;const world=peek().made
 // The next page comes first: it takes the barn down, and there is no picture between.
 try{n.then()}finally{if(n.ride&&world)try{n.ride.dispose()}catch(error){console.error(error)}}
}
const long=(n:On)=>n.short?film.short:film.girth+film.out
function show(n:On,cut=false){
 const w=innerWidth,h=innerHeight,first=n.short?0:film.girth,out=n.time>=first
 n.ride!.at(out?film.out-(long(n)-n.time):n.time,out?'out':'girth',w,h);n.ride!.draw(w,h,cut);return out
}
// Four beats on concrete, and on gravel from the door on.
function hears(n:On,out:boolean){
 const once=(k:string,at:number,f:()=>void)=>{if(n.time>=at&&!n.heard.has(k)){n.heard.add(k);f()}}
 if(!out){once('pull',.26,()=>sound('creak',.8,-.15));once('tongue',.80,()=>sound('iron',.35,-.15));once('blow',1.0,()=>sound('blow',.4,-.4));return}
 const t=film.out-(long(n)-n.time),s=t*film.pace+n.ride!.start
 gait.beat.forEach((b,k)=>{const i=Math.floor(s/gait.stride-b),had=n.steps[k];n.steps[k]=i;if(had!==undefined&&i>had){const hard=n.ride!.inside(t,k%2===1);sound(hard?'road':'sand',(hard?.62:.75)*(k%2?1:.86),k<2?-.22:.22,.97+.05*((i*.618+k*.37)%1))}})
 if(n.short)once('blow',.9,()=>sound('blow',.35,0));else once('snort',film.girth+1.9,()=>sound('blow',.45,0))
}
// One take of the recordings in public/sound. Without them it is silent.
let nth=0
function sound(group:string,level:number,pan=0,rate=1){
 const {a,fx,packs}=app.audio as unknown as {a?:AudioContext,fx?:GainNode,packs?:{count(g:string):number,take(g:string,n:number):{buffer:AudioBuffer,loud:number}|undefined}},many=packs?.count(group)
 if(!a||!fx||a.state!=='running'||!many)return
 const take=packs!.take(group,(nth+=3)%many);if(!take)return
 const node=a.createBufferSource(),gain=a.createGain(),side=a.createStereoPanner();node.buffer=take.buffer;node.playbackRate.value=rate;gain.gain.value=level*app.cfg.horseMix*10**((-19-take.loud)/20);side.pan.value=pan
 node.connect(gain).connect(side).connect(fx);node.onended=()=>{node.disconnect();gain.disconnect();side.disconnect()};node.start()
}
onScreen('yard-riding',{frame(t,dt){
 const n=now;if(!n)return
 // Until the first picture is there, the horse looks over its door as before.
 if(!n.ready){box(t,dt);return}
 const software=app.view.software
 if(!n.shown){
  if(!n.began){if(!canDraw())return;discardDraw();show(n,true);n.began=t;app.pendingDraw=firstView(app.view.r);return}
  if(!canDraw())return
  discardDraw();n.shown=true;n.began=t;app.lastView=0;return
 }
 // A slow machine leaves pictures out. It does not make the film longer.
 n.time=Math.max(n.time+Math.min(dt,.05),(t-n.began)/1000-.4)
 if(n.time>=long(n)){finish();return}
 const first=n.short?0:film.girth;hears(n,n.time>=first)
 if(t-app.lastView<(software?40:gaps[app.cfg.fps]-1.5)||!canDraw())return
 discardDraw();show(n);app.lastView=t;if(software)app.pendingDraw=firstView(app.view.r)
}})
onScreen('riding-on',{open:finish})
on('riding-on',finish)
