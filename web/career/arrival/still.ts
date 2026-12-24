// One photograph instead of three shots, for whoever wants no movement and for machines
// that need all their time for the ride: the ring from the gate with the horse in it.
import type {Scene} from './stage'
export const freeze=3.1
export const photograph=(s:Scene):Scene=>({...s,cuts:[{kind:'ring',seconds:4.2}]})
