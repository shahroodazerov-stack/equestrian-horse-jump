// The big moment of a course across the country belongs to the countryside, which writes down
// where it is. Here the ear learns where to look for it.
import type {Object3D} from 'three'
import {app} from '../app/state'
import type {Sight} from './sights'

let land:Object3D|undefined,of:unknown
app.audio.sight=()=>{
 if(of!==app.course||land&&!land.parent){of=app.course;land=undefined}
 land??=app.view?.scene.children.find(o=>o.name==='Countryside'&&!(o as {isMesh?:boolean}).isMesh)
 return land?.userData.moment as Sight|undefined
}
