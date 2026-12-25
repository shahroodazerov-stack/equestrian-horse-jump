// Whoever comes to a place that is still being made hears a horse at a walk: four single beats, at the
// pace of a walk, for as long as it can take, in a ring and across country. And the stand grows evenly.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {coursesAt,stops,visit} from '../../content/circuit'
import {trails} from '../../content/country'
import {Happens} from '../../content/ride-events'
import {coreFile,newest} from '../../web/riding-core'
import {near,walk,walker} from '../../web/show/arrival/approach-steps'
for(const c of [...stops.keys()].map(k=>visit(coursesAt(k)[0],k,0,stops[k].sand)).concat(trails)){
 const version=newest(c.mode),core=new WebAssembly.Module(readFileSync(new URL('../../public/'+coreFile(version),import.meta.url)))
 const run=walker(core,c,0,version),at:number[]=[]
 for(let i=0;i<120*60;i++)run.step(walk(run.s),e=>{if(e.type===Happens.Step)at.push(run.s[0])})
 const steady=at.filter(t=>t>600),each=(steady.at(-1)!-steady[0])/120/(steady.length-1)
 assert.ok(at[0]<180,'Nobody waits for the first step');assert.ok(each>.2&&each<(c.land?.42:.36),c.id+': a walk has a step every quarter to a third of a second, and is slower on a steep hill: '+each);assert.equal(run.s[5],1,c.id+' stands at '+(at.at(-1)!/120).toFixed(1))
 assert.ok(!run.finished)
}
assert.equal(near(0),0);let was=0;for(let t=0;t<=20;t+=.1){const k=near(t);assert.ok(k>=was&&k-was<.01&&k<1);was=k}
console.log('approach: ok')
