// Ratings from 0 to 99, out of the numbers that decide results and nothing else.
//
//   rider(q)            somebody of the world list
//   horse(h)            the horse they ride: a name, an age and a quality
//   horseOf(record)     yours, or one of the market
//   yours(rounds,…)     you, from the last thirty rounds
//   moved(rounds,n,…)   what the newest n of them changed, and why
//
// Your numbers are read off your rounds with the same rule that lets the others
// have rails down and lose time (web/rivals.ts), turned round. So 70 means the
// same for you as for them: a pair that is that good. A rating of yours never
// changes a ride. It is what the rides were.
import {pace} from '../../content/classes'
import {places} from '../../content/season-plan'
import type {HorseRecord} from '../../content/horse'
import type {HorseKey,RiderKey,Why} from '../../content/season-ratings'
import {horseKeys,riderKeys} from '../../content/season-ratings'
import {gainOf,swingOf,natureOf,railOf,seenOf,type Mount,type Rival} from '../rivals'
import type {Round} from './facts'

export type RiderRating=Record<RiderKey,number>&{all:number}
export type HorseRating=Record<HorseKey,number>&{all:number}
const within=(n:number,a=1,b=99)=>Math.round(Math.min(b,Math.max(a,n)))
const all=(q:Record<RiderKey,number>)=>within(.58*q.precision+.24*q.speed+.08*q.nerve+.1*q.experience)
export function rider(q:Pick<Rival,'s'|'q'|'k'|'b'>):RiderRating{
 const r={precision:within(q.s),speed:within(.84*q.s+13+1.7*q.q),nerve:within(50+4.9*q.k),experience:seenOf(q)};return {...r,all:all(r)}
}
export const horse=(h:Mount):HorseRating=>({...natureOf(h),all:within(h[2])})
// Each one is what the riding of revision 22 makes of the record, with the weights
// that were measured there: see docs/career.md.
export function horseOf(h:Pick<HorseRecord,'traits'|'training'|'trust'>):HorseRating{
 const t=h.traits,w=h.training,r={power:within(.62*t.power+.26*t.scope+.12*w.strength),care:within(.88*t.care+.12*w.technique),courage:within(.8*t.courage+.2*h.trust),stamina:within(.82*t.stamina+.18*w.strength),rideability:within(.45*w.rideability+.4*(100-t.temper)+.15*h.trust)}
 return {...r,all:within(.32*r.power+.26*r.care+.18*r.courage+.12*r.stamina+.12*r.rideability)}
}

// Of several horses in a row, what this one has more of than the others, and what less.
export function plainly(all:readonly HorseRating[],at:number):{most:HorseKey,least:HorseKey}{
 const off=(k:HorseKey)=>all[at][k]-all.reduce((n,r)=>n+r[k],0)/all.length,by=[...horseKeys].sort((a,b)=>off(b)-off(a));return {most:by[0],least:by.at(-1)!}
}

