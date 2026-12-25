// The board of a cross-country course that is ridden for itself, from the main menu: nineteen
// riders, always the same, each with the best ride they ever had here. Somebody who was a
// second in front of him yesterday still is today.
//
// The rule is that of the sport and of the career (web/contest.ts): the fewest penalties, then
// whoever is closest to the time allowed. If the faster one were in front, the whole board would
// lie below full gallop with the line followed: that comes home clear on seven courses of eight,
// a tenth under the time (tools/career/trails.ts). Nothing in here knows the page.
import {byEase,trails} from '../../content/country'
import type {Course} from '../../content/courses'
import {dice} from '../../content/people'
import {off,waited,waiting} from '../contest'
import {round,type Rival} from '../rivals'
import {roster} from '../show'
import type {RideEvent} from '../sim'
import type {Disk,Ride} from '../vault'
import type {Kept} from './trail-book'
export type {Kept}
export type Name={name:string,team:string,horse:string,faults:number,time:number,out?:boolean}
export const trailOf=(id:string)=>trails.find(c=>c.id===id)
// How far from the time allowed, in seconds. It says nothing about who was too late: that costs.
export const apart=(c:Course,time:number)=>off(time,c.limit)
export const order=(c:Course,a:Kept,b:Kept)=>a[0]-b[0]||apart(c,a[1])-apart(c,b[1])
// What a ride counts for here. Whoever walks in after the last fence to wait for the clock
// pays for it, as in the career.
export const slow=(r:Pick<Ride,'c'|'events'>)=>waited(r.c,r.events as RideEvent[])
export const markOf=(r:Ride):Kept|undefined=>r.result.status===1?[Math.round(10*(r.result.score+(slow(r)?waiting:0)))/10,Math.round(r.result.time*100)/100]:undefined

const most=19,top=100
// One rider rode here once, another eight times, and only the best of it stands on the board.
// The rides are those of the career, with the strength of real life (`afield` in web/rivals.ts).
function draw(c:Course,n:number):Name[]{
 return roster.slice(0,most).map(q=>{
  const r=dice('trail',c.id,n,q.name),s=100*q.skill-8+10*r(),times=1+Math.floor(9*r()*r()),who:Rival={id:0,n:q.name,t:q.team,b:35,s,q:0,k:0,g:0,f:0,h:[],w:0,m:[0,0,0],p:[]}
  const rides=Array.from({length:times},()=>round(who,[q.horse,10,s],{course:c,tall:110,way:'field',big:false,grass:true,build:0,level:top},r)).filter(q=>!q[2]).map(([a,b]):Kept=>[a,b]).sort((a,b)=>order(c,a,b)),best=rides[0]
  return {name:q.name,team:q.team,horse:q.horse,faults:best?.[0]??0,time:best?.[1]??0,...(best?{}:{out:true})}
 }).sort((a,b)=>Number(!!a.out)-Number(!!b.out)||order(c,[a.faults,a.time],[b.faults,b.time]))
}
// Whether one can climb it: close together at the top and nobody there without a mistake, enough
// clear rides in the upper half that full gallop stays below them, and below that who was late
// and who had a stop.
function fair(c:Course,rows:Name[]){
 const at=rows.map(q=>apart(c,q.time)),clear=rows.filter(q=>!q.out&&!q.faults).length
 return clear>10&&clear<14&&at[0]>.6&&at[0]<1.5&&at[2]>1.8&&at[7]>5.4&&at[7]<10&&at[10]<24&&at.slice(1,8).every((x,i)=>x-at[i]>.09&&x-at[i]<2.4)&&
  rows.filter(q=>q.faults>0&&q.faults<20).length>1&&rows.filter(q=>q.faults>=20).length>2
}
const boards=new Map<string,Name[]>()
// Where the search begins, so that a phone need not repeat it. A draw that is no longer fair
// is passed over, and tests/interface/wild.test.ts says when the boards have changed.
const from:Record<string,number>={alps:263,jungle:248,shore:471,autumn:77,blossom:756,lavender:315,heather:124,bluegrass:108}
// The first draw that is fair. The last of them has not been home yet, so whoever gets there
// is in front of somebody.
export function board(c:Course):Name[]{
 let rows=boards.get(c.id);if(rows)return rows
 const plain=trailOf(c.id)??c;let n=from[c.land!]??0;do rows=draw(plain,n++);while(!fair(plain,rows)&&n<4000)
 rows=rows.map((q,i)=>i===most-1?{name:q.name,team:q.team,horse:q.horse,faults:0,time:0,out:true}:q)
 boards.set(c.id,rows);return rows
}
export const placeIn=(c:Course,rows:readonly Name[],m:Kept)=>1+rows.filter(q=>!q.out&&order(c,[q.faults,q.time],m)<0).length
// Whoever stands right in front of a ride, and without one the leader.
export const nextTo=(c:Course,rows:readonly Name[],m?:Kept):Name|undefined=>m?rows[placeIn(c,rows,m)-2]:rows[0]
// After a stop there is somebody else to ride against: the best one who had as much.
export const reach=(rows:readonly Name[],faults:number)=>rows.find(q=>!q.out&&q.faults>=faults-1e-6)

// --- The save ---
// Rides from before there was a board count too, as far as they are still kept.
const single=(r:Ride,id:string)=>r.c.id===id&&!r.c.entry
export function bestOf(d:Pick<Disk,'trails'|'rides'|'pacers'>,c:Course):Kept|undefined{
 const all=[d.trails?.[c.id],...[...d.rides,...d.pacers??[]].filter(r=>single(r,c.id)).map(markOf)].filter((m):m is Kept=>!!m)
 return all.sort((a,b)=>order(c,a,b))[0]
}
export function keep(d:Pick<Disk,'trails'|'rides'|'pacers'>,r:Ride){
 const mine=markOf(r);if(!mine||!trailOf(r.c.id))return
 const best=[mine,bestOf(d,r.c)].filter((m):m is Kept=>!!m).sort((a,b)=>order(r.c,a,b))[0],{[r.c.id]:_,...rest}=d.trails??{}
 d.trails={[r.c.id]:best,...rest}
}
// The course he was on last, by its number in the list, or the kindest one.
export const lastTrail=(d:Pick<Disk,'trails'|'rides'|'pacers'>)=>{
 const id=d.rides.find(r=>!r.c.entry&&trailOf(r.c.id))?.c.id??Object.keys(d.trails??{})[0];const n=trails.findIndex(c=>c.id===id);return n<0?byEase[0]:n
}
