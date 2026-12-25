// From the finish line to the page of the result. In a ring the horse canters on
// and the stand claps. A long lens has the rider's face, a tripod at the rail shows the
// pair for two seconds and a half (web/show/away.ts), then the page comes over the same
// picture: after.ts. At home nobody films from the rail and the page comes sooner.
// Here also stands who is where, for every kind of ride.
import {arrive,since} from '../show/away'
import {skillOf} from '../../content/exercises'
import {atHome} from '../../content/home'
import {label,type Course} from '../../content/courses'
import {Happens} from '../../content/ride-events'
import {guestIn} from '../career/home/guest'
import {held} from '../career/watch/page'
import {ranked} from '../show'
import {announce} from '../ui'
import {clocked,entrant,entryName,scenery} from '../app/format'
import {career} from '../app/pages/career'
import {results} from '../app/pages/results'
import {app} from '../app/state'
import {tr} from '../../content/text'
import {roundRows,teamRows,type Row,type Standing} from './finish-words'
import {timeOf} from './names'
import {testField} from './test-words'
import {seenAt,takeSoon} from './taken'
import {free} from './lens'
import {acrossWords,boardAcross,isAcross,starters,type Home} from './across'
import {strength} from './level-page'
import {practised} from './offer'

// Seconds between the finish line and the page. Whoever has ridden against you at home comes
// back to you first, and the trainer says who has won. After the country a crane goes up.
export const comes=(c:Course)=>guestIn(c)&&!clocked()?6.6:atHome(c)?2.5:c.land?8.8:5.8
export const ridersAcross=(c:Course)=>starters(c,app.disk.career?.season??1,strength())
// The standings of this ride, wherever it counts. The career hands out its own
// table, and what stands in it is read off it.
export function standing(own?:{body:string,actions:string}):Standing|undefined{
 const out=app.outcome,q=app.round
 if(out){
  const last=(r:(typeof out.rows)[number])=>r.off??r,rows=ranked(out.rows)
  return {waiting:out.waiting,open:false,rows:rows.map((r,i):Row=>({place:r.out?0:i+1,team:r.team,name:r.name,horse:r.horse,faults:r.out||last(r).faults===99?undefined:last(r).faults,time:r.out||last(r).faults===99?undefined:last(r).time,off:!!r.off,you:r.you}))}
 }
 if(q){
  // Nations ride for this one, and the place above the list is theirs too.
  if(q.id==='team'&&q.teams.length&&!q.field.find(r=>r.player)!.out)return {open:!q.ended,points:true,rows:teamRows(q)}
  return {open:!q.ended,points:true,...(q.id==='dress'?{high:true}:{}),rows:roundRows(q,entryName(app.course,app.horse))}
 }
 // Across country against the riders of the ring.
 const c=app.course,ride=app.lastResult
 if(isAcross(c)&&!app.rehearsal&&ride&&!practised(ride)){
  const p=entrant(),{status,score,time}=ride.result,stop=ride.events.find(e=>e.type===Happens.Refusal)
  const rows:Home[]=[...ridersAcross(c),{name:p.name,team:p.team,horse:entryName(c,app.horse),faults:score,time,you:true,...(status===1?{}:{out:true})}]
  return {open:false,near:status===1?acrossWords(c,rows,stop?label(c.g[stop.index]):''):'',rows:boardAcross(c,rows,s=>timeOf(c,s))}
 }
 // The one who can still pass you is seen first: until then nobody names a place.
 // A test on its own is ridden against eleven others.
 if(app.course.mode===1&&app.lastResult?.result.status===1){const p=entrant();return {open:false,points:true,high:true,rows:testField(app.course,app.horse,{name:p.name,team:p.team,horse:entryName(app.course,app.horse),score:app.lastResult.result.score})}}
 if(app.course.entry)return held()?undefined:ownStanding(own??career.after())
}
// The table the career shows on its own page. Two columns count: the faults of
// the last round somebody rode with the time beside them, or the total. The
// page shows seven riders at most, so nobody says how many there were.
export function ownStanding(q:{body:string,actions:string}):Standing|undefined{
 const box=document.createElement('template');box.innerHTML=q.body+q.actions
 const heads=[...box.content.querySelectorAll('.leaders:not(.squads) th')].map(h=>(h.textContent??'').replace(/^>/,'')),lines=[...box.content.querySelector('.leaders:not(.squads) tbody')?.children??[]]
 const t=heads.lastIndexOf(tr`Time`),sum=heads.lastIndexOf(tr`Total`);if(sum<0&&t<4||lines.length<2)return
 const next=box.content.querySelector('[data-act="c-next"]'),rows=lines.map((l):Row=>{
  const c=[...l.children],text=(i:number)=>c[i]?.textContent?.trim()??'',img=c[1]?.querySelector('img,svg')
  let f=sum<0?text(t-1):text(sum);const clock=sum<0?text(t):'',at=/^(?:(\d+):(?=\d)|(?=\d+[.,]))(\d+(?:[.,]\d+)?)$/.exec(clock),more=t>4&&sum<0
  // Not in the jump-off: the first round stands.
  if(sum<0&&!f&&!clock)for(let i=t-2;i>2&&!f;i--)f=/^\d/.test(text(i))?text(i):''
  return {place:+text(0)||0,flag:img?img.outerHTML:'',name:text(1),horse:text(2),...(/^\d/.test(f)?{faults:+f}:{}),clock:at?clock:'',...(at?{time:60*+(at[1]??0)+ +at[2].replace(',','.')}:{}),off:more&&!!at,you:l.classList.contains('me')}
 })
 return {open:!!next,waiting:next?.textContent===tr`To the jump-off`,points:sum>=0,cut:rows.length>6,rows}
}
// Called when the horse canters on. The strap keeps the faults and the time, and
// nothing else stands in the picture. A press anywhere brings the page at once.
export function verdict(){
 const host=document.getElementById('verdict');if(!host)return
 host.className='goon';host.innerHTML=`<button data-act="sheet" aria-label="${tr`To the result`}"></button>`
 announce(tr`${timeOf(app.course,app.lastResult.result.time)}. ${app.lastResult.result.score} faults.`)
 const wait=()=>{if(app.screen!=='away')return;if(since()>=comes(app.course))arrive();else requestAnimationFrame(wait)}
 requestAnimationFrame(wait)
 // Whoever presses on before the page has taken its picture of the two (after.ts) has at least
 // this one from the canter, for the evening of his first finish here.
 const c=app.course,run=app.run,place=scenery(c),horse=entryName(c,app.horse)
 if(!atHome(c)&&app.lessonAt<0&&!seenAt('pair',place,horse))takeSoon('pair',place,horse,500,()=>app.screen==='away'&&app.run===run)
}
// Until the page comes the pair has the whole picture.
const whole=free({w:1,h:1})
export const beside=()=>whole
export const televised=()=>app.lessonAt<0&&!skillOf(app.course)&&app.course.mode!==1&&app.lastResult.result.status===1&&app.lastResult.steps.length>0
// Where there is no ring to canter on in, the page comes at once.
export const finish=()=>results()
