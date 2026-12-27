// The final where the last four ride each other's horses, as the world championships of show
// jumping had it from 1953 to 2014. Everybody begins on his own horse and then rides those of the
// three others, all of it over the same short course. The faults of the four rounds are added, and
// nobody brings any along. No page in here: the career can lay its own four on the table.
import type {Course} from '../../content/courses'
import {seeded,type Mount} from '../../content/horse'
import {others,real} from '../interface/level'
import {par} from '../show'

// Bad habits of a horse, as the career keeps them: from -1 to 1, 0 is none.
export type Hand={pace:number,leg:number,hand:number,turn:number}
export type Horse={name:string,mount:Mount,hand?:Hand}
// `skill` from 0 to 1 as in web/show.ts. The one without is ridden by hand.
export type Four={id:number,name:string,team:string,skill?:number,horse:Horse}
// `strides` of your own: how many to each fence, see seen.ts.
export type Round={faults:number,time:number,status:number,strides?:number[]}
// `mine` are the rounds of whoever rides by hand, in the order in which they were ridden. Everybody
// else's come out of the seed, so that is all that a save has to keep.
export type Final={four:readonly Four[],course:Course,seed:number,level?:number,mine:Round[]}

export const rides=4
// Retired, eliminated or fallen off: the round counts as five fences down, and he rides the next horse.
export const lost=20
export const countOf=(r:Round)=>r.status===1?r.faults:lost

// Rider `k` of the start list sits on this horse in this round: on his own first. In one round no
// horse goes twice, and between two rounds each has at least two others before it goes again.
export const horseIn=(round:number,k:number)=>(k+round)%rides

