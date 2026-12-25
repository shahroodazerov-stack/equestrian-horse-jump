// The week of the career one stands in, for what lives round the barn. The middle of the
// summer where nobody has a career.
import {app} from '../../app/state'
import type {Day} from '../../sound/barn'
import {hourOf} from '../barn/hour'
export function dayAt(at:number,dry=false):Day{const y=app.disk?.career?.state,week=y?.week??24;return {at,week,wet:dry||!y?0:hourOf(week,0,y.seed).wet}}
