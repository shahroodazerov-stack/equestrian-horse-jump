// A cross-country course from the main menu, as its pages and the strap need it: whom he rides
// against, what stands on the page before and after, and the line in the menu. The board and
// the rule are in wild.ts.
import {trails,landOf} from '../../content/country'
import type {Course} from '../../content/courses'
import {Ends,Happens} from '../../content/ride-events'
import {tr} from '../../content/text'
import {counted} from '../../content/text'
import {entrant,entryName,ordinal,roaming,table,teamFlag} from '../app/format'
import {app} from '../app/state'
import type {Ride} from '../vault'
import type {Row,Standing} from './finish-words'
import {allowed,faults,minutes,rider,surname} from './names'
import {practised} from './offer'
import {sentence,type Sheet} from './sheet'
import {gatesOf,splitsIn,splitsOf} from './splits'
import type {Line} from './strap'
import {apart,bestOf,board,keep,lastTrail,markOf,nextTo,order,placeIn,reach,slow,type Kept,type Name} from './wild'
export {lastTrail}
const best=(c:Course)=>bestOf(app.disk,c)
const kept=([f,t]:Kept)=>`${faults(f)} / ${minutes(t)}`
// Tenths, and hundredths where two are that close.
const near=(n:number)=>n<.95?n.toFixed(2):n.toFixed(1)
const tenths=(t:number)=>{const n=Math.floor(t*10+1e-6);return minutes(n/10)+'.'+n%10}
// --- Before the ride ---
// Whom he rides against: the one right in front of his best ride, and the leader the first time.
export const aimWild=(c=app.course)=>nextTo(c,board(c),best(c))
export const reachWild=(faults:number)=>reach(board(app.course),faults)
export const wildRule=(c:Course)=>tr`Fewest penalties win, then whoever comes home closest to ${allowed(c)}.`
export const rankOn=(c:Course)=>{const m=best(c);return m?ordinal(placeIn(c,board(c),m)):''}
export const bestLine=(c:Course):[string,string]|undefined=>{const m=best(c);return m&&[tr`Your best`,`${rankOn(c)}, ${kept(m)}`]}
export const toBeatLine=(c:Course):[string,string]|undefined=>{const q=aimWild(c);return q&&[tr`To beat, ${rider(q.name)}`,kept([q.faults,q.time])]}
export const wildFacts=(c:Course)=>[toBeatLine(c),bestLine(c)].filter((q):q is [string,string]=>!!q)
// How far one ride is behind another: penalties if they differ, and seconds if they do not.
const behind=(c:Course,a:Kept,b:Kept)=>Math.abs(a[0]-b[0])>1e-6?{by:a[0]-b[0],seconds:false}:{by:apart(c,a[1])-apart(c,b[1]),seconds:true}
export function wildLine(){
 const c=trails[lastTrail(app.disk)],m=best(c);if(!m)return counted(trails.length,'course')
 const next=aimWild(c),name=landOf(c)!.name;if(!next)return tr`${name}, 1st`
 const {by,seconds}=behind(c,m,[next.faults,next.time])
 return tr`${name}, ${rankOn(c)}.`+' '+(seconds?tr`${rider(next.name)} is ${near(by)} s ahead.`:tr`${rider(next.name)} has ${faults(by)} fewer.`)
}
// --- During the ride ---
// Every third fence: often enough to do something about it, and as before there was a board.
export const pointsOf=(c:Course)=>gatesOf(c).filter(q=>q.num!==Infinity&&!(q.num%3)).map(q=>q.gate)
// Before him by a few seconds is good. By more it is a gallop that ends too early.
const hasty=10
export function wildGap(by:number,name:string):Line{
 const n=Math.round(Math.abs(by)),text=tr`To ${rider(name)}`
 return !n?{tone:'ahead',text,value:tr`level`}:by>0?{tone:'behind',text,value:tr`${n} s behind`}:by>-hasty?{tone:'ahead',text,value:tr`${n} s ahead`}:{tone:'behind',text:tr`Too fast`,value:tr`${n} s ahead`}
}
// --- After it ---
let before:Kept|undefined
export function wildDone(r:Ride){before=best(r.c);keep(app.disk,r)}
const early=(c:Course,t:number)=>t>c.limit?tr`${near(t-c.limit)} s late`:tr`${near(c.limit-t)} s early`
type Words={sum:string,gain:string,why:string,note:string,at:Standing}
const line=(c:Course,q:Name,place:number):Row=>({place,team:q.team,name:q.name,horse:q.horse,...(q.out?{}:{faults:q.faults,time:q.time,clock:tenths(q.time),apart:early(c,q.time)})})
export function rowsOf(r:Ride):Row[]{
 const c=r.c,rows=board(c),m=markOf(r),p=entrant(),place=m?placeIn(c,rows,m):0,mine:Row={place,team:p.team,name:p.name,horse:entryName(c,app.horse),you:true,status:r.result.status,...(m?{faults:m[0],time:m[1],clock:tenths(m[1]),apart:early(c,m[1])}:{})}
 const list=rows.map((q,i)=>line(c,q,q.out?0:i+1+(place&&i+1>=place?1:0)));return place?[...list.slice(0,place-1),mine,...list.slice(place-1)]:[...list,mine]
}
export function wildWords(q:Sheet):Words{
 const r=q.ride,c=r.c,rows=board(c),m=markOf(r),at:Standing={open:false,rows:rowsOf(r)}
 if(!m)return {sum:'',gain:'',...stopped(q),at}
 const place=placeIn(c,rows,m),next=nextTo(c,rows,m),after=rows[place-1],off=apart(c,m[1]),clear=m[0]===0
 const gap=next&&behind(c,m,[next.faults,next.time]),lead=!next&&after&&!after.out?behind(c,[after.faults,after.time],m):undefined
 const sum=gap?gap.seconds?tr`${near(gap.by)} s behind ${surname(next!.name)}`:tr`${faults(gap.by)} penalties behind ${surname(next!.name)}`:lead?lead.seconds?tr`${near(lead.by)} s ahead of ${surname(after.name)}`:tr`${faults(lead.by)} penalties ahead of ${surname(after.name)}`:''
 // What it would have taken. Too early is what nobody expects, so it is said with the number.
 const stops=r.events.filter(e=>e.type===Happens.Refusal||e.type===Happens.Water).reduce((n,e)=>n+e.value,0)+(slow(r)?20:0),more=gap&&gap.seconds?near(Math.max(.1,Math.ceil(gap.by*10+1e-6)/10)):''
 const without=stops?placeIn(c,rows,[Math.max(0,Math.round(10*(m[0]-stops))/10),m[1]]):place
 const why=slow(r)?tr`Walking in after the last fence cost 20.`+' '+tr`Without it ${ordinal(without)}.`
  :stops?[sentence(q)?.text,without<place?tr`Without the ${faults(stops)} penalties ${ordinal(without)}.`:''].filter(Boolean).join(' ')
  :!clear?tr`${near(off)} s over the time allowed. Each second costs 0.4.`
  :!next?tr`Nobody has come home closer to ${allowed(c)}.`
  :off>15?tr`${near(off)} s too early. Full gallop is not needed here.`
  :tr`Home ${more} s later you were ${ordinal(place-1)}.`
 const old=before&&order(c,before,m),note=!before?'':old!>0?tr`Your best ride here. The one before was ${ordinal(placeIn(c,rows,before))}.`:old!<0?tr`Your best here: ${ordinal(placeIn(c,rows,before))}, ${kept(before)}.`:''
 return {sum,gain:`${faults(m[0])} / ${tenths(m[1])}, ${early(c,m[1])}`,why,note,at}
}
// He did not get home. How far he was against his rival when he last jumped, and what ended it.
function stopped(q:Sheet){
 const r=q.ride,c=r.c,last=splitsIn(r).filter(p=>p.num!==Infinity).at(-1),who=nextTo(c,board(c),before)??board(c)[0],said=r.result.status===Ends.Retired?'':sentence(q)?.text??''
 const his=last&&splitsOf(c,who).find(p=>p.gate===last.gate),by=last&&his?last.at-his.at:0,name=rider(who.name),n=Math.round(Math.abs(by))
 const why=!last?'':!n?tr`Level with ${name} at fence ${last.num}.`:by<0?tr`${n} s ahead of ${name} at fence ${last.num}.`:tr`${n} s behind ${name} at fence ${last.num}.`
 return {why:why||said,note:why?said:''}
}
// The whole board, for the report.
export function wildTable(r:Ride){
 if(!roaming(r.c)||practised(r))return ''
 return table(['',tr`Rider`,tr`Horse`,tr`Penalties`,tr`Time`,tr`To the time`],rowsOf(r).map(q=>`<tr class="${q.you?'me':''}"><td>${q.place||''}</td><td>${teamFlag(q.team!)}${rider(q.name)}</td><td>${q.horse}</td>${q.time===undefined?`<td></td><td>${tr`EL`}</td><td></td>`:`<td>${faults(q.faults!)}</td><td>${q.clock}</td><td>${q.apart}</td>`}</tr>`),tr`Standings`).replace('class="scroll"','class="scroll leaders"')
}
