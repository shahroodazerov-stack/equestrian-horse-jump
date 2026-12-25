// Where the one to beat waits: metres to the side of the middle of the lane, and down the lane
// from the boards. The lane is 5.4 m wide at every show ground, enough for one horse to stand
// and one to go by. It is the side of the groom, because the trainer stands on the other one.
import {stops} from '../../../content/circuit'
import type {Course} from '../../../content/courses'
import {entryOf} from '../../arena/entry'
import {atWork} from '../../people/crowd-jobs'
type Post={side:number,back:number}
const own:Record<string,Post>={Paris:{side:2.15,back:8.6}},usual:Post={side:2.1,back:8.6}
// The place in metres of the ring.
export function postOf(c:Course):[number,number]|undefined{
 if(!c.circuit)return
 const gate=entryOf(c),q=own[stops[c.circuit.site].city]??usual,groom=atWork(c).find(g=>g.job==='tomek')
 return [gate+q.side*(groom&&groom.x<gate?-1:1),-60-q.back]
}
