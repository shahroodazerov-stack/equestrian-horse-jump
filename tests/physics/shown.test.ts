// From 36 on the ride has the fences of the engine in it, and the page draws what it is shown of them. What the ride
// calls down lies on the ground, what it leaves up stands, and a replay that jumps about shows the same poles. Taken up
// again in the middle of a fall, a pole falls on from where it was.
import {backlot} from '../rig-canvas'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {raised} from '../../content/classes'
import {coursesAt,stops,visit} from '../../content/circuit'
import {packAssists} from '../../content/ride-events'
import {Rider,skills} from '../../tools/riding/players'
import {Met} from '../../web/physics/world'
import {setWorld} from '../../web/physics/module'
import {Run} from '../../web/run'
await backlot()
setWorld(new WebAssembly.Module(readFileSync('public/world.wasm')))
const version=36,wasm=new WebAssembly.Module(readFileSync(process.env.RIDE??`public/ride${version}.wasm`))
let down=0,up=0,rocked=0,sounds=0,jumps=0,longest=0;const tilts:number[]=[],snaps:number[]=[]
for(const [k,site] of [0,3,4,5,9,12,17,21,1,24].entries()){
 const c=visit(raised(coursesAt(site)[k%3],k%2?145:160),site,0,stops[site].sand),who=k%2?skills.keyboard:skills.beginner
 const run=new Run(wasm,c,0,packAssists(who.help),0,3,undefined,{version}),rider=new Rider(c,who,k+1),seen=new Set<number>()
 while(!run.finished&&run.s[0]<120*c.limit*1.8){run.step(rider.ride(run.s));const s=run.s;if(s[19]>=0)c.g.forEach((g,i)=>{if(g.k===1&&Math.hypot(s[1]-g.p[0],s[2]-g.p[1])<1.5)seen.add(i)})}
 run.finish();const s=run.s.slice(),end=s[0],where=(i:number)=>`${stops[site].city}, fence ${i}`
 snaps.push(...run.snaps.map(q=>(q.state as Uint8Array).length))
 for(const i of seen){
  const plan=run.rails.poles(i),sign=s[64+i];if(sign&&end-Math.abs(sign)<150)continue
  const top=(e:number)=>e===0||!!plan[e].plane&&!plan[e-1].plane,low=plan.some((r,e)=>top(e)&&!r.loose&&run.rails.fallen(i,e,end))
  if(!run.rec.events.some(e=>e.type===8&&e.index===i))assert.equal(low,!!sign,`${where(i)}: the ride says ${sign?'down':'up'}, the pole is ${low?'down':'up'}`)
  if(!sign){up++;if(plan.some((_,e)=>run.rails.at(i,e,end)))rocked++;continue}
  down++
  const m=run.rails.get(sign);assert.ok(m,where(i)+': its fall is told');sounds+=m.sounds.length;for(const q of m.sounds)assert.ok(q.age>=0&&q.age<900&&q.speed<14&&Number.isFinite(q.across+q.advance),where(i)+JSON.stringify(m.sounds));longest=Math.max(longest,m.duration)
  // A pole may roll in its cups for a while before it goes over the rim.
  assert.ok([...Array(120)].some((_,d)=>run.rails.knocks(i,Math.abs(sign)-d).some(q=>q.with>=Met.leg)),where(i)+': something pushed it')
  // No pole leaps from one tick to the next, turns inside out or sinks into the ground.
  const e=plan.findIndex((_,e)=>run.rails.fallen(i,e,end));if(e<0)continue
  let was=run.rails.at(i,e,Math.abs(sign)-1),most=0
  for(let t=Math.abs(sign);t<Math.min(end,Math.abs(sign)+500);t++){
   const p=run.rails.at(i,e,t);if(!p)continue
   if(was){const far=Math.hypot(p.x-was.x,p.y-was.y,p.z-was.z);assert.ok(far<.12,`${where(i)}: a leap of ${far.toFixed(2)} m`)}
   assert.ok(p.y>-.02,`${where(i)}: ${p.y.toFixed(3)} m under the ground`);const [x,y,z,w]=p.q;if(t<Math.abs(sign)+90)most=Math.max(most,Math.abs(Math.asin(Math.max(-1,Math.min(1,2*(x*y+w*z))))*57.3));was=p
  }
  tilts.push(most)
 }
 // Back and forth, and once more from the beginning: the same poles.
 const told=[...seen].filter(i=>s[64+i]),shows=(r:Run,t:number)=>told.flatMap(i=>r.rails.poles(i).map((_,e)=>{const p=r.rails.at(i,e,t);return p&&[p.x,p.y,p.z,...p.q]}))
 const again=new Run(wasm,run.rec.c,0,run.rec.help,0,3,structuredClone(run.rec))
 while(again.s[0]<end)again.step([] as never)
 assert.ok(again.s.every((x,i)=>Object.is(x,s[i])),stops[site].city+': the replay is the ride')
 for(const i of told.slice(0,3)){
  const at=Math.abs(s[64+i])+[7,25,60][k%3];if(at>=end)continue
  assert.deepEqual(shows(again,at),shows(run,at));const kept=again.rails.kept
  again.seek(at);assert.equal(again.rails.kept,kept,'nothing is told twice');assert.deepEqual(shows(again,at),shows(run,at))
  // From here he goes another way: the rest is forgotten, and with the same aids it comes back the same.
  again.rails.back(at);assert.ok(again.rails.kept<=kept)
  while(again.s[0]<Math.min(end,at+500))again.step([] as never)
  const pole=run.rails.poles(i).map((_,e)=>e),last=again.s[0],spot=(r:Run)=>pole.map(e=>{const p=r.rails.at(i,e,last);return p&&[p.x,p.y,p.z]})
  assert.deepEqual(spot(again),spot(run),where(i)+': it falls on');jumps++
  while(again.s[0]<end)again.step([] as never)
 }
}
tilts.sort((a,b)=>a-b);snaps.sort((a,b)=>a-b)
console.log({down,up,rocked,sounds,jumps,longest,'tilt of half of them':tilts[tilts.length>>1],'of a fifth':tilts[Math.floor(.8*tilts.length)],'snapshot, kB':[snaps[snaps.length>>1],snaps[Math.floor(.9*snaps.length)],snaps.at(-1)!].map(b=>+(b/1024).toFixed(1))})
assert.ok(down>10&&up>40&&rocked>2&&jumps>5&&sounds>=down)
