// The one who still starts after you. The sheet of a round is drawn before you ride it, so
// it already says who of them comes nearest to you or in front of you. In a jump-off or a
// later round that one is seen before your place is: against whoever leads the class when
// you do, and otherwise when a rail or a few seconds decide which of you is in front. Nothing is decided
// here and nothing written: it reads what the career has put down.
import * as K from '../../career'
import {classes,standings,type Class} from '../../contest'

export type Last={id:number,gone:number[],show:string,i:number,stage:number}
// Faults of all rounds that count, and the time of this one. `his` are the faults that the
// other one brings along from the rounds before. `front` when nobody so far is better than you.
// `first` is who else wins it and has ridden already, and `ends` when no round comes after this one.
export type Mine={faults:number,time:number,his:number,front?:boolean,first?:{id:number,faults:number},ends?:boolean}
const kinds:Class['kind'][]=['grandprix','jumpoff','final','championship'],cents=(n:number)=>Math.round(n*100)/100
// Within reach: he passes you, or a rail or this many seconds were missing.
export const reach=1.5
// Without the lead only what is close is worth the wait, and only for a place with a prize.
const close=3,paid=8

// Asked before your round. The best two of all who come after you: after the best the class
// is decided, and the second is there for a round that the best is far away from. Whoever
// does not come home cannot be shown.
export function lastsOf(c:K.Career,t:K.Ticket):Last[]{
 const y=c.state!,l=y.visit!.live!,{cls,stage}=t;if(!stage||!kinds.includes(cls.kind))return []
 const all=K.order(y,cls,l,stage),me=all.findIndex(q=>!q.id),later=new Set(all.slice(me+1).filter(q=>q.r[stage]&&!q.r[stage][2]).map(q=>q.id))
 return standings(cls,K.rowsOf(y,l),stage).filter(q=>q.place&&later.has(q.row.id)).slice(0,2).map(q=>({id:q.row.id,gone:all.slice(0,me).map(q=>q.id),show:t.show.id,i:l.i,stage}))
}
// Asked after it. What has to be beaten, if he is within reach. Nothing as long as your round
// is not in the book.
export function against(c:K.Career,q:Last):Mine|false|undefined{
 const y=c.state,v=y?.visit,show=K.visiting(c);if(!y||!v||!show||v.show!==q.show)return
 const l=v.live,rows=l?l.i===q.i&&l.me.length===q.stage+1?K.rowsOf(y,l):undefined:v.done[q.i]?.rows;if(!rows)return
 const cls=classes(show)[q.i],board=standings(cls,rows,q.stage),me=board.find(b=>!b.row.id),his=board.find(b=>b.row.id===q.id),a=me?.row.r[q.stage],b=his?.row.r[q.stage]
 if(!me?.place||!his?.place||!a||!b)return false
 const more=cents(his.total-me.total),late=cents(b[1]-a[1]),lead=!board.some(b=>b.place&&b.place<me.place&&q.gone.includes(b.row.id))
// Whoever starts behind you already is nobody to wait for.
 const brings=cents(his.total-b[0]),first=board.find(b=>b.place===1)!;if(brings>me.total)return false
 return (lead?more<0||more<=4&&late<=reach:me.place<=paid&&(more?Math.abs(more)<=4&&(more<0||late<=reach):Math.abs(late)<=close))&&{faults:me.total,time:a[1],his:brings,front:lead,ends:q.stage===cls.stages-1,...(q.gone.includes(first.row.id)?{first:{id:first.row.id,faults:first.total}}:{})}
}
