// The training ring at home: which courses stand there, that nothing of it is in the
// way of a horse, that the poles are those the ride counts on, and that a free ride
// takes the fences in any order.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {backlot} from '../rig-canvas'
import {coursesAt,visit} from '../../content/circuit'
import {dressage,schooling,xc,type Course} from '../../content/courses'
import {homeRide,skills} from '../../content/exercises'
import {formerly,lessons,walkBefore} from '../../content/lessons'
import {duelRide,duels} from '../../content/home-duel'
import {hardest,lineRide} from '../../content/home-line'
import {asHome,atHome,freeId,freeRide,standing} from '../../content/home'
import {neutral} from '../../content/horse'
import {schoolmaster} from '../../content/horses'
import {packAssists,presets} from '../../content/ride-events'
import {polesAt} from '../../web/arena/fence-style'
import {loadSkies} from '../../web/sky-atlas'
import {Run} from '../../web/run'
import {empty} from '../../web/sim'
await Promise.all([backlot(),loadSkies()])
const {venue}=await import('../../web/venue'),{things}=await import('../../web/home/gear'),{standsAt}=await import('../../web/home/people'),{yard,lookOut}=await import('../../web/home/light')

// --- who stands here
const duel=Array.from({length:duels},(_,i)=>[false,true].map(turned=>duelRide(i,turned,120))).flat()
const ways=[0,1,5].flatMap(site=>{const c=visit(coursesAt(site)[0],site,0,false),q=hardest(c),r=q&&lineRide(site,coursesAt(site)[0].id,q,120);return r?[r]:[]})
assert.ok(ways.length>1)
const training=[...lessons,...formerly,walkBefore,...skills.map(k=>homeRide(k,110)),...duel,...ways,freeRide()]
for(const c of training)assert.ok(atHome(c),c.id+' is ridden for training')
for(const c of [visit(coursesAt(0)[0],0,0,false),visit(schooling,3,0,true),dressage('test','Halt at X'),xc,...coursesAt(0).filter(c=>c.id!==schooling.id),{...schooling,night:true} as Course])assert.ok(!atHome(c),c.id+' has a place of its own')
// The course of the ride is never touched, and the copy has the same line and the same fences.
for(const c of training){const q=asHome(c);assert.ok(q.circuit?.sand&&q.home);assert.equal(q.g,c.g);assert.equal(q.route,c.route);assert.equal(asHome(q),q);if(c.id!==freeId)assert.ok(!c.circuit&&!c.home)}
console.log(training.length+' courses stand at home')

// --- nothing is in the way: every line passes what lies about, and the trainer
const near=(c:Course,x:number,z:number)=>Math.min(...c.route.slice(1).map((b,i)=>{const a=c.route[i],dx=b[0]-a[0],dz=a[1]-b[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z+a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-t*dx,z+a[1]-t*dz)}))
for(const c of training){
 for(const t of things)assert.ok(near(c,t.x,t.z)>t.r+1.2,c.id+' comes within '+near(c,t.x,t.z).toFixed(1)+' m of what lies at '+t.x+', '+t.z+' ('+t.r+' m)')
 const at=standsAt(c);assert.ok(near(c,at.x,at.z)>=4.2,c.id+': the trainer stands '+near(c,at.x,at.z).toFixed(1)+' m from the line');assert.ok(Math.abs(at.x)<44&&Math.abs(at.z)<59)
}

