// Browsers do not agree on the last digits of a sine, and the courses are drawn with sines. The
// ground of a course must not hang on them: everyone rides the same track on the same footing.
//   npx tsx tests/physics/same-ground.test.ts
import assert from 'node:assert/strict'
import {coursesAt,stops,visit} from '../../content/circuit'
import {newest} from '../../web/riding-core'
import {seedOf,type Course} from '../../web/sim'
// The course as another browser would have drawn it, a few units off in the last place. Beside
// zero that is as much as beside ten, because a sine that ought to be zero seldom is.
const elsewhere=(c:Course,off:number)=>JSON.parse(JSON.stringify(c),(_,v)=>typeof v==='number'&&(!v||!Number.isInteger(v))?v+off*1e-14:v) as Course
const show=process.argv.includes('--show')
const seen=new Map<number,string>();let moved=0;const courses=new Set<string>()
for(const [site] of stops.entries())for(const [track,drawn] of coursesAt(site).entries()){
 const c=visit(drawn,site,0,stops[site].sand),version=newest(c.mode)
 if(version<33)continue
 const seed=seedOf(c,version);assert.ok(Number.isInteger(seed)&&seed>=0&&seed<65536)
 for(const off of [-2,-1,1,2]){assert.equal(seedOf(elsewhere(c,off),version),seed,`${c.id} rides on other ground elsewhere`);if(seedOf(elsewhere(c,off),32)!==seedOf(c,32))moved++}
 courses.add(c.id);if(show)console.log(site,track,c.mode,c.id,seed)
 seen.set(seed,site+'/'+track)
}
assert.ok(moved>0,'Revision 32 did hang on the last digits, or this test looks at nothing')
assert.ok(seen.size>courses.size-3,'Different courses keep different ground')
console.log(`${seen.size} grounds, the same in every browser; the old way moved ${moved} times`)
