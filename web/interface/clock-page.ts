// Against the clock, as the ride, the strap and the page after it need it. One press from the
// main menu, no page in between, and R or the first button begins it again.
import {stops} from '../../content/circuit'
import type {Course} from '../../content/courses'
import {tr} from '../../content/text'
import {on} from '../app/actions'
import {clocked,entrant,entryName,ordinal} from '../app/format'
import {begin} from '../app/ride/ride'
import {app} from '../app/state'
import type {Ride} from '../vault'
import {aidsOf} from './aids'
import {invite} from './clock-beside'
import {bestOf,board,clockCourse,keep,lastPlace,nextPlace,nextTo,owed,placeIn,total} from './clock'
import type {Two} from './duel-page'
import type {Row} from './finish-words'
import {fetchPlace} from './curtain'
import {nightAids} from './first-class'
import {giveBack,lend} from './ladder-page'
import {led} from './lesson-book'
import {nextShow} from './morning'
const course=(site=app.clock?.circuit?.site??lastPlace(app.disk))=>clockCourse(app.horse,site)
const best=(c=course())=>bestOf(app.disk,c.id)
const cityOf=(site:number)=>stops[site].city
// The line under the menu: his time, and who is next.
export function clockLine():{act:string,name:string,fact:string}{
 const c=course(),b=best(c),place=cityOf(c.circuit!.site),rows=board(c),next=b&&nextTo(rows,total(b))
 const fact=!b?tr`${place}, six fences. A rail costs four seconds.`:next?tr`${place} ${total(b).toFixed(2)}, ${ordinal(placeIn(rows,total(b)))}. ${next.name} is ${(total(b)-next.time).toFixed(2)} s ahead.`:tr`${place} ${total(b).toFixed(2)}, 1st`
 return {act:'clock',name:tr`Against the clock`,fact}
}
// Whom he rides against: the next one on the board. Before the first round that is the last one,
// or after the first evening the one who was next to him there.
export const aim=()=>{if(!clocked())return;const b=best(),rows=board(app.course),known=!b&&app.course.circuit?.site===nextShow&&app.disk.night?.rival?.name;return (known?rows.find(q=>q.name===known):undefined)??nextTo(rows,b?total(b):undefined)}
const ride=(c:Course)=>{
 const had=best(c);app.clock=c
 Object.assign(app,{lessonAt:-1,round:undefined,grandPrix:undefined,duel:undefined,rehearsal:false,course:c,rideStart:0,wide:false,planned:undefined,withGhost:false,briefFrom:'home',outcome:undefined})
 // Whoever has only had the first lesson keeps the helps of the first night in here, in every ride.
 // What was lent for that night goes back first, or it would count as his own.
 giveBack();if(led(app.disk)&&!aidsOf(app.cfg).line)lend(nightAids,clocked)
 invite(c,aim())
 begin(!!had)
}
on('clock',()=>ride(course()))
// The morning after the first evening: the place where the one ahead rides next.
on('morning-show',()=>ride(course(nextShow)))
on('clock-next',()=>ride(course(nextPlace(app.course.circuit!.site))))
// The round is over: kept if it is the best.
let before:Ride|undefined
export function clockDone(r:Ride){before=best();if(r.result.status===1)keep(app.disk,r);invite(app.course,aim())}
export function clockWords():Two{
 fetchPlace(nextPlace(app.course.circuit!.site))
 const r=app.lastResult,c=app.course,row:Two['row']=[{act:'start',text:tr`Ride again`},{act:'clock-next',text:tr`Ride in ${cityOf(nextPlace(c.circuit!.site))}`}]
 if(r.result.status!==1)return {sum:'',gain:'',note:'',row}
 const rows=board(c),t=total(r),extra=owed(r.events),place=placeIn(rows,t),old=before&&total(before),next=nextTo(rows,t),p=entrant()
 const mine={name:p.name,team:p.team,horse:entryName(c,app.horse),time:t}
 const all=[...rows.slice(0,place-1),mine,...rows.slice(place-1)].map((q,i):Row=>({place:i+1,team:q.team,name:q.name,horse:q.horse,time:q.time,off:false,you:q===mine}))
 const by=old===undefined?0:Math.round((old-t)*100)/100
 const gain=old===undefined?'':by>0?tr`${by.toFixed(2)} s quicker than before`:by<0?tr`${(-by).toFixed(2)} s behind your best`:tr`Level with your best`
 // What was in it: the same round without the rail. Otherwise who comes next.
 const clean=extra&&placeIn(rows,t-extra),note=clean&&clean<place?tr`Rails cost ${extra} s. Without them you are ${ordinal(clean)}.`:next?tr`Next beside you: ${next.name}, ${(t-next.time).toFixed(2)} s ahead.`:tr`Nobody was ever quicker here.`
 return {big:t.toFixed(2),sum:ordinal(place),gain,at:{waiting:false,open:false,rows:all},note,row}
}
