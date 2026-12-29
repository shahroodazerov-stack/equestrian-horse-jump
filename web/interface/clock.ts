// Against the clock: one short course, ridden again and again. A rail costs four seconds, as
// under Table C of the rules of the sport, so that one number says everything and a round with
// a rail is still a round. The best one is kept in the save and rides beside the next. Nothing
// in here knows the page.
import {stops,visit} from '../../content/circuit'
import {raised} from '../../content/classes'
import type {Course} from '../../content/courses'
import {dash} from '../../content/drawn'
import {supported} from '../riding-core'
import {compare,field,type Line} from '../show'
import type {RideEvent} from '../sim'
import type {Disk,Ride} from '../vault'
import type {Round} from './clock-rider'
import {rounds} from './clock-rounds'
// The same height for everybody, so that each place has one board. The quickest on it is
// what a rider without a mistake needs who takes both turns inside, and the slowest is there
// for whoever comes round for the first time.
const tall=110
// Paris and Rome come first, because the first evening and the lessons lead there. Then the
// others as one would travel, and Geneva at the end.
export const places=[
 {site:32,quickest:45.7,slowest:59},{site:4,quickest:29.6,slowest:44},{site:3,quickest:34.9,slowest:49},{site:1,quickest:34,slowest:49},
 {site:17,quickest:30.3,slowest:45},{site:31,quickest:31.7,slowest:45},{site:21,quickest:26.2,slowest:41},{site:8,quickest:35.7,slowest:49.5}
] as const
const built=new Map<string,Course>()
export const clockCourse=(horse:number,site:number=places[0].site):Course=>{
 const key=site+'/'+horse;let c=built.get(key)
 if(!c)built.set(key,c=visit(raised(dash(site)!,tall),site,horse,stops[site].sand))
 return c
}
// Where he rode last, and the place after that one.
export const lastPlace=(d:Pick<Disk,'pacers'>)=>{const ids=(d.pacers??[]).map(q=>q.c.id),at=places.map(p=>ids.indexOf(clockCourse(0,p.site).id));return places[at.reduce((a,k,i)=>k>=0&&(at[a]<0||k<at[a])?i:a,0)].site}
export const nextPlace=(site:number)=>places[(places.findIndex(p=>p.site===site)+1)%places.length].site
export const fencesOf=(c:Course)=>c.g.filter(g=>g.k&&!g.alt).length
const cents=(n:number)=>Math.round(n*100)/100
// Seconds for rails and stops, up to a fence. Being slow costs time already and nothing on top.
export const owed=(events:readonly RideEvent[],to=Infinity)=>events.reduce((n,e)=>n+((e.type===6||e.type===7||e.type===8||e.type===15)&&e.index<=to?e.value:0),0)
export const total=(r:Ride)=>cents(r.result.time+owed(r.events))
const home=(r:Ride,id:string)=>r.c.id===id&&r.result.status===1&&supported(r.version)&&r.steps.length>0
export const bestOf=(d:Pick<Disk,'rides'|'pacers'>,id:string)=>[...d.pacers??[],...d.rides].filter(r=>home(r,id)).sort((a,b)=>total(a)-total(b))[0] as Ride|undefined
export function keep(d:Pick<Disk,'rides'|'pacers'>,r:Ride){
 const id=r.c.id,best=[r,bestOf(d,id)].filter((q):q is Ride=>!!q&&home(q,id)).sort((a,b)=>total(a)-total(b))[0]
 if(best)d.pacers=[best,...(d.pacers??[]).filter(q=>q.c.id!==id)]
}
// Nineteen names, always the same ones with the same times: a time one was half a second
// behind yesterday is still there today. Each has ridden it, see tools/interface/rivals.mts.
export type Name=Line&{time:number,round:Round}
const lists=new Map<string,Name[]>()
export function board(c:Course):Name[]{
 const had=lists.get(c.id);if(had)return had
 const all=rounds[c.circuit?.site??0]??rounds[places[0].site]
 const list=field(c,0,1,undefined,100).sort(compare).slice(0,all.length).map((q,i)=>({name:q.name,team:q.team,horse:q.horse,faults:0,time:all[i][4],round:all[i]}))
 lists.set(c.id,list);return list
}
// The place of a time, and who is next: the slowest one who is still quicker.
export const placeIn=(rows:readonly Name[],time:number)=>1+rows.filter(q=>q.time<time).length
// Where he stands after a ride: with his best round, whether that was this one or not.
export const standsAt=(rows:readonly {time:number}[],t:number,was?:number)=>{const top=was===undefined?t:Math.min(t,was);return {top,place:placeIn(rows as never,top)}}
export const nextTo=(rows:readonly Name[],time=Infinity)=>[...rows].reverse().find(q=>q.time<time)
