// The first weekend of a career. Whoever begins one may never have steered a horse round a
// course, so on the first day the horse keeps to the line by itself, and on the next one the
// player has the reins. The very first class can be ridden once more by whoever does not get
// home in it. And the one who was next to the player on the first evening in Paris rides here.
//
//   dayOne(career)            the class that is entered is ridden with the line kept
//   dayTwo(career)            the first class of the day after it: from here on the player steers
//   onceMore(career,status)   the first round of all ended early and is struck off the list
//   evening(career,time)      one sentence about Paris, and what the other one has done today
//
// Nothing in here changes the career. A visit that was begun in an older save has no `first`,
// so it goes on as it was.
import {counted,tr} from '../../content/text'
import {placeAt,showOf} from '../../content/season-plan'
import {Ends} from '../../content/ride-events'
import {nations} from '../../content/people'
import {inLane} from '../../content/season-again'
import type {Career,State} from '../career'
import {classes} from '../contest'
import {checkedEvening,type Evening} from '../evening'
import {ordinal} from '../interface/finish-words'
import type {Rival} from '../rivals'

// The evening as the career keeps it, and the number of the other rider in its world.
export type Paris=Evening&{id?:number}
export const checkedParis=(x:unknown):Paris|undefined=>{const e=checkedEvening(x,Object.keys(nations)),id=(x as Paris|undefined)?.id;return e&&{...e,...(Number.isInteger(id)&&id!>0?{id}:{})}}

function here(c:Career){
 const v=c.state?.visit,s=v&&showOf(v.season,v.show);if(!v?.first||!v.live||!s)return
 const list=classes(s);return {day:list[v.live.i].day,rode:v.done.flatMap((d,i)=>d?[list[i].day]:[])}
}
export const dayOne=(c:Career)=>{const o=here(c);return !!o&&o.rode.every(d=>d===o.day)}
export const dayTwo=(c:Career)=>{const o=here(c);return !!o&&new Set(o.rode).size===1&&o.rode[0]<o.day}
// Not for whoever retires: that is a decision.
const early:number[]=[Ends.Disobedience,Ends.WrongFence,Ends.TimeLimit,Ends.Unsafe,Ends.Fell]
export const onceMore=(c:Career,status:number)=>{const y=c.state,v=y?.visit;return !!v?.first&&!v.struck&&!!v.live&&!v.live.me.length&&!y!.log.length&&early.includes(status)}

// Whoever was next to the player in Paris is on the world list under that name. Some winters
// one of them has stopped, and then a rider of the same nation has the name.
export function knownIn(riders:Rival[],e:Evening,you:string):number|undefined{
 const r=e.rival;if(!r||r.name===you)return
 const q=riders.find(q=>q.n===r.name)??riders.filter(q=>!q.cast&&q.t===r.team).sort((a,b)=>b.s-a.s||a.id-b.id)[0]
 if(q)q.n=r.name
 return q?.id
}
// The round that the other one has ridden today, for the page before the first ride.
export function theirs(c:Career|undefined):{name:string,faults:number,time:number}|undefined{
 const y=c?.state,l=y?.visit?.live,e=y?.paris;if(!e?.rival||!e.id||!l||y!.log.length)return
 const row=l.rows.slice(0,l.at).find(q=>q.id===e.id)?.r[0];return row&&!row[2]?{name:e.rival.name,faults:row[0],time:row[1]}:undefined
}
// Who waits in the lane before the first round of a career: the one from Paris if he has ridden, and without
// an evening in Paris the one from the yard next door. With today's round, and a few words.
export function waiting(c:Career|undefined):{name:string,team:string,horse:string,faults:number,time:number,word:string}|undefined{
 const y=c?.state,l=y?.visit?.live;if(!y||!l||!y.visit!.first||y.log.length||l.me.length)return
 const paris=theirs(c)&&y.paris!.id,id=paris||(y.paris?.id?undefined:y.foe?.id),row=id?l.rows.slice(0,l.at).find(q=>q.id===id):undefined,q=y.world.riders.find(q=>q.id===id);if(!row||!q||row.r[0][2]||!paris&&q.cast!=='luana')return
 return {name:q.n,team:q.t,horse:row.h,faults:row.r[0][0],time:row.r[0][1],word:inLane[paris?y.paris!.place===1?'you':'they':'luana']}
}
const hall=5
export function evening(c:Career,clock:(t:number)=>string):string{
 const y=c.state as State|undefined,e=y?.paris,l=y?.visit?.live,r=e?.rival;if(!e||!r||!l||!e.id||y!.log.length)return ''
 const i=l.rows.findIndex(q=>q.id===e.id),row=l.rows[i]?.r[0];if(!row)return ''
 const today=i>=l.at?tr`starts after you`:row[2]?tr`is out already`:row[0]?tr`has ${counted(row[0],'fault')} here today`:tr`has gone clear here in ${clock(row[1])}`
 const city=placeAt(hall)!.city,name=r.name
 if(!e.place)return tr`${name} got round in ${city} and ${today}.`
 // Two times can only be set beside each other if both are of the same round.
 const both=!!e.off&&!!r.off,a=both?e.off!:e,b=both?r.off!:r,same=!!e.off===!!r.off&&a.faults<99&&b.faults<99,rails=Math.abs(a.faults-b.faults)/4,gap=Math.abs(a.time-b.time)
 const by=!same?'':!rails?gap>=.005?tr`${gap.toFixed(2)} s`:'':Number.isInteger(rails)?rails===1?tr`one rail`:counted(rails,'rail'):''
 if(e.place===1)return by?tr`You won in ${city}, ${by} in front of ${name}, who ${today}.`:tr`You won in ${city} in front of ${name}, who ${today}.`
 return by?tr`You were ${ordinal(e.place)} in ${city}, ${by} behind ${name}, who ${today}.`:tr`You were ${ordinal(e.place)} in ${city} behind ${name}, who ${today}.`
}
