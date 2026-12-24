// Monday after a show. The yard offers one thing first, and what it is comes from
// what happened: a leg that got warm, a horse that has nothing left, the kind of
// fence that fell. After a good weekend it offers nothing. What was done is not
// offered again, and so is nothing that the week holds already.
import {places,showOf} from '../../content/season-plan'
import type {FenceKind,Memory} from '../career/facts'
import {rounds} from '../career/memory'
import type {Career,Horse,Visit} from '../career'
import {classes} from '../contest'
import {setWeek} from './board'
import {doneThis,warmLeg} from './care'
import {ill,signsOf} from './health'
import {moment,type Life,type Moment} from './life'
import {keep,lifeOf} from './record'
import {backFrom} from './won'
import {planFor} from './training'

export type First={do:'leg',leg:number}|{do:'field',days:number}|{do:'fence',kind:FenceKind,rails:number,stops:number}
const now=(c:Career):Moment=>moment(c.season,c.state!.week)
// The show that this horse has just come home from.
export function homeFrom(c:Career|undefined,h:{id:number,fresh?:number},l:Life):{v:Visit,at:Moment,tired:number}|undefined{
 const y=c?.state;if(!c||!y?.past)return
 // The boots are put away with the first thing that is done, the show is not over with that.
 const back=backFrom(y,h,{...l,did:undefined},now(c)),s=showOf(y.past.season,y.past.show);return back&&s?{v:y.past,at:moment(y.past.season,s.week),tired:back.tired}:undefined
}
export const restDays=3
const field=0,grid=4,course=6
// What the last Mondays offered, as numbers, the newest first. It lies in the life
// and is written when the show ends. The same offer never comes three times running.
type Asked=Life&{asked?:[at:Moment,now:number,last:number,before:number]}
const kindsOf:FenceKind[]=['upright','oxer','combination','water','timber','brush','bank','ford'] as FenceKind[]
const codeOf=(q?:First)=>!q?-1:q.do==='leg'?q.leg:q.do==='field'?4:5+Math.max(0,kindsOf.indexOf(q.kind))
const askedOf=(l:Life):Asked['asked']=>{const q=(l as Asked).asked;return Array.isArray(q)&&q.length===4&&q.every(n=>Number.isFinite(n))?q:undefined}
export function noted(c:Career,h:Horse):void{
 const at=now(c),l=lifeOf(c.state!,h,at),old=askedOf(l),n=(k:number)=>old?.[k]??-1;if(old?.[0]===at)return
 const next={...l,asked:[at,-1,n(1),n(2)]} as Asked;keep(c.state!,h,next,at);next.asked![1]=codeOf(firstThing(c,h));keep(c.state!,h,next,at)
}
// Whoever stays in the field until Wednesday, or is out, is not ridden.
export const rests=(c:Career,h:Horse)=>!!h.hurt||planFor(lifeOf(c.state!,h,now(c)),h.plan).slice(0,restDays).every(k=>k===field)
export function firstThing(c:Career|undefined,h:Horse):First|undefined{
 const y=c?.state;if(!c||!y)return
 const at=now(c),l=lifeOf(y,h,at),from=homeFrom(c,h,l);if(!from||ill(l,at))return
 const past=askedOf(l),stale=(n:number)=>past?.[0]===at&&past[2]===n&&past[3]===n
 const days=planFor(l,h.plan),grooms=doneThis(l,at,'groom')
 // The leg comes before everything else, also after a win.
 if(!grooms&&(l.body.legs<60||signsOf(l).some(s=>s[0]==='heat'&&s[3]===undefined)||l.eve&&l.eve[0]>=from.at&&l.eve[2]===1&&!stale(warmLeg(l))))return {do:'leg',leg:warmLeg(l)}
 // A horse that is out has its orders from the vet.
 if(h.hurt)return
 if(from.tired>=.35&&!stale(4)&&days.slice(0,restDays).some(k=>k!==field))return {do:'field',days:restDays}
 // Whoever rests until Wednesday does not jump this week.
 if(days.slice(0,restDays).every(k=>k===field))return
 if(from.v.done.some(d=>d?.horse===h.id&&d.place===1))return
 const q=fallen(y.memory,h.id,from.at).find(([k])=>!stale(codeOf({do:'fence',kind:k,rails:0,stops:0})))
 // A stop is about courage and gets a whole course, a rail is about the front legs and gets a grid.
 if(q&&q[1]+q[2]>1&&!days.some(k=>k===(q[2]?course:grid)))return {do:'fence',kind:q[0],rails:q[1],stops:q[2]}
}
// Which kinds of fence fell or were refused at that show, the most first.
export function fallen(m:Memory|undefined,h:number,at:Moment):[kind:FenceKind,rails:number,stops:number][]{
 const n=new Map<FenceKind,[number,number]>(),add=(k:FenceKind,i:0|1)=>{const q=n.get(k)??[0,0];q[i]++;n.set(k,q)}
 for(const r of m?rounds(m,{h,from:at,to:at}):[]){for(const s of r.rails??[])add(s.kind,0);for(const s of r.stops??[])add(s.kind,1)}
 return [...n].map(([k,[a,b]])=>[k,a,b] as [FenceKind,number,number]).sort((a,b)=>b[1]+2*b[2]-a[1]-2*a[2])
}
// Writes. Three days on the grass before anything else, or a day at the
// fence that went wrong.
export function agreed(c:Career,h:Horse,q:First):void{
 if(q.do==='leg')return
 const days=[...planFor(lifeOf(c.state!,h,now(c)),h.plan)];if(q.do==='field')days.fill(field,0,q.days);else if(q.stops)days[2]=course;else days[1]=grid;setWeek(c,h,days)
}
// --- What the groom writes on the slate ---------------------------------------------------
export type Line={town:string,place:number,rounds:number[],out:0|1|2,ate:boolean}
export function lineOf(c:Career|undefined,h:{id:number,fresh?:number},l:Life):Line|undefined{
 const from=homeFrom(c,h,l),s=from&&showOf(from.v.season,from.v.show);if(!from||!s)return
 // The class that the weekend was about: the highest this horse started in, and the later of two.
 const list=classes(s),mine=from.v.done.flatMap((d,i)=>d?.horse===h.id&&list[i]?[{d,k:list[i]}]:[]).sort((a,b)=>b.k.tall-a.k.tall||b.k.day-a.k.day)[0];if(!mine)return
 const r=mine.d.rows.find(q=>!q.id)?.r??[],end=r.at(-1)?.[2]??0
 return {town:places[s.place]?.city??'',place:mine.d.place,rounds:places[s.place]?.land||mine.k.kind==='combined'||mine.k.kind==='ride'?[]:r.filter(q=>!q[2]).map(q=>q[0]),out:end>1?2:end?1:0,ate:!signsOf(l).some(q=>q[0]==='feed')}
}
