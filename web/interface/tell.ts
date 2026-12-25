// In the ring: one word after each fence and why, and the prompt before the next
// one. Both are one line over the strap, always in the same place, and they take
// turns.
import {Happens} from '../../content/ride-events'
import {app} from '../app/state'
import type {Run} from '../run'
import type {RideEvent} from '../sim'
import {aidsOf} from './aids'
import {lessonFrame} from './lesson-page'
import {fenceFrame} from './fence-again-page'
import {falls,instead,judge,liftOf,phrase,words,type Judged} from './verdict'
import {say,tr} from '../../content/text'
let shown:Judged|undefined,left=0
export function hush(){shown=undefined;left=0;const w=document.getElementById('word');if(w)w.className='';document.getElementById('hud')?.classList.remove('telling')}
function put(j:Judged){
 const line=document.getElementById('lower');if(!line)return
 const again=!!shown&&left>0&&shown.tick===j.tick&&shown.index===j.index
 // Who still learns wants to hear that it was right. Later nobody says it.
 if(j.good&&app.lessonAt<0&&app.disk.rides.length>4)return
 let w=document.getElementById('word')
 if(!w){w=document.createElement('div');w.id='word';w.setAttribute('aria-hidden','true');line.prepend(w)}
 // One thing at a time. A good spot with something else wrong is not called good, and only a
 // fence that was hit has its cause behind it.
 // In the first lesson a fence that stayed up is only near, far or good.
 // On his first evenings nobody is told what was bad, only what fell and what to do next.
 const young=app.lessonAt<0&&app.disk.rides.length<=4
 const bad=!!j.fault,off=j.why==='none'||app.lessonAt===0&&!bad?'':phrase(j.why),hit=bad||j.word==='lucky'
 // Whoever rides with the marks also reads what to do the next time, a little longer.
 // With the whole help for the distance the horse chooses it, and no key of his would change that.
 const hers=aidsOf(app.cfg).eye===2&&['wide','inside','deep','long','distance'].includes(j.why)
 const next=bad&&!hers&&(young||aidsOf(app.cfg).marks)&&app.lessonAt<0?instead(j.why):''
 const kind=young&&!hit&&off?hers?'':instead(j.why):undefined;if(kind==='')return
 const one=kind??(!hit&&off||say(words[j.word])),why=hit&&!young&&off!==one?off:''
 w.innerHTML=`<b>${one}</b>${why?`<span>${why}</span>`:''}${next?`<em>${next}</em>`:''}`
 if(!again)left=next?3.2:kind?2.4:bad?1.8:1.4
 w.className='show'+(bad?' fault':'');shown=j
 document.getElementById('hud')?.classList.add('telling')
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
// After the frame is drawn.
export function stand(dt:number){
 lessonFrame();fenceFrame()
 const hud=document.getElementById('hud')
 if(!hud||hud.hidden)return
 // A picture that hangs for a second does not take the word with it.
 if(left>0){left-=Math.min(dt,.1);if(left<=0)hush()}
 // In a lesson she says what to do. Over the strap only the word to jump.
 const cue=document.getElementById('cue')?.innerHTML??''
 // What the next fence needs comes before the last one.
 if(cue&&left>0&&left<1.4&&shown?.fault)hush()
 document.getElementById('prompt')?.classList.toggle('hers',app.lessonAt>=0&&!!cue&&!cue.includes(tr`Jump`))
}
