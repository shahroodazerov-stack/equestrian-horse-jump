// Riding 31: every dressage test is ridden to its end, by a rider who asks for the figures and
// by one who has only eyes, reins, legs, weight and hip, and the judge tells good aids from bad.
import assert from 'node:assert/strict'
import {aids,asks,keyed,module31,rideTest,tests,type Hand} from '../../tools/riding/dressage'
import {Core} from '../../web/ride/core'
import {ownShare} from '../../web/dressage'
import {scoreMark,test} from '../../content/tests'
import {dressage} from '../../content/courses'
import {empty,type Controls} from '../../web/sim'
import {packAssists,presets,St} from '../../content/ride-events'
import {newest} from '../../web/riding-core'
import {Run} from '../../web/run'
import {checked,fresh} from '../../web/vault'
const wasm=module31(),said:string[]=[]
const ridden=Object.fromEntries(tests.map(id=>[id,[asks(),aids()].map(h=>rideTest(wasm,id,h))]))
for(const id of tests){
 const [help,own]=ridden[id]
 for(const [who,r] of Object.entries({help,own})){
  assert.ok(r.done,`${id} ${who}: ridden to the end, came to ${r.lines.length}`)
  assert.ok(r.score>(who==='help'?66:70)&&r.score<96,`${id} ${who}: ${r.score.toFixed(1)} %`)
  // No figure is out of reach: one that is ridden well earns more than a bare pass.
  for(const kind of [1,2,3,4,5,7]){const of=r.lines.filter(l=>Math.abs(l.kind)===kind);if(of.length)assert.ok(Math.max(...of.map(l=>l.mark))>=5.5,`${id} ${who}: figure ${kind} at best ${Math.max(...of.map(l=>l.mark)).toFixed(1)}`)}
 }
 // The judge sees who rides. Without a fault the help is still clearly behind somebody who does it alone.
 const alone=[own,...[1,2,3].map(k=>rideTest(wasm,id,aids(.06,k*7919)))].reduce((q,r)=>q+r.score,0)/4
 assert.ok(alone>help.score+6,`${id}: own aids ${alone.toFixed(1)}, with all the help ${help.score.toFixed(1)}`)
 said.push(`${id} ${help.score.toFixed(0)}/${own.score.toFixed(0)}`)
}
for(const kind of [1,2,3,4,5,7]){const most=Math.max(...tests.flatMap(id=>ridden[id][1].lines.filter(l=>Math.abs(l.kind)===kind).map(l=>l.mark)));assert.ok(most>6,`own aids, figure ${kind}: ${most.toFixed(1)} is the best of all tests`)}
// Who hangs on the reins, or never takes the leg away, comes a good part of the way, and it shows in the marks.
const heavy=(f:(x:number[])=>void,k:number):Hand=>{const h=aids(.06,k*7919);return (s,j,m,x,c)=>{h(s,j,m,x,c);if(m.gait)f(x)}}
// One test goes this way or that by a stride, so each of them rides it eight times with small errors.
const rides=(f:(x:number[])=>void)=>[1,2,3,4,5,6,7,8].map(k=>rideTest(wasm,'gp',heavy(f,k))),mean=(q:{score:number}[])=>q.reduce((a,r)=>a+r.score,0)/q.length,own=mean(rides(()=>{}))
for(const [name,least,f] of [
 ['a hand that is always too firm',2.5,x=>{x[3]=Math.min(1,x[3]+.15)}],
 ['legs that never let go',20,x=>{x[8]=Math.max(x[8],.75);x[9]=Math.max(x[9],.75)}]
] as [string,number,(x:number[])=>void][]){const q=rides(f),score=mean(q);assert.ok(q.every(r=>r.lines.length>12)&&score<own-least,`${name}: ${score.toFixed(1)} against ${own.toFixed(1)}`);said.push(`${name} ${score.toFixed(0)}`)}
// The same aids are the same ride, and one that was put away goes on where it was.
{
 const a=rideTest(wasm,'event',aids()),b=ridden.event[1];assert.deepEqual(Array.from(a.state),Array.from(b.state),'the same ride twice')
 const c=dressage('event','event'),one=new Core(wasm,c,{start:2}),two=new Core(wasm,c,{start:2}),x=[.3,0,.1,.4,0,0,0,0,.5,.75]
 for(let i=0;i<1500;i++)one.step(x as any,()=>{})
 two.restore(one.snapshot());for(let i=0;i<1500;i++){one.step(x as any,()=>{});two.step(x as any,()=>{})}
 assert.deepEqual(Array.from(two.state),Array.from(one.state),'put away and taken out again')
 assert.ok(one.state[St.Length]>=0)
}
// Nobody trots on the spot. Whoever is ridden at the boards, straight or slanting, in every gait, turns
// away or comes to a stop, and what his feet do is what he does. In the corner he comes round.
{
 let worst=0,longest=0
 for(const [gait,leg] of [[1,0],[2,.45],[3,.7]])for(const yaw of [.4,.9,1.4,1.75,2.4,-.6,-1.5,-2.6])for(const steer of [0,.4,-.8]){
  const core=new Core(wasm,dressage('event','event'),{start:gait}),s=core.state,x=empty();while(x.length<10)x.push(0);x[6]=packAssists(presets.club,31)
  let u=s[1],v=s[2],turned=false,still=0
  for(let i=0;i<120*14;i++){
   const off=((yaw-s[3]+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI
   if(s[2]>14&&!turned)turned=Math.abs(off)<.06;x[0]=s[2]>14&&!turned?Math.max(-1,Math.min(1,2*off)):turned?steer:0
   x[8]=x[9]=leg;x[5]=0;core.step(x,()=>{})
   const slip=Math.hypot(s[4],s[39])-Math.hypot(s[1]-u,s[2]-v)*120;u=s[1];v=s[2]
   if(i>1&&slip>.4)still++;else still=0
   worst=Math.max(worst,i>1?slip:0);longest=Math.max(longest,still)
   assert.ok(Math.abs(s[1])<=10&&s[2]<=60&&(s[2]>=0||Math.abs(s[1])<=1.4),`inside the court: ${s[1]} ${s[2]}`)
  }
 }
 assert.ok(longest<24,`he slides along the boards for ${(longest/120).toFixed(2)} s at up to ${worst.toFixed(1)} m/s`);said.push(`slides ${(longest/120).toFixed(2)} s`)
}
// A canter pirouette takes its time: .88 s to a stride on real horses, a collected canter .6.
for(const [who,hand] of [['help',asks()],['own',aids()]] as const){
 let n=0,sum=0;const r=rideTest(wasm,'gp',(s,j,m,x,c)=>{hand(s,j,m,x,c);if(s[St.Round]>.75){n++;sum+=s[10]}})
 assert.ok(r.done&&n/sum>.75&&n/sum<.95,`${who}: a stride of the pirouette in ${(n/sum).toFixed(2)} s`);said.push(`pirouette ${(n/sum).toFixed(2)} s`)
}
// On a keyboard, in the game itself: he comes through the hardest of the tests, the save takes
// the ride, and it plays again to the same marks. Guided he rides by the keys of the figures.
{
 const c=dressage('gp','Grand Prix'),version=newest(1);assert.equal(version,31)
 for(const [name,hand,help] of [['keys',keyed(),presets.club],['guided',asks(),presets.guided]] as const){
  const run=new Run(wasm,c,0,packAssists(help,version),0,2,undefined,{version}),j=run.judge!
  while(!run.finished&&run.s[0]<120*600){const x=empty();while(x.length<10)x.push(0);hand(run.s,j,j.m,x,undefined as unknown as Core);x[6]=packAssists(help,version);run.step(x)}
  assert.ok(run.finished&&j.done&&j.score>68,`${name}: ${j.score.toFixed(1)} %, ${j.marks.length} marks`)
  run.finish()
  const kept=checked({...fresh(),rides:[JSON.parse(JSON.stringify(run.rec))]}).rides;assert.equal(kept.length,1,name+' is in the archive')
  const again=new Run(wasm,kept[0].c,0,kept[0].help,0,2,JSON.parse(JSON.stringify(kept[0])))
  let k=0,x=empty();while(again.s[0]<run.rec.ticks){if(kept[0].steps[k]?.tick===again.s[0]+1)x=kept[0].steps[k++].input;again.step([...x] as Controls)}
  assert.deepEqual(again.judge!.marks.map(m=>m.mark),j.marks.map(m=>m.mark),name+' plays again as it was');said.push(`${name} ${j.score.toFixed(0)}`)
 }
}
// A test that was ridden before the judge asked who rides keeps its marks: four has no seventh number.
{
 const m=test('gp',4)[3],six=[.95,.95,.95,.95,.95,.5],full=scoreMark(m,six,1),alone=scoreMark(m,[...six,1],1),helped=scoreMark(m,[...six,0],1)
 assert.deepEqual({...alone,metrics:six},full);assert.ok(Math.abs(helped.mark-.84*full.mark)<1e-6);assert.notEqual(helped.reason,full.reason)
 assert.deepEqual([presets.expert,presets.club,presets.guided].map(a=>+ownShare(packAssists(a,31)).toFixed(2)),[1,.8,0])
}
console.log('OK '+said.join(', '))
