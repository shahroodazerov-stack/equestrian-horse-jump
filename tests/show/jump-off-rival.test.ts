// Whoever leads the jump-off waits on horseback in the lane. The pair that comes in goes by
// with a metre between the knees, on every course of that arena, and the lens in front of the
// face has nothing in its way.
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {coursesAt,stops,visit} from '../../content/circuit'
import {coreFile,newest} from '../../web/riding-core'
import {entryOf} from '../../web/arena/entry'
import {RideIn} from '../../web/show/ride-in'
import {posts} from '../../web/show/opening/post'
const last=newest(0),core=new WebAssembly.Module(readFileSync(new URL('../../public/'+coreFile(last),import.meta.url)))
let rides=0,least=9
for(const [city,q] of Object.entries(posts)){
 const site=[...stops.keys()].find(k=>stops[k].city===city);assert.ok(site!==undefined,`no arena called ${city}`)
 for(const plain of coursesAt(site)){
  const c=visit(plain,site,0,stops[site].sand);if(c.mode!==0&&c.mode!==3)continue
  // A horse is three metres long from nose to tail and stands in the middle of them.
  const at=[entryOf(c)+q.side,-60-q.back],r=new RideIn(core,c,rides%3,last);rides++
  while(r.sample(1)[2]<at[1]+4){
   r.tick(()=>{});const s=r.sample(1),beside=Math.abs(s[1]-at[0]);assert.ok(r.ticks<1200,`${city}: he never comes by`)
   if(Math.abs(s[2]-at[1])<3)least=Math.min(least,beside)
  }
 }
}
assert.ok(rides>4&&least>1.7,`${rides} ways in, ${least.toFixed(2)} m from the middle of one horse to the other`)
console.log(`${rides} ways in, never nearer than ${least.toFixed(2)} m`)
