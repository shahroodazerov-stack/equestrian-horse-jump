// The one shelf of recordings and whoever speaks from it outside a round.
import {atHome} from '../../../content/home'
import type {Course} from '../../../content/courses'
import {app} from '../../app/state'
import {standsAt} from '../../home/people'
import {calls} from '../../sound/yard'
import {Announcer} from '../ring/announcer'
import {Trainer} from '../trainer/voice'
import {Shelf} from './shelf'
export const shelf=new Shelf(),announcer=new Announcer(shelf,app.audio)
// Whether anybody is heard. Without a recording, or with the slider at nothing, all of
// it is read.
export const aloud=()=>app.cfg.voiceMix>0&&!app.cfg.mute&&shelf.size>0
// She waits for everybody else. Who that is besides the loudspeakers, feature.ts says.
export const others={talking:()=>false,mare:()=>false}
// Where she stands is looked for once in every course.
const stood=new WeakMap<Course,{x:number,z:number}>()
export function spotIn(c:Course){let p=stood.get(c);if(!p)stood.set(c,p=standsAt(c));return p}
// In the lane behind the gate she walks beside his left knee.
const fromHere=()=>{const {run,course:c}=app;if(app.opening&&!atHome(c))return {pan:-.35,db:0,cut:16000};if(app.screen!=='riding'||!run||!atHome(c))return;const {x,z}=spotIn(c);return calls(run.s,x,z)}
export const trainer=new Trainer(shelf,app.audio,aloud,()=>announcer.speaking||others.talking(),()=>others.mare(),undefined,fromHere)
