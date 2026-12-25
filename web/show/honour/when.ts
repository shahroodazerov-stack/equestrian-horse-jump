// Whether a class ends with a prize-giving, who rides in, and what is said. Only
// for a rider with a rosette, only when the class is over, and once. All of
// it is read from the result, so that it can be tried without a picture.
import {counted,say,tr} from '../../../content/text'
import {places,placeAt} from '../../../content/season-plan'
import type {Outcome} from '../../app/state'
import {nameOf,teamOf,federation,latest,visiting,type Career} from '../../career'
import {between} from '../../career/notice'
import {placed} from '../../interface/rosette-won'
import {classes,standings,teams} from '../../contest'
import {money,ranked,twoRounds,type Line} from '../../show'

// `pair` is one of your own barn, who comes as he is.
export type Placed={place:number,name:string,team:string,horse:string,you?:true,pair?:number,
 // Which face, if the one that goes with the name stands there already (company.ts).
 like?:number}
// `lines` are the announcer's: who won and by how much, then what it is worth.
// `in` are the first three, and you behind them if you came in fourth to sixth.
export type Honour={class:string,city:string,nation:string,in:Placed[],mine:number,lines:string[],
 // Three riders of one nation, where the class was between teams.
 side?:string,
 // A Grand Prix or a Nations Cup. Then there is a hymn for the winner.
 grand?:boolean,
 // The first clear round of a career, behind the rosettes: a lap by yourself and no prize.
 alone?:true}