// --- the place itself, from the first lesson to the free ride, in May and on a wet day in January
for(const [low,rich,january] of [[true,false,false],[false,true,false],[true,false,true],[false,true,true]] as const){
 yard.read=january?()=>({at:9,wet:.6,week:3,seed:4,horses:[]}):undefined;lookOut()
 const sc=new T.Scene(),land=venue(sc,lessons[0],low,rich);sc.updateMatrixWorld(true)
 let triangles=0,meshes=0
 sc.traverse(o=>{
  if(!(o instanceof T.Mesh))return
  const g=o.geometry as T.InstancedBufferGeometry;meshes++
  for(const [name,a] of Object.entries(g.attributes))for(let i=0;i<a.array.length;i+=Math.max(1,Math.floor(a.array.length/4000)))assert.ok(Number.isFinite(a.array[i]),(o.name||o.type)+': '+name+' is no number')
  if(!g.isInstancedBufferGeometry)triangles+=(g.index?.count??g.attributes.position.count)/3*(o instanceof T.InstancedMesh?o.count:1)
 })
 assert.ok(triangles<(low?420000:1.1e6),'The ring at home has '+Math.round(triangles)+' triangles')
 for(const name of ['Grandstand frame','Show village','Scoreboard','Flower border'])assert.ok(!sc.getObjectByName(name),name+' has nothing to do at home')
 for(const name of ['Rail of the ring','Gear at the ring','Barn and yard','Gate at home','Competition surface','Puddle at the gate'])assert.ok(sc.getObjectByName(name),name+' is missing')
 assert.equal(!!sc.getObjectByName('Bare oaks'),january,'The oaks are '+(january?'green in January':'bare in May'))
 if(january){assert.ok(land.stale()===false);console.log(`${low?'Low':'Full'} detail in January: ${Math.round(triangles/1000)} thousand triangles in ${meshes} meshes`);continue}
 // The poles are as many and as high as the physics thinks. The fence that goes up at home has
 // two more under the sand, and cups that move with them.
 for(const c of training){
  if(c.g.some(g=>g.k===2))continue
  assert.ok(land.change(c),c.id+' builds a new ring')
  const fences=sc.children.filter(o=>o.userData.fence),real=c.g.filter(g=>g.k===1)
  for(const {g} of standing(c).filter(q=>q.g.k===1)){
   const o=fences.find(f=>Math.abs(f.position.x-g.p[0])<1e-3&&Math.abs(f.position.z+g.p[1])<1e-3)!,rails=o.children.filter(p=>p.userData.level>0),want=polesAt(c,g),levels=rails.map(p=>+p.userData.level.toFixed(3)),front=g.h-(g.l?.11:0)
   const fits=(top:number,n:number)=>Array.from({length:n},(_,b)=>+(top-b*.305).toFixed(3)).filter(y=>y>=.06)
   assert.deepEqual(levels,[...fits(front,want.front),...(g.l?fits(g.h,want.back):[])],c.id+' fence '+g.num)
  }
  assert.ok(real.length>0)
 }
 assert.ok(!land.change(visit(schooling,0,0,false)),'A show is ridden somewhere else')
 console.log(`${low?'Low':'Full'} detail: ${Math.round(triangles/1000)} thousand triangles in ${meshes} meshes`)
}
yard.read=undefined;lookOut()

// --- the free ride: through the gate, and then any fence in any order, again and again
const wasm=new WebAssembly.Module(readFileSync('public/ride25.wasm')),help=packAssists(presets.guided),free=freeRide()
const run=new Run(wasm,free,0,help,0,0,undefined,{version:25,mount:{...neutral,...schoolmaster}}),s=run.s
assert.ok(free.g.length<=64)
let jumped:number[]=[],wrong=0
const ends=new Set<number>()
const angle=(x:number)=>Math.atan2(Math.sin(x),Math.cos(x))
// He rides to a point well in front of the fence and from there down the middle of its line.
function ride({p,d}:{p:readonly number[],d:readonly number[]},n:number){
 const before=jumped.length;let straight=false
 for(let t=0;t<120*60&&!run.finished&&jumped.length===before;t++){
  const far=(s[1]-p[0])*d[0]+(s[2]-p[1])*d[1],off=Math.abs((s[1]-p[0])*d[1]-(s[2]-p[1])*d[0]),reach=Math.max(3,s[4]*.9)
  if(Math.hypot(s[1]-p[0]+d[0]*24,s[2]-p[1]+d[1]*24)<5)straight=true
  if(straight&&(far>1||off>6))straight=false
  const at=straight?far+reach:-24,yaw=Math.atan2(p[0]+d[0]*at-s[1],p[1]+d[1]*at-s[2])
  const m=empty();m[6]=help;m[1]=.25;if(s[5]<3&&t%60===4)m[5]=1
  m[0]=Math.max(-1,Math.min(1,2*Math.sin(angle(yaw-s[3]))/reach*s[4]/Math.min(1.21,5.95/Math.max(1,s[4]))))
  if(Math.abs(angle(yaw-s[3]))>Math.PI/2)m[0]=Math.sign(angle(yaw-s[3]))
  // A point inside his smallest circle is not reached by turning. He rides on first.
  if(!straight&&Math.hypot(p[0]-d[0]*24-s[1],p[1]-d[1]*24-s[2])<13&&Math.abs(angle(yaw-s[3]))>.6)m[0]=0
  run.step(m,q=>{if(q.type===4)jumped.push(q.index);if(q.type===15)wrong++;ends.add(q.type)})
 }
}
const some=standing(free).filter(q=>q.g.k===1&&q.g.h>.5),order=[1,0,2,1]
console.log(some.map(q=>q.i+' '+q.g.p),'start',s[1].toFixed(1),s[2].toFixed(1))
for(const n of order)ride(some[n].g,n)
assert.equal(wrong,0);assert.ok(!run.finished,'The ride has ended by itself');assert.deepEqual(jumped,order.map(n=>some[n].i))
assert.ok(!ends.has(9)&&!ends.has(16),'The finish is out of reach');assert.equal(s[28],0,'He has refused')
console.log('Fences '+jumped.join(', ')+' jumped, none in a wrong order')
