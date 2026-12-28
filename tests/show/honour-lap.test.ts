// The ground of the prize-giving on every ninth course, and on the five with the least
// room, with everything that is planted in them: three or four horses in line
// stand free, the lane of the lap runs clear of every fence and every tree, and where it does
// not there is no lap; nothing hides them from the tripod, or it stays at home. And the lap itself, in the simulation: all at the canter, one behind the
// other, and nothing but hooves to be heard, one that slides a little in the corner among them.
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {coursesAt,stops,visit} from '../../content/circuit'
import {floorOf} from '../../content/small'
import {Run} from '../../web/run'
import {coreFile,newest} from '../../web/riding-core'
import {empty} from '../../web/sim'
import {free as ground} from '../../web/show/ground'
import {plant} from './planted'
import {brief,full,lapping,lasts,still} from '../../web/show/honour/cuts'
import {Marcher,bare,gap,standing} from '../../web/show/honour/march'
import {along,lane,parade,enough,post,station} from '../../web/show/honour/place'

assert.ok(lasts(full)>=20&&lasts(full)<=30);assert.ok(!brief.some(c=>lapping(c.shot))&&!still.some(c=>lapping(c.shot)),'no lap where nothing should move');assert.ok(still.length===1&&lasts(brief)<12)
const lap=lasts(full.filter(c=>lapping(c.shot)))

// Site and course where the lane has less than 1.4 m.
const narrow=new Set(['2/3','10/3','6/3','13/3','11/3'])
// In a ring of thirty to fifty metres, as on a quay or a beach, nobody rides a lap beside the fences: they go out.
const slim=(c:Parameters<typeof lane>[0])=>floorOf(c).half<27
let all=0,courses=0,wide=0,easy=0,laps=0,posts=0,tight=99,line=99,seen=99
for(const site of stops.keys())for(const [k,plain] of coursesAt(site).entries()){
 if(all++%6&&!narrow.has(site+'/'+k))continue
 const c=visit(plain,site,0,stops[site].sand);if(c.mode!==0&&c.mode!==3||c.land)continue
 plant(c)
 const where=`${stops[site].name} ${k}`,ways=([1,-1] as const).map(s=>lane(c,s)),best=ways[0].room>ways[1].room?ways[0]:ways[1];courses++;if(!slim(c))wide++
 // A horse with a rider's knees is about .9 m wide.
 if(best.room>=enough){laps++;tight=Math.min(tight,best.room)}if(best.room>=1.4)easy++
 for(const l of [best]){
  // No bend that a horse at the canter would not take.
  for(let d=6;d<l.way.length*.5-6;d+=2){const a=along(l.way,d).yaw,b=along(l.way,d+2).yaw,t=Math.abs(a-b-2*Math.PI*Math.round((a-b)/2/Math.PI));assert.ok(t<.52,`${where}: a corner of ${t.toFixed(2)} in two metres`)}
  const p=post(c,l,26,56);if(p.room>=-.15)posts++;else seen=Math.min(seen,p.room)
  // Three in line, or four when you are placed behind them.
  for(const n of [3,4]){
   const q=parade(c,l.side,n);assert.equal(q.slots.length,n);assert.ok(q.room>.75,`${where}: no room for ${n} to stand in line`);line=Math.min(line,q.room)
   for(const [i,a] of q.slots.entries())for(const b of q.slots.slice(i+1))assert.ok(Math.hypot(a.at[0]-b.at[0],a.at[1]-b.at[1])>2.6,`${where}: two horses stand too close`)
  }
 }
}
// A venue with drawn courses has four instead of more, so every sixth is looked at instead of every eighth.
assert.ok(courses>=26&&laps>=.9*wide&&easy>=.75*wide,`${laps} laps on ${wide} courses with room for one, ${easy} of them easy`);assert.ok(posts>=.6*courses,`only ${posts} tripods see the lap`)

