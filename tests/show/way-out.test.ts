// After the finish the horse canters on, comes back to a walk and meets nothing: no
// fence, no tree, no hedge.
// The ride that was scored does not change by a single bit.
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {neutral} from '../../content/horse'
import {coursesAt,formerly,stops,visit} from '../../content/circuit'
import type {Course} from '../../content/courses'
import {drawnForField} from '../../content/drawn'
import {traitsOf} from '../../content/horses'
import {packAssists,presets} from '../../content/ride-events'
import {Rider,skills} from '../../tools/riding/players'
import {floorOf,inside} from '../../content/small'
import {Run} from '../../web/run'
import {free} from '../../web/show/ground'
import {RideOut,seconds,tripod,wayOut} from '../../web/show/way-out'
import {again,klass} from './rides'
import {plant} from './planted'
import {empty} from '../../web/sim'

let rides=0,seen=0,tight=99,slow=0
const afield=(c:Course)=>!!drawnForField(c.circuit!.site)?.some(q=>q.id===c.id)
const one=(run:Run,name:string,near=6)=>{
 while(run.replaying&&!run.finished&&run.s[0]<run.rec.ticks)run.step(empty())
 if(run.s[29]!==1)return
 plant(run.course)
 const kept=run.rec,before=JSON.stringify(kept),out=new RideOut(run,run.course),feet:number[]=[],told:number[]=[],eye=tripod(run.course,out.path)
 const time=run.s[26],from=run.s[0]
 while(out.at<seconds){
  out.tick(e=>{if(e.type===1)feet.push(e.tick);else told.push(e.type)})
  assert.equal(run.s[29],1,`${name}: not finished any more`);assert.equal(run.s[26],time);assert.equal(run.s[27],kept.result.score)
  // A course drawn for a field stands among things of the real ring that it never knew: water, a crew. Only a saved ride goes there.
  if(!afield(run.course))tight=Math.min(tight,free(run.course,run.s[1],run.s[2]))
  if(eye&&out.at>2.3)assert.ok(Math.hypot(run.s[1]-eye.at[0],run.s[2]+eye.at[2])>near,`${name}: he runs into the camera`)
  assert.ok(inside(floorOf(run.course),run.s[1],-run.s[2])>1.1,`${name}: against the boards at ${out.at.toFixed(1)} s`)
 }
 assert.ok(!told.some(t=>[3,5,6,7,8,14,15,16].includes(t)),`${name}: ${told} after the finish`)
 assert.ok(run.s[4]<2.4&&run.s[4]>.8,`${name}: ${run.s[4].toFixed(2)} m/s at the end, he should walk`);slow+=run.s[4]
 assert.ok(feet.length>30,`${name}: ${feet.length} hoofbeats`);assert.equal(run.s[0]-from,seconds*120)
 assert.equal(JSON.stringify(kept),before,`${name}: the stored ride has changed`);rides++;if(eye)seen++
}
for(const site of stops.keys())for(const r of klass(site,site%4,3,site+3))one(again(r),`${r.c.name}`)
// And on revision 23 with every help, over the courses that were ridden on it.
const wasm=new WebAssembly.Module(readFileSync(new URL('../../public/ride23.wasm',import.meta.url)))
let newer=0
for(const [site,k] of [[1,0],[5,1],[9,2],[20,1],[27,2],[30,0]]){
 const c=visit(formerly(site)[k],site,0,stops[site].sand),run=new Run(wasm,c,site%3,23,0,0,undefined,{version:23,mount:neutral}),was=rides;run.follow=true
 while(!run.finished&&run.s[0]<30000){const m=empty();m[6]=23;if(run.s[5]<3&&run.s[0]%8===0)m[5]=1;run.step(m)}
 run.finish(run.finished?0:6);one(run,`${c.name}, 23`);newer+=rides-was
}
assert.ok(newer>=4,`only ${newer} rides of revision 23 got home`)
// On version 26 with the aids of Club and of Expert, where nobody but the rider brings a horse back
// to a trot: he walks at the end there as well, and does not trot on.
// He leaves his bend by up to two metres on this riding and comes nearer to the lens than it was
// planned. In the small ring of St. Gallen (16) that takes him onto the boards. Open, and older
// than this test.
// The rides of that version are on the courses that stood there before the rings had their real size.
const now=new WebAssembly.Module(readFileSync(new URL('../../public/ride26.wasm',import.meta.url)));let own=0
for(const [site,help] of [[1,'club'],[5,'expert'],[8,'club'],[12,'expert'],[20,'club']] as const){
 const c=visit(formerly(site)[2],site,0,stops[site].sand),run=new Run(now,c,0,packAssists(presets[help],26),0,0,undefined,{version:26,mount:{...neutral,...traitsOf(0)}}),man=new Rider(c,skills[help==='club'?'good':'near'],'2'),was=rides
 while(!run.finished&&run.s[0]<120*c.limit*1.8)run.step(man.ride(run.s))
 run.finish(run.finished?0:6);one(run,`${c.name}, 26, ${help}`,5);own+=rides-was
}
assert.ok(own>=3,`only ${own} rides of version 26 got home`)
// The hall has a ring half as wide, and courses that only the newest riding goes round.
const today=new WebAssembly.Module(readFileSync(new URL('../../public/ride.wasm',import.meta.url)))
let hall=0
for(const c0 of coursesAt(5)){
 const c=visit(c0,5,1,stops[5].sand),run=new Run(today,c,1,0),was=rides;while(!run.finished&&run.s[0]<c.limit*132){const m=empty();m[6]=0;if(run.s[0]<3)m[5]=1;run.step(m)}
 run.finish(run.finished?0:6);one(run,`${c.name}, hall`);hall+=rides-was
}
assert.ok(hall>=3,`only ${hall} rides in the hall got home`)
// The way that is drawn behind the last fence of today's courses in the grass rings of 2026.
for(const site of [1,2,3,10,14,16])for(const c0 of coursesAt(site)){
 const c=visit(c0,site,0,stops[site].sand);plant(c);const f=c.g.at(-1)!,w=wayOut(c,f.p[0],f.p[1],Math.atan2(f.d[0],f.d[1]),1.8),room=Math.min(...w.path.slice(0,72).map(p=>free(c,p[0],p[1])))
 assert.ok(room>.9&&w.shot,`${c.name}: ${room.toFixed(2)} m on the way out`)
}
// He and the knees of his rider are .9 m wide.
assert.ok(rides>=60&&tight>.8,`${tight.toFixed(2)} m from something`);assert.ok(seen/rides>.95,`${rides-seen} rides without a camera`);console.log('ride out ok,',rides,'rides, nearest fence',tight.toFixed(1),'m, walks at',(slow/rides).toFixed(1),'m/s,',seen,'with a camera on the ground')
