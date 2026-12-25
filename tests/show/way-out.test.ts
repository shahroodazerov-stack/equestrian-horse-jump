// After the finish the horse canters on, comes back to a walk and meets nothing: no
// fence, no tree, no hedge.
// The ride that was scored does not change by a single bit.
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {neutral} from '../../content/horse'
import {coursesAt,formerly,stops,visit} from '../../content/circuit'
import {floorOf,inside} from '../../content/small'
import {Run} from '../../web/run'
import {free} from '../../web/show/ground'
import {RideOut,seconds,tripod} from '../../web/show/way-out'
import {again,klass} from './rides'
import {plant} from './planted'
import {empty} from '../../web/sim'

let rides=0,seen=0,tight=99,slow=0
const one=(run:Run,name:string)=>{
 while(run.replaying&&!run.finished&&run.s[0]<run.rec.ticks)run.step(empty())
 if(run.s[29]!==1)return
 plant(run.course)
 const kept=run.rec,before=JSON.stringify(kept),out=new RideOut(run,run.course),feet:number[]=[],told:number[]=[],eye=tripod(run.course,out.path)
 const time=run.s[26],from=run.s[0]
 while(out.at<seconds){
  out.tick(e=>{if(e.type===1)feet.push(e.tick);else told.push(e.type)})
  assert.equal(run.s[29],1,`${name}: not finished any more`);assert.equal(run.s[26],time);assert.equal(run.s[27],kept.result.score)
  tight=Math.min(tight,free(run.course,run.s[1],run.s[2]))
  if(eye&&out.at>2.3)assert.ok(Math.hypot(run.s[1]-eye.at[0],run.s[2]+eye.at[2])>6,`${name}: he runs into the camera`)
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
// The hall has a ring half as wide, and courses that only the newest riding goes round.
const now=new WebAssembly.Module(readFileSync(new URL('../../public/ride.wasm',import.meta.url)))
let hall=0
for(const c0 of coursesAt(5)){
 const c=visit(c0,5,1,stops[5].sand),run=new Run(now,c,1,0),was=rides;while(!run.finished&&run.s[0]<c.limit*132){const m=empty();m[6]=0;if(run.s[0]<3)m[5]=1;run.step(m)}
 run.finish(run.finished?0:6);one(run,`${c.name}, hall`);hall+=rides-was
}
assert.ok(hall>=3,`only ${hall} rides in the hall got home`)
// He and the knees of his rider are .9 m wide.
assert.ok(rides>=60&&tight>.8,`${tight.toFixed(2)} m from something`);assert.ok(seen/rides>.95,`${rides-seen} rides without a camera`);console.log('ride out ok,',rides,'rides, nearest fence',tight.toFixed(1),'m, walks at',(slow/rides).toFixed(1),'m/s,',seen,'with a camera on the ground')
