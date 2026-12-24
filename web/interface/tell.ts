// In the ring: one word after each fence and why, and the prompt before the
// next one, both beside the horse. Each frame they get their place again.
import './beside.css'
import {Happens} from '../../content/ride-events'
import {app} from '../app/state'
import type {Run} from '../run'
import type {RideEvent} from '../sim'
import {ui} from '../ui'
import {aidsOf} from './aids'
import {lessonFrame} from './lesson-page'
import {fenceFrame} from './fence-again-page'
import {fenceBox,follower,numberBox,pairBox,type Box} from './beside'
import {falls,judge,liftOf,phrase,words,type Judged} from './verdict'
import {say,tr} from '../../content/text'
const word=follower(1),cue=follower(-1)
let shown:Judged|undefined,left=0,size={w:0,h:0},cueSize={w:0,h:0},cueText='',corners:Box[]=[],measured=''
export function hush(){shown=undefined;left=0;word.free();const w=document.getElementById('word');if(w)w.className='';document.getElementById('hud')?.classList.remove('telling')}
function put(j:Judged){
 const hud=document.getElementById('hud');if(!hud)return
 const again=!!shown&&left>0&&shown.tick===j.tick&&shown.index===j.index
 let w=document.getElementById('word')
 if(!w){w=document.createElement('div');w.id='word';w.setAttribute('aria-hidden','true');hud.append(w)}
 const bad=!!j.fault,why=j.why==='none'?'':phrase(j.why)
 // Who still learns wants to hear that it was right. Later the line is enough.
 const quiet=j.good&&app.lessonAt<0&&app.disk.rides.length>4
 w.innerHTML=quiet?'':`<b>${say(words[j.word])}</b>${why?`<span>${why}</span>`:''}`
 const last=bad?1.5:quiet?.7:1.2
 if(!again){left=last;word.free();w.className='';void w.offsetWidth}
 w.style.setProperty('--for',last+'s')
 w.className=`show${bad?' fault':''}${quiet?' quiet':''}${word.spot?.side===-1?' left':''}`
 size={w:w.offsetWidth,h:w.offsetHeight};shown=j
 hud.classList.toggle('telling',!quiet)
}
export function hear(e:RideEvent,run:Run){
 if(run.judge||run.replaying)return
 const c=run.course,all=run.rec.events
 let j:Judged|undefined
 if(e.type===Happens.Refusal)j=judge(run.rec,c,e)
 else if([Happens.Rail,Happens.Water,Happens.Solid,Happens.Landing,Happens.Jumped].includes(e.type as 6)){
  const lift=liftOf(all,e)
  if(!lift)return
  j=judge(run.rec,c,lift)
  if(e.type===Happens.Landing&&!j.fault){
   // The new riding tells the whole story one stride later. In the old one
   // a rail that has been hit is still on its way down.
   if(run.version>=22||(j.touched??0)>=falls)return
  }
 }
 // Without the marks nobody comments on a jump that stayed up.
 if(j&&(j.fault||j.word==='lucky'||aidsOf(app.cfg).marks||app.lessonAt>=0))put(j)
}
// In a lesson she says what to do. Beside the horse only the word to jump.
function hers(cue:string){
 const other=app.lessonAt>=0&&!!cue&&!cue.includes(tr`Jump`)
 document.getElementById('prompt')?.classList.toggle('hers',other)
 return other?'':cue
}
// After the frame is drawn, from its own camera.
export function stand(dt:number){
 lessonFrame();fenceFrame()
 const hud=document.getElementById('hud'),run=app.run
 if(!hud||hud.hidden)return
 const w=document.getElementById('word'),prompt=document.getElementById('prompt'),text=hers(document.getElementById('cue')?.innerHTML??'')
 // A picture that hangs for a second does not take the word with it.
 if(left>0){left-=Math.min(dt,.1);if(left<=0)hush()}
 const talking=!!w&&left>0,asking=!!prompt&&!!text
 if(!talking&&!asking){if(!asking)cue.free();cueText='';return}
 const win={w:innerWidth,h:innerHeight},s=run.s,eye=app.view.camera
 // The name card grows with its fact, and on its way out it is in nobody's way.
 const card=document.getElementById('card'),stands=!!card&&!card.hidden&&!card.classList.contains('leave')
 const fresh=win.w+'x'+win.h+(document.getElementById('note')?.innerHTML?'n':'')+(stands?'c'+card.textContent!.length:'')
 if(fresh!==measured||!corners.length){
  measured=fresh;corners=['.strap','#goal','#radar','#note',...(stands?['#card']:[]),'.touch'].flatMap(q=>{const r=ui.querySelector(q)?.getBoundingClientRect();return r?.width?[{l:r.left-8,t:r.top-8,r:r.right+8,b:r.bottom+8}]:[]})
 }
 const horse=pairBox(s,eye,win),next=fenceBox(run.course,s[24],eye,win),passed=fenceBox(run.course,s[24]-1,eye,win)
 const taken=[next,numberBox(run.course,s[24],eye,win),...corners]
 if(talking){
  const {x,y,side}=word.move(horse,taken,size,win,dt,passed)
  w.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;w.classList.toggle('left',side<0)
 }
 if(asking){
  prompt.classList.add('beside')
  if(text!==cueText){cueText=text;cueSize={w:prompt.offsetWidth,h:prompt.offsetHeight}}
  const {x,y,side}=cue.move(horse,[...taken,talking&&word.spot?{l:word.spot.x,t:word.spot.y,r:word.spot.x+size.w,b:word.spot.y+size.h}:undefined],cueSize,win,dt)
  prompt.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;prompt.classList.toggle('left',side<0)
 }else cue.free()
}
