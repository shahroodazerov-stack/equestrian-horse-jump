// WHEN THE ENGINE STOPS. A fault in it stops its code for good, and every picture after that would fail at the same place: the
// ride went on behind a picture that stood still. So the engine is given up and the place is built once more with the older
// ways, which are slower and always there. The ride waits behind the page of the pause. In a menu the page is loaded again,
// for nothing is lost there, and with it comes a new engine.
import {tr} from '../../content/text'
import {engineStopped,retireEngine} from '../engine/engine'
import {prepareRide} from './apply'
import {pause} from './ride/ride'
import {app} from './state'
const mark='engine-stopped'
export function mend(e:unknown){
 if(!engineStopped(e))return false
 console.warn('The engine stopped: '+((e as Error).stack??e));retireEngine()
 if(app.screen==='riding'){
  pause(tr`The picture had stopped for a moment. Continue when you are ready.`)
  app.view.forget();prepareRide(app.course,app.horse)
  if(app.view.land.footing)app.run.restoreFooting(app.view.land.footing.stepAt)
  app.view.reset();return true
 }
 // Not again and again.
 try{if(!sessionStorage.getItem(mark)){sessionStorage.setItem(mark,'1');location.reload()}}catch{}
 return true
}
