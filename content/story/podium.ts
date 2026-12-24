// The page of the first three. `call` is read out over the loudspeaker, `see`
// is one small thing at the prize-giving, and one person says one sentence.
// Where the two belong together they stand in `page`, sometimes with something
// that is seen later in the evening. For the days that come often they are
// drawn apart, from `see` and from `line`. A `~` in front is for small shows only
// and a `^` for shows from three stars up.
import type {Who} from '../../web/career/facts'
import type {Lang} from './text'
import {podium as en} from './en/podium'
import {podium as de} from './de/podium'

export type Shown=[see:string,who:Who,line:string,late?:string]
export type Stand={call:Record<string,string[]>,page:Record<string,Shown[]>,see:Record<string,string[]>,line:Record<string,[Who,string][]>}
export const standOf=(l:Lang):Stand=>l==='de'?de:en
