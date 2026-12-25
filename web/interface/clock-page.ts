// Against the clock, as the ride, the strap and the page after it need it. One press from the
// main menu, no page in between, and R or the first button begins it again. Whoever has ridden in
// two of the cities is asked where, on the page of all of them (cities.ts).
import {stops} from '../../content/circuit'
import type {Course} from '../../content/courses'
import {counted,spelt,tr} from '../../content/text'
import {answer,on} from '../app/actions'
import {settings} from '../app/apply'
import {clocked,entrant,entryName,ordinal} from '../app/format'
import {nextLesson} from '../app/pages/home'
import {begin} from '../app/ride/ride'
import {app} from '../app/state'
import type {Ride} from '../vault'
import {aidsOf} from './aids'
import {invite} from './clock-beside'
import {bestOf,board,clockCourse,fencesOf,keep,lastPlace,nextPlace,nextTo,owed,placeIn,places,standsAt,total} from './clock'
import type {Two} from './duel-page'
import type {Row} from './finish-words'
import {fetchPlace} from './curtain'
import {nightAids} from './first-class'
import {asNovice} from './first-friday'
import {holdsBack,nextStep,without} from './ladder'
import {giveBack,lend,lentFor,stays} from './ladder-page'
import {learned,led} from './lesson-book'
import {nextShow} from './morning'
import {pausing} from './use-it'
const course=(site=app.clock?.circuit?.site??lastPlace(app.disk))=>clockCourse(app.horse,site)
const best=(c=course())=>bestOf(app.disk,c.id)
const cityOf=(site:number)=>spelt(stops[site].city)
// The line under the menu: his time, and who is next.
export function clockLine():{act:string,name:string,fact:string}{
 const c=course(),b=best(c),place=cityOf(c.circuit!.site),rows=board(c),next=b&&nextTo(rows,total(b))
 const fact=!b?tr`${place}, ${counted(fencesOf(c),'fence')}. A rail costs four seconds.`:next?tr`${place} ${total(b).toFixed(2)}, ${ordinal(placeIn(rows,total(b)))}. ${next.name} is ${(total(b)-next.time).toFixed(2)} s ahead.`:tr`${place} ${total(b).toFixed(2)}, 1st`
 return {act:'clock',name:tr`Against the clock`,fact}
}
// Whom he rides against: the next one on the board. Before the first round that is the last one,
// or after the first evening the one who was next to him there.
export const aim=()=>{if(!clocked())return;const b=best(),rows=board(app.course),known=!b&&app.course.circuit?.site===nextShow&&app.disk.night?.rival?.name;return (known?rows.find(q=>q.name===known):undefined)??nextTo(rows,b?total(b):undefined)}
const ride=(c:Course,own=false)=>{
 const had=best(c);app.clock=c
 Object.assign(app,{lessonAt:-1,round:undefined,grandPrix:undefined,duel:undefined,rehearsal:false,course:c,rideStart:0,wide:false,planned:undefined,withGhost:false,briefFrom:'home',outcome:undefined})
 // Whoever has only had the first lesson keeps the helps of the first night in here, in every ride.
 // What was lent for that night goes back first, or it would count as his own.
 giveBack()
 if(led(app.disk)){if(!aidsOf(app.cfg).line)lend(nightAids,clocked)}
 // After lesson 2 the reins are his, and the rest is still helped.
 else if(asNovice(app.disk,app.cfg,!app.disk.career?.state&&learned(app.disk.best,1)))settings()
 // The turn is his for this ride, and stays his when it went well.
 const turn=own?nextStep(aidsOf(app.cfg)):undefined;if(turn)lend(without(aidsOf(app.cfg),turn),k=>k===c,turn)
 invite(c,aim())
 begin(!!had)
}
export const rideIn=(site:number)=>ride(course(site))
const known=()=>places.filter(p=>best(course(p.site))).length
on('clock',()=>known()>1?answer('cities'):ride(course()))
// The morning after the first evening: the place where the one ahead rides next.
on('morning-show',()=>ride(course(nextShow)))
on('clock-turns',()=>ride(course(),true))
on('clock-helped',()=>ride(course()))
on('clock-next',()=>ride(course(nextPlace(app.course.circuit!.site))))
// The round is over: kept if it is the best.
let before:Ride|undefined
export function clockDone(r:Ride){before=best();if(r.result.status===1)keep(app.disk,r);invite(app.course,aim())}
export function clockWords():Two{
 fetchPlace(nextPlace(app.course.circuit!.site))
 const r=app.lastResult,c=app.course,lesson=nextLesson(),row:Two['row']=[{act:'start',text:tr`Ride again`},...(lesson>0&&pausing(app.disk)?[{act:'lesson',text:tr`Lesson ${lesson+1}`}]:[]),{act:'clock-next',text:tr`Ride in ${cityOf(nextPlace(c.circuit!.site))}`},...(known()>1&&!pausing(app.disk)?[{act:'cities',text:tr`All ${places.length} cities`}]:[])]
 // The turns went wrong without their help: it is one press away.
 if(r.result.status!==1&&lentFor(c)&&!aidsOf(app.cfg).turn)row.splice(1,0,{act:'clock-helped',text:tr`Ride with help for turns`})
 if(r.result.status!==1)return {sum:'',gain:'',note:'',row}
 const rows=board(c),t=total(r),extra=owed(r.events),was=before&&total(before),p=entrant(),by=was===undefined?0:Math.round((was-t)*100)/100
 // What counts here is his best round, so its place is the large word. A slower one stands beside
 // it as what it was, a ride, and never as a place that he has lost.
 const {top,place}=standsAt(rows,t,was),next=nextTo(rows,top),me={name:p.name,team:p.team,horse:entryName(c,app.horse)}
 const boardWith=(time:number)=>{const n=placeIn(rows,time)-1,mine={...me,time};return [...rows.slice(0,n),mine,...rows.slice(n)].map((q,i):Row=>({place:i+1,team:q.team,name:q.name,horse:q.horse,time:q.time,off:false,you:q===mine}))}
 const gain=was===undefined?'':by>0?tr`${by.toFixed(2)} s quicker than before`:by<0?tr`This ride ${t.toFixed(2)}, ${(-by).toFixed(2)} s behind`:tr`Level with your best`
 // What was in it: the same round without the rail. Otherwise who comes next.
 const clean=extra&&t-extra<top&&placeIn(rows,t-extra),note=clean&&clean<place?tr`Rails cost ${extra} s. Without them you are ${ordinal(clean)}.`:next?tr`Next beside you: ${next.name}, ${(top-next.time).toFixed(2)} s ahead.`:tr`Nobody was ever quicker here.`
 const tight=holdsBack(aidsOf(app.cfg),{owed:extra,place:placeIn(rows,t),by:was===undefined?undefined:by})
 if(tight)row.splice(1,0,{act:'clock-turns',text:tr`Ride the turns yourself`})
 return {big:ordinal(place),rank:place,sum:top.toFixed(2)+' s',gain,at:{waiting:false,open:false,rows:boardWith(top)},held:{waiting:false,open:false,beside:nextTo(rows,t)?.name,rows:boardWith(t).map(q=>({...q,faults:0}))},note:stays(r)||(tight?tr`The help for turns holds the horse back at speed. Without it you can be about a second quicker.`:note),row}
}
