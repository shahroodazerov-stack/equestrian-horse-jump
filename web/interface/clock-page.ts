// Against the clock, as the ride, the strap and the page after it need it. One press from the
// main menu, no page in between, and R or the first button begins it again.
import {stops} from '../../content/circuit'
import {tr} from '../../content/text'
import {on} from '../app/actions'
import {clocked,entrant,entryName,ordinal} from '../app/format'
import {begin} from '../app/ride/ride'
import {app} from '../app/state'
import type {Ride} from '../vault'
import {aidsOf} from './aids'
import {bestOf,board,clockCourse,fencesOf,keep,nextTo,owed,placeIn,total} from './clock'
import type {Two} from './duel-page'
import type {Row} from './finish-words'
import {nightAids} from './first-class'
import {lend} from './ladder-page'
import {rider} from './names'
const city=()=>stops[app.course.circuit!.site].city
const best=()=>bestOf(app.disk,clockCourse(app.horse).id)
// The line under the menu: his time, and who is next.
export function clockLine():{act:string,name:string,fact:string}{
 const c=clockCourse(app.horse),b=best(),place=stops[c.circuit!.site].city,rows=board(c),next=b&&nextTo(rows,total(b))
 const fact=!b?tr`${place}, six fences. A rail costs four seconds.`:next?tr`${total(b).toFixed(2)}, ${ordinal(placeIn(rows,total(b)))}. ${rider(next.name)} is ${(total(b)-next.time).toFixed(2)} s ahead.`:tr`${total(b).toFixed(2)}, 1st`
 return {act:'clock',name:tr`Against the clock`,fact}
}
// Whom he rides against: the next one on the board. Before the first round that is the last one.
export const aim=()=>{if(!clocked())return;const b=best();return nextTo(board(app.course),b?total(b):undefined)}
export const names=()=>board(app.course)
on('clock',()=>{
 const c=app.clock=clockCourse(app.horse),had=best()
 Object.assign(app,{lessonAt:-1,round:undefined,grandPrix:undefined,duel:undefined,rehearsal:false,course:c,rideStart:0,wide:false,planned:undefined,withGhost:false,briefFrom:'home',outcome:undefined})
 // Whoever has only had the first lesson keeps the helps of the first night in here.
 const own=aidsOf(app.cfg);if(!had&&!app.disk.rides.some(r=>r.c.circuit)&&!own.line)lend(nightAids,clocked)
 begin(!!had)
})
// The round is over: kept if it is the best.
let before:Ride|undefined
export function clockDone(r:Ride){before=best();if(r.result.status===1)keep(app.disk,r)}
export function clockWords():Two{
 const r=app.lastResult,c=app.course,row:Two['row']=[{act:'start',text:tr`Ride again`}]
 if(r.result.status!==1)return {sum:'',gain:'',note:'',row}
 const rows=board(c),t=total(r),extra=owed(r.events),place=placeIn(rows,t),old=before&&total(before),next=nextTo(rows,t),p=entrant()
 const mine={name:p.name,team:p.team,horse:entryName(c,app.horse),time:t}
 const all=[...rows.slice(0,place-1),mine,...rows.slice(place-1)].map((q,i):Row=>({place:i+1,team:q.team,name:q.name,horse:q.horse,time:q.time,off:false,you:q===mine}))
 const by=old===undefined?0:Math.round((old-t)*100)/100
 const gain=old===undefined?'':by>0?tr`${by.toFixed(2)} s quicker than before`:by<0?tr`${(-by).toFixed(2)} s behind your best`:tr`Level with your best`
 // What was in it: the same round without the rail. Otherwise who comes next.
 const clean=extra&&placeIn(rows,t-extra),note=clean&&clean<place?tr`${r.result.time.toFixed(2)} on the watch. Without the ${extra} s ${ordinal(clean)}.`:next?tr`${rider(next.name)} is ${(t-next.time).toFixed(2)} s ahead.`:tr`Nobody was ever quicker here.`
 return {big:t.toFixed(2),sum:ordinal(place),gain,at:{waiting:false,open:false,rows:all},note,row}
}
export const clockTitle=()=>tr`Against the clock`
export {city,fencesOf}
