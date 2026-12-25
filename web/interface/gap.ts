// The gap to the leader, at three or four fences of a course, for three seconds.
// The leader is whoever leads the class now, or your own best round when you
// ride against it. Without a leader there is no gap, except across country,
// where everybody rides against the time.
import {tr} from '../../content/text'
import {Happens} from '../../content/ride-events'
import {app} from '../app/state'
import {clocked} from '../app/format'
import {rivals} from '../app/pages/results'
import {progressAt} from '../../content/courses'
import * as K from '../career'
import {guestIn} from '../career/home/guest'
import {splits} from '../career/watch/watch'
import {ranked,toBeat} from '../show'
import type {Run} from '../run'
import type {RideEvent} from '../sim'
import type {Ride} from '../vault'
import {rider} from './names'
import {gatesOf,points,splitsIn,splitsOf,type Post} from './splits'
import type {Line} from './strap'
import {owed} from './clock'
import {aim} from './clock-page'

export type Leader={name:string,time:number,faults?:number,own?:boolean}
type Chase={leader:Leader,posts:Post[],at:number[],mine?:Ride}
let chase:Chase|undefined,gap:{by:number,until:number,clock?:boolean}|undefined,taken=-1

function leaderNow():Leader|undefined{
 if(clocked()){const next=aim();if(next)return {name:next.name,time:next.time}}
 const guest=guestIn(app.course);if(guest)return {name:guest.short,time:guest.time,...(guest.faults?{faults:guest.faults}:{})}
 if(app.ghost)return {name:tr`Your best round`,time:app.ghost.record.result.time,own:true}
 if(app.target===undefined)return
 if(app.course.entry){
  // The career knows who has gone before you.
  const life=app.disk.career,y=life?.state,t=life&&K.ticket(life),l=y?.visit?.live
  const lead=y&&t&&l?K.chase(y,t.cls,l,t.stage):undefined
  return lead&&{name:K.nameOf(y!,lead.id),time:lead.time}
 }
 const rows=rivals(),best=ranked(rows).find(q=>!q.you),faults=toBeat(rows)?.faults
 return best&&{name:best.name,time:app.target,...(faults?{faults}:{})}
}
export function openGap(run:Run){
 gap=undefined;taken=-1;chase=undefined
 if(run.replaying||run.judge||app.lessonAt>=0)return
 const leader=leaderNow()
 const guest=guestIn(run.course)
 // Against the clock the name to beat stands there first, and the gap is the one to his own best round.
 if(leader&&clocked()){
  const mine=app.ghost?.record
  chase={leader,posts:mine?splitsIn(mine):splitsOf(run.course,leader),at:gatesOf(run.course).slice(1).map(q=>q.gate),...(mine?{mine}:{})};return
 }
 // Against one guest at home the gap is shown at each fence after the first.
 if(leader&&guest)chase={leader,posts:guest.ride?splitsIn(guest.ride):splitsOf(run.course,leader),at:gatesOf(run.course).slice(1,-1).map(q=>q.gate)}
 else if(leader)chase={leader,posts:leader.own?splitsIn(app.ghost!.record):splits(run.course,leader)??splitsOf(run.course,leader),at:points(run.course)}
}
export const leader=()=>chase?.leader
// The clock is read when the horse leaves the ground, and shown when he is
// back on it: nobody looks at a number in the air.
export function hearGap(e:RideEvent,run:Run,now=performance.now()){
 if(run.replaying||run.judge)return
 if(!chase){
  // To the time, at every third fence.
  const g=run.course.g[e.index],all=run.s[31]
  if(run.course.mode===2&&all>0&&e.type===Happens.Landing&&g&&!(g.num%3)&&g.part<2)gap={by:Math.round(run.s[26]-progressAt(run.course,run.j)*all),until:now+3000,clock:true}
  return
 }
 if(e.type===Happens.TakeOff&&chase.at.includes(e.index))taken=run.s[26]
 if(e.type===Happens.Landing&&taken>=0&&chase.at.includes(e.index)){
  const his=chase.posts.find(q=>q.gate===e.index)
  if(his&&clocked())gap={by:Math.round((taken+owed(run.rec.events,e.index)-his.at-(chase.mine?owed(chase.mine.events,e.index):0))*100)/100,until:now+3000}
  // A rail more than the leader has, and the time decides nothing.
  else if(his&&run.s[27]<=(chase.leader.faults??0))gap={by:Math.round((taken-his.at)*100)/100,until:now+3000}
  taken=-1
 }
}
export function gapLine(now=performance.now()):Line|undefined{
 if(!gap||now>gap.until||!chase&&!gap.clock)return
 const {by}=gap,sign=by<0?'−':by>0?'+':''
 // In a class of the career far too early is as wrong as late: the nearest to the time wins.
 const tone=by<=0&&!(gap.clock&&app.course.entry&&by<-15)?'ahead':'behind'
 if(gap.clock)return {tone,text:tr`To the time`,value:sign+Math.abs(by)+' s'}
 return {tone,text:chase!.leader.own||chase!.mine?tr`To your best round`:tr`To ${rider(chase!.leader.name)}`,value:sign+Math.abs(by).toFixed(2)}
}
