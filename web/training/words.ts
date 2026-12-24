// What the trainer says about one of the five tries: how it felt, and what to do
// about it. One plain sentence each, short enough to be read at a canter.
import {tr} from '../../content/text'
import {askedOf,skillOf,tries,type Answer,type Miss} from '../../content/exercises'
import type {Course} from '../../content/courses'
const cm=(n:number)=>Math.round(Math.abs(n)*100),m=(n:number)=>n.toFixed(2)
const last=(c:Course,side:number)=>c.g.filter(g=>g.num===side&&g.k).at(-1)!
// What comes next, for the plate at the edge.
export function ask(c:Course,side:number):string{
 const g=last(c,side),n=askedOf(c,side)
 if(n)return tr`${n} strides`
 return {oxer:tr`${m(g.h)} m high, ${m(g.l)} m wide`,double:tr`One stride`,water:tr`${m(g.l)} m of water`,turn:tr`Rail after the turn`,line:tr`${m(g.w)} m wide`,late:'',calm:'',distance:''}[skillOf(c)!]
}
// `own`: on a horse with a body (riding 26), where the reins have a length and each leg is on its own.
export function sayTry(c:Course,a:Answer,own=false):string{
 const n=askedOf(c,a.side),g=last(c,a.side),skill=skillOf(c)!
 if(a.right)return n?tr`${a.value} strides, as asked.`:{oxer:tr`Clear at ${m(g.h)} m.`,double:tr`Folded both times.`,water:tr`Clear, ${m(g.l)} m.`,turn:tr`Through the middle.`,line:tr`Through the middle, ${m(g.w)} m wide.`,late:'',calm:'',distance:''}[skill]
 const said:Record<Miss,string>={
  wide:skill==='turn'?own?tr`${cm(a.value)} cm past the middle. Inside leg into the turn, then the outside rein.`:tr`${cm(a.value)} cm past the middle. More outside rein in the turn.`:tr`${cm(a.value)} cm off the middle. Both reins, and look at the rail earlier.`,
  flat:tr`Heavy in your hand after the turn. Take both reins before it, and give.`,
  short:own?tr`${a.value} strides, ${n??0} were asked. Longer reins before the first pole, and a long leg.`:tr`${a.value} strides, ${n??0} were asked. Leg in the first stride, and give the reins.`,
  long:own?tr`${a.value} strides, ${n??0} were asked. Shorter reins, and close both hands once a stride.`:tr`${a.value} strides, ${n??0} were asked. Sit up and take back before the first pole.`,
  left:tr`Left behind in the air. Fold as the shoulders come up.`,
  ahead:tr`On the neck too soon. Wait for the take-off.`,
  hand:tr`Your hand held in the air. Give both reins over the fence.`,
  wet:tr`A foot in the water. Come with more pace.`,
  rail:skill==='oxer'?tr`The rail fell. More leg in the last three strides.`:tr`The rail fell.`,
  stop:tr`Stop. Sit up, leg on, and come straight.`}
 return said[a.miss!]
}
// Afterwards, for the page: how many, and the one thing that went wrong most.
export function sum(c:Course,list:readonly Answer[],own=false):{title:string,text:string}{
 const skill=skillOf(c)!,right=list.filter(a=>a.right).length,by=new Map<Miss,Answer[]>()
 for(const a of list)if(a.miss)by.set(a.miss,[...by.get(a.miss)??[],a])
 const most=[...by.values()].sort((a,b)=>b.length-a.length)[0]
 return {title:tr`${right} of ${tries}`,text:most?sayTry(c,most[0],own):''}
}
