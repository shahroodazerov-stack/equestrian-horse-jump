// What stands in the middle of the ring at home is in nobody's way, on every course that is ridden there.
import assert from 'node:assert/strict'
import {homeRide,skills} from '../../content/exercises'
import {duels,duelRide} from '../../content/home-duel'
import {freeId,freeRide,standing} from '../../content/home'
import {formerly,lessons,walkBefore} from '../../content/lessons'
import {readFileSync} from 'node:fs'
import {coreFile,newest} from '../../web/riding-core'
import {beatOf,berth,circleIn,going} from '../../web/home/at-work'
import {clear,middleOf} from '../../web/home/middle'
const duel=Array.from({length:duels},(_,i)=>[false,true].map(turned=>duelRide(i,turned,120))).flat()
const all=[...lessons,...formerly,walkBefore,...skills.map(k=>homeRide(k,110)),...duel,freeRide()];let many=0
for(const c of all){
 const list=middleOf(c).filter(q=>!!q);if(c.id===freeId){assert.equal(list.length,0);continue}
 assert.deepEqual(middleOf(c),middleOf(c));many+=list.length;if(process.argv.includes('--print'))console.log(c.id,middleOf(c).map(q=>q?`${q.x},${q.z}`:'none').join(' '))
 for(const q of list){
  // Half a metre apart along the way, which is another reckoning than the one that found the place.
  for(let k=1;k<c.route.length;k++){const [ax,av]=c.route[k-1],[bx,bv]=c.route[k],n=Math.ceil(Math.hypot(bx-ax,bv-av)/.5)||1;for(let i=0;i<=n;i++)assert.ok(Math.hypot(ax+(bx-ax)*i/n-q.x,av+(bv-av)*i/n+q.z)>clear.way+q.r-.3,`${c.id}: something stands in the way`)}
  for(const {g} of standing(c))assert.ok(Math.hypot(g.p[0]-q.x,g.p[1]+q.z)>clear.fence+q.r,`${c.id}: too near to a fence`)
 }
}
assert.ok(many>all.length*1.5,`Only ${many} things on ${all.length} courses`)
// Somebody at work goes round evenly, and never near the way of the one who has a lesson.
const version=newest(0),beat=beatOf(new WebAssembly.Module(readFileSync('public/'+coreFile(version))),version)!;assert.ok(beat,'He trots')
const a=new Float32Array(192),b=new Float32Array(192);let widest=0,least=1e9,jerk=0
for(let t=0;t<5000;t++){going(beat,t,10,20,a);going(beat,t+1,10,20,b);const r=Math.hypot(a[1]-10,a[2]-20);widest=Math.max(widest,r);least=Math.min(least,r);jerk=Math.max(jerk,Math.hypot(b[1]-a[1],b[2]-a[2])*120)}
assert.ok(widest-least<.6&&jerk<5,`Round ${least} to ${widest} m, ${jerk} m/s`)
let rides=0
for(const c of all){
 const q=circleIn(c,beat.radius);if(process.argv.includes('--print'))console.log(c.id,q);if(!q)continue;rides++
 for(let k=1;k<c.route.length;k++){const [ax,av]=c.route[k-1],[bx,bv]=c.route[k],n=Math.ceil(Math.hypot(bx-ax,bv-av)/.5)||1;for(let i=0;i<=n;i++)assert.ok(Math.hypot(ax+(bx-ax)*i/n-q.x,av+(bv-av)*i/n+q.z)>q.r+berth-.3,c.id)}
 for(const s of middleOf(c,q))assert.ok(!s||Math.hypot(s.x-q.x,s.z-q.z)>q.r+s.r)
}
assert.ok(rides>=10,`Somebody rides on ${rides} courses only`)
console.log(`At work: a circle of ${beat.radius.toFixed(1)} m on ${rides} of ${all.length} courses, ${beat.frames.length} ticks`)
console.log(`Middle of the ring: ${many} things on ${all.length} courses, none in the way`)
