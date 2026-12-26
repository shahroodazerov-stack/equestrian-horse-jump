// The fence that decided the round comes once more by itself, a few seconds after the
// finish, in slow motion and through the cameras beside it, and the expert talks over it.
// The film of the round is there already (replay/live.ts), and so are the poles as they
// fell. Nothing here touches the ride. Any press goes on to the page. After a jump-off that the
// clock alone has decided it is the stretch where the time went, with both horses: both/scene.ts.
// And after a jump-off the last picture is of whoever led before you: finish/at-gate.ts.
import {PerspectiveCamera} from 'three'
import {tr} from '../../content/text'
import {analysis,cutAt,type Cut} from '../director'
import {atHome} from '../../content/home'
import {shows} from '../nature/run-of'
import {PoseBuffer} from '../pose'
import {coreOf} from '../riding-core'
import {Run} from '../run'
import {el} from '../ui'
import type {Ride} from '../vault'
import {canDraw,discardDraw} from '../app/preview'
import {app,canvas} from '../app/state'
import {carriage,tilting} from '../view/tv'
import {tells} from './both/lead'
import {duel,type Duel} from './both/scene'
import type {Again} from './commentary'
import {atGate,type AtGate} from './finish/at-gate'
import {measure} from './replay/against'
import {decisive,together,type Decisive} from './replay/decisive'
import {through} from './replay/film'
import * as hear from './replay/hear'
import {Lines} from './replay/lines'
import {taken} from './replay/live'
import {brisk,ends,lasts,speedAt,starts,type Mark} from './replay/pace'
import type {Stock} from './replay/stock'
import {spokenWhy} from './replay/why'
import {closing as bars,meets,shuts,wipe,type Plate} from './replay/wipe'

type Scene={d:Decisive,two?:Duel,film:Stock,own:Run,ride:Ride,marks:Mark[],from:number,to:number,seconds:number,run?:Run,list?:Cut[],cut?:Cut,carry:number,on:boolean,closing?:boolean,
 // Who is seen after the replay, and whether it is their turn.
 gate?:AtGate,there?:'bars'|'seen'}
