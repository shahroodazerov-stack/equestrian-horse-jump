// Eleven months. What a breeder has in that time, each once: the vet's grey
// picture after two weeks, a heart after four, a question after nine, something
// that kicks against a hand after eight months, and at the end the question who
// sits up at night. Nothing here is a duty. Whoever misses all of it finds a
// foal in the straw all the same.
import {prices} from '../../content/yard/breeding'
import type {Career} from '../career'
import {dice} from '../../content/people'
import {tenth,clamp,write,type Moment} from './life'
import {find,looked,lostBoth,now,proud,sexOf,shelfOf,store,twins,twoOf,type Anyone,type Due,type Watch} from './shelf'

export type Hour='scan'|'heart'|'sex'|'hand'|'watch'
export const hours:readonly Hour[]=['scan','heart','sex','hand','watch']
// From which week to which, counted from the covering. A window is wide enough
// that the winter, which passes in one step, cannot swallow it whole.
export const when:Record<Hour,[from:number,to:number]>={scan:[2,3],heart:[4,8],sex:[9,14],hand:[32,43],watch:[44,52]}
const bit=(h:Hour)=>1<<hours.indexOf(h)
export const had=(d:Due,h:Hour)=>!!((d.saw??0)&bit(h))
const mark=(d:Due,h:Hour)=>{d.saw=(d.saw??0)|bit(h)}
// What there is to see or to do with this mare this week.
export function hourOf(d:Due,at:Moment):Hour|undefined{
 const w=at-d.c.at;return hours.find(h=>w>=when[h][0]&&w<=when[h][1]&&!had(d,h)&&(h==='scan')===!d.seen&&!(h==='hand'&&d.lent))
}
export type Waiting={mare:Anyone,due:Due,hour:Hour}
export function waiting(c:Career):Waiting[]{
 const at=now(c);return shelfOf(c.state!).due.flatMap(due=>{const hour=hourOf(due,at),mare=find(c.state!,due.mare,at);return hour&&mare?[{mare,due,hour}]:[]}).sort((a,b)=>hours.indexOf(a.hour)-hours.indexOf(b.hour))
}
// --- The vet -----------------------------------------------------------------------
// What is on the screen: none, one or two. After four weeks one of two may have
// gone by itself.
export const rings=(d:Due):0|1|2=>d.end[0]==='empty'?0:!d.seen?twoOf(d.c)?2:1:d.two&&dice(d.c.seed,'by itself')()>=twins.alone?2:1
// One of them has to go. Early it goes well, later it is a matter of luck.
// Returns what is left.
export function one(c:Career,d:Due):0|1{
 const s=shelfOf(c.state!),at=now(c),name=find(c.state!,d.mare,at)!.name,late=!!d.seen,well=dice(d.c.seed,'one',late?1:0)()<(late?twins.late:twins.early)
 delete d.two;if(late)mark(d,'heart');else mark(d,'scan')
 if(!well){lostBoth(s,d,name,at);return 0}
 if(!late)looked(s,d,name,at)
 return 1
}
export function wait(c:Career,d:Due){const s=shelfOf(c.state!),at=now(c);looked(s,d,find(c.state!,d.mare,at)!.name,at);d.two=1;mark(d,'scan')}
// Seen, and nothing to decide.
export function saw(c:Career,d:Due,h:'scan'|'heart'){
 const s=shelfOf(c.state!),at=now(c);mark(d,h);if(h==='scan')looked(s,d,find(c.state!,d.mare,at)!.name,at);else delete d.two
}
export function ask(d:Due,know:boolean){mark(d,'sex');if(know)d.sex=1}
export const filly=(d:Due)=>sexOf(d.c.seed)===0
// --- The hand -----------------------------------------------------------------------
export function felt(c:Career,d:Due){
 const y=c.state!,at=now(c),q=find(y,d.mare,at)!;mark(d,'hand')
 store(y,d.mare,write({...structuredClone(q.life),trust:tenth(clamp(q.life.trust+1.5))},at,'kick'),at)
}
// How hard it kicks and how long it lets one wait, in seconds. Some of them have
// opinions before they have a name.
export function kicker(d:Due){const r=dice(d.c.seed,'kick');return {first:4.5+4*r(),next:2.6+2.5*r(),hard:.55+.45*r()}}
// --- The nights ----------------------------------------------------------------------
export const cameraCosts=(c:Career)=>shelfOf(c.state!).cam===undefined?prices.camera:0
export function watch(c:Career,d:Due,by:Watch):''|'money'{
 const price=by==='camera'?cameraCosts(c):0;if(price>c.cash)return 'money'
 if(price){const y=c.state!;c.cash-=price;y.sums.keep=(y.sums.keep??0)-price;shelfOf(y).cam=now(c)}
 d.by=by;mark(d,'watch');return ''
}
export {proud}
