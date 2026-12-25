// Whoever opens a place that is not ready yet walks towards it. The photograph comes closer
// (approach.css, so that it moves on while the arena is built and nobody has time for a picture),
// a horse is heard at a walk on the ground of that place, and the stand behind the gate grows. The
// steps are struck some seconds beforehand for the same reason. All of it ends when the place is
// there. A place that is there at once is heard at once, and none of this comes.
import type {Course} from '../../../content/courses'
import {atHome} from '../../../content/home'
import {Happens} from '../../../content/ride-events'
import {app} from '../../app/state'
import {coreOf,newest} from '../../riding-core'
import type {Run} from '../../run'
import {near,walk,walker} from './approach-steps'
import './approach.css'
const soon=900        // milliseconds before the first step
const ahead=3.5       // seconds of steps that are struck beforehand
const each=60         // ticks that are ridden at a time
const longest=60      // seconds: by then something is wrong, and nobody walks for ever
let turn=0
export function approach(c:Course,page:HTMLElement|null){
 const mine=++turn;if(!page||app.view.software||atHome(c))return
 if(!app.cfg.reduced&&!matchMedia('(prefers-reduced-motion:reduce)').matches)page.classList.add('nearing')
 const here=()=>mine===turn&&page.isConnected&&app.screen==='brief'&&!page.classList.contains('alive')
 let run:Run|undefined,from=0,due=0
 const on=()=>{
  if(!here()){if(run)app.audio.door(1);return}
  const now=app.audio.now
  if(now!==undefined){
   if(!run){const version=newest(c.mode);run=walker(coreOf(version),c,app.horse,version);from=due=now+.1}
   // Somebody held us up for longer than that: he goes on from here.
   if(due<now)due=now+.1
   const first=run.s[0]
   if(now-from>longest)return
   if(due<now+ahead){
    for(let i=0;i<each;i++)run.step(walk(run.s),e=>{if(e.type===Happens.Step)app.audio.impacts.event(e,c,run!.s,app.horse)})
    app.audio.strikeAhead(c,first,due);due+=each/120
   }
   app.audio.loop(false,run.s,false,c);app.audio.door(near(now-from))
  }
  setTimeout(on,due<(now??0)+ahead?30:200)
 }
 setTimeout(on,soon)
}
