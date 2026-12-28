// The poses of one body on another, whose arms are longer and whose shoulders are not as wide: the hands are where they were.
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {unpack} from '../../web/people/crowd-pack'
import {fitArms,posed} from '../../web/people/crowd-reach'
const raw=readFileSync('public/crowd/near.bin'),{poses,people}=await unpack(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length) as ArrayBuffer)
const apart=(p:ReturnType<typeof posed>)=>Math.hypot(...[0,1,2].map(c=>p.A[14][c]-p.A[15][c]))
for(const [arms,wide] of [[1.12,.9],[.93,1.12],[1,1]])test(`arms ${arms}, shoulders ${wide}`,()=>{
 let worst=0,where='',plain=0,bent=0
 for(const [name,{shape:s}] of people){
  if(!/^(seated|standing)\d/.test(name))continue
  // Another body: shoulders moved in or out, everything beyond them longer.
  const J=Float32Array.from(s.joints);for(let b=8;b<20;b++)for(let c=0;c<3;c++){const o=8+(b&1);J[b*3+c]=s.joints[o*3+c]*(c===2?wide:1)+(s.joints[b*3+c]-s.joints[o*3+c])*arms}
  poses.forEach((pose,i)=>{
   const k=s.poses[i];if(k<0)return;const t=s.turns.slice(k*104,k*104+104),was=posed(s.joints,t),before=posed(J,t);fitArms(t,s.joints,J);const now=posed(J,t)
   // Whoever stretches the arm right out reaches as far as the own arm goes.
   const full=[0,1].some(e=>Math.hypot(...[0,1,2].map(c=>was.A[12+e][c]-was.A[8+e][c]))>.88*[0,1].reduce((a,q)=>a+Math.hypot(...[0,1,2].map(c=>s.joints[(12+e-2*q)*3+c]-s.joints[(10+e-2*q)*3+c])),0));if(full&&arms<1)return
   const d=Math.abs(apart(now)-apart(was));if(d>worst){worst=d;where=name+' '+pose}if(/clapB/.test(pose)){plain=Math.max(plain,Math.abs(apart(before)-apart(was)));bent=Math.max(bent,d)}
   for(const q of now.Q)assert.ok(Math.abs(Math.hypot(...q)-1)<1e-3)
   for(const e of [12,13])for(let c=0;c<4;c++)assert.ok(Math.abs(Math.abs(now.Q[e][c])-Math.abs(was.Q[e][c]))<2e-3)
  })
 }
 console.log(`hands clapping were off by ${(plain*1000).toFixed(0)} mm, now ${(bent*1000).toFixed(1)}; worst of all poses ${(worst*1000).toFixed(1)} mm in ${where}`);assert.ok(bent<.01);assert.ok(worst<.03,where)
})
