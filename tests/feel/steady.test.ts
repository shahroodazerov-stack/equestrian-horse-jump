// The quiet hand in the help for the turn: it takes weaving away, never turns for anybody, and
// lets go of who rides a way of his own.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Steady,steady} from '../../web/ride/steady'
import {Run} from '../../web/run'
import {steer,presetAids,setAids} from '../../web/interface/aids'
import {defaults} from '../../web/controls'
import {coursesAt} from '../../content/circuit'
import {trails} from '../../content/country'
import {presets,packAssists} from '../../content/ride-events'
import {empty,followLine} from '../../web/sim'
const h=new Steady()
assert.equal(h.hand(.5,.5,0),.5)
assert.ok(Math.abs(h.hand(.3,.7,0)-.5)<1e-9,'Half of what he is beside it')
assert.equal(h.hand(0,.8,0),0,'Who does not turn is not turned');assert.equal(h.hand(-.5,.8,0),-.5)
assert.ok(h.hand(.2,0,0)<.2&&h.hand(-.2,0,0)>-.2,'On a straight it takes the weaving')
assert.equal(h.hand(.3,.7,steady.far),.3,'Far from the line he is on his own')
// Half a second of plainly another way, and it is his.
{h.clear();let own=0;for(let i=0;i<120;i++){const out=h.hand(1,.1,0);if(!own&&out===1)own=i};assert.ok(own>30&&own<90,`${own}`)
 for(let i=0;i<300;i++)h.hand(.1,.1,0);assert.ok(h.hand(.3,.7,0)>.3,'And it comes back')}
// In a ride: the same shaky hand stays nearer to the line, what is written down rides the same again, and without the help nothing is touched.
const wasm=new WebAssembly.Module(readFileSync(new URL('../../public/ride26.wasm',import.meta.url))),course=coursesAt(5)[0]!
const ride=(set:'club'|'expert',c0=course,seconds=14,along=false)=>{
 const cfg={...defaults};setAids(cfg,{...presetAids[set]})
 const run=new Run(wasm,c0,0,packAssists({...presets.club,turn:set==='club'} as never,26),0,0,undefined,{version:26} as never);steer(run,cfg)
 let off=0,n=0,given=0;const s=run.s
 for(let t=0;t<120*seconds&&!run.finished;t++){const c=empty();while(c.length<10)c.push(0)
  if(s[5]!<3&&t%30<2)c[5]=1
  const beat=s[7]!>.48&&s[7]!<.72;c[8]=c[9]=beat?.7:0
  c[0]=Math.round(Math.max(-1,Math.min(1,.7*Math.sin(t/40)+(along?followLine(s as never,run.path,run.j):0)))*64)/64;const mine=c[0]
  run.step(c);if(c[0]!==mine)given++;const p=run.path[run.j]!;off+=Math.hypot(p[0]-s[1]!,p[1]-s[2]!);n++}
 return {run,off:off/n,given}}
const helped=ride('club'),alone=ride('expert')
assert.equal(alone.given,0);assert.ok(helped.given>100)
// Across the country a shake on the line costs the gallop, so the hand is there as well.
// In the Alban hills this hand gets past the first fence.
const country=ride('club',trails[5]!,20,true),wild=ride('expert',trails[5]!,20,true);assert.equal(wild.given,0);assert.ok(country.given>900&&country.off<wild.off,`${country.given} ${country.off} ${wild.off}`)
// There it takes less, so that there is something left to learn.
assert.ok(steady.land<steady.share&&Math.abs(new Steady().hand(.3,.7,0,steady.land)-.44)<1e-9)
const again=new Run(wasm,course,0,helped.run.rec.help,0,0,{...helped.run.rec,ticks:helped.run.s[0]!,result:undefined} as never,{version:26} as never)
while(again.s[0]!<helped.run.s[0]!)again.step(empty())
assert.deepEqual([...again.s.slice(0,8)],[...helped.run.s.slice(0,8)],'Ridden again it is the same ride')
console.log(`Beside the line ${helped.off.toFixed(2)} m with the quiet hand and ${alone.off.toFixed(2)} m without`)
