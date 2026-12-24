// A show ground has one way in, whatever course is built that day. So the gate, the
// opening in the boards, the lane behind it and the free ground in front of it stay
// where they are from the first class of the week to the jump-off, and a rider goes
// from there to the start line.
import type {Course} from '../../content/courses'
// Metres across the ring, for an arena whose gate is not where most have it.
const own:Record<number,number>={}
export const entryOf=(c:Pick<Course,'circuit'|'g'>)=>c.circuit?own[c.circuit.site]??-30:c.g[0].p[0]