// How a horse goes under somebody else, against the average of the ten in horses.ts. Measured with
// the scripted rider of tools/riding over 160 rounds each at 1.45 m: careful and powerful ones leave
// the poles up, hot ones pull them down, stop more often and are quicker.
export function manner({mount:t,hand:h}:Horse){
 const hot=Math.max(0,t.temper-60),bad=h?Math.min(2,Math.abs(h.pace)+Math.abs(h.leg)+Math.abs(h.hand)+Math.abs(h.turn)):0
 return {rail:Math.exp(-.012*(t.care-70)+.022*hot-.012*(t.power-80)),stop:.006+.008*Math.max(0,t.temper-62),pace:1-.0011*(t.temper-45),bad}
}
// What it is worth to have ridden a horse for years.
const home={rail:.7,stop:.3,pace:.985},away={rail:1.2,stop:1,pace:1.005}
// How often one of the best four has one fence down. An open class (railAt in web/show.ts) gets harder
// for its field twice as fast: a horse that has come this far has the height.
const downAt=(tall:number,skill:number)=>.031*Math.exp((tall-1.3)*1.8+(.92-skill)*1.8)
const cents=(t:number)=>Math.round(t*100)/100
export function rivalRound(q:Four,h:Horse,own:boolean,c:Course,seed:number,level=real):Round{
 const r=seeded(seed,q.id),skill=q.skill??.8,k=own?home:away,m=manner(h),{rail,pace}=others(level)
 const tall=Math.max(1,...c.g.filter(g=>g.k===1&&!g.alt).map(g=>g.h)),strange=own?0:m.bad
 const down=downAt(tall,skill)*rail*m.rail*k.rail*(1+.4*strange),shy=m.stop*k.stop*(1.9-skill)*rail+.02*strange
 let faults=0,stops=0
 for(const g of c.g)if(g.k&&!g.alt&&r()<down)faults+=4
 for(let i=0;i<2;i++)if(r()<shy/2)stops++
 const time=cents(par(c,0)*m.pace*k.pace*(1.06-.05*skill+.045*r())/pace+9*stops)
 if(stops>1)return {faults:0,time,status:2}
 return {faults:faults+4*stops+Math.max(0,Math.ceil(time-c.limit)),time,status:1}
}
const seedOf=(f:Final,round:number,k:number)=>f.seed+round*97+k*13+1
export const you=(f:Final)=>f.four.findIndex(q=>q.skill===undefined)
// What stands on the board: the rounds of each rider so far. Whoever starts before you in this round has ridden it.
export function board(f:Final):Round[][]{
 const me=you(f),n=Math.min(rides,f.mine.length)
 return f.four.map((q,k)=>k===me?f.mine.slice(0,rides):Array.from({length:me<0||n===rides?rides:n+Number(k<me)},(_,i)=>rivalRound(q,f.four[horseIn(i,k)].horse,!i,f.course,seedOf(f,i,k),f.level)))
}
const sum=(l:readonly Round[],of:(r:Round)=>number)=>l.reduce((n,r)=>n+of(r),0)
export type Total={k:number,rounds:Round[],faults:number,time:number,place:number,off?:Round}
const off=(a?:Round,b?:Round)=>!a||!b?0:Number(a.status!==1)-Number(b.status!==1)||(a.status!==1?0:a.faults-b.faults||Math.round(100*(a.time-b.time)))
// Who is in front. While they ride only the faults count, and level is level. At the end the jump-off
// settles the first place, and behind it the time of all four rounds does.
// `even` leaves out what somebody before you has already ridden of the next round.
export function standings(f:Final,even=false):Total[]{
 const rows=board(f).map(l=>even?l.slice(0,f.mine.length):l).map((rounds,k):Total=>({k,rounds,faults:sum(rounds,countOf),time:cents(sum(rounds,r=>r.time)),place:0})),all=rows.every(q=>q.rounds.length===rides),j=all?jumpOff(f,rows):undefined
 if(j)for(const q of rows){const i=j.riders.indexOf(q.k);if(i>=0)q.off=j.rounds[i]}
 const by=(a:Total,b:Total)=>a.faults-b.faults||(!all||j&&!j.over&&j.riders.includes(a.k)?0:j?.riders.includes(a.k)?off(a.off,b.off):Math.round(100*(a.time-b.time)))
 rows.sort((a,b)=>by(a,b)||a.k-b.k);rows.forEach((q,i)=>{q.place=i&&!by(rows[i-1],q)?rows[i-1].place:i+1})
 return rows
}
// Two or more level on top ride once more, in the order of the start list, and all of them on one
// horse that belongs to none of them. If all four are level it is drawn from the four.
export type Off={riders:number[],horse:number,rounds:(Round|undefined)[],over:boolean}
export function jumpOff(f:Final,rows?:Total[]):Off|undefined{
 const all=rows??board(f).map((rounds,k):Total=>({k,rounds,faults:sum(rounds,countOf),time:0,place:0}));if(all.some(q=>q.rounds.length<rides))return
 const least=Math.min(...all.map(q=>q.faults)),riders=all.filter(q=>q.faults===least).map(q=>q.k).sort((a,b)=>a-b);if(riders.length<2)return
 const free=f.four.map((_,k)=>k).filter(k=>!riders.includes(k)),from=free.length?free:riders,horse=from[Math.floor(seeded(f.seed,77)()*from.length)],me=you(f),ridden=f.mine[rides],mine=riders.indexOf(me)
 const rounds=riders.map((k,i)=>k===me?ridden:mine<0||ridden||i<mine?rivalRound(f.four[k],f.four[horse].horse,k===horse,f.course,seedOf(f,rides,k),f.level):undefined)
 return {riders,horse,rounds,over:rounds.every(Boolean)}
}
// What you ride next: the round, 4 for the jump-off, and on whose horse. Nothing once it is decided for you.
export function next(f:Final):{round:number,horse:number}|undefined{
 const me=you(f),n=f.mine.length;if(me<0)return
 if(n<rides)return {round:n,horse:horseIn(n,me)}
 const j=jumpOff(f);return j&&n===rides&&j.riders.includes(me)?{round:rides,horse:j.horse}:undefined
}
// How a horse has gone in this final so far, under whom.
export const ridden=(f:Final,horse:number)=>board(f).flatMap((l,k)=>l.flatMap((r,i)=>horseIn(i,k)===horse?[{k,round:i,r}]:[])).sort((a,b)=>a.round-b.round||a.k-b.k)
