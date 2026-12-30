import {tr} from '../../content/text'
import {stops} from '../../content/circuit'
import {schooling} from '../../content/courses'
import {prefetchSetting,settingKeyFor} from '../arena/places'
import {recall,rides} from '../disk'
import {loadEngine} from '../engine/engine'
import {shelf} from '../engine/kept'
import {packsAway} from '../engine/packs'
import {quickShapes} from '../engine/shapes'
import {first,firstTime} from '../interface/first'
import {readSettings} from '../interface/kept-settings'
import {liveCore,openCores} from '../riding-core'
import {Run} from '../run'
import {btn,el,filesLink} from '../ui'
import {damaged,openVault} from '../vault'
import {saddled} from '../view/ring-files'
import {hang,lookOf} from '../wardrobe'
import {answers} from './actions'
import {quality,settings} from './apply'
import {early,setLoadProgress,wish} from './first-page'
import {action} from './flow'
import {toast} from './format'
import {loop} from './loop'
import {behind,goHome} from './pages/home'
import {app,canvas} from './state'

type LazyKey='circuit'|'archive'|'iface'|'four'|'yard'|'show'|'offline'|'speed'
const lazyLoaders:Record<LazyKey,()=>Promise<unknown>>={
 circuit:()=>import('./pages/circuit'),
 archive:()=>import('./pages/archive'),
 iface:()=>import('../interface/feature'),
 four:()=>import('../four/feature'),
 yard:()=>import('../yard/feature'),
 show:()=>import('../show/feature'),
 offline:()=>import('./offline'),
 speed:()=>import('../speed/feature')
}
const lazyPromises=new Map<LazyKey,Promise<unknown>>()
const lazyDone=new Set<LazyKey>()
function loadLazy(key:LazyKey):Promise<unknown>{
 if(lazyDone.has(key))return Promise.resolve()
 let p=lazyPromises.get(key)
 if(!p){
  p=lazyLoaders[key]().then(()=>{lazyDone.add(key)},err=>{lazyPromises.delete(key);throw err})
  lazyPromises.set(key,p)
 }
 return p
}
// Venue & 3D scene hooks loaded in parallel with web/scene.ts so Home renders before 3D features parse.
let sceneFeatures:Promise<unknown>|undefined
function loadSceneFeatures(){
 return sceneFeatures??=Promise.all([
  import('../arena/feature'),
  import('../light/feature'),
  import('../nature/feature'),
  import('../clods/feature'),
  import('../people/feature'),
  import('./at-home'),
  import('../sound/feature'),
  import('../music/feature')
 ])
}
function keysForAction(act:string):LazyKey[]{
 if(/^(circuit|trails|enterGP|enterLand|jumpOff|before-time|city\d|land\d|class\d|footing\d|lights\d|weather\d|mount\d|other-?\d)/.test(act))return ['circuit']
 if(/^(archive|archived\d|compare|attempt\d|salutestudy|extension|rise|stance|push|orion|recovery|riderclose|demo\d|watch\d)/.test(act))return ['archive']
 if(/^(aids|preset-|tack|tack-plain|duel|duel-|cities|town\d|town-ride|fence|skip|weekend)/.test(act))return ['iface']
 if(/^four($|-)/.test(act))return ['four']
 if(/^(yard|week-|stud-|won-|letter-|night-|lane-|eve-|wait-|years-|snow-|monday-|hole-keep|ride-home|riding-on)/.test(act))return ['yard']
 if(act==='offline')return ['offline']
 if(act==='career'||act==='stable')return ['yard']
 if(/^(lesson|ride|first-night|first-class|night-off|start)$/.test(act))return ['iface','show']
 return []
}
function installLazyRouter(){
 const prefetchFrom=(target:EventTarget|null)=>{
  const b=(target as HTMLElement|null)?.closest?.<HTMLElement>('[data-act]')
  if(!b)return
  const act=b.dataset.act
  if(act)for(const k of keysForAction(act))void loadLazy(k).catch(()=>{})
  const pic=b.dataset.pic
  if(pic&&/^\d+$/.test(pic))prefetchSetting(settingKeyFor(stops[+pic]))
 }
 document.addEventListener('pointerover',e=>prefetchFrom(e.target),{passive:true})
 document.addEventListener('focusin',e=>prefetchFrom(e.target),{passive:true})
 // Capture-phase safety net: if a click hits an action owned by a lazy module before idle prefetch completes,
 // load the chunk immediately and replay the action cleanly.
 document.addEventListener('click',e=>{
  const b=(e.target as HTMLElement|null)?.closest?.<HTMLElement>('[data-act]')
  const act=b?.dataset.act
  if(!act)return
  const keys=keysForAction(act)
  if(!keys.length)return
  // Kick off background loading even for already-registered entry actions (e.g. career/stable/lesson/ride).
  const missing=keys.filter(k=>!lazyDone.has(k))
  if(!missing.length)return
  if(!answers(act)){
   e.stopImmediatePropagation()
   e.preventDefault()
   // Whoever has gone on to another page meanwhile is not pulled back from it.
   const at=app.screen;void Promise.all(missing.map(loadLazy)).then(()=>{if(app.screen===at)action(act)}).catch(()=>{})
  }else{
   for(const k of missing)void loadLazy(k).catch(()=>{})
  }
 },true)
}
// The pages behind the first one. They are read while the view is being built, and the sign goes away when both are
// there: a button of the first page that answers a moment later opens its page over whatever was pressed after it.
// A file that does not come keeps nobody waiting, its button asks for it again.
function restOfPages(){
 const list:LazyKey[]=['circuit','iface','archive','four','show','yard']
 if(new URLSearchParams(location.search).has('speed'))list.unshift('speed')
 return Promise.allSettled(list.map(loadLazy))
}
installLazyRouter()
async function init(){
 try{
  // Start WASM cores, engine, vault shelf, and 3D scene/feature chunks immediately in parallel with save read.
  const cores=Promise.all([openCores(),loadEngine(),shelf('start')])
  const sceneBundle=Promise.all([import('../view/unpack'),import('../scene'),import('../view/load'),import('../travel'),import('../home/at-work'),loadSceneFeatures()])
  try{
   await recall()
   app.cfg=readSettings(localStorage.getItem('athens-04'))
   app.disk=await openVault();app.disk=await rides(app.disk)
  }catch{app.storeOK=false}
  const hasCareer=!!app.disk.career?.state
  const yardReady=hasCareer?loadLazy('yard'):Promise.resolve()
  hang(app.disk.yard)
  settings()
  el('stage').textContent=tr`Loading horses`
  quickShapes()
  saddled.horse=()=>app.horse
  const page=!firstTime();if(page){early(true);goHome();el('load').remove()}
  const pages=restOfPages()
  const [,[,sceneMod,loadMod,travelMod,atWorkMod]]=await Promise.all([cores,sceneBundle,yardReady])
  setLoadProgress(loadMod.loaded)
  atWorkMod.aloneWhile(()=>!app.disk.rides.length)
  travelMod.standing.here=(c,horse=app.horse)=>!!app.view?.stands(c,horse)
  app.view=await sceneMod.gameView(canvas,true,lookOf(app.horse).who)
  settings();quality();if(!page)el('stage').textContent=tr`Loading arena`
  app.idle=new Run(liveCore(schooling.mode),schooling,0,1).s.slice()
  app.idle[1]=-12;app.idle[2]=-7;app.idle[3]=1.9
  await pages
  // The first minute draws its own first picture and then takes the sign away.
  if(page){early(false);const act=wish();if(app.screen==='home'){behind();if(app.view.software)drawIdle(1)}if(act)action(act)}
  else goHome();if(!page&&!first.on){if(app.view.software)drawIdle(1);el('load').remove()}
  if(damaged)toast(tr`Part of the save could not be read. A copy of it is kept.`)
  requestAnimationFrame(loop)
  // By then the first pages have taken what they need.
  packsAway()
 }catch(error){
  if(!document.getElementById('load')){const cover=document.createElement('div');cover.id='load';cover.innerHTML='<p></p><small id="stage"></small>';document.body.append(cover)}
  el('stage').textContent=tr`The game could not start. It needs a browser with WebGL 2. ${(error as Error).message}`
  el('load').insertAdjacentHTML('beforeend',btn('reload',tr`Retry`)+filesLink());console.error(error)
 }
}
export function drawIdle(clock:number){
 app.idle[16]=app.cfg.reduced?0:Math.sin(clock*2.15)*.004
 app.view.draw(app.idle,.02,app.cfg.reduced?1.72:clock,-1,app.cfg.reduced);app.menuDirty=false
}
init()
