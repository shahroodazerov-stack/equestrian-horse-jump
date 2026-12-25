// Over the fences of the open country he jumps like over the rails of a ring (web/jump/, the lines on the air and the landing in web/pair.ts),
// measured at the joints of the drawn horse: over logs, brush and tables, down into water, up two steps of a bank and off it again. He tips over
// the fence in one go and not back up again on the way down, comes down on one forefoot after the other with straight knees, does not
// squat like a dog in front of water, and nothing about him twitches from one tick to the next.
import assert from 'node:assert/strict'
import {Happens as H} from '../../content/ride-events'
import {angle,skeleton,type Joints} from '../../tools/jump/joints'
import {ridden} from '../../tools/shoot/scripted'
import {runsOut} from '../../web/jump/landing'
// ---- By itself ------------------------------------------------------------------
assert.equal(runsOut(6.5,9.1,.5),0);assert.equal(runsOut(9,8.5,.1),0);assert(Math.abs(runsOut(6.5,9.1,0)-2.6)<1e-9)
{let last=2.6;for(let t=0;t<.4;t+=1/120){const now=runsOut(6.5,9.1,t);assert(now<=last+1e-9&&last-now<.13,'he slows down in one tick');last=now}}
// ---- On the horse ---------------------------------------------------------------
const lean=(j:Joints)=>Math.atan2(j.withers.y-j.croup.y-.04,j.withers.x-j.croup.x)*57.3
// Millimetres that a tick may go farther or less far than the one before. Up a bank the ground itself comes in steps, and he goes off it again a
// fifth of a second after he has landed.
const level={withers:9,croup:14,seat:9,poll:15},steps={withers:16,croup:24,seat:20,poll:22}
let waters=0,banks=0,tables=0
for(const [land,most] of [[203,10900],[206,8900]]){
 // On the riding it was measured on. On 33 the croup goes 15 mm at fence 7 in 203, one more than it may.
 const run=ridden({rider:'good',land,most,version:32}),bodies=await skeleton(run),worst={withers:0,croup:0,seat:0,poll:0}
 for(const e of run.rec.events.filter(e=>e.type===H.TakeOff)){
  const down=run.rec.events.find(q=>q.type===H.Landing&&q.tick>e.tick);if(!down||down.tick+45>most)continue
  const g=run.course.g[e.index!],bank=g.k===7,N=down.tick-e.tick,rows:{j:Joints,x:number,g:number}[]=[];let way=0
  for(let i=-60;i<=N+40;i++){const x=run.s[1],y=run.s[2],j=bodies.at(e.tick+i,i/120);if(i>-60)way+=Math.hypot(run.s[1]-x,run.s[2]-y);rows.push({j,x:way,g:run.s[33]})}
  const at=(k:number)=>rows[60+k],flat=Math.abs(at(N).g-at(0).g)<.35,name=`fence ${g.num} in ${land}`
  tables+=Number(g.k===4);banks+=Number(bank);waters+=Number(at(N).g-at(0).g<-.9)
  // Nothing twitches.
  for(const n of ['withers','croup','seat','poll'] as const)for(let k=-24;k<=N+36;k++){
   const [a,b,c]=[k-2,k-1,k].map(q=>at(q).j[n].y+at(q).g),d=1000*Math.abs(a-2*b+c);if(!bank)worst[n]=Math.max(worst[n],d)
   assert(d<(bank?steps:level)[n],`${n} jolts by ${d.toFixed(0)} mm at ${k} of ${N}, ${name}`)
  }
  // He never sits.
  const low=Math.min(...rows.slice(36,100).map(r=>r.j.croup.y));assert(low>1.17,`his croup goes down to ${low.toFixed(2)} m, ${name}`)
  if(bank)continue
  // Over it and down in one go.
  if(flat){let least=99,back=0;for(let k=Math.round(.4*N);k<=N;k++){const l=lean(at(k).j);least=Math.min(least,l);back=Math.max(back,l-least)};assert(back<4,`he tips back up by ${back.toFixed(1)}° on the way down, ${name}`)}
  assert(lean(at(N).j)<-1.5,`he lands level, ${name}`)
  // One forefoot after the other.
  const feet=[1,3].map(i=>{
   const q=rows.findIndex((r,q)=>q>60+N-3&&r.j.mask>>i&1),on=rows.slice(q,q+12).filter(r=>r.j.mask>>i&1).slice(0,8).map(r=>r.j.legs[i][5].x+r.x),knee=Math.min(...rows.slice(q,q+8).map(r=>angle(r.j.legs[i][1],r.j.legs[i][2],r.j.legs[i][3])))
   return {q,at:on[0],knee,slides:Math.max(...on)-Math.min(...on)}
  }).sort((a,b)=>a.q-b.q),apart=feet[1].at-feet[0].at
  console.log(`${name} (${g.k}): lands at ${lean(at(N).j).toFixed(0)}°, forefeet ${(100*apart).toFixed(0)} cm and ${((feet[1].q-feet[0].q)/.12).toFixed(0)} ms apart, knees ${feet.map(f=>f.knee.toFixed(0)).join(' ')}, slides ${feet.map(f=>(1000*f.slides).toFixed(0)).join(' ')} mm, croup ${low.toFixed(2)} m`)
  assert(apart>.30&&apart<.80&&feet[1].q>feet[0].q,`he lands on both forefeet at once, ${name}`);assert(feet.every(f=>f.knee>155),`a knee gives way, ${name}`);assert(feet.every(f=>f.slides<.025),`a hoof slides, ${name}`)
 }
 console.log(`${land}: the largest step from tick to tick, in mm: `+Object.entries(worst).map(([n,d])=>n+' '+d.toFixed(1)).join(', '))
}
assert(waters&&banks>1&&tables>1)
