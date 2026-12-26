// The gap to the leader, at three or four fences of a course, for three seconds.
// The leader is whoever leads the class now, or your own best round when you
// ride against it. Without a leader there is no gap, except across country,
// where everybody rides against the time.
import {tr} from '../../content/text'
import {Happens} from '../../content/ride-events'
import {app} from '../app/state'
import {clocked,roaming} from '../app/format'
import {rivals} from '../app/pages/results'
import {progressAt} from '../../content/courses'
import * as K from '../career'
import {watch} from './ahead'
import {guestIn} from '../career/home/guest'
import {splits} from '../career/watch/watch'
import {ranked,toBeat} from '../show'
import {posts as ridden} from '../show/both/lead'
import type {Run} from '../run'
import type {RideEvent} from '../sim'
import type {Ride} from '../vault'
import {rider} from './names'
import {gatesOf,points,splitsIn,splitsOf,type Post} from './splits'
import {inReach,type Gone} from './reach'
import type {Line} from './strap'
import {owed} from './clock'
import {aim} from './clock-page'
import {aimWild,pointsOf,reachWild,wildGap} from './wild-page'

export type Leader={name:string,time:number,faults?:number,own?:boolean}
// `other` is the ride that the gap is taken to: your own best one, or that of whoever rides beside you.
type Chase={leader:Leader,posts:Post[],at:number[],other?:Ride,mine?:boolean,sure?:boolean}
let chase:Chase|undefined,gap:{by:number,until:number,clock?:boolean,wild?:boolean}|undefined,taken=-1,faults=0,next:{line:Line,until:number,who:{name:string,faults:number,level:boolean}}|undefined

