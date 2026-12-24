// One number for a whole ride: every joint of the rider at every seventh tick, to the last bit.
// The same number before and after a change says that this ride looks as it did.
import {createHash} from 'node:crypto'
import {mare} from '../rig-canvas'
import {poseOf} from './behind-kit'
import type {Run} from '../../web/run'
const {pair}=await import('../../web/pair')
export async function sum(run:Run,who:number,most=3000){
 const a=pair(await mare(true),who,run.course.mode,true,run.course),h=createHash('sha1')
 for(let t=0;t<Math.min(most,run.rec.ticks);t+=7){poseOf(a,run,t);h.update(new Uint8Array(Float64Array.from([a.torso.position,a.face.position,...a.limbs.flatMap(l=>[l.arm.position,l.sleeve.position,l.wrist,l.thigh.position,l.shin.position,l.shoe.position])].flatMap(v=>v.toArray())).buffer))
  h.update(new Uint8Array(Float64Array.from([a.torso,a.face,...a.limbs.flatMap(l=>[l.hand,l.shoe])].flatMap(o=>o.quaternion.toArray())).buffer));h.update(new Uint8Array(Float64Array.from([...a.back.lumbar.elements,...a.back.thoracic.elements]).buffer))}
 return h.digest('hex').slice(0,16)
}
