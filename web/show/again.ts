// The fence that decided the round comes once more by itself, a few seconds after the
// finish, in slow motion and through the cameras beside it, and the expert talks over it.
// The film of the round is there already (replay/live.ts), and so are the poles as they
// fell. Nothing here touches the ride. Any press goes on to the page.
import {PerspectiveCamera} from 'three'
import {tr} from '../../content/text'
import {analysis,cutAt,type Cut} from '../director'
import {atHome} from '../../content/home'
import {shows} from '../nature/run-of'
import {PoseBuffer} from '../pose'
import {coreOf} from '../riding-core'
import {Run} from '../run'
import {empty} from '../sim'
import {el} from '../ui'
import type {Ride} from '../vault'
import {canDraw,discardDraw} from '../app/preview'
import {app,canvas} from '../app/state'
import {carriage,tilting} from '../view/tv'
import {decisive,type Decisive} from './replay/decisive'
import {through} from './replay/film'
import {Lines} from './replay/lines'
import {taken} from './replay/live'
import {brisk,ends,lasts,speedAt,starts,type Mark} from './replay/pace'
import type {Stock} from './replay/stock'
import {meets,wipe} from './replay/wipe'

type Scene={d:Decisive,film:Stock,own:Run,ride:Ride,marks:Mark[],from:number,to:number,seconds:number,run?:Run,list?:Cut[],cut?:Cut,carry:number,on:boolean,closing?:boolean}
let q:Scene|undefined
const eye=new PerspectiveCamera(30,1,.04,1800),lines=new Lines(),motion=new PoseBuffer(),operator=carriage()
let held=-1e9
// Not for somebody who tries the same course again and again, not where nobody films, and not
// where the processor paints the picture: a second of it takes half a minute there.
const wanted=(r:Ride)=>r.result.status===1&&r.steps.length>0&&!app.again&&!app.rehearsal&&app.lessonAt<0&&!app.cfg.reduced&&!app.view.software&&!atHome(r.c)&&!!(r.c.entry||r.c.circuit)
// Asked at the finish. The two at the microphone have to know what comes, and for how long.
export function prepare(r:Ride):{d:Decisive,seconds:number}|undefined{
 q=undefined;const t=wanted(r)?taken(r):undefined,d=t&&decisive(t.film,true);if(!t||!d)return
 const marks=brisk(d),from=starts(d),to=ends(d)
 q={d,film:t.film,own:t.run,ride:r,marks,from,to,seconds:lasts(marks,from,to),carry:0,on:false}
 return q
}
export const coming=()=>!!q
export const showing=()=>!!q?.on
// Two bars cross the picture, and where they meet it changes. `gone` says that the player
// has left in the meantime.
export function cutTo(change:()=>void){const mine=q;wipe(canvas,()=>{if(q===mine)change()})}
// Seconds from the first bar to the new picture.
export const before=meets/1000
export function start(){
 if(!q)return
 const {ride:r,own,d,film}=q,run=q.run=new Run(coreOf(r.version),r.c,r.horse,r.help,r.fatigue,r.start,r)
 // What was kept of the round while it was ridden: a state every two seconds, and every pole.
 run.snaps=own.snaps.slice(0,Math.floor(r.ticks/240)+1);(run as {rails:Run['rails']}).rails=own.rails
 run.seek(q.from);shows(run,run.s,motion.display)
 // The way to the fence is over before anybody has seen it from behind.
 const list=analysis(film,d,true);q.list=list.filter((c,i)=>c.shot?.eye&&(list[i+1]?.from??1e9)>q!.from+60)
 q.carry=0;q.on=true;q.cut=undefined;held=-1e9;motion.reset()
 lines.begin(d,film,el('hud'),{tag:tr`Replay`,words:!app.cfg.commentary})
}
// One picture. The bars begin to close so early that they meet on the last one, and then
// comes what is `next`.
export function frame(now:number,dt:number,next:()=>void){
 const p=q,run=p?.run;if(!p||!run)return
 const s=run.s
 p.carry+=Math.min(dt,.1)*120*speedAt(p.marks,s[0])
 for(;p.carry>=1&&s[0]<p.to;p.carry--){if(p.carry<2)motion.previous.set(s);run.step(empty())}
 if(!p.closing&&lasts(p.marks,s[0],p.to)<=before){p.closing=true;cutTo(next)}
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
export function stop(){
 if(q?.on){lines.end();app.view.lend();app.view.reset()}
 q=undefined
}
