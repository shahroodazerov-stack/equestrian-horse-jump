// Each of the three is shown from near by when his name is called, and the hymn is played to the face of the winner.
// They are drawn from the light model, but the head is the one of the player's rider: hairs, brows, lashes and round
// eyes, and not a cap with lines on it. Only the winner has every triangle of his clothes too.
import assert from 'node:assert/strict'
import * as T from 'three'
import {ridden} from '../../tools/shoot/scripted'
import {mare} from '../rig-canvas'
const {loadRider}=await import('../../web/rider'),{friend,ready}=await import('../../web/show/honour/company')
await Promise.all([0,1,2].map(loadRider));await ready()
const run=ridden({rider:'good'}),low=await mare(true),fine=['Rider single hairs','Rider strand','Rider hair']
const drawn=(close:boolean,near:boolean)=>{
 const many=new Map<string,number>(),q=friend(new T.Scene(),low,run.course,{name:'Louise Rochemont',horse:'Wild Verse',team:'FRA',place:1},[],undefined,close,near)
 q.actor.root.traverse(o=>{if(o instanceof T.Mesh&&o.visible)many.set(o.name,(o.geometry.index?.count??0)/3)})
 return many
}
const winner=drawn(true,true),second=drawn(false,true),far=drawn(false,false),n=(m:Map<string,number>,k:string)=>m.get(k)??0
for(const k of fine){assert(winner.has(k)&&second.has(k),k+' is missing on somebody who is seen from near by');assert(!far.has(k),k+' is there on somebody far away')}
assert(n(second,'Rider eye')===n(winner,'Rider eye')&&n(far,'Rider eye')<n(winner,'Rider eye'),'an eye from near by has corners')
assert(n(second,'Rider suit')<.5*n(winner,'Rider suit'),'the second pays for the clothes of the winner')
