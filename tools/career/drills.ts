// What a ride at home asks and what it is worth, ridden on the riding of today by the
// scripted riders of tools/riding.
//
//   npx tsx tools/career/drills.ts reach [rides]           how often each kind is reached
//   npx tsx tools/career/drills.ts worth [rides] [kinds] [who]  rails, stops and time with it and without it, over 1.40 m
import {pathToFileURL} from 'node:url'
import {drills,homeRide,type Drill} from '../../content/home-rides'
import {calendar,places} from '../../content/season-plan'
import {mountOf} from '../../content/horse'
import {Happens} from '../../content/ride-events'
import * as K from '../../web/career'
import {classes,courseOf} from '../../web/contest'
import {measured} from '../../web/career/riding'
import {counted,drilled,needs} from '../../web/career/training'
import {keep,lifeOf} from '../../web/yard/record'
import {moment} from '../../web/yard/life'
import {ridden} from './saddle'

const beast=(seed:number,tall:number)=>{const at=moment(1,10),h=K.newHorse(seed*13+5,seed%6,1,{grade:tall,scope:Math.min(165,tall+15),age:10}),from={seed:seed*31,week:10,horses:[]};return mountOf(keep(from,h,lifeOf(from,h,at),at).record!)}
export function reach(k:Drill,who:'beginner'|'good'|'near',rides:number,tall=140){
 let done=0,n=0,time=0;for(let i=0;i<rides;i++){const c=homeRide(k,k==='calm'?tall-10:tall),r=ridden(c,{version:measured,mount:k==='water'||k==='calm'?{...beast(i,tall),courage:34}:beast(i,tall),fatigue:.02},who,{seed:i,fast:k==='turn'?.5:0}),x=counted(k,c,r.events);n+=x;done+=Number(x>=needs[k]);time+=r.result.time}
 return {done:done/rides,n:n/rides,time:time/rides}
}
export function worth(k:Drill,rides:number,who:'beginner'|'good'='beginner',tall=140){
 // Courses with everything on them, and a jump-off for the one that is about time.
 const shows=calendar(1).filter(s=>!places[s.place].land&&classes(s).some(q=>q.kind==='grandprix')),out=[{rails:0,stops:0,looks:0,time:0,late:0},{rails:0,stops:0,looks:0,time:0,late:0}]
 for(let i=0;i<rides;i++){const s=shows[i*7%shows.length],q=classes(s).find(q=>q.kind==='grandprix')!,c=courseOf(s,1,{...q,tall},k==='turn'?1:0),mount=beast(i,tall),half=c.g.length*.6
  for(const j of [0,1]){const r=ridden(c,{version:measured,mount:j?drilled(mount,{k,at:0,ok:1}):mount,fatigue:.03},who,{seed:i,fast:k==='turn'?.5:0}),e=r.events,o=out[j],n=(t:number)=>e.filter(q=>q.type===t).length;o.rails+=n(Happens.Rail)/rides;o.stops+=n(Happens.Refusal)/rides;o.looks+=n(Happens.Look)/rides;o.time+=r.result.time/rides;o.late+=e.filter(q=>q.type===Happens.Rail&&q.index>half).length/rides}
 }
 return out
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [what='reach',rides='20',kinds,who]=process.argv.slice(2),list=kinds&&kinds!=='all'?kinds.split(',') as Drill[]:drills
 for(const k of list){
  if(what==='reach')console.log(k.padEnd(8),(['beginner','good','near'] as const).map(w=>{const q=reach(k,w,+rides);return `${w} ${Math.round(100*q.done)}% ${q.n.toFixed(1)}/${needs[k]} ${q.time.toFixed(0)} s`}).join('   '))
  else{const [a,b]=worth(k,+rides,who==='good'?'good':'beginner');console.log(k.padEnd(8),(['rails','late','stops','looks','time'] as const).map(q=>`${q} ${a[q].toFixed(2)} > ${b[q].toFixed(2)}`).join('   '))}
 }
}
