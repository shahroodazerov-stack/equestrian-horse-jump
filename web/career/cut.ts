// The line before Sunday. At a star show the ring holds only so many starters, and
// they are found on the days before: the better of your two places counts, in the
// speed class and in the class after it. Whoever is not among them rides the
// consolation class on the same day. A national show takes everybody, and so do
// shows with a team class, where the teams fill the list.
//
// Plain values in, plain values out. The seats stand on the Grand Prix in
// web/contest.ts, web/career.ts decides with this who starts.
import type {Class,Kind,Row,Standing} from '../contest'
import {standings} from '../contest'

const open:Kind[]=['speed','clock','phases','jumpoff']
// The Grand Prix with a line, its seats, and the classes that lead to it.
export type Line={i:number,seats:number,from:number[],back:number}
export function lineIn(list:readonly Class[]):Line|undefined{
 const i=list.findIndex(k=>k.seats);if(i<0)return
 const from=list.flatMap((k,j)=>k.day<list[i].day&&open.includes(k.kind)&&!k.back?[j]:[]);return from.length?{i,seats:list[i].seats!,from,back:list.findIndex(k=>k.back)}:undefined
}
// Everybody who has a place, the best first. Equal places are parted by the other
// class, and then by the faults and the time of the last one.
export type Seat={id:number,best:number}
export function seats(list:readonly Class[],l:Line,boards:(j:number)=>readonly Row[]|undefined):Seat[]{
 const all=new Map<number,{best:number,other:number,last:number}>()
 for(const j of l.from){
  const rows=boards(j);if(!rows)continue
  standings(list[j],rows).forEach((b:Standing,n)=>{if(!b.place)return;const had=all.get(b.row.id);all.set(b.row.id,had?{best:Math.min(had.best,b.place),other:Math.max(had.best,b.place),last:n}:{best:b.place,other:999,last:n})})
 }
 return [...all].sort(([p,a],[q,b])=>a.best-b.best||a.other-b.other||a.last-b.last||p-q).map(([id,q])=>({id,best:q.best}))
}
// Who starts in this class, out of the riders of the show, or nothing where there is
// no line. In the order in which they stand on the list of the show.
export function starts(list:readonly Class[],i:number,riders:readonly number[],boards:(j:number)=>readonly Row[]|undefined):number[]|undefined{
 const l=lineIn(list);if(!l||i!==l.i&&i!==l.back)return
 const on=new Set(seats(list,l,boards).slice(0,l.seats).map(q=>q.id));return riders.filter(id=>on.has(id)===(i===l.i))
}
