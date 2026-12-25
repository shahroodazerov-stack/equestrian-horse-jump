// A show ground has one way in, whatever course is built that day. So the gate, the
// opening in the boards, the lane behind it and the free ground in front of it stay
// where they are from the first class of the week to the jump-off, and a rider goes
// from there to the start line.
import type {Course} from '../../content/courses'
import {floorOf} from '../../content/small'
export const entryOf=(c:Pick<Course,'id'|'circuit'|'g'|'home'>)=>c.circuit?floorOf(c).gate:c.g[0].p[0]
