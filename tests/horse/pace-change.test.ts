// Turns, strike-offs, halts, the rein-back and the change of lead, on a ride through the
// riding school (tools/shoot/school.ts), with and without what pace-change.ts adds.
import assert from 'node:assert/strict'
import {askedFor,legLean,manage,study} from '../../web/horse/pace-change'
import {blank,type Mood} from '../../web/horse/reactions'
import {leadOf} from '../../web/people/ride-behind'
import {tracer} from '../../tools/shoot/trace'
import {ridden} from '../../tools/shoot/scripted'

// ---- Two changes of lead, one right after the other ------------------------------
// He lands on one lead and may change to the other a fifth of a second later. What the first change did to him, and to the seat over it, runs out.
{const s=new Float32Array(400),at=(t:number)=>{s[0]=1e4;s[4]=6;s[5]=s[6]=3;s[8]=t<23?1:-1;const m=blank();manage(m,s,1,{changed:(t<23?t:t-23)/120,earlier:t<23?Infinity:t/120,version:26});const lead=leadOf(s[8],(t<23?t:t-23)/120,0,t<23?Infinity:t/120);return [m.neck,m.tuck,m.up,m.yaw,m.roll,lead*.03]}
 for(let t=1;t<90;t++){const a=at(t-1),b=at(t);b.forEach((x,i)=>assert(Math.abs(x-a[i])<.010,`value ${i} leaps by ${(x-a[i]).toFixed(3)}, ${t} ticks after the first change`))}}

// ---- The lean of the legs --------------------------------------------------------
for(const v of [0,1,3,4.32,6.5,9.7])for(const turn of [0,.2,.55,1.1]){
 const r=legLean(v,turn,.1*turn,1),l=legLean(v,-turn,-.1*turn,1)
 assert(Math.abs(r.side+l.side)<1e-12&&Math.abs(r.down-l.down)<1e-12,'left is not as right')
 assert(r.side>=0&&r.side<=.30&&r.down>=0,'the weight goes to the inside of the bend')
 assert(Math.abs(Math.hypot(r.side,1.24-r.down)-1.24)<1e-9,'a leg became longer in the turn')
 if(!turn||v<=1)assert.equal(r.side,0)
}
assert(legLean(6.5,.55,.11,1).side>.15,'he hardly leans in a canter circle')
assert.equal(legLean(6.5,.55,.11,0).side,0)

// ---- What the hand asked for -----------------------------------------------------
const say=(...a:[number,number,number][])=>a.map(([tick,bend,keys])=>({tick,input:[bend,0,0,0,0,keys]}))
assert.equal(askedFor(undefined,9,.4).steer,.4)
assert(Math.abs(askedFor(say([1,0,0],[100,.5,0]),200,0).steer-.5)<1e-9)
{const held=say([1,0,0],[100,0,64],[400,0,0]);let last=0
 for(let t=90;t<480;t++){const b=askedFor(held,t,0).back!;assert(Math.abs(b-last)<.02&&b>=0&&b<=1);last=b}
 assert.equal(askedFor(held,300,0).back,1);assert.equal(last,0)}

// ---- Nothing snaps where the core goes from trot to canter with a jump in the phase ----
const feel=(v:number,goal:number,gait:number)=>{const s=new Float32Array(192);s[0]=900;s[4]=v;s[5]=goal;s[6]=gait;s[7]=gait===3?.05:.9;s[8]=1;const m=blank();manage(m,s,1);return m}
const flat=(m:Mood)=>Object.values(m).flat() as number[]
for(const goal of [0,1,2,3,4]){const a=flat(feel(4.3199,goal,2)),b=flat(feel(4.3201,goal,3));a.forEach((x,i)=>assert(Math.abs(x-b[i])<2e-3,'a jump of '+(x-b[i])+' at 4.32 m/s'))}

// ---- On the horse ----------------------------------------------------------------
const run=ridden({rider:'paces',version:22}),parts:[string,number,number][]=[['walk on',400,470],['strike off',720,860],['into the right circle',940,1100],['change of lead',1470,1590],['halt',2030,2350],['rein-back',2630,2800],['forward again',2990,3060],['to the trot',3710,3860],['to the walk',4070,4150],['stand',4430,4560]]
type Seen=ReturnType<Awaited<ReturnType<typeof tracer>>>
const ways:Seen[][][]=[]
for(const off of [false,true]){study.off=off;const at=await tracer(run);ways.push(parts.map(([,from,to])=>{const r:Seen[]=[];for(let t=from;t<=to;t++)r.push(at(t));return r}))}
study.off=false
const [now,was]=ways,of=(name:string,w=now)=>w[parts.findIndex(p=>p[0]===name)],top=(r:Seen[],k:'slide'|'socket'|'turn'|'hoof'|'pastern')=>r.reduce((m,x)=>Math.max(m,x[k]),0)
parts.forEach(([name],i)=>{
 // A hoof that carries is where the core has it, to the tenth of a millimetre.
 assert(top(now[i],'slide')<.01,`${name}: a hoof slides ${top(now[i],'slide')} cm`)
 // Bones do not stretch. What they lack in reach is taken from the shoulder and the hip.
 assert(top(now[i],'socket')<top(was[i],'socket')+4,`${name}: a leg is pulled ${top(now[i],'socket')} cm out of the body, it was ${top(was[i],'socket')}`)
 assert(top(now[i],'turn')<8.6,`${name}: a joint turns by ${top(now[i],'turn')}° in one tick`)
 // A hoof that has begun to roll over its toe stands upright 50 ms later, 60° farther.
 assert(top(now[i],'hoof')<13,`${name}: a hoof turns by ${top(now[i],'hoof')}° in one tick`)
 // The pastern, a joint of its own since slice 10, and the skin of the fetlock with it spring up while the hoof rolls over: 80° in the 60 ms that
 // a foot of version 22 has left then.
 assert(top(now[i],'pastern')<17.5,`${name}: a pastern turns by ${top(now[i],'pastern')}° in one tick`)
 for(let t=1;t<now[i].length;t++)for(const k of ['croup','poll'] as const){
  const step=(now[i][t][k]-was[i][t][k])-(now[i][t-1][k]-was[i][t-1][k])
  assert(Math.abs(step)<1.3,`${name}: ${k} jumps by ${step.toFixed(2)} cm at tick ${parts[i][1]+t}`)
 }
})
const lower=(name:string,tick:number)=>{const i=tick-parts.find(p=>p[0]===name)![1];return {croup:of(name,was)[i].croup-of(name)[i].croup,poll:of(name)[i].poll-of(name,was)[i].poll}}
assert(lower('strike off',762).croup>5&&lower('strike off',762).poll>8,'the first canter stride is no push from behind')
for(const tick of [2134,2206,2246])assert(lower('halt',tick).croup>7&&lower('halt',tick).poll>6,'he does not sit down for the halt at '+tick)
assert(Math.abs(lower('halt',2350).croup)<.05,'he stays down after the halt')
for(const tick of [2720,2760,2790])assert(lower('rein-back',tick).croup>5,'the croup comes up in the rein-back at '+tick)
assert(Math.abs(lower('forward again',3060).croup)<.4)
console.log('Leans to the inside, sits down for a halt and lets go, pushes off behind; hooves stay, no joint above '+Math.max(...now.map(r=>top(r,'turn'))).toFixed(1)+'° a tick')