function leaderNow():Leader|undefined{
 if(clocked()){const next=aim();if(next)return {name:next.name,time:next.time}}
 if(roaming()){const next=aimWild();return next&&{name:next.name,time:next.time,...(next.faults?{faults:next.faults}:{})}}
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
// Everybody who has ridden this round before you, with faults and time.
function gone():Gone[]{
 if(app.course.entry){
  const life=app.disk.career,y=life?.state,t=life&&K.ticket(life),l=y?.visit?.live;if(!y||!t||!l||!['speed','clock','jumpoff','grandprix','derby'].includes(t.cls.kind))return []
  const all=K.order(y,t.cls,l,t.stage),mine=all.findIndex(q=>!q.id)
  return all.slice(0,mine).flatMap(q=>{const r=q.r[t.stage];return r&&!r[2]?[{name:K.nameOf(y,q.id),faults:r[0],time:r[1],rival:q.id===y.foe?.id}]:[]})
 }
 if(!app.course.circuit||app.rehearsal||app.round)return []
 return rivals().flatMap(q=>q.you||q.out?[]:app.grandPrix?q.off?[{name:q.name,faults:q.off.faults,time:q.off.time}]:[]:[{name:q.name,faults:q.faults,time:q.time}])
}
// The same with their flags, and how many are entered, for the standings at a fence (at-fence.ts).
export type Rode=Gone&{team:string}
export function sofar():{list:Rode[],of:number}{
 const life=app.disk.career,y=app.course.entry?life?.state:undefined,list=gone()
 if(!y||!life){const teams=new Map(app.course.circuit&&!app.rehearsal&&!app.round?rivals().map(q=>[q.name,q.team]):[]);return {list:list.map(q=>({...q,team:teams.get(q.name)??''})),of:teams.size+1}}
 const t=K.ticket(life),l=y.visit?.live,all=t&&l?K.order(y,t.cls,l,t.stage):[],teams=new Map(all.map(q=>[K.nameOf(y,q.id),K.teamOf(y,q.id)]))
 return {list:list.map(q=>({...q,team:teams.get(q.name)??''})),of:all.length}
}
// After a rail there is somebody else to ride against, and the strap says who.
function turnTo(run:Run,at:number|undefined,now:number){
 faults=run.s[27]
 // Across country a stop leaves those who had one too.
 if(roaming()&&!run.from){
  const who=reachWild(faults);chase=who&&{leader:{name:who.name,time:who.time,faults:who.faults},posts:splitsOf(run.course,who),at:pointsOf(run.course)}
  if(who)next={line:{text:tr`Now against ${rider(who.name)}`,value:`${who.faults} / ${watch(who.time,true)}`},until:now+4200,who:{name:who.name,faults:who.faults,level:who.faults===faults}};return
 }
 if(chase?.leader.own||clocked()||guestIn(run.course)||run.course.mode===2)return
 const field=gone(),any=field[0];if(!any){if(chase)chase=undefined;return}
 // How far the round has come tells how it would end: the way of any of them, stretched.
 const his=at===undefined?undefined:splitsOf(run.course,any).find(q=>q.gate===at),r=inReach(faults,field,his&&taken>0?any.time*taken/his.at:undefined)
 chase=undefined;if(!r)return
 const {who}=r;if(r.level)chase={leader:{name:who.name,time:who.time,faults},posts:splitsOf(run.course,who),at:gatesOf(run.course).slice(1,-1).map(q=>q.gate)}
 next={line:{text:r.level?tr`Now against ${rider(who.name)}`:tr`Ahead of ${rider(who.name)}`,value:`${who.faults} / ${who.time.toFixed(2)}`},until:now+4200,who:{name:who.name,faults:who.faults,level:r.level}}
}
export function openGap(run:Run){
 gap=undefined;taken=-1;chase=undefined;faults=0;next=undefined
 if(run.replaying||run.judge||app.lessonAt>=0)return
 if(run.from&&roaming())return
 const leader=leaderNow()
 if(leader&&roaming()){chase={leader,posts:splitsOf(run.course,leader),at:pointsOf(run.course)};return}
 const guest=guestIn(run.course)
 // Against the clock it is the one who rides beside you.
 if(clocked()){
  const other=app.ghost?.record,mine=!!other&&!guest;if(!leader&&!other)return
  const to:Leader=leader??{name:'',time:0}
  chase={leader:to,posts:other?splitsIn(other):splitsOf(run.course,to),at:gatesOf(run.course).slice(1).map(q=>q.gate),...(other?{other,mine}:{})};return
 }
 // Against one guest at home the gap is shown at each fence after the first.
 if(leader&&guest)chase={leader,posts:guest.ride?splitsIn(guest.ride):splitsOf(run.course,leader),at:gatesOf(run.course).slice(1,-1).map(q=>q.gate)}
 else if(leader)chase={leader,posts:leader.own?splitsIn(app.ghost!.record):splits(run.course,leader)??splitsOf(run.course,leader),at:points(run.course)}
}
export const leader=()=>chase?.leader
// Over the line: how far he is from the one who led, as long as only the time is between them.
export function homeLine(run:Run):Line|undefined{
 const to=chase?.leader;if(!to||!to.name||clocked()||run.s[27]!==(to.faults??0))return
 const by=Math.round((run.s[26]-to.time)*100)/100
 return {tone:by<=0?'ahead':'behind',text:to.own?tr`To your best round`:tr`To ${rider(to.name)}|gap`,value:(by<0?'−':by>0?'+':'')+Math.abs(by).toFixed(2)}
}
// The clock is read when the horse leaves the ground, and shown when he is
// back on it: nobody looks at a number in the air.
export function hearGap(e:RideEvent,run:Run,now=performance.now()){
 if(run.replaying||run.judge)return
 if(e.type===Happens.TakeOff)taken=run.s[26]
 // Two rails of one fence are one change, so it is looked at when he has landed.
 if(e.type===Happens.Landing&&run.s[27]!==faults&&app.lessonAt<0){turnTo(run,e.index,now);taken=-1;return}
 if(!chase||run.course.mode===2&&!chase.leader.own){
  // Across country nobody is beaten by being quicker, there the time that is set counts. At every
  // third fence one hears how far one is from it, as the commentary counts it.
  const g=run.course.g[e.index],all=run.s[31]
  if(run.course.mode===2&&all>0&&e.type===Happens.Landing&&g&&!(g.num%3)&&g.part<2)gap={by:Math.round(run.s[26]-progressAt(run.course,run.j)*all),until:now+3000,clock:true}
  return
 }
 if(e.type===Happens.Landing&&taken>=0&&chase.at.includes(e.index)){
  // His ride is looked for while you come in. From the first gap on it is one and the same.
  if(!chase.sure){chase.sure=true;chase.posts=ridden(run.course,chase.leader)??chase.posts}
  const his=chase.posts.find(q=>q.gate===e.index)
  if(his&&clocked())gap={by:Math.round((taken+owed(run.rec.events,e.index)-his.at-(chase.other?owed(chase.other.events,e.index):0))*100)/100,until:now+3000}
  // Across country the gap is worth something after a stop as well.
  else if(his&&roaming())gap={by:taken-his.at,until:now+3600,wild:true}
  // A rail more than the leader has, and the time decides nothing.
  else if(his&&run.s[27]===(chase.leader.faults??0))gap={by:Math.round((taken-his.at)*100)/100,until:now+3000}
  taken=-1
 }
}
export function gapLine(now=performance.now()):Line|undefined{
 if(next&&now<next.until)return next.line
 if(!gap||now>gap.until||!chase&&!gap.clock)return
 if(gap.wild)return wildGap(gap.by,chase!.leader.name)
 const {by}=gap,sign=by<0?'−':by>0?'+':''
 // In a class of the career far too early is as wrong as late: the nearest to the time wins.
 const tone=by<=0&&!(gap.clock&&app.course.entry&&by<-15)?'ahead':'behind'
 if(gap.clock)return {tone,text:tr`To the time`,value:sign+Math.abs(by)+' s'}
 return {tone,text:chase!.leader.own||chase!.mine?tr`To your best round`:tr`To ${rider(chase!.leader.name)}`,value:sign+Math.abs(by).toFixed(2)}
}
// The same for the commentary, once, when he has landed: who it is against, and seconds behind
// him (+) or ahead (−) where they were compared. `turned` is somebody new, after a pole.
export type Against={name:string,faults:number,level:boolean,by?:number,turned?:boolean}
let told:typeof gap,said:typeof next
export function against(gate:number):Against|undefined{
 if(next&&next!==said){said=next;return {...next.who,turned:true}}
 if(!gap||gap.clock||gap===told||!chase?.at.includes(gate)||chase.leader.own)return
 told=gap;return {name:chase.leader.name,faults:chase.leader.faults??0,level:true,by:gap.by}
}
