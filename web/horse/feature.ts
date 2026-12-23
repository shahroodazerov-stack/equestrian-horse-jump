// The door of the horse department. It knows which ride is on the screen and whose
// horse is in it, and tells the picture before every pose: how this jump went, whose
// way of going this is, what the horse feels. All of it comes from the events of the
// ride and the tick, so a replay, slow motion and a seek backwards agree.
import {mountOf,recordOf} from '../../content/horse'
import {recordFor} from '../career'
import type {Run} from '../run'
import type {Ride} from '../vault'
import {good} from './jump-form'
import {calm,follow,onHorse} from './reactions'
import {styleOf,styles,plain,type Style} from './style-table'

// The test pictures (tools/shoot) load this file without the menus of the game. There a
// tool says itself which ride it draws (way.ride), and the state of the app would not load.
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
function mannerOf(c:Ride['c'],mount?:Ride['mount'],horse=0):Readonly<Style>{
 const e=c.entry
 if(!e)return styles[c.circuit?.mount??horse]??plain
 const disk=game?.app.disk
 for(const k of disk?[disk.career,...disk.parked??[]]:[]){
  const y=k?.state,h=y?.horses.find(h=>h.name===e.horse&&h.look===e.mount)
  if(y&&h){const record=recordFor(y,h);return styleOf(mount??mountOf(record),record.id)}
 }
 const id=[...e.horse].reduce((n,a)=>n*31+a.charCodeAt(0)|0,7)
 return styleOf(mount??mountOf(recordOf({id,name:e.horse,look:e.mount,sex:0,age:8})),id)
}
onHorse((way,course)=>{
 if(course?.entry)way.manner=mannerOf(course)
 let known:Ride|undefined
 way.follow=s=>{
  if(way.ride){follow(way,way.ride,s);return}
  const run=rideOf(s)
  // At home, on the podium and in the walk round a course nobody has anything on his mind.
  if(!run){way.form=good;way.mood=calm;return}
  if(known!==run.rec)way.manner=mannerOf(run.rec.c,run.rec.mount,(known=run.rec).horse)
  follow(way,run.rec,s)
 }
})
