// A horse that stands is never left standing without a word. After five seconds
// she says how to get going again, whatever brought him to a halt: the rail, the
// wrong key, or a rider who looks for one.
import {tr} from '../../content/text'
import type {Run} from '../run'
import {hint} from '../app/format'
import {notify} from '../app/ride/hud'
import {app} from '../app/state'
let moved=0,said=0,away=false
const still=5*120,again=9*120
export function rides(){moved=said=0;away=false}
export function stands(run:Run){
 const s=run.s,t=s[0]
 if(run.judge||app.lessonAt>=0||s[29])return
 if(s[4]>.3){moved=t;said=0;away=true;return}
 // Before the first step he may stand as long as he likes.
 if(!away||t-moved<still||said&&t-said<again)return
 said=t
 const wall=run.course.mode!==2&&(Math.abs(s[1])>42||Math.abs(s[2])>57)
 // At home one may stand and look about.
 if(run.course.home&&!run.round&&!s[28]&&!wall)return
 notify(run.round?tr`${hint('up')} Come round again.`:s[28]?tr`Hold ${hint('down')} to step back.`:wall?tr`Hold ${hint('down')} to step back, then turn.`:run.follow||run.course.mode===2?tr`${hint('up')} Canter on.`:tr`${hint('up')} Canter on. ${hint('line')} Horse follows the line.`,5)
}
