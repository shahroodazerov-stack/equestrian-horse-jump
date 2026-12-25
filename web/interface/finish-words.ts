// What a round means, in one line, and which five lines of the standings are
// shown. No page and no picture here, so the tests can read it.
import {Ends} from '../../content/ride-events'
import {counted,language,ordinal,tr} from '../../content/text'
import {order,placeOf,programs,type Rival,type Session} from '../competition'
import {overTime} from '../judging'
import {parts} from './names'
// `apart`: across country, how far from the time allowed. It stands where the gap to the leader does.
// `status`: how the ride of somebody without a result ended, if it is not the last one ridden.
export type Row={place:number,team?:string,flag?:string,name:string,horse:string,faults?:number,time?:number,clock?:string,off?:boolean,you?:boolean,toGo?:boolean,status?:number,apart?:string}
// `open`: more rounds follow. `waiting`: a clear first round, and a jump-off.
// `points`: the faults are the total of all rounds. `cut`: the list leaves
// riders out, so nobody counts in it. `high`: percent, where more is better.
// `beside`: whoever this round is held against, where that is not the leader.
export type Standing={rows:Row[],open:boolean,beside?:string,waiting?:boolean,points?:boolean,high?:boolean,cut?:boolean}
// The list of a championship. Whoever came home and is not among those who ride on keeps
// the result, without a place. How long a dressage test took says nothing about it.
export function roundRows(q:Session,horse:string):Row[]{
 const all=order(q),rounds=programs.find(p=>p.id===q.id)!.stages,timed=(r:Rival)=>rounds[r.results.length-1]?.mode===1?undefined:r.results.at(-1)?.time
 return all.map(r=>({place:placeOf(q,all,r),team:r.team,name:r.name,horse:r.player?horse:'',...(r.out&&r.results.at(-1)?.status!==1?{}:{faults:+r.total.toFixed(2),time:timed(r)}),you:r.player}))
}
// The team championship is won by nations: the place of each, and whose rounds counted. Nobody
// has a place in a team that did not get three riders round.
export function teamRows(q:Session):Row[]{
 const own=q.field.find(r=>r.player)?.team,first=(t:number)=>1+q.teams.findIndex(a=>Math.abs(a.total-t)<.001)
 return q.teams.map(t=>({place:t.total>=99999?0:first(t.total),team:t.team,name:t.team,horse:t.names.map(n=>parts(n).family).join(', '),...(t.total>=99999?{}:{faults:+t.total.toFixed(2)}),you:t.team===own}))
}
const suffix=(n:number)=>language!=='en'?'.':n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]??'th'
export {ordinal} from '../../content/text'
// 2 and ND: the page sets them in two sizes.
export const rankOf=(n:number):[string,string]=>[String(n),suffix(n)]
// Why it ended early. Across the country it is the third stop that does it, in a ring the second.
export const ended=(status:number,country:boolean)=>({[Ends.Disobedience]:country?tr`Eliminated, third stop`:tr`Eliminated, second stop`,[Ends.WrongFence]:tr`Eliminated, wrong fence`,[Ends.TimeLimit]:tr`Eliminated, time limit`,[Ends.Unsafe]:tr`Eliminated, fall`,[Ends.Fell]:tr`Eliminated, fall`} as Record<number,string>)[status]??''
// Faults, time and place stand above it in large, so it only says what they do
// not: the gap, and to whom. Nothing to add, no line.
// `late` is what the judge took for the time. Without it the clock is counted as the judges count it.
export function meaning(q:{score:number,time:number,limit:number,mode?:number,late?:number,standing?:Standing}):string{
 const n=+q.score.toFixed(2),rows=q.standing?.rows,me=rows?.find(r=>r.you)
 if(!rows||!me||!me.place&&!q.standing!.waiting){
  const d=q.time-q.limit
  return !q.limit?'':d>0?tr`${d.toFixed(2)} s over the time allowed.`:tr`${(-d).toFixed(2)} s inside the time allowed.`
 }
 const cut=q.standing!.cut
 if(q.standing!.waiting){const others=rows.filter(r=>!r.you&&r.faults===0).length;if(n||cut&&others===rows.length-1)return tr`Into the jump-off.`;return others?tr`Into the jump-off with ${counted(others,'other')}.`:''}
 const lead=rows.find(r=>r.place===1&&!r.you)??rows.find(r=>!r.you&&r.place),total=me.faults??n
 if(q.standing!.points){
  const d=+((total-(lead?.faults??total))*(q.standing!.high?-1:1)).toFixed(2)
  if(me.place===1)return lead&&d<0?tr`${-d} ahead of ${lead.name}.`:''
  const late=!d&&lead?.time!==undefined&&me.time!==undefined?me.time-lead.time:0
  return late>0?tr`Level with ${lead!.name}, ${late.toFixed(2)} s slower.`:d>0?tr`${d} behind ${lead!.name}.`:tr`Level with ${lead!.name}.`
 }
 const level=lead&&lead.faults===me.faults&&lead.time!==undefined&&me.time!==undefined&&!!lead.off===!!me.off,gap=level?me.time!-lead.time!:0
 if(me.place===1)return level?tr`${(-gap).toFixed(2)} s ahead of ${lead!.name}.`:!n&&lead?.faults?tr`Nobody else clear.`:''
 if(level)return tr`${gap.toFixed(2)} s behind ${lead!.name}.`
 // What one rail was worth, for whoever had one. The clock alone can cost as much, counted
 // as the judges count it, and then it is the time that was worth it.
 const over=q.late??(q.limit?overTime(q.time,q.limit,q.mode??0):0),rail=n-over>=4,fewer=rail?4:Math.min(n,over)
 const less=(!cut||me.place<8)&&(rail||n>=4&&over)&&me.time!==undefined?1+rows.filter(r=>!r.you&&r.place&&(r.off&&!me.off||!!r.off===!!me.off&&r.faults!==undefined&&(r.faults<total-fewer||r.faults===total-fewer&&(r.time??0)<(rail?me.time!:q.limit)))).length:me.place
 if(rail&&n<=4&&!over&&!me.off&&rows.some(r=>r.off))return tr`With one rail less you are in the jump-off.`
 if(less<me.place)return rail?tr`With one rail less ${ordinal(less)}.`:tr`Inside the time ${ordinal(less)}.`
 const next=rows.find(r=>!r.you&&r.place===me.place-1&&r.faults!==undefined),late=n&&next?.faults===total&&next.time!==undefined&&me.time!==undefined?me.time-next.time:0
 return late>0?tr`${late.toFixed(2)} s behind ${next!.name}, same faults.`:''
}
// Where most of the time went against somebody who rode the same faults, and what
// it was worth: the one in front within reach, or a better place. The number first.
export type Lost={from:string,to:string,turn:boolean,seconds:number}
export function lostWords(lost:Lost|undefined,gap:{seconds:number,name:string,first?:boolean}|undefined,place:number,without:number):string{
 const behind=!gap?'':gap.first?tr`${parts(gap.name).family} led by ${gap.seconds.toFixed(2)}.`:tr`${parts(gap.name).family} was ${gap.seconds.toFixed(2)} ahead.`
 if(!lost||lost.seconds<.12)return gap&&gap.seconds>0?tr`${gap.seconds.toFixed(2)} s behind ${gap.name}.`:''
 const n=lost.seconds.toFixed(2),where=lost.to==='F'?tr`${n} s lost on the way to the finish.`:lost.from==='S'?tr`${n} s lost on the way to fence ${lost.to}.`:lost.turn?tr`${n} s lost in the turn from fence ${lost.from} to ${lost.to}.`:tr`${n} s lost from fence ${lost.from} to ${lost.to}.`
 return [where,gap&&gap.seconds<lost.seconds?behind:without&&without<place?tr`Without it ${ordinal(without)}.`:''].filter(Boolean).join(' ')
}
// What this round gained on the best one before it, or what that one was.
export function gained(now:{score:number,time:number},best:{score:number,time:number}|undefined,shown:string):string{
 if(!best)return ''
 const f=+(now.score-best.score).toFixed(2),t=now.time-best.time
 if(f<0)return tr`${counted(-f,'fault')} fewer than your best`
 // The best is this very round: it stands above in large.
 if(!f&&Math.abs(t)<.005)return ''
 if(!f&&t<-.004)return tr`${(-t).toFixed(2)} s faster than your best`
 return tr`Your best ${shown}`
}
// The leader always stands at the top, because he is the one the commentators name and the one
// to beat. As long as you are among the first five those are the lines, and behind that you
// stand between your neighbours with the leader over them.
export function boardOf(rows:Row[],lines=5){
 const at=rows.findIndex(r=>r.you);if(at<lines)return {shown:rows.slice(0,lines),mine:at}
 const from=Math.max(1,Math.min(at-2,rows.length-lines+1)),shown=[rows[0],...rows.slice(from,from+lines-1)];return {shown,mine:at-from+1}
}
