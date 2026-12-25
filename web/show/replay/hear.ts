// The ground, the poles and the horse in a fence that is shown again. The bell has rung and the stand
// has had its say, so only what the picture shows makes a sound, at the pace of the picture.
import {app} from '../../app/state'
import type {Run} from '../../run'
import type {RideEvent} from '../../sim'
import {empty} from '../../sim'
export const hush=()=>app.audio.impacts.clear()
export function step(run:Run,seen?:(e:RideEvent)=>void){
 const {impacts}=app.audio,c=run.course
 run.step(empty(),e=>{seen?.(e);impacts.event(e,c,run.s,app.horse)});impacts.step(c,run.s,run.rails)
}
export function sound(run:Run,pace:number){
 const {impacts}=app.audio,t=run.s[0]
 // A picture that jumps ahead does not play all it has left out at once.
 impacts.hits=impacts.hits.filter(h=>t-h.tick<30)
 impacts.listen(app.view.listener());impacts.answers.list.length=0;app.audio.flush(t,run.course,pace)
}
