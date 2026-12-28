// Poles with weight: they rest, fall, lie still, and tell every replay the same.
import {strict as assert} from 'node:assert'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,readFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {schooling} from '../../content/courses'
import {coursesAt} from '../../content/circuit'
import {raised} from '../../content/classes'
import {neutral} from '../../content/horse'
import {polesAt} from '../../web/arena/fence-style'
import {Impacts} from '../../web/impacts'
import {setWorld} from '../../web/physics/module'
import {Met,World} from '../../web/physics/world'
import {planOf} from '../../web/physics/plan'
import {Rails} from '../../web/rail-motion'
import {Core} from '../../web/ride/core'
import {Run} from '../../web/run'
import {empty} from '../../web/sim'
import {Rider,skills} from '../../tools/riding/players'

// The last ride whose poles were counted beside the physics and not by it.
const last=new WebAssembly.Module(readFileSync('public/ride25.wasm'))
const module=new WebAssembly.Module(readFileSync('public/world.wasm')),world=new World(module)
const heads=(p:Float32Array,e:number,half:number)=>{
 // Height of both ends of a pole: the first column of its turn.
 const [,y,,qx,qy,qz,qw]=p.subarray(7*e,7*e+7),up=2*(qx*qy+qw*qz);return [y+half*up,y-half*up]
}

// 1. Every fence of the first ten places stands by itself, without a wobble.
const kinds=new Set<string>()
for(let site=0;site<10;site++)for(const c of coursesAt(site))for(const g of c.g){
 if(g.k!==1)continue
 const p=planOf(c,g),key=JSON.stringify(p);if(kinds.has(key))continue
 kinds.add(key);assert.ok(p.rails.length>0&&p.rails.length<=8)
 world.set(0,p);world.hold(0,false)
 p.rails.forEach((_,e)=>world.open(0,e,0)) // awake, with every cup in place
 for(let t=0;t<120;t++)world.step(0)
 const q=world.pose(0,p.rails.length)
 p.rails.forEach((r,e)=>{assert.equal(world.resting(0,e),2,key);assert.ok(Math.hypot(q[7*e],q[7*e+1]-r.y,q[7*e+2]-r.z)<.002,`pole ${e} creeps: ${key}`)})
}

// 2. Blows. A hard one brings the pole down, a brush does not. It never sinks into the
// ground, gains nothing from nowhere, and comes to rest.
const g={...schooling.g[1],h:1.4,l:0,w:3.6},c={...schooling,g:[g]},plan=planOf(c,g,{front:3,back:0,room:0})
function blow(deep:number,x:number,speed:number,held=false,sand=false){
 const p=sand?{...plan,...planOf({...c,circuit:{site:1,mount:0,sand:true}},g,{front:3,back:0,room:0})}:plan
 world.set(0,p);world.hold(0,held);let deepest=0,before=Infinity,awake=true,t=-20,loud=0,rose=0
 for(;t<900&&(awake||t<60);t++){
  if(t<40)world.leg(0,1,[x,g.h+.046-deep,speed*t/120],[0,.6,.8],2.6);else world.noLeg(0,1)
  awake=world.step(0);const q=world.pose(0,3)
  loud+=world.knocks(0).filter(k=>k.with===Met.ground).length
  p.rails.forEach((r,e)=>{for(const y of heads(q,e,r.half))deepest=Math.max(deepest,.051-y)})
  // Height alone can only fall once it has begun to: a bounce stays below the last top.
  if(t>60){const y=q[1];if(y>before)rose+=y-before;before=y}
 }
 const q=world.pose(0,3)
 return {rest:[0,1,2].map(e=>world.resting(0,e)),deepest,ticks:t,loud,rose,x:q[0],y:q[1],z:q[2],pose:q}
}
const mirror:number[][]=[]
for(const x of [0,.8,-1.5])for(const speed of [5,7.5]){
 const hard=blow(.15,x,speed),brush=blow(.002,x,speed),held=blow(.15,x,speed,true)
 assert.equal(hard.rest[0],0,'a leg 15 cm too low takes the pole with it');assert.ok(hard.y<.12&&hard.z>.1&&hard.z<6,JSON.stringify(hard))
 assert.deepEqual(brush.rest,[2,2,2],'a brush leaves it');assert.deepEqual(held.rest,[2,2,2],'a rail that was not called down stays')
 for(const b of [hard,brush,held]){assert.ok(b.deepest<.012,'into the ground by '+b.deepest);assert.ok(b.ticks<900,'never still');assert.ok(b.rose<.35)}
 assert.ok(hard.loud>=1)
 // Left and right are the same to it.
 const other=blow(.15,-x,speed);mirror.push([hard.x,hard.z,other.x,other.z]);assert.ok(Math.abs(other.z-hard.z)<.4&&Math.abs(other.x+hard.x)<.4,`${hard.x} ${hard.z}, ${other.x} ${other.z}`)
}
assert.ok(blow(.1,0,7,false,true).z<=blow(.1,0,7).z+.05,'sand holds a pole at least as well as turf')
assert.deepEqual(blow(.06,.4,6).pose,blow(.06,.4,6).pose)

