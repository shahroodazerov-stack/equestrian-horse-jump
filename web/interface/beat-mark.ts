// Puts the bars of beat.ts beside the horse: right of his shoulder, where nothing else
// stands in the picture and the eye is already.
import {Vector3} from 'three'
import {groundAt} from '../../content/courses'
import {unpackAssists} from '../../content/ride-events'
import {tr} from '../../content/text'
import {settings} from '../app/apply'
import {hint} from '../app/format'
import {aids,notify} from '../app/ride/hud'
import {app} from '../app/state'
import {clip} from '../mesh'
import {ownBody} from '../ride/core'
import {el} from '../ui'
import {helpNow} from './aids'
import {Beat} from './beat'
import './beat.css'
const words={met:'',soon:tr`Too soon`,late:tr`Too late`}
const at=new Vector3(),saddle=2
let beat:Beat|undefined,of:unknown,x=0,y=0,seen=false,said='',owed=false
// Whether the bars are in the picture now. The cue at the strap leaves the beat to them, and the line about
// the leg does so for as long as they are to come back after the next landing.
export const beating=()=>seen
export const teaching=()=>wanted()&&!(app.cfg.showBeat===1&&app.cfg.hasBeat)
function hide(){const m=el('beat');if(m)m.hidden=true;seen=false}
// The first fence of all has the words for itself, before it and after it.
const first=()=>{const s=app.run.s,g=app.course.g[s[24]];return app.lessonAt===0&&(s[24]===1?Math.hypot(g.p[0]-s[1],g.p[1]-s[2])<32:s[24]===2&&app.run.sinceTouchdown()<2.6)}
// Only where the leg is the rider's own and he has not got the beat yet.
const wanted=()=>{const c=app.cfg,run=app.run;return !run.replaying&&app.screen==='riding'&&app.hud&&c.hud===0&&!!c.showBeat&&aids()<2&&!run.judge&&run.version>=ownBody&&!unpackAssists(helpNow(run)).takeOff}
export function beatMark(){
 const box=el('beat'),run=app.run,s=run.s;if(!box)return
 if(!wanted()||app.photo)return hide()
 if(of!==run){of=run;owed=false;beat=new Beat(run.version,app.cfg.hasBeat)}
 const now=beat!.look(s)
 if(beat!.known!==app.cfg.hasBeat){
  app.cfg.hasBeat=beat!.known;settings()
  owed=app.cfg.showBeat===1&&app.cfg.hasBeat
 }
 if(owed&&s[19]<0&&!first()){owed=false;notify(tr`Eight of ten on the beat. You have it.`,3)}
 // The last good one is still shown before they go.
 if(!now||app.cfg.showBeat===1&&app.cfg.hasBeat&&now.hit!=='met')return hide()
 const h=s[3],f=.5,r=1.05,u=s[1]+f*Math.sin(h)+r*Math.cos(h),v=s[2]+f*Math.cos(h)-r*Math.sin(h),eye=app.view.camera,w=innerWidth,t=innerHeight
 at.set(u,(app.course.mode===2?groundAt(app.course,u,v):0)+1.25,-v).applyMatrix4(eye.matrixWorldInverse)
 const own=app.cam===saddle||at.z>-1;at.applyMatrix4(eye.projectionMatrix)
 const px=own?w*.6:clip((at.x*.5+.5),.12,.78)*w,py=own?t*.62:clip((.5-at.y*.5),.2,.74)*t,soft=seen?.3:1
 x+=(px-x)*soft;y+=(py-y)*soft
 const text=now.hit?words[now.hit]:'',key=hint('jump')+text
 if(key!==said||!box.firstChild){box.innerHTML=`${hint('jump')}<span class="run"><i></i><i></i></span><b>${text}</b>`;said=key}
 box.className=now.still?now.hit!:'';box.hidden=false;seen=true
 box.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`
 // Past each other they are never far apart: half a bar more is late.
 const [a,b]=box.querySelectorAll<HTMLElement>('.run i'),off=now.apart*(now.apart<0?1.5:3.3)
 a.style.transform=`translateX(${(-off).toFixed(3)}em)`;b.style.transform=`translateX(${off.toFixed(3)}em)`
}
