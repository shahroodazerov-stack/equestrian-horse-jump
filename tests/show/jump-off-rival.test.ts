// Whoever leads the jump-off waits on horseback in the lane. The pair that comes in goes by
// with a metre between the knees, on courses of every show ground, and nothing of the lane
// is touched.
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import {coursesAt,stops,visit} from '../../content/circuit'
import {coreFile,newest} from '../../web/riding-core'
import {entryOf} from '../../web/arena/entry'
import {RideIn} from '../../web/show/ride-in'
import {postOf} from '../../web/show/opening/post'
const last=newest(0),core=new WebAssembly.Module(readFileSync(new URL('../../public/'+coreFile(last),import.meta.url)))
let rides=0,least=9;const left:string[]=[]
for(const site of stops.keys())for(const [k,plain] of coursesAt(site).entries()){
 // All of Paris, and one of every other place.
 if(k&&stops[site].city!=='Paris')continue
 const c=visit(plain,site,0,stops[site].sand);if(c.mode!==0&&c.mode!==3||c.land)continue
 // A horse is three metres long from nose to tail and stands in the middle of them.
 const at=postOf(c)!,off=Math.abs(at[0]-entryOf(c)),r=new RideIn(core,c,rides%3,last);rides++;if(at[0]<entryOf(c))left.push(stops[site].city)
 // Half a horse with the foot of its rider, and the rail of the lane 2.73 m from the middle.
 assert.ok(off+.5<2.73,`${stops[site].city}: he stands in the rail`)
 while(r.sample(1)[2]<at[1]+4){
  r.tick(()=>{});const s=r.sample(1);assert.ok(r.ticks<1200,`${stops[site].city}: he never comes by`)
  if(Math.abs(s[2]-at[1])<3)least=Math.min(least,Math.abs(s[1]-at[0]))
 }
}
assert.ok(rides>25&&least>1.7,`${rides} ways in, ${least.toFixed(2)} m from the middle of one horse to the other`)
console.log(`${rides} ways in, never nearer than ${least.toFixed(2)} m, ${left.length} on the left`)
