// Whether the guest who has just ridden against you is seen getting off, before the page of the
// result. Where the picture would be late, slow or not wanted, the page comes as it always did.
import {low} from '../../app/apply'
import {onRide} from '../../app/ride/listen'
import {app} from '../../app/state'
import {riderOf} from '../../people/ride-rivals'
import {able,stays} from './feels'
import {guestIn} from './guest'

// For the pictures of a test: also without a graphics card.
export const trial={always:false}
// The page tests have a view with nothing in it.
const here=()=>able({reduced:app.cfg.reduced,software:app.view.software&&!trial.always,low:low()&&!trial.always,scene:!!app.view.scene?.children})
const load=()=>import('./dismount-page')
// The code and the body are fetched while you ride home, and nothing is built before you are there.
onRide({begin(){stays.now=undefined},end(_,run){
 const g=guestIn(run.course);if(g?.stake&&here()&&riderOf(g.who.name))void load().then(p=>p.comes(g),()=>{})
}})
// Once for each jump-off. True while they are seen, and `done` opens the page after it.
export function getsOff(done:()=>void):boolean{
 const q=stays.now;stays.now=undefined
 if(!q||!here())return false
 void load().then(p=>p.show(q,done),done);return true
}
