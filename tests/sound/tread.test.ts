// Each horse of the stable goes in his own way, and only his feet do.
import {strict as assert} from 'node:assert'
import {horses} from '../../content/horses'
import {plain,treadOf,treads} from '../../web/sound/tread'
const six=horses.slice(0,6).map(h=>({...treadOf(h.look,h.name),name:h.name})),tone=(r:number)=>12*Math.log2(r)
for(const a of six){
 assert.ok(a.rate>.84&&a.rate<1.14&&Math.abs(a.drum)<3.2&&Math.abs(a.crisp)<2,a.name)
 for(const b of six)if(a!==b)assert.ok(Math.abs(tone(a.rate/b.rate))+Math.abs(a.drum-b.drum)+Math.abs(a.crisp-b.crisp)>.7,`${a.name} and ${b.name} go alike`)
}
const [heavy]=[...six].sort((a,b)=>a.rate-b.rate),light=[...six].sort((a,b)=>b.rate-a.rate)[0]
assert.ok(heavy.drum-light.drum>3&&light.crisp>heavy.crisp,`${heavy.name} is heavier than ${light.name}`)
const thud={group:'thud',take:1,level:-10,rate:1,after:0},knock={...thud,group:'knock'}
assert.ok(treads({kind:'sand'},thud,heavy).level>-10&&treads({kind:'sand'},thud,heavy).rate<1)
assert.equal(treads({kind:'pole'},knock,heavy),knock);assert.equal(treads({kind:'scuff',how:'body'},thud,heavy),thud);assert.deepEqual(treads({kind:'sand'},thud,plain),thud)
console.log(`tread ok, from ${heavy.name} to ${light.name}`)
