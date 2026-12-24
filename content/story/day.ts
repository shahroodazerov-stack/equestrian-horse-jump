// The great day: a final, a championship, the Nations Trophy, the Grand Prix at
// Aachen. It has a name and a heading for each page, and no words of its own.
// What makes it different is what its pages leave out, see web/career/day.ts.
import type {Lang} from './text'
import {day as en} from './en/day'

export type Great='final'|'championship'|'nations'|'aachen'
export type DayText={name:Record<Great,string>,head:Record<'eve'|'walk'|'gate'|'after'|'drive',string>}
export const dayOf=(_:Lang):DayText=>en
