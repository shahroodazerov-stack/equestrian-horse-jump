// The big moment of a course across the country belongs to the countryside, which writes down
// where it is. Here the ear learns where to look for it.
import type {Object3D} from 'three'
import {app} from '../app/state'
import {roomsOf} from '../nature/rooms'
import type {Flock} from './flight'
import type {Sight} from './sights'

// Loosely: the sound outlives every place, and a place held here stayed in memory whole when its ride was over.
let known:WeakRef<Object3D>|undefined,of:unknown
const find=()=>{
 // Only what stands can be heard. Whoever asks for the scene while it is being built builds the rest of it at once, and
 // the picture stands still for seconds.
 if(!app.course.land||app.view?.steps?.open)return
 let land=known?.deref()
 if(of!==app.course||land&&!land.parent){of=app.course;land=undefined}
 // The still picture of the page tests has no list, and that is how the arrival, the album and the farewell know it.
 if(!land){land=app.view?.scene.children?.find(o=>o.name==='Countryside'&&!(o as {isMesh?:boolean}).isMesh);known=land&&new WeakRef(land)}
 return land?.userData as {moment?:Sight,band?:Sight,flocks?:Flock[]}|undefined
}
app.audio.sight=()=>find()?.moment
app.audio.band=()=>{const l=find();return l?.band===l?.moment?undefined:l?.band}
app.audio.flocks=()=>find()?.flocks
app.audio.places=c=>c.land?roomsOf(c):undefined
