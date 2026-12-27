// The ground under a round, as the simulation takes it. In the ring one hold and
// one depth for the whole round. Across country each hoof asks for the ground it
// lands on (content/going.ts), after the rain so far and the horses before him. The weather decides, half a minute into the round. The
// seed belongs to the course, so what a horse fears there can be learnt. Studs
// in the shoes keep most of the hold on wet grass: a flooded ring costs a good
// rider about every third clear round.
import type {Course} from '../../content/courses'
import {conditionsOf,footingOf,wetAt} from '../light/conditions'
import {seedOf} from '../sim'
const before=20 // horses that have gone round when you start
export function groundOf(c:Course,version:number){
 if(c.mode===2)return {grip:1,deep:0,wet:wetAt(conditionsOf(c),30),passes:before,seed:seedOf(c,version)}
 const {slick,deep}=footingOf(conditionsOf(c),30,!!c.circuit?.sand)
 return {grip:1-.12*slick,deep:.3*deep,seed:seedOf(c,version)}
}
