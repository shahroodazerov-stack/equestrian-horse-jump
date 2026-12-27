// The same round once more beside somebody who was in front of you: the jump-off that a tenth
// decided, on the same course, with the horse as it went in, and theirs beside it. It is
// asked for where the class is read and costs one press. The class stays as it ended, and
// no horse is tired from it. Whoever is caught makes room for the next one in front.
//
//   again(career,i)          the class of the show that can be ridden once more, and against whom
//   ended(career,r,result)   how it went, and what is remembered
//   placeWith(…)             where that round would have left you
import {places} from '../../../content/season-plan'
import type {Course} from '../../../content/courses'
import * as K from '../../career'
import {classes,courseOf,standings,through,type Class,type Row} from '../../contest'
import {groundOf} from '../../ride/ground'
import type {FactOf,Memory} from '../facts'
import {versionFor} from '../riding'
import {budget} from '../watch/find'
import type {Job} from '../watch/hunt'
import {mountOf} from '../watch/pair'

export type Ahead={id:number,name:string,team:string,horse:string,place:number,faults:number,time:number}
export type Rematch={key:string,city:string,cls:Class,stage:number,course:Course,h:K.Horse,fatigue:number,rows:Row[],
 // Everybody in front of you, the nearest first, and the one beside you.
 all:Ahead[],who:Ahead}
// Nobody is asked to ride a round of thirty riders twice, or one that is judged.
const kinds:Class['kind'][]=['speed','clock','jumpoff','grandprix','final','championship']
// After a round that was not finished it is this place that you go for.
const fair=8
type Tried=FactOf<'ring'>
const keyOf=(show:string,season:number,i:number)=>[season,show,i].join('/')
export const triesOf=(m:Memory,key:string)=>m.facts.filter((f):f is Tried=>f.k==='ring'&&f.what==='rematch'&&f.course===key)

export function again(c:K.Career,m:Memory,i:number):Rematch|undefined{
 const y=c.state!,v=y.visit,show=K.visiting(c),d=v?.done[i],cls=show&&classes(show)[i];if(!v||!show||!d||!cls||!kinds.includes(cls.kind))return
 const me=d.rows.find(r=>!r.id),h=y.horses.find(q=>q.id===d.horse);if(!me||!h||!me.r.length)return
 const stage=me.r.length-1,mine=me.r[stage],course=courseOf(show,v.season,cls,stage);if(course.mode===1||course.mode===2)return
 const board=standings(cls,d.rows),at=board.find(q=>!q.row.id)!,out=!!mine[2]
 // Who rode the same round and came home in front of you.
 const all=board.filter(q=>q.row.id&&q.place&&q.row.r[stage]&&!q.row.r[stage][2]&&(!at.place||q.place<at.place)).map((q):Ahead=>({id:q.row.id,name:K.nameOf(y,q.row.id),team:K.teamOf(y,q.row.id),horse:q.row.h,place:q.place,faults:q.row.r[stage][0],time:q.row.r[stage][1]}))
  .filter(q=>out||q.faults<mine[0]||q.faults===mine[0]&&q.time<mine[1]).sort((a,b)=>b.faults-a.faults||b.time-a.time),near=out?all.filter(q=>q.place<=fair):all
 const key=keyOf(show.id,v.season,i),beaten=triesOf(m,key).filter(f=>f.won===1).map(f=>f.who)
 // A round that beat one of them beat everybody behind as well.
 const best=Math.max(-1,...beaten.map(id=>near.findIndex(q=>q.id===id))),left=near.slice(best+1)
 // The one from the page of the rankings is met first, as long as nobody has been caught.
 const foe=y.foe?.id,who=(best<0?left.find(q=>q.id===foe):undefined)??left[0];if(!who)return
 return {key,city:places[show.place].city,cls,stage,course:K.rideOf(c,{show,cls,stage,course,horse:h,fatigue:0}),h,fatigue:K.fatigueOf(h),rows:d.rows,all:near,who}
}
// The ride of theirs that is looked for, as while the page before the start was open.
export function jobOf(c:K.Career,r:Rematch):Job|undefined{
 const q=c.state!.world.riders.find(q=>q.id===r.who.id);if(!q)return
 const {entry:_,...course}=r.course
 return {course,want:{faults:r.who.faults,time:r.who.time,status:0},mount:mountOf(q.h.find(h=>h[0]===r.who.horse)??q.h[0]),look:undefined,seed:[r.key,r.stage,r.who.id].join('/'),tries:budget,version:versionFor(course.mode),ground:groundOf(course,versionFor(course.mode))}
}
const cents=(n:number)=>Math.round(n*100)/100
export type Went={won:0|1|2,mine:[number,number],theirs:[number,number],n:number,
 // The place of that round in the class, or that it would have been clear.
 place?:number,through?:boolean,
 // The best of all tries against the same rider, where it was an earlier one.
 best?:[number,number]}
export function ended(c:K.Career,m:Memory,r:Rematch,result:{status:number,score:number,time:number}):{went:Went,fact:Tried}{
 const home=result.status===1,mine:[number,number]=[home?result.score:99,home?cents(result.time):0],theirs:[number,number]=[r.who.faults,r.who.time]
 const won:0|1|2=mine[0]!==theirs[0]?mine[0]<theirs[0]?1:0:mine[1]<theirs[1]?1:mine[1]>theirs[1]?0:2,had=triesOf(m,r.key).filter(f=>f.who===r.who.id),before=had.map(f=>f.mine!).filter(q=>q[0]<99).sort((a,b)=>a[0]-b[0]||a[1]-b[1])[0]
 const went:Went={won,mine,theirs,n:had.length+1,...(home?placeWith(r,mine):{}),...(before&&(before[0]<mine[0]||before[0]===mine[0]&&before[1]<mine[1])?{best:before}:{})}
 return {went,fact:{k:'ring',what:'rematch',at:K.now(c),h:r.h.id,who:r.who.id,horse:r.who.horse,course:r.key,mine,theirs,won,tries:Math.min(9,went.n)}}
}
export function placeWith(r:Rematch,mine:[number,number]):{place?:number,through?:boolean}{
 const rows=r.rows.map((q):Row=>q.id?q:{...q,r:[...q.r.slice(0,r.stage),[mine[0],mine[1],0] as Row['r'][number]]})
 if(r.stage+1<r.cls.stages)return through(r.cls,rows,r.stage,0)?{through:true}:{}
 const place=standings(r.cls,rows).find(q=>!q.row.id)?.place;return place?{place}:{}
}
