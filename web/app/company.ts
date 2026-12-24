// Which people of the story stand at the ring today, and in which mood. The career knows
// it from what is written down (web/career/cast.ts), the figures ask web/people/cast.ts.
// Said before a ring is built and once more after the round, because a face may change
// while they stand there. A single round has the two who are always there.
import {cast} from '../career/cast'
import {present} from '../people/cast'
import {app} from './state'
export function company(){
 const c=app.disk.career,y=c?.state
 if(!c||!y?.visit||!y.memory||!app.course.entry){present();return}
 // Philippa's coat is not good enough close up yet. She has her place on the pages.
 const {philippa:_,...here}=cast(c,y.memory);present(here)
}
