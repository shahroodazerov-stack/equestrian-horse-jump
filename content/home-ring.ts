import type {Course} from './courses'
// Where everything stands that is ridden at home: the trainer's exercises (exercises.ts),
// the line of the next show (home-line.ts) and the jump-off against a guest (home-duel.ts).
// It is the ring of our own yard, see home.ts, by the hour of the yard.
export const homeRing:Pick<Course,'night'>&Partial<Course>={night:false,home:true}
