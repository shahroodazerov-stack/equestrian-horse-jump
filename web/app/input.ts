import {tr} from '../../content/text'
import {unpackAssists} from '../../content/ride-events'
import {Input} from '../controls'
import {button} from '../glyph'
import {helpNow} from '../interface/aids'
import {ownBody,realAids} from '../ride/core'
import {relabel,ui} from '../ui'
import {action} from './flow'
import {app} from './state'
export const input=new Input(app.cfg,action,(x,y)=>{if(!x&&!y)return;if(app.screen==='stable')app.barn?.turn(-x,y*.6);else if(app.screen==='riding')app.view?.rotate(x,y*(app.cfg.invert?-1:1))})
// One tap from a halt asks for canter. In a dressage test each gait counts.
input.ups=()=>app.screen!=='riding'||app.course.mode===1?1:Math.max(1,3-app.run.s[5])
input.halted=()=>app.screen==='riding'&&app.run.s[4]<.3
input.reverses=()=>app.course.mode!==1
// From version 25 on the keys are the aids of a rider, except in a dressage test.
input.saddle=()=>{
 const run=app.run
 if(app.screen!=='riding'||!run||run.version<realAids||run.judge)return
 return {help:unpackAssists(helpNow(run)),target:run.s[5],air:run.s[19]>=0,country:app.course.mode===2,own:run.version>=ownBody}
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
