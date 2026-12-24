import type {Course} from './courses'
// How everything is ridden at home: the trainer's exercises (exercises.ts), the line of
// the next show (home-line.ts) and the jump-off against a guest (home-duel.ts). By day,
// and without a place in the course itself: home.ts knows them by their ids and draws
// them in the ring of our own yard. So a saved ride of them still fits.
export const homeRing:Pick<Course,'night'>&Partial<Course>={night:false}
