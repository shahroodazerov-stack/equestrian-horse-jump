import {tr} from '../../content/text'
import {unpackAssists} from '../../content/ride-events'
import {Input} from '../controls'
import {button} from '../glyph'
import {helpNow} from '../interface/aids'
import {court} from '../ride/court'
import {ownBody,realAids} from '../ride/core'
import {relabel,ui} from '../ui'
import {action} from './flow'
import {app} from './state'
export const input=new Input(app.cfg,action,(x,y)=>{if(!x&&!y)return;if(app.screen==='stable')app.barn?.turn(-x,y*.6);else if(app.screen==='riding')app.view?.rotate(x,y*(app.cfg.invert?-1:1))})
// What the keys ride: the round, or the lap of honour after it.
const ridden=()=>app.screen==='riding'?app.run:app.lap
// One tap from a halt asks for canter. In a dressage test each gait counts.
input.ups=()=>{const run=ridden();return !run||app.course.mode===1?1:Math.max(1,3-run.s[5])}
input.halted=()=>{const run=ridden();return !!run&&run.s[4]<.3}
input.reverses=()=>app.course.mode!==1
// Two riders on one computer: from the start line on the one who waits cannot reach in.
input.shared=()=>app.screen==='riding'&&!!app.duel&&app.course===app.duel.course&&app.run.s[25]>=0
// From version 25 on the keys are the aids of a rider. In a dressage test that begins with 28,
// and whoever rides guided asks for the figures there with the keys of the older tests.
input.saddle=()=>{
 const run=ridden()
 if(!run||run.version<(run.judge?court:realAids))return
 const help=unpackAssists(helpNow(run))
 if(run.judge&&help.takeOff)return
 return {help,test:!!run.judge,target:run.s[5],air:run.s[19]>=0,country:app.course.mode===2,own:run.version>=ownBody,power:run.version>=30&&app.course.mode!==2}
}
input.changed=()=>relabelPage()
export function relabelPage(){
 const pad=input.device==='pad'
 document.body.classList.toggle('pad',pad)
 relabel(pad?button(input.pad,1):`<kbd>${tr`Esc`}</kbd>`,pad?`<span>${tr`${button(input.pad,0)}Select`}</span>${(ui.querySelector('.tabs[data-main],.zones')?`<span>${tr`${button(input.pad,4)}${button(input.pad,5)}Section`}</span>`:'')}`:'')
 app.shown=''
 // Pages that show keys of a ride write them again for the device in hand.
 ui.dispatchEvent(new Event('device'))
}
