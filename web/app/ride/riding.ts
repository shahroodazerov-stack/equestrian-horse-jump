// Which riding a ride over this course goes on. The ride asks here, and so does every page
// that offers something only a newer riding knows: the tack and some of the assists.
//
// A championship and the career say it themselves, because their rivals were measured against
// it. The career brings its own horse too, as it is today.
import type {Course} from '../../../content/courses'
import {aidsOf} from '../../interface/aids'
import {today,type Today} from '../../career/showday'
import {ridingOf} from '../../competition'
import {newest,ratedVersion,schoolVersion} from '../../riding-core'
import {app} from '../state'
import {free} from './free'
export const dayOf=(c:Course):Today|undefined=>free.lent??(c.entry&&app.disk.career?today(app.disk.career,c.entry.horse,aidsOf(app.cfg).takeOff):undefined)
export const ridingOn=(c:Course,day=dayOf(c))=>day?.version??(c.entry?ratedVersion:app.lessonAt>=0?schoolVersion:app.round?ridingOf(app.round,c):newest(c.mode))
