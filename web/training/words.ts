// What the trainer says about one of the five tries: how it felt, and what to do
// about it. One plain sentence each, short enough to be read at a canter.
import {tr} from '../../content/text'
import {askedOf,needs,skillOf,tries,type Answer,type Miss} from '../../content/exercises'
import type {Course} from '../../content/courses'
const cm=(n:number)=>Math.round(Math.abs(n)*100),m=(n:number)=>n.toFixed(2)
const last=(c:Course,side:number)=>c.g.filter(g=>g.num===side&&g.k).at(-1)!
// What comes next, for the plate at the edge.
export function ask(c:Course,side:number):string{
 const g=last(c,side),n=askedOf(c,side)
 if(n)return tr`${n} strides`
 return {oxer:tr`${m(g.h)} m high, ${m(g.l)} m wide`,double:tr`One stride`,water:tr`${m(g.l)} m of water`,turn:tr`Rail after the turn`,line:tr`${m(g.w)} m wide`,late:'',calm:'',distance:''}[skillOf(c)!]
}
export function sayTry(c:Course,a:Answer):string{
 const n=askedOf(c,a.side),g=last(c,a.side),skill=skillOf(c)!
 if(a.right)return n?tr`${a.value} strides, as asked.`:{oxer:tr`Clear at ${m(g.h)} m.`,double:tr`You went with him both times.`,water:tr`Clear, ${m(g.l)} m.`,turn:tr`Through the middle.`,line:tr`Through the middle, ${m(g.w)} m wide.`,late:'',calm:'',distance:''}[skill]
 const said:Record<Miss,string>={
  wide:skill==='turn'?tr`${cm(a.value)} cm past the middle. His shoulder fell out: more outside rein in the turn.`:tr`${cm(a.value)} cm off the middle. Both reins, and look at the rail earlier.`,
  flat:tr`Heavy in your hand after the turn. Take both reins before it, and give.`,
  short:tr`${a.value} strides, ${n??0} were asked. Leg in the first stride, and let him go forward.`,
  long:tr`${a.value} strides, ${n??0} were asked. Sit up and take back before the first pole.`,
  left:tr`You were left behind in the air. Fold as his shoulders come up.`,
  ahead:tr`You were on his neck before he took off. Wait for him.`,
  hand:tr`Your hand caught him in the air. Give both reins over the fence.`,
  wet:tr`A foot in the water. Come with more pace.`,
  rail:skill==='oxer'?tr`The rail fell. More leg in the last three strides.`:tr`The rail fell.`,
  stop:tr`He did not want to. Sit up, leg on, and come straight.`}
 return said[a.miss!]
}
// Afterwards, for the page: how many, and the one thing that went wrong most.
export function sum(c:Course,list:readonly Answer[]):{title:string,text:string}{
 const skill=skillOf(c)!,right=list.filter(a=>a.right).length,by=new Map<Miss,Answer[]>()
 for(const a of list)if(a.miss)by.set(a.miss,[...by.get(a.miss)??[],a])
 const most=[...by.values()].sort((a,b)=>b.length-a.length)[0]
 return {title:tr`${right} of ${tries}`,text:most?sayTry(c,most[0]):right>=needs[skill]?tr`Next time a little higher, or the next thing.`:''}
}
