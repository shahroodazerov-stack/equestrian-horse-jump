// Who has to be beaten in a jump-off: the best clear round before yours, with the horse and
// the time. Nothing for the first to go, and nothing where no time decides yet.
import * as K from '../../career'
import {ranked,toBeat} from '../../show'
import {rivals} from '../../app/pages/results'
import {app} from '../../app/state'
import {waiting} from '../../career/start'
export type Leader={name:string,team:string,horse:string,time:number,faults:number,
 // What they say to you, under the name.
 word?:string}
// Before the first round of a career somebody waits there as well, see web/career/start.ts.
export const firstDay=():Leader|undefined=>app.course.entry?waiting(app.disk.career):undefined
export function leader():Leader|undefined{
 if(app.course.entry){
  const life=app.disk.career,y=life?.state,t=life&&K.ticket(life),l=y?.visit?.live;if(!y||!t||!l||!t.stage)return
  const q=K.chase(y,t.cls,l,t.stage);if(!q)return
  return {name:K.nameOf(y,q.id),team:K.teamOf(y,q.id),horse:K.order(y,t.cls,l,t.stage).find(r=>r.id===q.id)?.h??'',time:q.time,faults:0}
 }
 if(!app.grandPrix)return
 const rows=rivals(),time=toBeat(rows),q=ranked(rows).find(r=>!r.you);return q&&time!==undefined?{name:q.name,team:q.team,horse:q.horse,...time}:undefined
}