const seconds=(n:number)=>tr`${n.toFixed(2)} seconds`
const points=(n:number)=>counted(+n.toFixed(2),'penalty','penalties')
// The gap to the next one, from the side of the player. It goes on after the names.
type Gap={s?:number,f?:number,alone?:boolean}
// Who gets a rosette rides in. The rule is that of the stable door.
const rides=(place:number,of:number)=>place>=1&&(place<=3||placed(place,of))
const nth=(n:number)=>[tr`fourth`,tr`fifth`,tr`sixth`][n-4]
function told(all:Placed[],gap:Gap,field:number){
 const [a,b]=all,me=all.find(q=>q.you)!,by=gap.s?seconds(gap.s):gap.f?points(gap.f):''
 if(me.place===1){
  // Two can win together. Then nobody was beaten.
  if(b?.place===1)return tr`${a.name} and ${b.name} share the first place.`
  if(gap.alone)return tr`${a.name} and ${a.horse} win it, the only pair in the jump-off.`
  return b?by?tr`${a.name} and ${a.horse} win it by ${by}, from ${b.name}.`:tr`${a.name} and ${a.horse} win it, from ${b.name}.`:tr`${a.name} and ${a.horse} win it.`
 }
 if(me.place>3)return by?tr`${me.name} is ${nth(me.place)} of ${field}, ${by} behind ${a.name}.`:tr`${me.name} is ${nth(me.place)} of ${field}. ${a.name} wins it.`
 return me.place===2?by?tr`${me.name} is second, ${by} behind ${a.name}.`:tr`${me.name} is second to ${a.name}.`:by?tr`${me.name} is third of ${field}, ${by} behind ${a.name}.`:tr`${me.name} is third of ${field}. ${a.name} wins it.`
}
// You ride with those who share your place, and in front of them.
const front=<X,>(rows:X[],you:(q:X)=>boolean,place:(q:X)=>number)=>rows.filter(q=>place(q)>0).sort((a,b)=>place(a)-place(b)||Number(you(b))-Number(you(a))).filter((q,i)=>i<3||you(q))
const cents=(n:number)=>Math.round(n*100)/100
function gapOf(a:Line,b:Line|undefined):Gap{
 if(!b||b.out)return {}
 if(a.off&&!b.off)return {alone:true}
 const x=a.off??a,y=b.off??b,f=y.faults-x.faults
 // Whoever did not finish the jump-off has no number that could be compared.
 return y.faults>=99||x.faults>=99?{}:f?{f}:{s:cents(y.time-x.time)}
}
// A class ridden for itself. It pays nothing, so nothing is said about money.
export function fromOutcome(o:Outcome|undefined):Honour|undefined{
 if(!o||o.waiting||!rides(o.place,o.rows.length))return
 const site=o.class.circuit?.site;if(site===undefined)return
 const at=placeAt(site),rows=ranked(o.rows),in_=rows.filter(q=>!q.out)
 const all=in_.map((q,i):Placed=>({place:i+1,name:q.name,team:q.team,horse:q.horse,...(q.you?{you:true as const}:{})})).filter((q,i)=>i<3||q.you),mine=all.findIndex(q=>q.you)
 if(mine<0)return
 const gap=mine?gapOf(in_[0],in_[all[mine].place-1]):gapOf(in_[0],in_[1]),off=o.rows.filter(q=>q.off).length,clear=o.rows.filter(q=>!q.out&&!q.faults).length
 const worth=off?tr`${counted(off,'rider')} of ${o.rows.length} came back for the jump-off.`:clear?tr`${counted(clear,'clear round')} from ${counted(o.rows.length,'starter')}.`:tr`Nobody of ${counted(o.rows.length,'starter')} went clear.`
 return {grand:twoRounds(o.class),class:say(o.class.name.replace(/^.* · /,'')),city:at?.city??'',nation:at?.flag??'',in:all,mine,lines:[told(all,gap,o.rows.length),worth]}
}
// A class of the career. It has just been closed when nothing of it is still to ride.
export function fromCareer(c:Career|undefined):Honour|undefined{
 const y=c?.state,v=y?.visit,show=c&&v&&visiting(c);if(!y||!v||!show||v.live)return
 // The class that was ridden last. The career may have passed over some behind it already,
 // such as the consolation class, which nobody rides who was in the Grand Prix.
 const i=latest(v),done=v.done[i],k=classes(show)[i];if(!done||!k)return
 const at=places[show.place],base={grand:k.kind==='grandprix'||k.kind==='nations',class:say(k.name),city:at.city,nation:at.flag}
 const worth=(prize:number,pts:number)=>prize&&pts?tr`Worth ${money(prize)} and ${counted(pts,'ranking point')}.`:prize?tr`Worth ${money(prize)}.`:pts?tr`Worth ${counted(pts,'ranking point')}.`:tr`${counted(done.rows.length,'pair')} started.`
 if(k.kind==='nations'){
  const list=teams(k,done.rows,id=>teamOf(y,id)),own=list.find(q=>q.riders.some(r=>!r.id));if(!own||own.place>3)return
  const mates=[...own.riders].sort((a,b)=>a.id-b.id).slice(0,3),name=federation(own.team),rival=list.find(q=>q!==own),lead=list[0],d=own.place===1?(rival?.total??own.total)-own.total:own.total-lead.total
  const all=mates.map((r):Placed=>({place:own.place,name:nameOf(y,r.id),team:own.team,horse:done.rows.find(q=>q.id===r.id)?.h??'',...(r.id?{}:{you:true as const})}))
  const by=points(cents(d)),first=own.place===1?d&&rival?tr`Team ${own.team} wins by ${by}, from ${rival.team}.`:tr`Team ${own.team} wins.`:d?tr`Team ${own.team} is ${own.place===2?tr`second`:tr`third`}, ${by} behind ${lead.team}.`:tr`Team ${own.team} is ${own.place===2?tr`second`:tr`third`}, level with ${lead.team} on penalties.`
  return {...base,in:all,mine:0,lines:[first,worth(done.prize,done.points)],side:name.replace(/^the /,'')}
 }
 if(!rides(done.place,done.rows.length))return
 const board=standings(k,done.rows),rows=front(board,q=>!q.row.id,q=>q.place),mine=rows.findIndex(q=>!q.row.id);if(mine<0)return
 const all=rows.map((q):Placed=>({place:q.place,name:nameOf(y,q.row.id),team:teamOf(y,q.row.id),horse:q.row.h,...(q.row.id?{}:{you:true as const})})),next=rows[mine?0:1]
 const two=k.kind==='grandprix'||k.kind==='jumpoff',alone=two&&!mine&&!!rows[0].row.r[1]&&!!next&&!next.row.r[1]
 return {...base,in:all,mine,lines:[told(all,alone?{alone}:next?mine?between(k,next,rows[mine]):between(k,rows[mine],next):{},done.rows.length),worth(done.prize,done.points)]}
}
// The first clear round of a career has its lap whatever the show was, also behind the places
// that get a rosette. It is the same page and the same music, without the others.
export function firstClear(c:Career|undefined):Honour|undefined{
 const y=c?.state,v=y?.visit,show=c&&v&&visiting(c);if(!y||!v||!show||v.live)return
 const i=latest(v),done=v.done[i],k=classes(show)[i],me=done?.rows.find(q=>!q.id);if(!done||!k||!me||!y.log.at(-1)?.c||y.log.filter(q=>q.c).length!==1)return
 const at=places[show.place],name=nameOf(y,0),place=k.kind==='nations'?0:done.place
 return {alone:true,class:say(k.name),city:at.city,nation:at.flag,mine:0,in:[{place,name,team:teamOf(y,0),horse:me.h,you:true}],
  lines:[tr`${name} and ${me.h}, clear for the first time.`,tr`${counted(done.rows.length,'pair')} started.`]}
}
export const inCareer=(c:Career|undefined)=>fromCareer(c)??firstClear(c)
// --- Once ------------------------------------------------------------------------
// The ride that has just ended. Whoever asks for its page takes it, whether there is
// a ceremony or not, so coming back to the page never brings the horses in again.
let fresh=''
export const ended=(id:string)=>{fresh=id},waits=(id:string)=>!!id&&fresh===id
export function takes(id:string){const yes=!!id&&fresh===id;fresh='';return yes}
// Whose ceremony has been held, so that the career does not hold it a second time on a page.
let last=''
export const holds=(id:string)=>{last=id},held=(id:string)=>!!id&&last===id
