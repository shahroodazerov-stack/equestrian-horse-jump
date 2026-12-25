// The hymn is played to the face of the winner. Whoever stands there is drawn from the light model, but his head is the
// one of the player's rider: hairs, brows and lashes, and not a cap with lines on it. The two beside him do without.
import assert from 'node:assert/strict'
import {ridden} from '../../tools/shoot/scripted'
import {mare} from '../rig-canvas'
const {pair}=await import('../../web/pair'),{loadRider}=await import('../../web/rider'),{looksOf}=await import('../../web/show/honour/company')
await Promise.all([0,1,2].map(loadRider))
const run=ridden({rider:'good'}),low=await mare(true),fine=['Rider single hairs','Rider strand','Rider hair']
for(const near of [true,false]){
 const look=looksOf({name:'Louise Rochemont',horse:'Wild Verse',team:'FRA',place:1} as Parameters<typeof looksOf>[0]),names:string[]=[]
 pair(low,look.mount,0,true,{...run.course,entry:undefined},false,{...look,rider:{...look.rider,...near?{near}:{}}}).root.traverse(o=>{names.push(o.name)})
 assert.deepEqual(fine.filter(n=>names.includes(n)),near?fine:[],near?'the winner has a cap with lines on it':'somebody far away has single hairs')
}
