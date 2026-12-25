// The big moment of a course across the country belongs to the countryside, which writes down
// where it is. Here the ear learns where to look for it.
import type {Object3D} from 'three'
import {app} from '../app/state'
import {roomsOf} from '../nature/rooms'
import type {Flock} from './flight'
import type {Sight} from './sights'

let land:Object3D|undefined,of:unknown
const find=()=>{
 if(of!==app.course||land&&!land.parent){of=app.course;land=undefined}
 // The still picture of the page tests has no list, and that is how the arrival, the album and the farewell know it.
 land??=app.view?.scene.children?.find(o=>o.name==='Countryside'&&!(o as {isMesh?:boolean}).isMesh)
 return land?.userData as {moment?:Sight,band?:Sight,flocks?:Flock[]}|undefined
}
app.audio.sight=()=>find()?.moment
app.audio.band=()=>{const l=find();return l?.band===l?.moment?undefined:l?.band}
app.audio.flocks=()=>find()?.flocks
app.audio.places=c=>c.land?roomsOf(c):undefined
