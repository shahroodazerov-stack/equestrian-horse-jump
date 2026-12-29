// The hall of Paris has a narrower ring than it had, and courses of its own. A round that
// was ridden there before is still found, gives the same result to the last bit, and is
// shown in a ring where its fences have room. Nobody can choose its course any more.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {neutral} from '../../content/horse'
import {coursesAt,courseAt,formerly,stops,visit} from '../../content/circuit'
import type {Course} from '../../content/courses'
import {floorAt,floorOf,floors,inside,roomy,shownIn} from '../../content/small'
import {Run} from '../../web/run'
import {empty,hash} from '../../web/sim'
import {again,ride} from '../show/rides'

const own=(site:number)=>formerly(site).slice(0,4)
// Half of them on the riding of today, half on that of the last season.
const last=new WebAssembly.Module(readFileSync(new URL('../../public/ride23.wasm',import.meta.url)))
function before(c:Course){
 const run=new Run(last,c,1,23,0,0,undefined,{version:23,mount:neutral});run.follow=true
 while(!run.finished&&run.s[0]<30000){const m=empty();m[6]=23;if(run.s[5]<3&&run.s[0]%8===0)m[5]=1;run.step(m)}
 run.finish(run.finished?0:6);return run.rec
}
let rides=0
for(const site of Object.keys(floors).map(Number)){
 const now=new Set(coursesAt(site).map(c=>c.id))
 for(const c of own(site)){
  assert(!now.has(c.id),`${stops[site].name} still offers ${c.id}`)
  assert.equal(hash(courseAt(site,c.id)!),hash(c),`${c.id} is not found again as it was`)
 }
 for(const c0 of own(site))for(const old of [true,false]){
  const c=visit(c0,site,0,stops[site].sand),r=old?before(c):ride(c,1,{eye:.1,hand:.1,pace:.2,nerve:.08},site+rides)
  // From the save, as a computer writes and reads it.
  const kept=JSON.parse(JSON.stringify(r)) as typeof r,run=old?new Run(last,kept.c,kept.horse,kept.help,kept.fatigue,kept.start,kept):again(kept);run.seek(kept.ticks)
  assert.equal(run.s[27],r.result.score);assert.equal(run.s[26],r.result.time);assert.equal(run.s[29],r.result.status)
  const view=shownIn(kept.c),f=floorOf(view)
  // A ring that has grown shows it where it was ridden.
  if(roomy(floorAt(site)))assert.equal(view,kept.c)
  else{if(!roomy(f))assert.deepEqual(f,floorAt(),`${r.c.name}: shown in a ring that is too small`);assert.notEqual(view.circuit!.site,site)}
  assert.equal(shownIn(kept.c),view,'a new place for every picture')
  for(const g of view.g)assert(inside(f,g.p[0],-g.p[1])>2)
  rides++
 }
 for(const c of coursesAt(site)){const here={...c,circuit:{site,mount:0,sand:true}};assert.equal(shownIn(here),here,`${c.id} belongs into the hall`)}
}
assert(rides>=8);console.log(rides,'old rounds in smaller rings, the same to the last bit')
