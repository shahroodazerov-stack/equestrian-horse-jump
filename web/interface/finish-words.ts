// What a round means, in one line, and which five lines of the standings are
// shown. No page and no picture here, so the tests can read it.
import {counted,language,tr} from '../../content/text'
export type Row={place:number,team?:string,flag?:string,name:string,horse:string,faults?:number,time?:number,clock?:string,off?:boolean,you?:boolean}
// `open`: more rounds follow. `waiting`: a clear first round, and a jump-off.
// `points`: the faults are the total of all rounds. `cut`: the list leaves
// riders out, so nobody counts in it.
export type Standing={rows:Row[],open:boolean,waiting?:boolean,points?:boolean,cut?:boolean}
const ordinal=(n:number)=>language!=='en'?n+'.':n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]??'th')
// Faults, time and place stand above it in large, so it only says what they do
// not: the gap, and to whom. Nothing to add, no line.
export function meaning(q:{score:number,time:number,limit:number,standing?:Standing}):string{
 const n=+q.score.toFixed(2),rows=q.standing?.rows,me=rows?.find(r=>r.you)
 if(!rows||!me||!me.place&&!q.standing!.waiting){
  const d=q.time-q.limit
  return !q.limit?'':d>0?tr`${d.toFixed(2)} s over the time allowed.`:tr`${(-d).toFixed(2)} s inside the time allowed.`
 }
 const cut=q.standing!.cut
 if(q.standing!.waiting){const others=rows.filter(r=>!r.you&&r.faults===0).length;if(n||cut&&others===rows.length-1)return tr`Into the jump-off.`;return others?tr`Into the jump-off with ${counted(others,'other')}.`:tr`Only clear round. Class won.`}
 const lead=rows.find(r=>r.place===1&&!r.you)??rows.find(r=>!r.you&&r.place),total=me.faults??n
 if(q.standing!.points){
  const d=+(total-(lead?.faults??total)).toFixed(2)
  if(me.place===1)return lead&&d<0?tr`${-d} ahead of ${lead.name}.`:''
  const late=!d&&lead?.time!==undefined&&me.time!==undefined?me.time-lead.time:0
  return late>0?tr`Level with ${lead!.name}, ${late.toFixed(2)} s slower.`:d>0?tr`${d} behind ${lead!.name}.`:tr`Level with ${lead!.name}.`
 }
 const level=lead&&lead.faults===me.faults&&lead.time!==undefined&&me.time!==undefined&&!!lead.off===!!me.off,gap=level?me.time!-lead.time!:0
 if(me.place===1)return level?tr`${(-gap).toFixed(2)} s ahead of ${lead!.name}.`:!n&&lead?.faults?tr`Nobody else clear.`:''
 if(level)return tr`${gap.toFixed(2)} s behind ${lead!.name}.`
 // What one rail was worth, for whoever had one.
 const less=(!cut||me.place<8)&&n>=4&&me.time!==undefined?1+rows.filter(r=>!r.you&&r.place&&!!r.off===!!me.off&&r.faults!==undefined&&(r.faults<total-4||r.faults===total-4&&(r.time??0)<me.time!)).length:me.place
 if(less<me.place)return tr`With one rail less ${ordinal(less)}.`
 const next=rows.find(r=>!r.you&&r.place===me.place-1&&r.faults!==undefined),late=n&&next?.faults===total&&next.time!==undefined&&me.time!==undefined?me.time-next.time:0
 return late>0?tr`${late.toFixed(2)} s behind ${next!.name}, same faults.`:''
}
// Five around you, the leader's end first. At the ends of the list the window
// stands still and you move in it.
export function boardOf(rows:Row[],lines=5){
 const at=rows.findIndex(r=>r.you),from=Math.max(0,Math.min(at-2,rows.length-lines)),shown=rows.slice(from,from+lines);return {shown,mine:at-from}
}