// A plank under the poles falls as a board and lies flat, and its loss leaves the poles
// alone. The wings rock on the side of the blow, the more the nearer, and stand again.
{
 const hung=[{y:.72,height:.22,thick:.025,mass:12}],p=planOf(c,g,{front:2,back:0,room:0,hung}),go=(deep:number,x:number,speed:number)=>{
  world.set(2,p);world.hold(2,false);const most=[0,0];let awake=true,t=-20
  for(;t<900&&(awake||t<60);t++){if(t<40)world.leg(2,1,[x,g.h+.046-deep,speed*t/120],[0,.6,.8],2.6);else world.noLeg(2,1);awake=world.step(2);world.wings(2).slice(0,2).forEach((a,k)=>most[k]=Math.max(most[k],Math.abs(a)))}
  return {most,t,rest:world.wings(2),pose:world.pose(2,3)}
 }
 const low=go(.68,0,6),y=[1,8,15].map(k=>low.pose[k])
 assert.ok(Math.abs(y[0]-1.4)<.005&&Math.abs(y[1]-1.095)<.005&&y[2]<.03&&y[2]>.005,`the board lies flat, the poles stay: ${y}`)
 const near=go(.12,1,7),mid=go(.3,0,7);assert.ok(near.most[1]>.03&&near.most[1]<.12&&near.most[0]<.01,`${near.most}`);assert.ok(Math.abs(mid.most[0]-mid.most[1])<.004&&mid.most[0]>.005,`${mid.most}`)
 for(const r of [low,near,mid]){assert.deepEqual([...r.rest],[0,0,0,0]);assert.ok(r.t<600)}
}

// 3. The same bits from another compiler on this computer.
const dir=mkdtempSync(join(tmpdir(),'world-'))
try{
 const program=`#include "${process.cwd()}/sim/world/fence.h"
#include <cstdio>
int main(){fence::Plan p={};p.rails=2;p.width=3.6f;p.rail[0]={1.4f,0,1.881f,14.5f,.02f,0,0,0,0};p.rail[1]={1.095f,-.045f,1.881f,14.5f,.02f,0,0,0,0};p.top=1.84f;p.bounce=.24f;p.rub=.5f;p.roll=.009f;
static fence::Fence f;fence::set(f,p);f.held=0;for(int t=-20;t<300;t++){if(t<40)fence::leg(f,1,{.5f,1.346f,7.f*t/120},{0,.6f,.8f},2.6f);else fence::noLeg(f,1);fence::step(f);}
for(int e=0;e<2;e++){float v[7]={f.rail[e].p.x,f.rail[e].p.y,f.rail[e].p.z,f.rail[e].q.x,f.rail[e].q.y,f.rail[e].q.z,f.rail[e].q.w};for(float x:v)printf("%.9g ",x);}}`
 execFileSync('g++',['-std=c++17','-O2','-ffp-contract=off','-x','c++','-','-o',join(dir,'a')],{input:program,stdio:['pipe','ignore','inherit']})
 const native=execFileSync(join(dir,'a')).toString().trim().split(' ').map(x=>Math.fround(+x))
 const rail=(y:number,z:number)=>({y,z,half:1.881,mass:14.5,cup:.02,plane:0 as const})
 world.set(1,{rails:[rail(1.4,0),rail(1.095,-.045)],width:3.6,top:1.84,wall:0,wallZ:0,wallDeep:0,depth:0,bounce:.24,rub:.5,roll:.009});world.hold(1,false)
 for(let t=-20;t<300;t++){if(t<40)world.leg(1,1,[.5,1.346,Math.fround(Math.fround(7*t)/120)],[0,.6,.8],2.6);else world.noLeg(1,1);world.step(1)}
 assert.deepEqual([...world.pose(1,2)],native)
}finally{rmSync(dir,{recursive:true})}

