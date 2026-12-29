import {tr} from '../../content/text'
import {schooling} from '../../content/courses'
import {recall,rides} from '../disk'
import {loadEngine} from '../engine/engine'
import {shelf} from '../engine/kept'
import {quickShapes} from '../engine/shapes'
import {liveCore,openCores} from '../riding-core'
import {Run} from '../run'
import {standing} from '../travel'
import {packsAway} from '../engine/packs'
import {aloneWhile} from '../home/at-work'
import {first,firstTime} from '../interface/first'
import {readSettings} from '../interface/kept-settings'
import {gameView} from '../scene'
import {btn,el,filesLink} from '../ui'
import {damaged,openVault} from '../vault'
import {saddled} from '../view/ring-files'
import {hang,lookOf} from '../wardrobe'
import {quality,settings} from './apply'
import {toast} from './format'
import {loop} from './loop'
import {early,wish} from './first-page'
import {action} from './flow'
import {behind,goHome} from './pages/home'
import {app,canvas} from './state'
async function init(){
 try{
  try{
   await recall()
   app.cfg=readSettings(localStorage.getItem('athens-04'))
   app.disk=await openVault();app.disk=await rides(app.disk);aloneWhile(()=>!app.disk.rides.length)
  }catch{app.storeOK=false}
  hang(app.disk.yard)
  settings()
  el('stage').textContent=tr`Loading horses`
  quickShapes()
  saddled.horse=()=>app.horse
  standing.here=(c,horse=app.horse)=>!!app.view?.stands(c,horse)
  const page=!firstTime();if(page){early(true);goHome();el('load').remove()}
  await Promise.all([openCores(),loadEngine(),shelf('start')])
  app.view=await gameView(canvas,true,lookOf(app.horse).who)
  settings();quality();if(!page)el('stage').textContent=tr`Loading arena`
  app.idle=new Run(liveCore(schooling.mode),schooling,0,1).s.slice()
  app.idle[1]=-12;app.idle[2]=-7;app.idle[3]=1.9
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
