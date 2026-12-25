// A ride keeps the poles, boards and fillings that stood there on the day. Whoever looks at it
// when the builders have had other ideas sees those, and the pole that falls there falls here.
import {backlot} from '../rig-canvas'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {raised} from '../../content/classes'
import {coursesAt,stops,visit} from '../../content/circuit'
import {packAssists,presets} from '../../content/ride-events'
import {Rider,skills} from '../../tools/riding/players'
import {asBuilt,design,polesAt,rowOf} from '../../web/arena/fence-style'
import {withDetail} from '../../web/mesh'
import {setWorld} from '../../web/physics/module'
import {builtOf} from '../../web/physics/over'
import {Run} from '../../web/run'
import {checked,fresh} from '../../web/vault'
import {obstacle} from '../../web/venue'
import type {Controls} from '../../web/sim'
await backlot()
setWorld(new WebAssembly.Module(readFileSync('public/world.wasm')))
const help=packAssists(presets.club,30),wasm=new WebAssembly.Module(readFileSync('public/ride30.wasm')),version=30
let fell=0,other=0
for(const [k,site] of [1,4,7,12,18,23].entries()){
 const c=visit(raised(coursesAt(site)[k%3],160),site,0,stops[site].sand)
 // Another year: three poles where there are boards today, boards where there is a filling.
 const then=builtOf(c).map((row,i)=>{
  const g=c.g[i];if(g.k!==1)return []
  const level=g.h-(g.l?.11:0),back=g.l?1:0
  return row.length>3?[3,back,.3]:row[2]>0?[1,back,0,level-.2,.2,.026,11.6]:[2,back,.4]
 })
 const run=new Run(wasm,c,0,help,0,3,undefined,{version,built:then}),who=new Rider(c,skills.pace,k+3)
 while(!run.finished&&run.s[0]<120*c.limit*2.4){const x=[...who.ride(run.s)] as number[];while(x.length<10)x.push(0);x[6]=help;run.step(x as Controls)}
 if(!run.finished)continue
 run.finish()
 const kept=checked({...fresh(),rides:[JSON.parse(JSON.stringify(run.rec))]}).rides[0];assert.ok(kept,'the archive takes it')
 // The course of today is not touched by it.
 assert.notDeepEqual(builtOf(c),then);assert.deepEqual(builtOf(kept.c),then);assert.equal(asBuilt(c,builtOf(c)),c)
 const again=new Run(wasm,kept.c,0,kept.help,0,3,JSON.parse(JSON.stringify(kept)))
 let j=0,x:number[]=[];while(again.s[0]<run.rec.ticks){if(kept.steps[j]?.tick===again.s[0]+1)x=kept.steps[j++].input as number[];again.step([...x] as Controls)}
 kept.c.g.forEach((g,i)=>{
  if(g.k!==1)return
  const own=design(kept.c,g)!,plan=again.rails.poles(i),where=`${stops[site].city} ${g.num}`
  assert.deepEqual(rowOf(polesAt(kept.c,g)),then[i],where)
  if(own.kind!==design(c,c.g[i])!.kind)other++
  const drawn=withDetail(true,()=>obstacle(new T.Scene(),kept.c,g,i,true)).local.children.filter(o=>o.userData.jumpingPole)
  assert.equal(drawn.length,plan.length,where+': as many poles and boards as the ride knows')
  drawn.forEach((o,e)=>assert.ok(Math.abs(o.position.y-plan[e].y)<1e-6&&Math.abs(o.position.z+plan[e].z)<1e-6,where+' pole '+e))
  // What counted as down lies on the ground, and nothing else does.
  const down=again.s[64+i];plan.forEach((_,e)=>{const a=again.rails.at(i,e,again.s[0]),b=run.rails.at(i,e,run.s[0]);assert.deepEqual(a&&[a.x,a.y,a.z],b&&[b.x,b.y,b.z],where)})
  if(down){fell++;assert.ok(plan.some((_,e)=>again.rails.fallen(i,e,again.s[0])),where)}
 })
}
assert.ok(fell>2&&other>2,`${fell} down, ${other} of another kind`)
console.log(`OK ${fell} fences down in rides over fences of another year, ${other} drawn as another kind`)
