// The rosettes of a horse. A career writes down every class it rode, so nothing
// has to be kept for them: they are read from the log. Only which of them hang
// already is remembered, because a new one is hung up by hand.
import {places,showOf} from '../../content/season-plan'
import {placed} from '../interface/rosette-won'
import {moment,type Life,type Moment} from './life'
import type {Rec,State,Visit} from '../career'

export type Satin='red'|'blue'|'yellow'|'white'|'green'|'pink'|'orange'|'gold'|'silver'|'brown'|'blue and yellow'
// The colours of the first six as each country gives them. Germany after its
// federation, the Netherlands, Sweden, France, Canada, Australia, Japan and the
// United States after their clubs and makers of rosettes. Where nothing could be
// found out the order is that of France, which most of the others share.
const usual:Satin[]=['red','blue','white','yellow','green','pink']
const given:Record<string,Satin[]>={
 GER:['gold','silver','white','blue','red','green'],
 GBR:['red','blue','yellow','green','orange','pink'],
 IRL:['red','blue','yellow','green','orange','pink'],
 USA:['blue','red','yellow','white','pink','green'],
 JPN:['blue','red','yellow','white','pink','green'],
 AUS:['blue','red','white','yellow','brown','green'],
 NED:['orange','red','white','blue','green','yellow'],
 SWE:['blue and yellow','blue','yellow','red','green','white'],
 FRA:usual,CAN:usual
}
export const satinOf=(flag:string,place:number):Satin=>(given[flag]??usual)[Math.min(5,Math.max(0,place-1))]
export type Rosette={at:Moment,place:number,satin:Satin,town:string,year:number,level:number}
export const most=6
// The first season of the game is the season of the calendar on the wall.
const first=2027
export const yearOf=(season:number)=>first+season-1
const read=(r:Rec):Rosette=>{const p=places[r.p];return {at:moment(r.s,r.w),place:r.n,satin:satinOf(p?.flag??'',r.n),town:p?.city??'',year:yearOf(r.s),level:r.l}}
// The last six of this horse, the newest first. What was won on one weekend
// hangs with the best place on top.
export function rosettesOf(c:{state?:Pick<State,'log'>}|undefined,horse:{name:string}):Rosette[]{
 const all=(c?.state?.log??[]).filter(r=>r.o===horse.name&&placed(r.n,r.of)).map(read)
 return all.map((r,i)=>({r,i})).sort((a,b)=>b.r.at-a.r.at||a.r.place-b.r.place||b.i-a.i).slice(0,most).map(q=>q.r)
}
// --- Monday -------------------------------------------------------------------
// The week in which the last rosette was hung. It lies beside the rest of the life.
type Pinned=Life&{pinned?:Moment}
const pinnedOf=(l:Life):Moment|undefined=>{const n=(l as Pinned).pinned;return typeof n==='number'&&Number.isFinite(n)?n:undefined}
// How many of them still lie on the ledge: those of the last show, as long as
// nobody has hung them. In an old save everything before that hangs.
export function loose(list:readonly Rosette[],l:Life,at:Moment):number{
 const since=pinnedOf(l)??at-8;return list.filter(r=>r.at>since&&r.at<=at).length
}
export const pin=(l:Life,at:Moment):Life=>({...l,pinned:at}) as Life
// What a horse brings home besides: whether it has just come off the lorry, and
// how much the weekend has taken out of it, from 0 to 1. Whoever has done
// something with it this week has put the boots away.
export type Back={tired:number}
export function backFrom(y:{past?:Visit,visit?:Visit}|undefined,h:{id:number,fresh?:number},l:Life,at:Moment):Back|undefined{
 const v=y?.past;if(!v||y?.visit||!v.horses.includes(h.id)||l.did&&l.did[0]===at&&l.did[1]>0)return
 const s=showOf(v.season,v.show),ago=s?at-moment(v.season,s.week):99
 // Between two seasons lie weeks without a page, and nobody travels in them.
 if(ago<0||ago>1)return
 return {tired:Math.min(1,Math.max(0,(84-(h.fresh??90))/34))}
}
