// What stands under a picture: the fence, what it was, how high, and what happened.
import {tr} from '../../../content/text'
import * as K from '../../career'
import type {Shot} from './moments'
const names:Record<Shot['fence'],()=>string>={vertical:()=>tr`upright`,oxer:()=>tr`oxer`,water:()=>tr`water`,timber:()=>tr`timber`,bank:()=>tr`bank`,brush:()=>tr`brush`,ditch:()=>tr`ditch`,ford:()=>tr`ford`}
export function caption(s:Shot):string{
 const what=names[s.fence](),size=K.metres(Math.round((s.fence==='water'?s.wide:s.tall)*100))
 if(s.kind==='turn')return tr`The turn from ${s.from} to ${s.num}, ${s.seconds} s`
 if(s.kind==='walk')return tr`On a long rein after the finish`
 const fence=s.fence==='ford'?tr`Number ${s.num}, the ${what}`:tr`Number ${s.num}, the ${what}, ${size}`
 return s.kind==='rail'?s.fence==='brush'||s.fence==='timber'?tr`${fence}, log down`:tr`${fence}, rail down`:s.kind==='fall'?tr`${fence}, fall`:s.kind==='stop'?tr`${fence}, refusal`:s.kind==='close'?tr`${fence}, touched`:s.last?tr`${fence}, the last`:fence
}
