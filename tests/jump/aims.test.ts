// Over the top he already bends to the side where he is sent, and lands bent the way he goes on (web/jump/aims.ts).
import assert from 'node:assert/strict'
import {Happens} from '../../content/ride-events'
import {skeleton} from '../../tools/jump/joints'
import {ridden} from '../../tools/shoot/scripted'
import {blank} from '../../web/horse/reactions'
import {aims,sent} from '../../web/jump/aims'
// The hand and the look, and the look alone where the game rides or nobody kept the hands.
const hands=(x:number,help=0)=>[{tick:0,input:[0,0,0,0,0,0,help]},{tick:100,input:[x,0,0,0,0,0,help]}]
assert.equal(sent(undefined,200,0),0);assert.equal(sent(undefined,200,.9),.7);assert.equal(sent(hands(-1,6),200,.4),.35);assert.equal(sent(hands(-1),100,0),0)
assert(Math.abs(sent(hands(-1),220,0)+.95)<.001);assert(sent(hands(1),110,0)>.05&&sent(hands(1),110,0)<.5)
for(let t=90;t<200;t++)assert(Math.abs(sent(hands(1),t+1,0)-sent(hands(1),t,0))<.06,'his neck goes as fast as the hand')
for(const to of [-1,1]){const m=blank(),said=aims(m,to,0,.8,-.01);assert(said===to&&m.bend*to<-.3&&m.face*to<-.1&&m.swing*to<-.1&&m.roll*to>.05)}
for(const [free,air,landed] of [[1,-1,1],[1,0,-.8]]){const m=blank();assert.equal(aims(m,1,free,air,landed),0);assert.deepEqual(m,blank())}
{const m=blank();aims(m,0,0,.5,-.3);assert.deepEqual(m,blank())}
// A round in Paris. Where the way bends behind the fence the nose has gone to that side before he lands; and neither nose nor croup jerk sideways, from the end of the push up to a quarter of a second after the landing.
// Always the same round, on the riding it was measured on: with three turns in it, for which he uses the rein in the air.
const run=ridden({rider:'near',seed:7,site:5,tall:140,version:32}),bodies=await skeleton(run),events=run.rec.events;let bent=0,straight=0
for(const e of events.filter(e=>e.type===Happens.TakeOff)){
 const land=events.find(q=>q.type===Happens.Landing&&q.tick>e.tick);if(!land||land.tick+170>run.rec.ticks)continue
 run.seek(land.tick+1);const was=run.s[3];run.seek(land.tick+170);const turns=run.s[3]-was;
 const side:number[]=[],rump:number[]=[];let said=0;for(let i=-60;i<land.tick-e.tick+30;i++){const j=bodies.at(e.tick+i,i/120);if(i>=0){side.push(j.nose.z-j.seat.z);rump.push(j.croup.z)}if(e.tick+i===land.tick-4)said=sent(run.rec.steps,land.tick-4,run.lookAt().rider.head)}
 const there=side[land.tick-e.tick-4],jerk=(u:number[],v=u.slice(8))=>Math.max(...v.slice(2).map((x,i)=>Math.abs(x-2*v[i+1]+v[i])))
 console.log(`fence ${e.index}: he is sent ${said.toFixed(2)} and turns by ${(turns*180/Math.PI).toFixed(0)}° after it, the nose is ${(100*there).toFixed(0)} cm to the side before he lands, jerks ${(1000*jerk(side)).toFixed(1)} and ${(1000*jerk(rump)).toFixed(1)} mm`)
 if(Math.abs(turns)>.40){bent++;assert(there*Math.sign(turns)>.05,'he lands as straight as a plank')}
 if(Math.abs(said)>.25)assert(there*Math.sign(said)>.11,'he does not go where he is sent')
 if(Math.abs(said)<.15){straight++;assert(Math.abs(there)<.09,'he bends without a reason')}
 assert(jerk(side)<.012&&jerk(rump)<.007,'he jerks to the side')
}
assert(bent>2&&straight>3,`${bent} turns and ${straight} straight lines are not enough to see it`)
