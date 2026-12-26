// How fast the picture runs over a fence. A table of ticks and speeds, joined so
// softly that no two ticks differ by more than a few percent: the eye sees time
// stretch and never a gear change. Speeds are joined by their ratio, because
// from 1 to a half is the same step for the eye as from a half to a quarter.
import type {Decisive} from './decisive'
export type Mark=readonly [tick:number,speed:number]
export const slow={approach:1,lift:.22,air:.26,touch:.075,after:.2,read:.045,fall:.42}
export function pace(d:Decisive):Mark[]{
 const {lift,down}=d.study.effort,h=d.study.hoof?.tick
 if(d.study.effort.stop)return [[lift-110,1],[lift-50,slow.air],[lift-4,.09],[lift+8,.08],[lift+34,slow.after],[lift+90,.6]]
 // A rail is on the ground half a second after the hoof, and that is seen as well.
 // With no hoof to look at, the top of the arc takes its place. Just before the horse
 // lands the picture nearly stands, with the whole arc in it, to be read.
 const mid=h??d.study.apex?.tick??lift+55,close=h?slow.touch:.15,end=Math.max(down-9,mid+24)
 return apart([[lift-104,1],[lift-34,.34],[lift,slow.lift],[Math.min(lift+16,mid-24),slow.air],[mid-12,.16],[mid,close],[mid+7,close*1.2],[mid+18,slow.after],[end-9,slow.after],[end,slow.read],[end+5,slow.read],...d.kind==='rail'?[[end+18,slow.fall],[end+44,slow.fall],[end+70,1]] as Mark[]:[[end+20,.3],[end+66,1]] as Mark[]],mid)
}
// The same fence a few seconds after the finish, while two people talk over it: half as
// long, and it does not stop to be read. `starts` and `ends` are its first and last tick. Of a
// short turn one sees the turn, and then the fence behind it.
// A bold take-off begins with the last stride before it: so many ticks.
export const bolder=104
export const starts=(d:Decisive)=>Math.max(d.from,d.kind==='bold'?d.study.effort.lift-bolder:d.bend?Math.max(d.bend.from-20,d.bend.tight-120):d.study.effort.lift-(d.study.effort.stop?100:74))
export const ends=(d:Decisive)=>Math.min(d.to,d.study.effort.stop?d.study.effort.lift+80:d.study.effort.down+(d.kind==='rail'?52:34))
export function brisk(d:Decisive):Mark[]{
 const {lift,down}=d.study.effort,h=d.study.hoof?.tick
 if(d.study.effort.stop)return [[lift-90,1],[lift-46,.5],[lift-4,.2],[lift+10,.2],[lift+40,.5],[lift+90,.7]]
 if(d.bend){const {from,tight,to}=d.bend;return apart([[from,1],[tight,.7],[Math.max(tight,to),.95],[lift-40,.95],[lift+30,.62],[down+20,.62]],tight)}
 // It is slowed down once, where he leaves the ground.
 if(d.kind==='bold')return apart([[lift-bolder,1],[lift-50,.62],[lift-16,.3],[lift,.14],[lift+10,.16],[lift+34,.42],[down,.5],[down+40,.7]],lift)
 const mid=h??d.study.apex?.tick??lift+55,close=h?.125:.3
 return apart([[lift-70,1],[lift-26,.46],[lift,.35],[Math.min(lift+18,mid-24),.36],[mid-12,.27],[mid,close],[mid+8,close*1.3],[mid+20,.34],[down,.38],[down+40,.6]],mid)
}
// A steep step between two marks would be a jerk. The tick of the hoof stays
// where it is, and the others make room to both sides of it.
function apart(m:Mark[],fixed:number){
 const need=(x:number,y:number)=>Math.max(2,Math.ceil(Math.abs(Math.log(y/x))*9)),k=m.findIndex(q=>q[0]===fixed),l=m.map(q=>[...q] as [number,number])
 for(let i=k-1;i>=0;i--)l[i][0]=Math.min(l[i][0],l[i+1][0]-need(l[i][1],l[i+1][1]))
 for(let i=k+1;i<l.length;i++)l[i][0]=Math.max(l[i][0],l[i-1][0]+need(l[i-1][1],l[i][1]))
 return l
}
export function speedAt(m:readonly Mark[],tick:number){
 if(tick<=m[0][0])return m[0][1]
 for(let i=1;i<m.length;i++)if(tick<m[i][0]){
  const [a,x]=m[i-1],[b,y]=m[i],t=(tick-a)/(b-a),k=t*t*(3-2*t)
  return x*(y/x)**k
 }
 return m.at(-1)![1]
}
// Seconds on the screen between two ticks.
export function lasts(m:readonly Mark[],from:number,to:number){let s=0;for(let t=from;t<to;t++)s+=1/120/speedAt(m,t);return s}
