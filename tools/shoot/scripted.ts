// A round of a scripted rider on the riding of today, without a browser, for clay.ts and
// for the tests of the horse. The same rider and seed as rider=good,1 of quick.mjs.
import {readFileSync} from 'node:fs'
import {Run} from '../../web/run'
import {empty} from '../../web/sim'
import {Rider,skills,type Skill} from '../riding/players'
import {sampleGround} from '../riding/sample'
import {schooling,xc} from '../../content/courses'
import {coursesAt,groundsAt,tracks} from '../../content/circuit'
import {raised} from '../../content/classes'
import {traitsOf} from '../../content/horses'
import {trails} from '../../content/country'
import {parts} from '../../content/stretch'
import {drawnForField} from '../../content/drawn'
import {drawnBefore} from '../../content/drawn-before'
import {trailsBefore} from '../../content/country-before'
import {coreFile,newest} from '../../web/riding-core'
import {Happens,packAssists,presets} from '../../content/ride-events'
import {neutral} from '../../content/horse'
import {ownBody} from '../../web/ride/core'
import {help,place,teach} from './school'
// "guided" with "land" is the guided gallop over a track of the country on the riding that the
// country still has (21), or over Attica with "land":11, tick for tick the one of quick.mjs without rider=.
// "paces" is no round but the riding school (school.ts). version rides it on another riding
// than the newest: 22, 23. "stop" is a rider who takes all pace away from a timid horse
// before the third fence, as in page.ts, with the aids of that riding. "balk" is one fence on a straight line and a
// horse that stops at it out of the canter. grip makes the riding school slippery: "grip":.3.
// "rails":1.3 puts every fence of the course at that height.
// "before" takes the guided gallop over the fences as they stood until this round, for a test
// that looks at fixed moments of that ride. For any other rider with "land" it is the track with
// its longer ways close beside, as it was until riding 30.
// "site":5,"tall":150 is the Grand Prix of that arena with its highest fence at 1.50 m, as a career class builds it.
// With "before" it is the one that the arena had until it got courses of its own, for a field and for its real ring.
// "before":"drawn" is the first plan drawn for that arena, which content/drawn-before.ts keeps.
// "drops":9 takes the leg away every nine seconds, where the next fence is far enough, until the canter dies.
export type Ask={site?:number,tall?:number,rider?:string,seed?:number|string,ring?:number,land?:number,before?:boolean|'drawn',most?:number,version?:number,horse?:number,grip?:number,rails?:number,drops?:number}
const module=(version:number)=>new WebAssembly.Module(readFileSync('public/'+coreFile(version)))
// Before riding 30 a horse heard the leg a little sooner in his stride, and who rides him knows it.
const timed=(skill:Skill,version:number):Skill=>version<30&&skill.body?{...skill,body:{...skill.body,moment:.55}}:skill
export function ridden({rider='good',seed='1',ring,land,before,most=1e9,version=Math.max(22,newest(0)),horse=0,grip,rails,site,tall,drops}:Ask){
 if(rider==='paces')return paces(version,grip)
 if(rider==='balk')return balk(version,+seed)
 if(rider==='guided')return guided(land??202,!!before)
 const place_=land!==undefined?(before&&trailsBefore.find(t=>t.id==='cross-'+trails[land-200].land)||(land>=300?parts[land-300]:trails[land-200])):site!==undefined?raised((before==='drawn'?drawnBefore(site):before&&groundsAt(site).at(drawnForField(site)?-3:-2)||coursesAt(site))[0],tall??150):ring===undefined?schooling:tracks[ring],c=rails?{...place_,g:place_.g.map(q=>q.h>0?{...q,h:rails}:q)}:place_,stop=rider==='stop',skill=skills[(stop?'near':rider) as 'good'],wasm=module(version)
 const r=new Run(wasm,c,0,packAssists(skill.help),0,3,undefined,{version,mount:{...neutral,...stop?{courage:5,trust:15}:traitsOf(horse)},ground:sampleGround(c)}),man=new Rider(c,timed(skill,version),String(seed))
 let gave=0,lets=false
 const hand=()=>{const k=man.ride(r.s);if(stop&&r.s[24]===3&&r.s[21]<13&&r.s[19]<0){
  // On a horse with a body that is no leg and both hands closed.
  if(version>=ownBody){k[2]=k[8]=k[9]=0;k[3]=.95}else{k[1]=-1;k[2]=0;k[3]=0;k[5]=r.s[21]<7&&r.s[5]>2?2:0}}
  // The gait comes out of the leg: he takes it away and closes his hands until the canter dies, and then rides on as ever.
  if(drops&&r.s[19]<0&&r.s[0]>gave+120*drops){if(r.s[6]<3)gave=r.s[0];else if(lets||r.s[21]>8){lets=true;k[1]=-1;k[2]=k[5]=k[8]=k[9]=0;k[3]=0}}if(gave===r.s[0])lets=false
  return k}
 while(!r.finished&&r.s[0]<Math.min(most,120*c.limit*1.8))r.step(hand())
 const d=structuredClone(r.finish(r.finished?0:6));d.c=c
 return new Run(wasm,c,0,d.help,0,3,d)
}
// A tick, or [number of the event, which one of them].
export function moment(run:Run,at:number|[number,number]=0){
 if(typeof at==='number')return at
 const e=run.rec.events.filter(e=>e.type===at[0])[at[1]];if(!e)throw Error('That happens '+run.rec.events.filter(e=>e.type===at[0]).length+' times in this ride')
 return e.tick
}
function paces(version:number,grip?:number){
 const wasm=module(version),c=place(),d=teach(new Run(wasm,c,0,help,0,0,undefined,{version,mount:{...neutral,...traitsOf(0)},ground:grip===undefined?sampleGround(c):{grip,deep:0,seed:7}}))
 d.c=c;return new Run(wasm,c,0,d.help,0,0,d)
}
function balk(version:number,seed:number){
 const [a,g,z]=[schooling.g[0],schooling.g[3],schooling.g[schooling.g.length-1]],on=(o:typeof g,v:number,num:number)=>({...o,p:[0,v] as [number,number],d:[0,1] as [number,number],num})
 const wasm=module(version),c={...schooling,spawn:[0,-38] as [number,number],yaw:0,g:[on(a,-30,0),on({...g,h:1.05+seed%4*.1},2+seed%13*.28,1),on(z,30,2)]}
 const r=new Run(wasm,c,0,packAssists(presets.expert),0,3,undefined,{version,mount:{...neutral,courage:5+seed*37%50,trust:20+seed*53%60},ground:sampleGround(c)})
 // He takes the leg away, and after the stop he sits still for three seconds.
 for(let i=0;i<1700&&!r.finished;i++){const m=empty();m[1]=r.rec.events.some(e=>e.type===Happens.Refusal)?0:-.3-.25*(seed%3);m[3]=.5;m[6]=packAssists(presets.expert);r.step(m)}
 const d=structuredClone(r.finish(r.finished?0:6));d.c=c;return new Run(wasm,c,0,d.help,0,3,d)
}
function guided(land:number,before=false){
 const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm')),c=land===11?xc:(before?trailsBefore:trails)[land-200],r=new Run(wasm,c,0,0)
 while(!r.finished&&r.s[0]<120*c.limit*1.8){const m=empty();m[6]=0;if(r.s[0]<4)m[5]=1;m[1]=.12;r.step(m)}
 const d=structuredClone(r.rec);d.c=c;d.ticks=r.s[0];return new Run(wasm,c,0,0,0,0,d)
}
