// What a ride at home is worth, ridden on the riding of today by the
// scripted riders of tools/riding.
//
//   npx tsx tools/career/drills.ts [rides] [kinds] [who]   rails, stops and time with it and without it, over 1.40 m
//   npx tsx tools/career/drills.ts 120 care:14+trust:4       a gift that nobody gives yet
//   npx tsx tools/riding/exercises.ts                      how many of the five tries each of them gets right
import {pathToFileURL} from 'node:url'
import {calendar,places} from '../../content/season-plan'
import {mountOf,type Mount} from '../../content/horse'
import {Happens} from '../../content/ride-events'
import * as K from '../../web/career'
import {classes,courseOf} from '../../web/contest'
import {measured} from '../../web/career/riding'
import {drilled,drills,type Drill} from '../../web/career/training'
import {keep,lifeOf} from '../../web/yard/record'
import {moment} from '../../web/yard/life'
import {ridden} from './saddle'

const beast=(seed:number,tall:number)=>{const at=moment(1,10),h=K.newHorse(seed*13+5,seed%6,1,{grade:tall,scope:Math.min(165,tall+15),age:10}),from={seed:seed*31,week:10,horses:[]};return mountOf(keep(from,h,lifeOf(from,h,at),at).record!)}
// A kind of ride, or points of the character written out.
const given=(m:Mount,k:string):Mount=>{if(!k.includes(':'))return drilled(m,{k:k as Drill,at:0,ok:1});const out={...m} as Record<string,number>;for(const q of k.split('+')){const [t,n]=q.split(':');out[t]=Math.min(100,out[t]+ +n)}return out as unknown as Mount}
export function worth(k:string,rides:number,who:'beginner'|'good'='beginner',tall=140,tired=.07){
 // Courses with everything on them, and a jump-off for the one that is about time.
 const shows=calendar(1).filter(s=>!places[s.place].land&&classes(s).some(q=>q.kind==='grandprix')),out=[{rails:0,stops:0,looks:0,time:0,late:0},{rails:0,stops:0,looks:0,time:0,late:0}]
 for(let i=0;i<rides;i++){const s=shows[i*7%shows.length],q=classes(s).find(q=>q.kind==='grandprix')!,c=courseOf(s,1,{...q,tall},k==='turn'?1:0),mount=beast(i,tall),half=c.g.length*.6
  for(const j of [0,1]){const r=ridden(c,{version:measured,mount:j?given(mount,k):mount,fatigue:tired},who,{seed:i,fast:k==='turn'?.5:0}),e=r.events,o=out[j],n=(t:number)=>e.filter(q=>q.type===t).length;o.rails+=n(Happens.Rail)/rides;o.stops+=n(Happens.Refusal)/rides;o.looks+=n(Happens.Look)/rides;o.time+=r.result.time/rides;o.late+=e.filter(q=>q.type===Happens.Rail&&q.index>half).length/rides}
 }
 return out
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [rides='20',kinds,who]=process.argv.slice(2),list=kinds&&kinds!=='all'?kinds.split(','):drills
 for(const k of list){const [a,b]=worth(k,+rides,who==='good'?'good':'beginner');console.log(k.padEnd(16),(['rails','late','stops','looks','time'] as const).map(q=>`${q} ${a[q].toFixed(2)} > ${b[q].toFixed(2)}`).join('   '))}
}
