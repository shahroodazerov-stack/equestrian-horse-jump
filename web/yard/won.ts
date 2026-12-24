// The rosettes of a horse. A career writes down every class it rode, so nothing
// has to be kept for them: they are read from the log. Only which of them hang
// already is remembered, because a new one is hung up by hand.
import {places,showOf} from '../../content/season-plan'
import {finds} from './evening'
import {signsOf} from './health'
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
// The first three have one at every show, and so has whoever rides in for a prize
// behind them. The prize of a team is no place of its own.
export const honoured=(r:Pick<Rec,'n'|'of'|'e'|'k'>)=>r.n>=1&&(r.n===1||r.n<r.of)&&(r.n<=3||r.e>0&&r.n<=12&&r.k!=='nations')
// The last six of this horse, the newest first. What was won on one weekend
// hangs with the best place on top.
export function rosettesOf(c:{state?:Pick<State,'log'>}|undefined,horse:{name:string}):Rosette[]{
 const all=(c?.state?.log??[]).filter(r=>r.o===horse.name&&honoured(r)).map(read)
 return all.map((r,i)=>({r,i})).sort((a,b)=>b.r.at-a.r.at||a.r.place-b.r.place||b.i-a.i).slice(0,most).map(q=>q.r)
}
// --- Monday -------------------------------------------------------------------
// The week in which the last rosette was hung. It lies beside the rest of the life.
type Pinned=Life&{pinned?:Moment}
const pinnedOf=(l:Life):Moment|undefined=>{const n=(l as Pinned).pinned;return typeof n==='number'&&Number.isFinite(n)?n:undefined}
// How many of them still lie on the ledge: those of the last show, as long as
// nobody has hung them. As soon as the horse has been away again those of the
// show before hang, so an empty ledge says how the last one went.
export function loose(list:readonly Rosette[],l:Life,at:Moment,c?:{state?:Pick<State,'log'>},horse?:{name:string}):number{
 const since=pinnedOf(l)??at-8,last=(c?.state?.log??[]).reduce((n,r)=>r.o===horse?.name?Math.max(n,moment(r.s,r.w)):n,list[0]?.at??0)
 return list.filter(r=>r.at>since&&r.at<=at&&r.at===last).length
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
// The leg that somebody has to keep cold: a sign that is on the slate, a leg the
// vet has seen, or what the last evening at the show has found. It goes by the
// numbers of the legs in the save: near hind, near fore, off hind, off fore.
export function warmLeg(l:Life,at:Moment):number|undefined{
 const sign=signsOf(l).find(s=>s[0]==='heat'),hurt=l.body.hurt,eve=l.eve
 if(sign&&sign[2]>=0)return sign[2]
 if(hurt&&hurt[1]>at&&hurt[2]>=0)return hurt[2]
 if(eve&&at-eve[0]>=0&&at-eve[0]<=1&&finds[eve[2]]==='leg')return eve[3]
 return l.body.legs<60?1:undefined
}
