// The ground under a whole round, as the simulation takes it: how well it holds
// and how deep it is. The weather decides, half a minute into the round. The
// seed belongs to the course, so what a horse fears there can be learnt. Studs
// in the shoes keep most of the hold on wet grass: a flooded ring costs a good
// rider about every third clear round.
import type {Course} from '../../content/courses'
import {conditionsOf,footingOf} from '../light/conditions'
import {hash} from '../sim'
export function groundOf(c:Course){
 const {slick,deep}=footingOf(conditionsOf(c),30,!!c.circuit?.sand)
 return {grip:1-.12*slick,deep:.3*deep,seed:hash(c)&0xffff}
}