// --- You -------------------------------------------------------------------------
export const window=30
const jumps=(q:Round)=>q.cls!=='ride'&&!(q.cls==='combined'&&!q.stage)&&q.cls!=='bars'
const huge=(q:Round)=>['grandprix','final','championship','nations'].includes(q.cls)
const race=(q:Round)=>q.stage>0&&['grandprix','jumpoff','final'].includes(q.cls)?1:['speed','clock','phases','derby'].includes(q.cls)?.7:0
// The time allowed was measured from the course, so it gives the length back.
const metres=(q:Round)=>q.limit*pace(q.tall)/60
const fences=(q:Round)=>Math.max(5,metres(q)/32)*(q.end===1?1:.6)
const down=(q:Round)=>q.rails?.length??0
// The ability at which these rounds would have cost as many rails, with a few
// rounds of a rider of 45 in front so that one good day is not a rating.
function ability(list:readonly Round[],first=Math.max(2,8-.2*list.length),start=.45):number{
 const w=(i:number)=>.55+.45*(i+1)/list.length,had=list.reduce((n,q,i)=>n+w(i)*down(q),0),cost=(a:number)=>list.reduce((n,q,i)=>n+w(i)*fences(q)*1.07*railOf(a,q.tall,race(q)),0)
 const tall=list.length?list.reduce((n,q)=>n+q.tall,0)/list.length:120,ghost=(a:number)=>first*13*railOf(a,tall,0),want=had+ghost(start);let lo=0,hi=1.02
 for(let i=0;i<24;i++){const m=(lo+hi)/2;if(cost(m)+ghost(m)>want)lo=m;else hi=m}
 return (lo+hi)/2
}
const quick=(q:Round,stride:number)=>{return (metres(q)/q.time/stride-1-gainOf(race(q),q.tall))/swingOf(q.tall)}
// `total` is every round of the career, `stride` the pace of a quiet round.
export type About={total:number,stride?:number}
const even=6.08
export function yours(rounds:readonly Round[],o:About={total:rounds.length}):RiderRating&{rounds:number}{
 const list=rounds.filter(jumps).slice(-window),a=ability(list),timed=list.filter(q=>race(q)&&q.end===1&&q.time>0),big=list.filter(huge),rest=list.filter(q=>!huge(q))
 const fast=timed.reduce((n,q)=>n+Math.min(1.05,Math.max(-.2,quick(q,o.stride??even))),0),speed=100*(fast+4*.42)/(timed.length+4)
 const gap=big.length&&rest.length?(ability(big,5,a)-ability(rest,5,a))*big.length/(big.length+3):0
 const stop=list.filter(q=>q.stops||q.end!==1).length/Math.max(8,list.length)
 const r={precision:within(100*a),speed:within(speed),nerve:within(50+49*Math.tanh(gap/.38)),experience:within(4+95*(1-Math.exp(-o.total/170))*(1-Math.min(.8,stop*1.6)))}
 return {...r,all:all(r),rounds:list.length}
}
export type Moved={key:RiderKey,from:number,to:number,why:Why}
// What the newest `n` rounds did. The one that moved most, or nothing.
export function moved(rounds:readonly Round[],n:number,o:About={total:rounds.length}):Moved|undefined{
 const list=rounds.filter(jumps),fresh=list.slice(-n);if(!n||!fresh.length||list.length<=fresh.length)return
 const a=yours(list.slice(0,-fresh.length),{...o,total:o.total-fresh.length}),b=yours(list,o),steps=riderKeys.map(key=>({key,from:a[key],to:b[key],by:Math.abs(b[key]-a[key])*(key==='nerve'?.6:1)})).filter(q=>q.by>=1&&why(q.key,b[q.key]>a[q.key],fresh,list.slice(-window),o)).sort((p,q)=>q.by-p.by),top=steps[0]
 return top&&{key:top.key,from:top.from,to:top.to,why:why(top.key,top.to>top.from,fresh,list.slice(-window),o)!}
}
// The reason has to be true for the direction: no sentence, no word about it.
function why(key:RiderKey,up:boolean,fresh:readonly Round[],list:readonly Round[],o:About):Why|undefined{
 const tall=fresh.at(-1)!.tall,rails=fresh.reduce((n,q)=>n+down(q),0),clear=fresh.filter(q=>!q.faults&&q.end===1).length
 switch(key){
  case 'precision':return up?clear?{k:'clean',n:clear,of:fresh.length,tall}:rails?{k:'rails',n:rails,of:fresh.length,tall}:undefined:rails?{k:'rails',n:rails,of:fresh.length,tall}:undefined
  case 'speed':{const timed=fresh.filter(q=>race(q)&&q.end===1),v=(q:Round)=>quick(q,o.stride??even),q=[...timed].sort((a,b)=>up?v(b)-v(a):v(a)-v(b))[0];return q&&{k:up?'quick':'slow',place:places[q.place]?.city??q.place,clock:q.time}}
  case 'nerve':{const big=list.filter(huge),rest=list.filter(q=>!huge(q));if(!fresh.some(huge)||!rest.length)return
   const share=(l:readonly Round[])=>l.filter(q=>!q.faults&&q.end===1).length/l.length,rail=(l:readonly Round[])=>l.reduce((n,q)=>n+down(q),0)/l.length
   return up?share(big)>share(rest)?{k:'big',clear:big.filter(q=>!q.faults&&q.end===1).length,of:big.length}:undefined:rail(big)>rail(rest)?{k:'bigRails',n:big.reduce((n,q)=>n+down(q),0),of:big.length}:undefined}
  case 'experience':{const n=fresh.reduce((n,q)=>n+(q.stops?.length??0),0);return up?n?undefined:{k:'home',of:fresh.length}:n?{k:'stops',n,of:fresh.length}:undefined}
 }
}
