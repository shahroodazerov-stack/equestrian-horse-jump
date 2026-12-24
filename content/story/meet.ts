// Nobody speaks to you as a stranger. The first time that one of the six is
// heard, in a scene or at the rail, one line says in passing who it is.
import type {Who} from '../../web/career/facts'
import type {Lang} from './text'
import {meet as en} from './en/meet'
import {meet as de} from './de/meet'

export type Spot='ring'|'yard'|'letter'
export type Meet=Record<Who,Record<Spot,string[]>>
export const meetOf=(l:Lang):Meet=>l==='de'?de:en
// Scenes and takes in which they say it themselves.
export const themselves=['dream','onenil','buckets','note/2','apple/2']
