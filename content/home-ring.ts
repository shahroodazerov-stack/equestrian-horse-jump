import type {Course} from './courses'
// Where everything stands that is ridden at home: the trainer's exercises (exercises.ts),
// the line of the next show (home-line.ts) and the jump-off against a guest (home-duel.ts).
// Without a circuit that is the first ring of content/circuit.ts, by day. As soon as there
// is a ring of our own, this is the line to change.
export const homeRing:Pick<Course,'night'>&Partial<Course>={night:false}
