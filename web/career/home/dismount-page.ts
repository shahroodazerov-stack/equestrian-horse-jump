// The guest gets off, in the running game: after a jump-off in your own ring with somebody whom
// you know, between the way out and the page of the result. The result stands at the edge of the
// picture already, and what they say is read when they look at you and say it. Any key, a click or
// any button of the controller goes on at any moment, and the page after it has all of it once more.
import {tr} from '../../../content/text'
import {on} from '../../app/actions'
import {page} from '../../app/flow'
import {input} from '../../app/input'
import {career} from '../../app/pages/career'
import {canDraw,discardDraw} from '../../app/preview'
import {onScreen} from '../../app/screens'
import {app} from '../../app/state'
import {heaveOf,puffOf} from '../../horse/reactions'
import {rider,timeOf} from '../../interface/names'
import {fetching} from '../../show/honour/company'
import {firstView} from '../../present'
import {ensureCore,hasCore} from '../../riding-core'
import {announce,btn,ui} from '../../ui'
import {Dismount} from './dismount'
import type {Stays} from './feels'
import './dismount.css'

type Play={q:Stays,done:()=>void,since:number,pad:boolean,painted:number,stage?:Dismount,first?:ReturnType<typeof firstView>,seen:boolean,said:boolean}
let now_:Play|undefined,held=false
const clean=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;')
const padDown=()=>!!(input.index>=0&&navigator.getGamepads()[input.index]?.buttons.some(b=>b.pressed))
// Their body may still be on its way. Asked for early, it is there in time, and nobody waits for it here.
export const comes=(q:Pick<Stays,'who'>)=>!fetching(q.who,app.course.entry?.rider)
// The two results, the better one first.
function both({o,d}:Stays){
 const text=([f,t]:readonly number[])=>f>=99?tr`El.`:`${f} / ${timeOf(app.course,t)}`,rows=[{name:app.course.entry!.name,r:o.mine},{name:d.who.n,r:o.theirs}];if(o.won===0)rows.reverse()
 return rows.map(q=>`<li><b>${rider(q.name)}</b><span>${text(q.r)}</span></li>`).join('')
}
export function show(q:Stays,done:()=>void){
 if(now_||!comes(q)){done();return}
 if(app.run&&!hasCore(app.run.rec.version))void ensureCore(app.run.rec.version).catch(()=>{})
 const title=career.after().title??''
 page('guest','results');app.audio.enter(app.course)
 now_={q,done,since:performance.now(),pad:padDown(),painted:0,seen:false,said:false}
 ui.innerHTML=`<div class="cover stays panel stage"><div class="how"><h1>${title}</h1><ol>${both(q)}</ol></div><div class="theirs"><b>${clean(q.f.name)}</b><p>${clean(q.f.line)}</p></div>${btn('stays-on',tr`Continue`,'all')}</div>`
 for(const k of ['keydown','click'])addEventListener(k,press,{capture:true})
 announce(`${title}. ${q.f.name}: ${q.f.line}`)
}
// The press that closed the picture before is not a wish to go on.
const go=()=>{if(now_&&performance.now()-now_.since>400)end()}
const press=(e:Event)=>{
 if(!now_)return
 // Not the keys that belong to the computer.
 if(e instanceof KeyboardEvent&&(e.repeat||/^(Shift|Control|Alt|Meta|CapsLock|PrintScreen|Tab|F\d+|Audio.*)$/.test(e.key)))return
 e.preventDefault();e.stopImmediatePropagation();go()
}
on('stays-on',go)
function end(){
 const w=now_;if(!w)return
 now_=undefined
 for(const k of ['keydown','click'])removeEventListener(k,press,{capture:true})
 w.first?.dispose();discardDraw();app.audio.endRide()
 // They have got off: behind the page your horse walks alone.
 if(w.stage){w.stage.end();if(app.ghost)app.ghost.at=()=>undefined as never}
 w.done()
}
const draw=(w:Play,dt:number)=>{w.stage!.draw(dt,{depth:Number(app.cfg.depth),aspect:innerWidth/innerHeight});app.lastView=performance.now()}
onScreen('guest',{open:go,back(){end();return true},frame(_,dt){
 const w=now_;if(!w||document.hidden)return
 const pad=padDown();if(pad&&!w.pad){go();return}
 w.pad=pad
 // The letters are there with the press. Then the pair is made, which takes as long as a few pictures.
 if(w.painted++<2)return
 if(!w.stage){if(!hasCore(app.run.rec.version)){void ensureCore(app.run.rec.version).catch(()=>end());return}try{w.stage=new Dismount(app.view,app.course,w.q,app.run.rec.version)}catch(e){console.error(e);end();return}
  app.view.showGhost(undefined);draw(w,0);w.first=firstView(app.view.r);return}
 if(!w.seen){
  const got=w.first!.poll();if(got==='pending'){if(performance.now()-w.since>3000&&!held)end();return}
  w.first!.dispose();w.first=undefined;w.seen=true;return
 }
 if(held)return
 const {stage}=w,step=Math.min(dt,.1);stage.step(step)
 app.audio.impacts.listen(app.view.listener());app.audio.impacts.blows(stage.horse,puffOf(stage.actor as Parameters<typeof puffOf>[0]),heaveOf(stage.actor as Parameters<typeof puffOf>[0]))
 app.audio.flush(stage.horse[0],app.course);app.audio.loop(false,stage.horse,false,app.course)
 if(stage.at>=stage.seconds){end();return}
 follow(w);if(!canDraw())return
 discardDraw();draw(w,dt)
 if(app.view.software)app.pendingDraw=firstView(app.view.r)
}})
const follow=(w:Play)=>{if(!w.said&&w.stage!.speaks){w.said=true;ui.querySelector('.stays .theirs')?.classList.add('on')}}
// For the pictures of a test: hold the clock, and show one moment.
export const trial={
 hold(on:boolean){held=on},
 get state(){return now_&&{seen:now_.seen,at:now_.stage?.at,seconds:now_.stage?.seconds,spot:now_.stage?.spot,f:now_.q.f,said:now_.said}},
 to(t:number){
  const w=now_;if(!w?.stage||!w.seen)return
  while(w.stage.at<Math.min(t,w.stage.seconds)-1e-6){const was=w.stage.on.i;w.stage.step(Math.min(1/60,t-w.stage.at));if(w.stage.on.i!==was||w.stage.at>t-.05){discardDraw();draw(w,1/60)}follow(w)}
  return this.state
 }
}
