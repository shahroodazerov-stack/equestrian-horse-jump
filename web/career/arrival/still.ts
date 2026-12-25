// One photograph instead of three shots, for whoever wants no movement and for machines
// that need all their time for the ride: the ring from the gate with the horse in it.
import type {Scene} from './stage'
// The second of the walk that is seen, and for how long.
export const freeze=3.1,looked=5
export const photograph=(s:Scene):Scene=>({...s,cuts:[{kind:s.board?'wall':'ring',seconds:4.2}]})
