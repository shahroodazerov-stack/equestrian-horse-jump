// What goes through the green of a brush fence: a leg that comes over low leaves one record, one that
// clears the tips none, and a ride that is looked at again has the very same ones.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Brush,shoots} from '../../web/physics/brush'
import {trails} from '../../content/country'
import {groundAt} from '../../content/courses'
import {packAssists,stateSize} from '../../content/ride-events'
import {neutral} from '../../content/horse'
import {traitsOf} from '../../content/horses'
import {Rider,skills} from '../../tools/riding/players'
import {Run} from '../../web/run'
import {coreFile} from '../../web/riding-core'
const c=trails[0],i=c.g.findIndex(g=>g.k===5&&!g.alt),g=c.g[i],base=groundAt(c,...g.p)
// One foot goes straight across at 6 m/s, `over` metres above the measured height, the others far above it.
const pass=(over:number,off=0)=>{
 const b=new Brush(c),s=new Float32Array(stateSize);s[3]=Math.atan2(g.d[0],g.d[1]);s[4]=6;s[33]=base;s[17]=2
 for(let t=0;t<=80;t++){const on=-2+6*t/120;s[0]=t+1;s[19]=t/80;s[1]=g.p[0]+on*g.d[0]+off*g.d[1];s[2]=g.p[1]+on*g.d[1]-off*g.d[0]
  for(let k=0;k<4;k++)s[49+4*k]=g.h+(k===1?over:1);b.step(s)}
 return b.through
}
const [one,...more]=pass(-.10);assert.equal(more.length,0);assert.equal(one.limb,1);assert.equal(one.fence,i)
assert.ok(Math.abs(one.low-.10)<.01&&Math.abs(Math.hypot(one.vx,one.vv)-6)<.1&&one.from<=one.at&&one.at<=one.to)
assert.ok(Math.abs((one.to-one.from)/120*6-g.l-.1)<.12,'as long in it as the fence is deep')
assert.equal(pass(shoots-.05).length,1);assert.equal(pass(shoots+.05).length,0);assert.equal(pass(-.1,g.w/2+.5).length,0,'beside the flag')
// ---- A whole ride, and the same again ---------------------------------------------
const wasm=new WebAssembly.Module(readFileSync('public/'+coreFile(30))),set={version:30,mount:{...neutral,...traitsOf(0)}}
const run=new Run(wasm,c,0,packAssists(skills.good.help),0,3,undefined,set),man=new Rider(c,skills.good,1);let over=0
while(!run.finished&&run.s[0]<120*150)run.step(man.ride(run.s),e=>{if(e.type===4&&g.k===c.g[e.index].k)over++})
const seen=JSON.stringify(run.brush.through),met=new Set(run.brush.through.map(t=>t.fence)).size
assert.ok(over>=4&&met>=over-1,`${met} of ${over} brushes are met`)
const done=structuredClone(run.finish(6));done.c=c;const again=new Run(wasm,c,0,done.help,0,3,done);again.seek(run.s[0])
assert.equal(JSON.stringify(again.brush.through),seen,'another brush in the replay')
const last=run.brush.through.at(-1)!;again.seek(last.from-300);again.seek(run.s[0])
assert.equal(JSON.stringify(again.brush.through),seen,'another brush after a look back')
again.brush.back(last.from-1);assert.ok(again.brush.through.length&&again.brush.through.every(t=>t.to<last.from),'what was taken back is still there')
console.log(`OK ${run.brush.through.length} times through the green in ${over} brushes, ${met} met`)
