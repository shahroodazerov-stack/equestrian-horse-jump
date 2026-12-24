// The one who still starts after you. The sheet of a round is drawn before you ride it, so
// it already says who of them comes nearest to you or in front of you. In a jump-off or a
// later round, when you lead, that one is seen before your place is. Nothing is decided
// here and nothing written: it reads what the career has put down.
import * as K from '../../career'
import {classes,standings,type Class} from '../../contest'

export type Last={id:number,gone:number[],show:string,i:number,stage:number}
// Faults of all rounds that count, and the time of this one. `his` are the faults that the
// other one brings along from the rounds before.
export type Mine={faults:number,time:number,his:number}
const kinds:Class['kind'][]=['grandprix','jumpoff','final','championship'],cents=(n:number)=>Math.round(n*100)/100
// Within reach: he passes you, or a rail or this many seconds were missing.
export const reach=1.5

// Asked before your round. The best of all who come after you, because after him the class
// is decided. Whoever does not come home cannot be shown.
export function lastOf(c:K.Career,t:K.Ticket):Last|undefined{
 const y=c.state!,l=y.visit!.live!,{cls,stage}=t;if(!stage||!kinds.includes(cls.kind))return
 const all=K.order(y,cls,l,stage),me=all.findIndex(q=>!q.id),later=new Set(all.slice(me+1).filter(q=>q.r[stage]&&!q.r[stage][2]).map(q=>q.id))
 const best=standings(cls,K.rowsOf(y,l),stage).find(q=>q.place&&later.has(q.row.id));if(!best)return
 return {id:best.row.id,gone:all.slice(0,me).map(q=>q.id),show:t.show.id,i:l.i,stage}
}
// Asked after it. What has to be beaten, if you lead those who have gone and he is within
// reach. Nothing as long as your round is not in the book.
export function against(c:K.Career,q:Last):Mine|false|undefined{
 const y=c.state,v=y?.visit,show=K.visiting(c);if(!y||!v||!show||v.show!==q.show)return
 const l=v.live,rows=l?l.i===q.i&&l.me.length===q.stage+1?K.rowsOf(y,l):undefined:v.done[q.i]?.rows;if(!rows)return
 const board=standings(classes(show)[q.i],rows,q.stage),me=board.find(b=>!b.row.id),his=board.find(b=>b.row.id===q.id),a=me?.row.r[q.stage],b=his?.row.r[q.stage]
 if(!me?.place||!his?.place||!a||!b||board.some(b=>b.place&&b.place<me.place&&q.gone.includes(b.row.id)))return false
 const more=cents(his.total-me.total),late=cents(b[1]-a[1])
 return (more<0||more<=4&&late<=reach)&&{faults:me.total,time:a[1],his:cents(his.total-b[0])}
}
