import {schooling} from '../../content/courses'
import {defaultKeys,defaults} from '../controls'
import {recall,rides} from '../disk'
import {Run} from '../run'
import {gameView} from '../scene'
import {btn,el,filesLink} from '../ui'
import {openVault} from '../vault'
import {hang} from '../wardrobe'
import {quality,settings} from './apply'
import {loop} from './loop'
import {goHome} from './pages/home'
import {app,canvas} from './state'
async function init(){
 try{
  try{
   await recall()
   const old=JSON.parse(localStorage.getItem('athens-04')||'{}')
   app.cfg={...defaults,...old,bindings:{...defaultKeys(),...old.bindings}}
   if(old.cap)app.cfg.fps=3
   if(old.haptic===false&&old.rumble===undefined)app.cfg.rumble=defaults.rumble
   app.disk=await openVault();app.disk=await rides()??app.disk
  }catch{app.storeOK=false}
  hang(app.disk.yard)
  settings()
  el('stage').textContent='Bringing the horses in…'
  const res=await fetch('./ride.wasm')
  if(!res.ok)throw Error('Missing ride.wasm')
  app.wasm=await WebAssembly.compile(await res.arrayBuffer())
  app.view=await gameView(canvas)
  settings();quality();el('stage').textContent='Opening the arena…'
  app.idle=new Run(app.wasm,schooling,0,1).s.slice()
  app.idle[1]=-12;app.idle[2]=-7;app.idle[3]=1.9
  goHome();drawIdle(1);el('load').remove()
  requestAnimationFrame(loop)
 }catch(error){
  el('stage').textContent='Unable to load the arena. Use a browser with WebGL 2 on a static HTTP host. '+(error as Error).message
  el('load').insertAdjacentHTML('beforeend',btn('reload','Retry')+filesLink());console.error(error)
 }
}
export function drawIdle(clock:number){
 app.idle[16]=app.cfg.reduced?0:Math.sin(clock*2.15)*.004
 app.view.draw(app.idle,.02,app.cfg.reduced?1.72:clock,-1,app.cfg.reduced);app.menuDirty=false
}
init()
