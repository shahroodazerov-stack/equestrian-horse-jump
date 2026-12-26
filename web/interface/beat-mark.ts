// Puts the bars of beat.ts under the plate of the next fence. There they stand over the fence he looks
// at, and lie on nobody: not on his own horse, and not on the one of a friend who rides in front of him.
import {unpackAssists} from '../../content/ride-events'
import {tr} from '../../content/text'
import {settings} from '../app/apply'
import {entryName,hint} from '../app/format'
import {aids,notify} from '../app/ride/hud'
import {app} from '../app/state'
import {ownBody} from '../ride/core'
import {el} from '../ui'
import {helpNow} from './aids'
import {doubting} from './steer-cue'
import {Beat,pulls,runsOn} from './beat'
import {near,strides} from './one-line'
import './beat.css'
const words={met:'',soon:tr`Too soon`,late:tr`Too late`}
const doubted=tr`Doubts`
const takes=()=>app.run.rec.steps.at(-1)?.input[3]??0
let beat:Beat|undefined,of:unknown,seen=false,said='',owed=false,runs=false,pulling=false,times=0,praised=false
// Whether the bars are in the picture now. The cue at the strap leaves the beat to them, and the line about
// the leg does so for as long as they are to come back after the next landing.
export const beating=()=>seen
// He runs on by himself: nobody asks for a leg then.
export const running=()=>runs
// He leans on the rein. Nobody asks for a leg against it.
export const leaning=()=>pulling&&runs
export const teaching=()=>wanted()&&!(app.cfg.showBeat===1&&app.cfg.hasBeat)
// While the trainer's line is in the picture it is the only one.
const speaking=()=>{const n=el('note');return !!n?.textContent&&!n.hidden}
// The key stands there until he has the beat, and in the lessons.
const teaches=()=>!app.cfg.hasBeat||app.lessonAt>=0
function hide(){const m=el('beat');if(m)m.hidden=true;seen=runs=false}
// The first fence of all has the words for itself, before it and after it.
const first=()=>{const s=app.run.s,g=app.course.g[s[24]];return app.lessonAt===0&&(s[24]===1?Math.hypot(g.p[0]-s[1],g.p[1]-s[2])<32:s[24]===2&&app.run.sinceTouchdown()<2.6)}
// Only where the leg is the rider's own and he has not got the beat yet.
const wanted=()=>{const c=app.cfg,run=app.run;return !run.replaying&&app.screen==='riding'&&app.hud&&c.hud===0&&!!c.showBeat&&aids()<2&&!run.judge&&run.version>=ownBody&&!unpackAssists(helpNow(run)).takeOff}
export function beatMark(){
 const box=el('beat'),run=app.run,s=run.s;if(!box)return
 if(!wanted()||app.photo)return hide()
 if(of!==run){of=run;owed=runs=false;times=0;beat=new Beat(run.version,app.cfg.hasBeat)}
 const now=beat!.look(s,takes())
 if(beat!.known!==app.cfg.hasBeat){
  app.cfg.hasBeat=beat!.known;settings()
  // Once is praise. Every time the bars go it would be noise.
  if(app.cfg.showBeat===1&&app.cfg.hasBeat&&!praised)owed=praised=true
 }
 // Praise can wait until nobody asks him for anything, least of all for a turn.
 if(owed&&s[19]<0&&!first()&&!speaking()&&!el('hud')?.classList.contains('quiet')){owed=false;notify(tr`Eight of ten on the beat. You have it.`,3)}
 // Who knows the beat is told twice in a ride that this horse wants no leg now.
 if(now?.runs){
  if(!runs){runs=true;times++}
  if(app.cfg.showBeat===1&&app.cfg.hasBeat&&times>2&&!now.pulls){box.hidden=true;seen=false;return}
  const name=entryName(app.course,app.horse),text=now.pulls?hint('collect')+`<b>${pulls(name)}</b>`:`<b>${runsOn(name)}</b>`;if(said!==text){box.innerHTML=text;said=text}
  pulling=!!now.pulls
  box.className=now.pulls?'runs pulls':'runs';box.hidden=false;seen=true;return
 }
 runs=false
 // He doubts the fence, and the last strides have no line for it: one word, there where the leg belongs.
 const doubt=near(s,strides)&&s[19]<0&&doubting()
 if(doubt&&(!now||app.cfg.showBeat===1&&app.cfg.hasBeat)){if(said!==doubted){box.innerHTML=`<b>${doubted}</b>`;said=doubted}box.className='doubts';box.hidden=false;seen=true;return}
 // The last good one is still shown before they go.
 if(!now||app.cfg.showBeat===1&&app.cfg.hasBeat&&now.hit!=='met'||app.cfg.showBeat===1&&now.own)return hide()
 // Before the first fence nobody has done anything wrong yet, and the bars say it without a word.
 // The word after a fence stands alone. The bars show by themselves how far he was off.
 const text=doubt?doubted:now.hit&&s[24]>1&&!el('hud')?.classList.contains('telling')&&!speaking()?words[now.hit]:'',key=hint('jump')+text
 if(key!==said||!box.firstChild){box.innerHTML=`${hint('jump')}<span class="run"><i></i><i></i></span><b>${text}</b>`;said=key}
 box.className=(doubt?'doubts ':'')+(teaches()?'teach ':'')+(now.still?now.hit!:'');box.hidden=false;seen=true
 // Past each other they are never far apart: half a bar more is late.
 const [a,b]=box.querySelectorAll<HTMLElement>('.run i'),off=now.apart*(now.apart<0?.2:.44)
 a.style.transform=`translateX(calc(var(--run)*${(-off).toFixed(4)}))`;b.style.transform=`translateX(calc(var(--run)*${off.toFixed(4)}))`
}
