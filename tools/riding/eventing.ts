// The three-day championship of the main menu, day by day: a scripted rider gallops the cross-country on the riding of
// today and jumps the last two rounds on theirs, and stands among the field of web/competition.ts. The dressage is a
// score, `flat`, because tools/riding/dressage.ts rides that.
//   W=good,near N=12 npx tsx tools/riding/eventing.ts
import {packAssists} from '../../content/ride-events'
import {neutral} from '../../content/horse'
import {traitsOf} from '../../content/horses'
import {advance,create,order,placeOf,programs,ridingOf,rivalResult,tiredOf,type Result} from '../../web/competition'
import {Run} from '../../web/run'
import {groundOf} from '../../web/ride/ground'
import {rand} from '../../web/mesh'
import {coreAt} from '../career/saddle'
import {practised} from '../career/balance'
import {aboard} from '../../web/career/watch/aboard'
import {skills,type Skill} from './players'
const all:Record<string,Skill>={...skills,practised},n=+(process.env.N??8),event=programs.find(p=>p.id==='event')!,flat:Record<string,number>={beginner:63,keyboard:73,good:75,practised:79,near:83}
const s=create('event',0),[,xc,first,last]=event.stages
{
 // The others across the country: how many come without a fault, how many are late.
 let clear=0,late=0,out=0,count=0;const pace:number[]=[]
 for(let k=0;k<40;k++){const t=create('event',0,700+k*13);for(const q of t.field)if(!q.player){const r=rivalResult(q,xc,t.seed+17,ridingOf(t,xc));count++;clear+=+(r.status===1&&!r.score);late+=+(r.time>xc.limit);out+=+(r.status!==1);pace.push(xc.len/r.time)}}
 pace.sort((a,b)=>a-b);const pct=(v:number)=>(100*v/count).toFixed(0)+' %'
 console.log(`${xc.name}, ${xc.len.toFixed(0)} m in ${xc.limit} s, ${(xc.len/xc.limit).toFixed(2)} m/s. The others: ${pct(clear)} without a fault, ${pct(late)} late, ${pct(out)} out, pace ${[.1,.5,.9].map(p=>pace[Math.floor(p*pace.length)].toFixed(2)).join(' ')}`)
}
for(const who of (process.env.W??'beginner,keyboard,practised,good,near').split(',')){
 const skill=all[who],ride=(c:typeof xc,seed:number,tired:number):Result=>{
  const version=ridingOf(s,c),run=new Run(coreAt(version),c,0,packAssists(skill.help,version),tired,0,undefined,{version,mount:{...neutral,...traitsOf(0)},ground:groundOf(c,version)}),man=aboard(c,skill,seed)
  while(!run.finished&&run.s[0]<240*c.limit)run.step(man.ride(run.s))
  const r=run.finish(run.finished?0:6).result;return {status:r.status,score:r.score,time:r.time}
 }
 s.fatigue=.14;const tired=tiredOf(s,first),rounds=[xc,first,last].map((c,i)=>Array.from({length:n},(_,seed)=>ride(c,seed+1,i?tired:0)))
 const mean=(v:number[])=>v.reduce((a,b)=>a+b,0)/v.length,say=rounds.map((q,i)=>`${['country','first round','last round'][i]} ${q.filter(r=>r.status===1&&!r.score).length}/${n} clear, ${mean(q.map(r=>r.score)).toFixed(1)} faults, ${mean(q.map(r=>r.time)).toFixed(1)} s`)
 const r=rand(9),places:number[]=[];for(let k=0;k<400;k++){
  const t=create('event',k%3,1000+k*77);advance(t,{status:1,score:flat[who]+6*(r()-.5),time:110},.1)
  for(const list of rounds)if(!t.ended)advance(t,list[Math.floor(r()*n)],.14)
  const rows=order(t),me=rows.find(q=>q.player)!;places.push(me.out||t.reason!=='Championship complete'?99:placeOf(t,rows,me))
 }
 console.log(`${who.padEnd(10)}${say.join(' | ')} | of 400: gold ${(places.filter(p=>p===1).length/4).toFixed(0)} %, a medal ${(places.filter(p=>p<4).length/4).toFixed(0)} %, to the end ${(places.filter(p=>p<99).length/4).toFixed(0)} %, middle place ${places.sort((a,b)=>a-b)[200]}`)
}