// 4. An old ride, revision by revision the same as without all this, and its poles are
// the same in whatever order the replay asks.
const old=new WebAssembly.Module(readFileSync('public/ride.wasm')),data=JSON.parse(readFileSync('tests/traces/contact.json','utf8'));data.c=schooling
const ride=()=>new Run(old,schooling,0,data.help,0,0,structuredClone(data))
setWorld(undefined);const plain=ride();while(!plain.finished&&plain.s[0]<data.ticks)plain.step(empty())
setWorld(module);const run=ride(),audio=new Impacts()
while(!run.finished&&run.s[0]<data.ticks){run.step(empty(),e=>audio.event(e,schooling,run.s));audio.step(schooling,run.s,run.rails)}
assert.ok(run.s.every((x,i)=>Object.is(x,plain.s[i])),'the ride itself must not notice')
const down=run.s[66];assert.equal(down,1271)
const ends=run.rails.poles(2).map((_,k)=>run.rails.at(2,k,run.s[0]))
assert.ok(ends[polesAt(schooling,schooling.g[2]).front]!.y<.4&&run.rails.fallen(2,polesAt(schooling,schooling.g[2]).front,run.s[0]))
assert.deepEqual(audio.hits.filter(h=>h.kind==='pole').map(h=>h.tick),run.rails.get(down)!.sounds.map(t=>down+t.age))
const seen=(r:Run,t:number)=>r.rails.poles(2).map((_,k)=>r.rails.at(2,k,t))
for(const delta of [103,0,20,-30,32,70,240,12,1]){
 run.seek(down+delta);assert.equal(run.s[66],delta<0?0:down)
 const copy=ride();copy.seek(down+delta)
 for(const part of [-1,-.4,-.7])assert.deepEqual(seen(copy,down+delta+part),seen(run,down+delta+part))
 if(delta<0)assert.ok(seen(run,down+delta).every(p=>!p),'before the blow it stands as it was built')
}

// Taken up again in the middle of the fall: what came after is gone, what was before
// stands, and the pole falls on from where it was and comes to lie.
{
 const r=ride();while(r.s[0]<down+300)r.step(empty())
 const at=down+20,past=()=>[-30,0,10,20].map(d=>seen(r,down+d).map(p=>p&&[p.x,p.y,p.z,...p.q])),before=past(),all=r.rails.kept
 r.rails.back(at)
 assert.ok(r.rails.kept<all);assert.deepEqual(past(),before)
 assert.deepEqual(seen(r,at+200).map(p=>p&&[p.x,p.y,p.z]),seen(r,at).map(p=>p&&[p.x,p.y,p.z]),'the future is still there')
 const s=r.s.slice();for(let t=at+1;t<at+400;t++){s[0]=t;r.rails.step(s)}
 const front=polesAt(schooling,schooling.g[2]).front;assert.ok(r.rails.fallen(2,front,at+399))
 assert.ok(r.rails.at(2,front,at+399)!.y<.4)
}

// 5. On version 25, for the poles of 26 see over.test.ts: what the ride calls down lies on the ground, what it only
// calls touched is back in both cups.
let fell=0,touched=0
for(const seed of [1,2,3]){
 const c=raised(coursesAt(seed)[seed],140),sim=new Core(last,c,{traits:{...neutral},ground:{grip:1,deep:0},start:3,seed}),s=sim.state,who=new Rider(c,skills.pace,seed),rails=new Rails(c),rubbed=new Set<number>()
 while(!s[29]&&s[0]<120*c.limit*2){sim.step(who.ride(s),e=>{if(e.type===5)rubbed.add(e.index)});rails.step(s)}
 for(const i of rubbed){
  const all=rails.poles(i),at=s[64+i];if(Math.abs(at)>s[0]-200||c.g[i].k!==1)continue
  if(at){const k=all.findIndex(r=>r.plane===(at>0?1:0));fell++;assert.ok(rails.fallen(i,k,s[0]),`fence ${i}: called down and still up`)}
  else all.forEach((r,k)=>{const p=rails.at(i,k,s[0]);touched++;if(p)assert.ok(Math.hypot(p.x,p.y-r.y,p.z-r.z)<.02,`fence ${i} rail ${k}: only touched and not back in its cups`)})
 }
}
if(process.env.SAY)console.log(mirror)
assert.ok(fell>5&&touched>0)
console.log({fences:kinds.size,fell,touched})