let rode=0
const core=(file:string)=>new WebAssembly.Module(readFileSync(new URL('../../public/'+file,import.meta.url)))
// The oldest ones know only the field. A ring in its real size is ridden on the horse of today, along its own rail.
for(const [site,k,old,older] of [[4,0,21,'ride.wasm'],[26,0,23,'ride23.wasm'],[12,3,23,'ride23.wasm'],[13,0,23,'ride23.wasm'],[1,0,newest(0),coreFile(newest(0))],[10,3,newest(0),coreFile(newest(0))]] as const){
 const c=visit(coursesAt(site)[k],site,0,stops[site].sand),[version,file]=floorOf(c).outline?[newest(0),coreFile(newest(0))]:[old,older],wasm=core(file);plant(c);const where=`${stops[site].name}, version ${version}`
 // The ride that was scored: the lap leaves it as it is.
 const scored=new Run(wasm,c,0,1,0,0,undefined,{version});for(let i=0;i<240;i++)scored.step(empty())
 const kept=Float32Array.from(scored.s),fences=JSON.stringify(c.g)
 const two=[lane(c,1),lane(c,-1)].sort((a,b)=>b.room-a.room),l=two[0].way.length*.5<115&&two[1].room>=1.4&&two[1].way.length>two[0].way.length?two[1]:two[0],three=[0,1,2].map(i=>new Marcher(wasm,bare(c),i,version,1,l,16+(2-i)*gap,i*23))
 for(const m of three)assert.ok(m.run.s[6]>=3&&m.run.s[4]>4.5,`${where}: does not begin at the canter`)
 const phases=new Set(three.map(m=>m.run.s[7].toFixed(1)));assert.ok(phases.size>1,`${where}: all three in step`)
 let near=99,far=0,free=99
 // As long as the three shots of the lap.
 for(let i=0;i<lap*120;i++){
  for(const [j,m] of three.entries())m.tick(j?three[j-1].at:undefined,e=>assert.ok([1,13,26].includes(e.type),`${where}: ${e.type} is no footfall and no change of leg`))
  for(const [j,m] of three.entries()){
   const s=m.run.s;assert.ok(s[4]>4.4&&s[4]<(floorOf(c).outline?8.2:7.5),`${where}: ${s[4].toFixed(1)} m/s`);assert.ok(!(s[19]>=0),`${where}: a jump`);assert.equal(s[29],0)
   free=Math.min(free,ground(c,s[1],s[2]));if(j){const d=three[j-1].at-m.at;near=Math.min(near,d);far=Math.max(far,d)}
  }
 }
 // In a ring of its real size the lane bends more often, and in a bend the second comes half a metre closer. A horse is
 // two metres and a half long: at four there is still one and a half between them.
 assert.ok(near>(floorOf(c).outline?3.9:4.6)&&far<9,`${where}: between ${near.toFixed(1)} and ${far.toFixed(1)} m apart`);if(l.room>=enough){assert.ok(free>.7,`${where}: ${free.toFixed(2)} m from a fence`);rode++}
 // It does not run out of lane before the last picture.
 assert.ok(three[0].at<l.way.length*.5-2,`${where}: the lane is too short, ${three[0].at.toFixed(0)} of ${(l.way.length*.5).toFixed(0)} m`);assert.ok(Math.abs(station(l.way,three[0].run.s[1],three[0].run.s[2],three[0].at)-three[0].at)<.5)
 assert.deepEqual(scored.s,kept,`${where}: the scored ride was touched`);assert.equal(JSON.stringify(c.g),fences)
 const q=parade(c,l.side).slots[0],s=standing(wasm,bare(c),0,version,q);assert.deepEqual([s[1],s[2]].map(Math.fround),[...q.at].map(Math.fround));assert.ok(s[4]<.1)
}
assert.ok(rode>=3)
console.log(`prize-giving: ${courses} courses, ${laps} with a lap, lane at least ${tight.toFixed(2)} m free, line ${line.toFixed(2)} m, ${posts} with a tripod`)
