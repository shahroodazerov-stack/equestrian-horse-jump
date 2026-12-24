// The great day: a final, a championship, the Nations Trophy, the Grand Prix at
// Aachen. One small thing is seen on each page, and most of them are something
// that is missing: a sentence that is said on every other day and not on this.
import type {Lang} from './text'
import {day as en} from './en/day'
import {day as de} from './de/day'

export type Great='final'|'championship'|'nations'|'aachen'
export type DayText={name:Record<Great,string>,head:Record<'eve'|'walk'|'gate'|'after'|'drive',string>,see:Record<string,string[]>}
export const dayOf=(l:Lang):DayText=>l==='de'?de:en
