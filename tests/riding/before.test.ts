// The fences of the big courses have moved to the stride of a horse. Whoever has
// rides on them from before keeps every one: a save is taken whole or not at all.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {courseBefore} from '../../content/before'
import {courseAt,formerly,stops,visit} from '../../content/circuit'
import {sundayOf} from '../../content/sunday'
import {Run} from '../../web/run'
import {empty,hash} from '../../web/sim'
import {checked,fresh} from '../../web/vault'

// Where they stood never changes again: 32 venues, four courses, plain, at two
// heights and as jump-offs. The number comes from the source before the change.
let sum=7,n=0,moved=0
for(const site of stops.keys())if(stops[site].was===undefined)for(const c of formerly(site).slice(0,4))for(const v of ['','h120','h140x','jh130','jh155x']){
 const now=courseAt(site,c.id+v),was=courseBefore(site,c.id+v)
 assert.equal(!!was,!!now,c.id+v);if(!was||!now)continue
 n++;sum=Math.imul(sum,31)+hash(was)|0;if(hash(now)!==hash(was))moved++
 assert.equal(was.g.length>2&&was.id,now.id)
}
assert.equal(n,512);assert.ok(moved>450);assert.equal(sum>>>0,1944750680)
// And the small Grands Prix that were cut from them for one evening.
sum=7
for(const site of stops.keys())if(stops[site].was===undefined)for(const v of ['sh120','sh110x','sjh120','sjh110x']){n++;sum=Math.imul(sum,31)+hash(courseBefore(site,sundayOf(formerly(site))!.id+v)!)|0}
assert.equal(sum>>>0,3332184667)

const wasm=new WebAssembly.Module(readFileSync('public/ride.wasm')),rides=[]
for(const [site,id] of [[0,'challenge0'],[4,'masters4'],[23,'gp23m'],[27,'challenge27'],[17,'gp17mjh130'],[9,'gp9sh120'],[4,'masters4sjh120']] as const){
 // The entry is made with the course of today. In a save from before, the fences are the old ones.
 const was=courseBefore(site,id)!,c={...visit(courseAt(site,id)!,site,1,true),g:was.g,route:was.route,len:was.len,limit:was.limit,question:was.question}
 const run=new Run(wasm,c,1,0);while(!run.finished&&run.s[0]<c.limit*132){const m=empty();m[6]=0;if(run.s[0]<3)m[5]=1;run.step(m)}
 rides.push(run.finish())
}
const save=checked({...fresh(),rides})
assert.equal(save.rides.length,rides.length)
save.rides.forEach((r,i)=>{assert.equal(hash(r.c),rides[i].hash);const shown=new Run(wasm,r.c,r.horse,0,0,0,r);shown.seek(r.ticks);assert.equal(shown.s[27],rides[i].result.score)})
// A course that never was is still refused.
const wrong=structuredClone(rides[0]);wrong.c.g[3].p[1]+=.5;wrong.hash=hash(wrong.c);assert.throws(()=>checked({...fresh(),rides:[wrong]}))
console.log(`ok ${n} courses from before, ${rides.length} of their rides kept`)
