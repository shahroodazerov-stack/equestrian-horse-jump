// From version 30 on a hoof meets what stands and lies on the ground at a fence: it stops at a
// cask or a box, a ground line rolls away under it, a crossed pole comes out of its hook. Who
// goes over all of it clean has the same ride as if none of it were there.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {coursesAt,stops,visit} from '../../content/circuit'
import {raised} from '../../content/classes'
import {neutral} from '../../content/horse'
import {Rider,skills} from '../../tools/riding/players'
import {design} from '../../web/arena/fence-style'
import {builtOf,floorsOf} from '../../web/physics/over'
import {planOf} from '../../web/physics/plan'
import {polesAt} from '../../web/arena/fence-style'
import {Met,World} from '../../web/physics/world'
import {Core} from '../../web/ride/core'
const module=new WebAssembly.Module(readFileSync('public/world.wasm'))
const wasm=new WebAssembly.Module(readFileSync('public/ride30.wasm'))
const course=(site:number,k:number)=>visit(coursesAt(site)[k],site,0,stops[site].sand)
// Four feet that hang still, and one that goes where it is told.
const up=[0,1,0] as const,far=(w:World,i:number)=>{for(let k=1;k<4;k++)w.leg(i,k,[0,3,0],up,2.6)}
const other=new World(module)
let fences=0,stable=0,hooks=0,rolled=0,stopped=0
for(let site=0;site<stops.length;site+=2)for(const k of [3]){
 const c=course(site,k),built=builtOf(c),floor=floorsOf(c),w=new World(module);w.gates(c,built,floor)
 c.g.forEach((g,i)=>{
  if(g.k!==1)return
  const plan=planOf(c,g,polesAt(c,g),floor[i]),n=plan.rails.length,where=`${stops[site].city} ${g.num}${g.part||''} ${design(c,g)?.kind}`;fences++
  assert.ok(n<=8&&n===plan.rails.filter(r=>!r.loose).length+(floor[i].length-3)/6,where+': every pole has room')
  // The page and the ride build the same.
  w.build(i);const start=w.pose(i,n);other.set(i,plan);other.hold(i,false)
  other.pose(i,n).forEach((v,j)=>assert.ok(Math.abs(v-start[j])<1e-6,where))
  // Woken by a foot that passes above it, all of it stays where it was put.
  for(let t=0;t<240;t++){w.leg(i,0,[0,g.h+.25,0],up,2.6);far(w,i);w.step(i)}
  const after=w.pose(i,n);for(let e=0;e<n;e++){const d=Math.hypot(after[7*e]-start[7*e],after[7*e+1]-start[7*e+1],after[7*e+2]-start[7*e+2]);assert.ok(d<.012,`${where}: pole ${e} of itself by ${d.toFixed(3)} m`)};stable++
  // A foot at canter speed against each of them.
  plan.rails.forEach((r,e)=>{
   if(!r.loose)return
   const [a,b]=r.ends!,s=r.loose===2?.35:.5,x=a[0]+(b[0]-a[0])*s,y=Math.max(.01,a[1]+(b[1]-a[1])*s-.05),z=a[2]+(b[2]-a[2])*s
   w.build(i);let hit=0
   for(let t=0;t<200;t++){const q=z-.5+t*6/120;if(q<z+.6)w.leg(i,0,[x,y,q],up,2.6);else w.noLeg(i,0);far(w,i);w.step(i);if(w.knocks(i).some(q=>q.what===e&&q.with===Met.leg))hit++}
   const p=w.pose(i,n),moved=Math.hypot(p[7*e]-start[7*e],p[7*e+2]-start[7*e+2]);assert.ok(hit>0,`${where}: the foot goes through pole ${e}`)
   assert.ok(moved>.02&&moved<6&&p[7*e+1]>.03,`${where}: pole ${e} went ${moved.toFixed(2)} m`);if(r.loose===2){hooks++;assert.ok(p[7*e+1]<r.y+.02,where)}else rolled++
  })
  // And against what does not give way.
  if(floor[i][2]>.12){
   const [z,deep,hard]=floor[i];w.build(i);let most=-9
   for(let t=0;t<40;t++){const q=z-deep/2-.25+t*4/120;w.leg(i,0,[.3,hard*.3,q],up,2.6);far(w,i);w.step(i);most=Math.max(most,Math.hypot(...w.press(i,8)))}
   assert.ok(most>1,`${where}: the foot goes through what stands there`);stopped++
  }
 })
}
assert.ok(hooks>8&&rolled>20&&stopped>50,`${hooks} ${rolled} ${stopped}`)
// The same aids with bare ground under the poles.
let same=0,changed=0
for(let k=0;k<8;k++){
 const c=raised(course(1+k,k%3),130),set={traits:{...neutral},ground:{grip:1,deep:0},start:3,seed:k+1},a=new Core(wasm,c,set),b=new Core(wasm,c,{...set,floor:floorsOf(c).map(r=>r.length?[0,0,0]:[])}),who=new Rider(c,skills[k%3?'near':'beginner'],k+1)
 while(!a.state[29]&&a.state[0]<120*c.limit*2){const x=who.ride(a.state);a.step(x,()=>{});b.step(x,()=>{})}
 assert.equal(a.version,30);if(a.state.every((v,i)=>Object.is(v,b.state[i])))same++;else changed++
}
assert.ok(same>=4,`${same} rides the same, ${changed} not`)
console.log(`OK ${fences} fences stand still, ${hooks} crossed poles come out of their hooks, ${rolled} ground lines roll, ${stopped} fillings stop a hoof; ${same} of ${same+changed} rides are bit for bit those over bare ground`)