let q:Scene|undefined
const eye=new PerspectiveCamera(30,1,.04,1800),lines=new Lines(),motion=new PoseBuffer(),operator=carriage()
let held=-1e9
// Not for somebody who tries the same course again and again, not where nobody films, and not
// where the processor paints the picture: a second of it takes half a minute there.
const wanted=(r:Ride)=>r.result.status===1&&r.steps.length>0&&!app.again&&!app.rehearsal&&app.lessonAt<0&&!app.cfg.reduced&&!app.view.software&&!atHome(r.c)&&!!(r.c.entry||r.c.circuit)
// Asked at the finish. The two at the microphone have to know what comes, and for how long.
// `last` when nobody rides after you.
export function prepare(r:Ride,last=false):{from:number,seconds:number,say:Omit<Again,'from'|'to'>}|undefined{
 q=undefined;const t=wanted(r)?taken(r):undefined,foe=t&&measure(r),d=t&&decisive(t.film,true,foe);if(!t||!d)return
 if(d.kind==='lost'){const l=foe!.legs.get(d.gate)!;tells(r,{to:r.c.g[d.gate].num,seconds:l.mine-l.his})}
 const two=duel(r,t.run,t.film),gate=atGate(r,last),marks=brisk(d),from=starts(d),to=ends(d),seconds=two?.seconds??lasts(marks,from,to)
 // A clear round in which the two were together over no fence has nothing to be proud of, and nothing that decided it.
 if(d.kind==='last'&&!two&&!gate&&!together(d.study.effort))return
 q={d,film:t.film,own:t.run,ride:r,marks,from,to,seconds,carry:0,on:false,...(two?{two}:{}),...(gate?{gate}:{})}
 // Behind the bars the other pair is brought in.
 return two?{from:brings,seconds,say:two.say}:{from:before,seconds,say:{kind:d.kind,gate:d.gate,jump:d.study.effort.jump,why:spokenWhy(d.study)}}
}
export const coming=()=>!!q
export const showing=()=>!!q?.on
// The picture changes, unless the player has left in the meantime.
function cutTo(change:()=>void,plate?:Plate){const mine=q;wipe(canvas,()=>{if(q===mine)change()},plate)}
// Seconds from the plate to the new picture.
const before=meets/1000,brings=1.2
// `here` says whether the picture behind the finish is still there when the bars have closed.
export function enter(here:()=>boolean){
 const mine=q;if(!mine?.two){cutTo(()=>{if(here())start()},mine&&{no:mine.d.label,word:tr`Replay`});return}
 mine.two.enter();setTimeout(()=>{if(q===mine&&here())mine.on=true},shuts)
}
function start(){
 if(!q)return
 const {ride:r,own,d,film}=q,run=q.run=new Run(coreOf(r.version),r.c,r.horse,r.help,r.fatigue,r.start,r)
 // What was kept of the round while it was ridden: a state every two seconds, and every pole.
 run.snaps=own.snaps.slice(0,Math.floor(r.ticks/240)+1);(run as {rails:Run['rails']}).rails=own.rails
 run.seek(q.from);hear.hush();shows(run,run.s,motion.display)
 // The way to the fence is over before anybody has seen it from behind.
 const list=analysis(film,d,true);q.list=list.filter((c,i)=>c.shot?.eye&&(list[i+1]?.from??1e9)>q!.from+60)
 q.carry=0;q.on=true;q.cut=undefined;held=-1e9;motion.reset()
 lines.begin(d,film,el('hud'),{tag:tr`Replay`,words:!app.cfg.commentary||d.kind==='lost'})
}
// The replay is over in `left` seconds. The bars begin to close so early that they meet on its last
// picture, and then comes the one at the gate, or what is `next`.
function ending(p:Scene,left:number,next:()=>void){
 if(p.closing||left>before)return
 if(p.gate?.ready){if(left<=shuts/1000){p.closing=true;p.there='bars';p.gate.enter()}}
 else{p.closing=true;cutTo(next)}
}
// One picture.
export function frame(now:number,dt:number,next:()=>void){
 const p=q
 if(p?.gate&&p.there==='bars'&&p.gate.dark){p.there='seen';p.closing=false;shut(p)}
 if(p?.gate&&p.there==='seen'){
  const left=p.gate.frame(dt);app.lastView=now
  if(left!==undefined&&!p.closing&&left<=before){p.closing=true;cutTo(next)}
  return
 }
 if(p?.two){const left=p.two.frame(now,dt);if(left!==undefined)ending(p,left,next);return}
 const run=p?.run;if(!p||!run)return
 const s=run.s
 const pace=speedAt(p.marks,s[0]);p.carry+=Math.min(dt,.1)*120*pace
 for(;p.carry>=1&&s[0]<p.to;p.carry--){if(p.carry<2)motion.previous.set(s);hear.step(run)}
 hear.sound(run,pace)
 ending(p,lasts(p.marks,s[0],p.to),next)
 if(!canDraw())return
 discardDraw()
 const at=motion.sample(s,p.carry,run.rec.version),cut=cutAt(p.list!,s[0])
 if(cut!==p.cut){p.cut=cut;held=-1e9;app.view.reset()}
 const t=(at[0]-held)/120,up=operator.to(at[17],t,tilting,t<0||t>.55);held=at[0]
 const e=cut.shot!.eye!([at[1],at[33]+1.24+up,-at[2]],innerWidth/innerHeight,0)
 through(eye,e,0)
 app.view.lend(eye,{focus:Math.hypot(...e.to.map((v,i)=>v-e.at[i])),aperture:e.open*Number(app.cfg.depth),travel:undefined})
 app.view.draw(at,dt,at[0]/120,cut.cam,false,app.cfg.dist,app.cfg.fov,0,0,run.sinceTouchdown(at),false,false,run.prepared,run.leanAt(at),run.lookAt(at),run.rec.version,run.travelAt(at),run.shoesAt(at),run.rails)
 app.lastView=now
 lines.draw(eye,at[0],cut.shot!.name,innerHeight*.034)
}
// What belongs to the replay goes away.
function shut(p:Scene){p.two?.leave();if(p.on){lines.end();hear.hush()}}
export function stop(){
 if(q&&bars())document.getElementById('wipe')?.remove()
 if(q){if(q.there!=='seen')shut(q);q.gate?.drop()}
 if(q?.on){app.view.lend();app.view.reset()}
 q=undefined
}
