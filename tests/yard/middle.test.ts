// What stands in the middle of the ring at home is in nobody's way, on every course that is ridden there.
import assert from 'node:assert/strict'
import {homeRide,skills} from '../../content/exercises'
import {duels,duelRide} from '../../content/home-duel'
import {freeId,freeRide,standing} from '../../content/home'
import {formerly,lessons,walkBefore} from '../../content/lessons'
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
console.log(`Middle of the ring: ${many} things on ${all.length} courses, none in the way`)
