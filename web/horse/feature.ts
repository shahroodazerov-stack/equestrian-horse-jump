// The door of the horse department. It knows which ride is on the screen and whose
// horse is in it, and tells the picture before every pose: how this jump went, whose
// way of going this is, what the horse feels. All of it comes from the events of the
// ride and the tick, so a replay, slow motion and a seek backwards agree.
import {mountOf,recordOf} from '../../content/horse'
import {free} from '../app/ride/free'
import {recordFor} from '../career'
import type {Run} from '../run'
import type {Ride} from '../vault'
import {moment} from '../yard/life'
import {wornBy} from '../yard/record'
import {buildOf,onBody,onCoat} from './build'
import {good} from './jump-form'
import {rideBehind} from '../nature/run-of'
import {engine,type Engine} from '../engine/engine'
import {since as landings} from '../jump/landing'
import {Landed} from './landed'
import {Felt} from './felt'
import {follow,stands} from './life'
import {calm,onHorse,type Way} from './reactions'
import {styleOf,styles,plain} from './style-table'
import {deepOn,standOn} from '../wild-relief'

// The test pictures (tools/shoot) load this file without the menus of the game. There a
// tool says itself which ride it draws (way.ride), and the state of the app would not load.
// One horse at a time comes down by his own weight, and that is the one whose ride is drawn.
let landing:{e:Engine,of:Landed,felt:Felt,run?:Run}|undefined
export function landingOf(run:Run){
 const e=engine();if(!e||run.judge||run.version<landings)return
 if(landing?.e!==e)landing={e,of:new Landed(e),felt:new Felt(e)}
 if(landing.run!==run){if(landing.run)landing.run.landed=landing.run.felt=undefined;landing.run=run;landing.of.back();run.landed=landing.of;landing.felt.back();run.felt=landing.felt
  const c=run.course;landing.of.ground=c.mode===2?(x,v)=>standOn(c,x,v):undefined;landing.of.water=c.mode===2?(x,v)=>deepOn(c,x,v):undefined
  run.relives()
 }
 return run.landed
}
let game:typeof import('../app/state')|undefined
if(document.getElementById('arena'))void import('../app/state').then(m=>{game=m})
// Whose state this is: the ride, its slow motion behind the results, or the ghost. The
// display draws between two ticks and has a buffer of its own for that.
function rideOf(s:Float32Array):Run|undefined{
 if(!game)return
 const {app,motion}=game
 if(app.ghost?.run.s===s)return app.ghost.run
 if(app.reel?.run.s===s)return app.reel.run
 return app.run&&(app.run.s===s||motion.display===s&&app.screen!=='boot')?app.run:undefined
}
// A horse of the career by its name on the start list. One that has been sold since
// still moves like itself in an old replay if the ride has kept its figures.
type Entry=NonNullable<Ride['c']['entry']>
function find(e:Entry){
 const disk=game?.app.disk,lent=free.lent?.horse,own=disk?.career
 if(lent&&own?.state&&lent.name===e.horse)return {k:own,y:own.state,h:lent}
 for(const k of disk?[disk.career,...disk.parked??[]]:[]){
  const y=k?.state,h=y?.horses.find(h=>h.name===e.horse&&h.look===e.mount)
  if(k&&y&&h)return {k,y,h}
 }
}
const recordIn=(e:Entry)=>{const f=find(e);return f&&recordFor(f.y,f.h)}
// Somebody else's horse has no record. Its name stands for one, always the same.
const strangerOf=(e:Entry)=>recordOf({id:[...e.horse].reduce((n,a)=>n*31+a.charCodeAt(0)|0,7)%9973,name:e.horse,look:e.mount,sex:0,age:8})
// A horse that is only a name on a list, as in the row of a prize-giving, stands there as himself too: without this
// all of them were one horse, and swished one tail.
export function named(way:Way,horse:string,look:number){const r=strangerOf({horse,mount:look} as Entry);way.seed=r.id;way.manner=styleOf(mountOf(r),r.id)}
function mannerOf(way:Way,c:Ride['c'],mount?:Ride['mount'],horse=0){
 const e=c.entry
 if(!e){const n=c.circuit?.mount??horse;way.seed=n;way.manner=styles[n]??plain;return}
 const record=recordIn(e)??strangerOf(e)
 way.seed=record.id;way.manner=styleOf(mount??mountOf(record),record.id)
}
// The same horse has the same body wherever it is ridden.
onBody(({entry})=>entry?buildOf(recordIn(entry as Entry)??strangerOf(entry as Entry)):undefined)
// And its own coat, face and legs, as the yard shows it this week.
onCoat(({entry})=>{const f=entry?find(entry as Entry):undefined;return f&&wornBy(f.h,moment(f.k.season,f.y.week))})
onHorse((way,course)=>{
 if(course?.entry)mannerOf(way,course)
 let known:Ride|undefined
 way.follow=(s,_,clock)=>{
  if(way.ride){follow(way,way.ride,s,clock);return}
  const own=rideOf(s),run=own??rideBehind<Run>(s)
  // At home, on the podium and in the walk round a course he has nothing on his mind and
  // does what horses do when they stand.
  if(!run){way.told=way.crash=way.footed=way.landed=way.felt=way.surge=way.push=undefined;way.form=good;way.mood=s[4]<.05?stands(clock,way):calm;return}
  // Whoever only rides in or goes round has nobody's name on his ride: he stays who he was.
  if(known!==run.rec){known=run.rec;if(own||known.c.entry)mannerOf(way,known.c,known.mount,known.horse)}
  way.learns=own&&game&&!game.app.cfg.hasBeat&&!own.replaying?1:0
  way.crash=run.crash;way.footed=run.footing;const down=run===game?.app.ghost?.run?undefined:landingOf(run);way.landed=down?.footing;way.felt=down?.felt;way.surge=down&&run.felt?.surge;way.push=down&&run.felt?.push
  follow(way,run.rec,s,clock,run.leanAt(s),run.lookAt(s).rider.head)
 }
})
