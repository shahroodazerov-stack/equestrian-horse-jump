// What a round means, in one line, and which five lines of the standings are
// shown. No page and no picture here, so the tests can read it.
import {counted,language,tr} from '../../content/text'
export type Row={place:number,team?:string,flag?:string,name:string,horse:string,faults?:number,time?:number,clock?:string,off?:boolean,you?:boolean}
// `open`: more rounds follow. `waiting`: a clear first round, and a jump-off.
// `points`: the faults are the total of all rounds. `cut`: the list leaves
// riders out, so nobody counts in it.
export type Standing={rows:Row[],open:boolean,waiting?:boolean,points?:boolean,cut?:boolean}
const ordinal=(n:number)=>language!=='en'?n+'.':n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]??'th')
export function meaning(q:{score:number,time:number,limit:number,standing?:Standing}):string{
 const n=+q.score.toFixed(2),rows=q.standing?.rows,me=rows?.find(r=>r.you),faults=counted(n,'fault')
 if(!rows||!me||!me.place&&!q.standing!.waiting){
  const d=q.time-q.limit
  if(!q.limit)return n?tr`${faults}.`:tr`Clear.`
  return d>0?tr`${faults}, and ${d.toFixed(2)} s over the time allowed.`:n?tr`${faults}. ${(-d).toFixed(2)} s inside the time allowed.`:tr`Clear, ${(-d).toFixed(2)} s inside the time allowed.`
 }
 const cut=q.standing!.cut
 if(q.standing!.waiting){const others=rows.filter(r=>!r.you&&r.faults===0).length;if(n)return tr`${faults}, and in the jump-off.`;if(cut&&others===rows.length-1)return tr`Clear, and in the jump-off.`;return others?tr`Clear, and in the jump-off with ${counted(others,'other')}.`:tr`The only clear round. The class is won.`}
 const riders=rows.filter(r=>r.place).length,lead=rows.find(r=>r.place===1&&!r.you)??rows.find(r=>!r.you&&r.place),total=me.faults??n
 if(q.standing!.points){
  const d=+(total-(lead?.faults??total)).toFixed(2)
  if(me.place===1)return lead&&d<0?tr`In front, ${-d} ahead of ${lead.name}.`:tr`In front.`
  const late=!d&&lead?.time!==undefined&&me.time!==undefined?me.time-lead.time:0
  if(late>0)return tr`${ordinal(me.place)}, level with ${lead!.name} and ${late.toFixed(2)} s slower.`
  if(cut)return d>0?tr`${ordinal(me.place)}, ${d} behind ${lead!.name}.`:tr`${ordinal(me.place)}, level with ${lead!.name} and slower.`
  return d>0?tr`${ordinal(me.place)} of ${riders}, ${d} behind ${lead!.name}.`:tr`${ordinal(me.place)} of ${riders}, level with ${lead!.name} and slower.`
 }
 const level=lead&&lead.faults===me.faults&&lead.time!==undefined&&me.time!==undefined&&!!lead.off===!!me.off,gap=level?me.time!-lead.time!:0
 if(me.place===1){
  if(level)return n?tr`${faults}, and still in front by ${(-gap).toFixed(2)} s from ${lead!.name}.`:tr`Clear and in front, ${(-gap).toFixed(2)} s ahead of ${lead!.name}.`
  return n?tr`${faults}, and still in front.`:lead?.faults?tr`Clear and in front. Nobody else is clear.`:tr`Clear and in front.`
 }
 if(level)return n?tr`${faults}. ${ordinal(me.place)}, ${gap.toFixed(2)} s behind ${lead!.name}.`:tr`Clear. ${ordinal(me.place)}, ${gap.toFixed(2)} s behind ${lead!.name}.`
 // What one rail was worth, for whoever had one.
 const less=(!cut||me.place<8)&&n>=4&&me.time!==undefined?1+rows.filter(r=>!r.you&&r.place&&!!r.off===!!me.off&&r.faults!==undefined&&(r.faults<total-4||r.faults===total-4&&(r.time??0)<me.time!)).length:me.place
 if(less<me.place)return tr`${faults}. With one rail less it would have been ${ordinal(less)}.`
 // Faults and place stand above the line in large, so it says who was next.
 const next=rows.find(r=>!r.you&&r.place===me.place-1&&r.faults!==undefined)
 if(n&&next){
  const late=next.faults===total&&next.time!==undefined&&me.time!==undefined?me.time-next.time:0
  if(late>0)return tr`${late.toFixed(2)} s behind ${next.name}, on the same faults.`
  if(next.faults!<total)return next.faults?tr`Behind ${next.name}, who had ${counted(next.faults!,'fault')}.`:tr`Behind ${next.name}, who was clear.`
 }
 if(cut)return n?tr`${faults}. ${ordinal(me.place)}.`:tr`Clear. ${ordinal(me.place)}.`
 return n?tr`${faults}. ${ordinal(me.place)} of ${riders}.`:tr`Clear. ${ordinal(me.place)} of ${riders}.`
}
// Five around you, the leader's end first. At the ends of the list the window
// stands still and you move in it.
export function boardOf(rows:Row[],lines=5){
 const at=rows.findIndex(r=>r.you),from=Math.max(0,Math.min(at-2,rows.length-lines)),shown=rows.slice(from,from+lines);return {shown,mine:at-from}
}
