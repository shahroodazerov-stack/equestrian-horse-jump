// The first sentence after a round. A scene is rare and has a reason that goes
// back. This is small, always there, and about nothing but the round itself.
import type {Who} from '../../web/career/facts'
import type {Lang,Line} from './text'
import {rail as en} from './en/rail'
import {rail as de} from './de/rail'

export type Rail=Record<string,[Who,...Line[]][]>
export const railOf=(l:Lang):Rail=>l==='de'?de:en
