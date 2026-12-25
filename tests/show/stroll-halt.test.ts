// A round that is stopped in front of a fence, with the riding of today and all the help on: behind
// the page he steps back, turns away and walks on. The help does not lead him back to the fence, and
// he comes past the others. At every fence of a course.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {coursesAt,stops,visit} from '../../content/circuit'
import {neutral} from '../../content/horse'
import {traitsOf} from '../../content/horses'
import {Run} from '../../web/run'
import {Stroll} from '../../web/show/finish/stroll'
import {free} from '../../web/show/ground'
import {plant} from './planted'

const version=32,help=44,wasm=new WebAssembly.Module(readFileSync(new URL(`../../public/ride${version}.wasm`,import.meta.url)))
let least=9,halts=0
for(const site of ['Aachen','Calgary','Dublin','Athens','Hamburg'].map(city=>stops.findIndex(s=>s.city===city))){
 const c=visit(coursesAt(site)[0],site,0,stops[site].sand);plant(c)
 for(const [i,g] of c.g.entries()){
  if(!g.k)continue
  const before=i%2?1.2:2.2,run=new Run(wasm,c,0,help,0,0,undefined,{version,mount:{...neutral,...traitsOf(0)}}),s=run.s,name=`${c.name}, fence ${i}`
  s[1]=g.p[0]-before*g.d[0];s[2]=g.p[1]-before*g.d[1];s[3]=Math.atan2(g.d[0],g.d[1]);s[4]=s[5]=s[6]=0;s[24]=i;s[28]=1
  run.finish(6);run.replaying=false;run.follow=true
  const goes=new Stroll(run),x=s[1],v=s[2];let stood=0
  for(let k=0;k<26*120;k++){
   goes.tick(()=>{});if(k<11*120)continue
   const room=free(c,s[1],s[2]);least=Math.min(least,room);assert.ok(room>.25,`${name}: ${room.toFixed(2)} m from something after ${(k/120).toFixed(0)} s`)
   if(s[4]<.3)stood++
  }
  assert.ok(stood<120,`${name}: stands for ${(stood/120).toFixed(1)} s`);assert.ok(Math.hypot(s[1]-x,s[2]-v)>5,`${name}: he stays there`);halts++
 }
}
assert.ok(halts>50,`${halts} fences`)
console.log(`stroll-halt ok, ${halts} fences, never nearer than ${least.toFixed(2)} m`)
