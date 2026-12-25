// The ring at home: no stand, no bell, no applause and no echo of a stadium. Birds, a
// broom, the horses in the barn, and a trainer who is heard from where she stands.
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {freeRide} from '../../content/home'
import {lessons} from '../../content/lessons'
import {homeRide,skills} from '../../content/exercises'
import {coursesAt,stops,visit} from '../../content/circuit'
import {bedsOf,callOf,voicesOf,yard} from '../../web/sound/air'
import {beat,calls,from,sourceOf,yardOf} from '../../web/sound/yard'
import {people} from '../../web/sound/answers'
import {placeOf} from '../../web/sound/place'
import {acoustic,reflections} from '../../web/reflections'
import {standsAt} from '../../web/home/people'
import {barn} from '../../web/home/plan'
import {dry,weather,weatherAt} from '../../web/light/conditions'

const has=(pack:string)=>new Set(Object.keys((JSON.parse(readFileSync(`public/sound/${pack}.json`,'utf8')) as {takes:object}).takes).map(k=>k.replace(/-\d+$/,'')))
const nature=has('nature'),all=new Set([...nature,...has('stand')]),calm={...weatherAt(dry,0,weather()),rain:0}
for(const b of yard)assert.ok(nature.has(b),b)
const home=[...lessons,freeRide(),...skills.map(k=>homeRide(k))],show=visit(coursesAt(1)[0],1,0,stops[1].sand)
for(const c of home){
 assert.ok(placeOf(c).alone&&people(c)===0&&!placeOf(c).hall,c.id)
 const beds=bedsOf(c,[0,0,0,0,0],calm).map(b=>b.bed);assert.deepEqual(beds.sort(),['leaves','summer'],c.id)
 assert.equal(voicesOf(c)!.birds,yard);assert.equal(acoustic(c).decay,0);assert.ok(acoustic(c).taps[0].level<acoustic(show).taps[0].level/2)
 // She is heard from the side on which she stands, and can be understood everywhere.
 const {x,z}=standsAt(c);for(const u of [-40,0,40])for(const v of [-55,0,55])for(const yaw of [0,1.6,3.1,-1.6]){
  const q=calls([0,u,v,yaw,4],x,z),side=(x-u)*Math.cos(yaw)-(-z-v)*Math.sin(yaw)
  assert.ok(q.db<=0&&q.db>-9&&Math.abs(q.pan)<.65&&q.cut>3500,JSON.stringify(q));if(Math.abs(side)>4)assert.equal(Math.sign(q.pan),Math.sign(side))
 }
}
// What comes back from the barn and the wood arrives as late as they are far away: a delay
// line that is too short would give the last two back together, at a quarter of a second.
{
 const lines:{room:number,delayTime:{value:number}}[]=[],node=()=>({connect:(o:unknown)=>o,disconnect(){},delayTime:{value:0},frequency:{value:0},Q:{value:0},gain:{value:0},pan:{value:0}})
 const a={createDelay:(room:number)=>{const d={...node(),room};lines.push(d);return d},createBiquadFilter:node,createGain:node,createStereoPanner:node} as unknown as BaseAudioContext
 for(const c of [home[0],show])reflections(a,a.createGain(),a.createGain(),c);assert.ok(lines.length>7);for(const d of lines)assert.ok(d.delayTime.value<=d.room,`${d.delayTime.value} s in a line of ${d.room} s`)
}
assert.ok(!placeOf(show).alone&&people(show)>.5)
// He rides up the ring with the barn on his left, and back with the barn on his right.
const door=[barn.x1,15] as const;assert.ok(from([0,-30,-15,0],...door).pan<-.6&&from([0,-30,-15,Math.PI],...door).pan>.6);assert.ok(from([0,-40,-15,0],...door).db>from([0,40,-15,0],...door).db+8)
// Ten minutes: every kind of work, with pauses, nothing too loud, always the same.
const s=[0,0,0,0,4],got=[...Array(167).keys()].map(k=>yardOf(k,s,0,0)).filter(q=>!!q)
assert.equal(sourceOf(0)?.sound,'neigh');assert.deepEqual(new Set(got.map(q=>q.sound)),new Set(['neigh','sweep','latch','bucket','hammer','tractor']))
for(const q of got)assert.ok(all.has(q.sound)&&q.db<-30&&q.db>-62,JSON.stringify(q))
assert.ok(got.length/167<.62);assert.ok(got.filter(q=>q.sound==='neigh').length<=6);assert.deepEqual(yardOf(9,s,0,0),yardOf(9,s,0,0));for(const q of got)assert.ok(q.at/beat%1<.75)
assert.equal(yardOf(3,s,0,.6),undefined,'nobody sweeps in the rain')
assert.ok(callOf(home[0],voicesOf(home[0])!,3,0))
console.log('yard ok,',home.length,'rides at home,',got.length,'sounds in ten minutes')
