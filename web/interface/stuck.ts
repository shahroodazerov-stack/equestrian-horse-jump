// A horse that stands is never left standing without a word. After five seconds
// she says how to get going again, whatever brought him to a halt: the rail, the
// wrong key, or a rider who looks for one.
import {floorOf} from '../../content/small'
import {tr} from '../../content/text'
import type {Run} from '../run'
import {hint} from '../app/format'
import {notify} from '../app/ride/hud'
import {input} from '../app/input'
import {app} from '../app/state'
import {canterKey} from './aids'
let moved=0,said=0,away=false,u=0,v=0
const still=5*120,again=9*120
// Whoever goes to and fro on the spot stands too: in front of the fence at which he stopped a horse
// took a step and stood, took a step and stood, and nobody said a word for half a minute.
const spot=4
export function rides(){moved=said=0;away=false}
export function stands(run:Run){
 const s=run.s,t=s[0]
 if(run.judge||app.lessonAt>=0||s[29])return
 if(s[4]>.3)away=true
 if(Math.hypot(s[1]-u,s[2]-v)>spot||t<moved){moved=t;said=0;u=s[1];v=s[2];return}
 // Before the first step he may stand as long as he likes.
 if(!away||t-moved<still||said&&t-said<again)return
 said=t
 const f=floorOf(run.course),wall=run.course.mode!==2&&(Math.abs(s[1])>f.half-2||s[2]>f.north-2||s[2]<2-f.south)
 // At home one may stand and look about.
 if(run.course.home&&!run.round&&!s[28]&&!wall)return
 const go=hint(canterKey(run,input.device==='pad'))
 notify(run.round?tr`${go} Come round again.`:s[28]?tr`Hold ${hint('down')} to step back.`:wall?tr`Hold ${hint('down')} to step back, then turn.`:run.follow||run.course.mode===2?tr`${go} Canter on.`:tr`${go} Canter on. ${hint('line')} Horse follows the line.`,5)
}
