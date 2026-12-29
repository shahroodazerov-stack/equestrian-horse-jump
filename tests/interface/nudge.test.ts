// The line about the leg: once in plain words, "That's it" after three good ones, and never again
// for a rider who uses his legs, however badly they fall. Ridden on the first evening with the bars off.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {neutral} from '../../content/horse'
import {packAssists,presets} from '../../content/ride-events'
import {firstNight,nightAids} from '../../web/interface/first-class'
import {forgotten,most,Nudge} from '../../web/interface/nudge'
import {Quiet} from '../../web/ride/cue'
import {coreFile,newest} from '../../web/riding-core'
import {Run} from '../../web/run'
const c=firstNight(),version=newest(0),wasm=new WebAssembly.Module(readFileSync(new URL('../../public/'+coreFile(version),import.meta.url))),aids={...presets.guided,...nightAids},help=packAssists(aids,version)
assert(!aids.takeOff,'On the first evening the leg is ridden for him, and this test asks nothing')
// `leg`: whether he gives one at this phase of the stride.
function ride(leg:(phase:number,t:number)=>boolean,seconds=45){
 const run=new Run(wasm,c,0,help,0,0,undefined,{version,mount:neutral}),quiet=new Quiet({leg:0,hand:0,turn:0}),nudge=new Nudge
 run.follow=true;let shown:string|undefined,asked=0,well=0,wished=0,over=0,before=''
 while(run.s[0]<120*seconds&&!run.finished){
  const s=run.s,g=c.g.indexOf(c.g[s[24]]),t=s[0]/120,ask=quiet.ask(c,s,g,aids,true),now=nudge.look(s,ask==='leg')
  if(ask==='leg'&&before!=='leg')wished++
  before=ask;if(now==='ask'&&shown!=='ask')asked++;if(now==='well'&&shown!=='well')well++
  if(now&&s[19]>=0)over++
  shown=now;const on=s[5]<3||leg(s[7]%1,t)?1:0
  for(let i=0;i<2;i++)run.step([1,0,0,0,0,0,help,0,on,on] as never)
 }
 return {asked,well,wished,over}
}
// Now and then a leg, beside the beat: that is the newcomer whom the old line told the same thing 23 times.
const seldom=ride((p,t)=>t%2.4<.7&&p>.15&&p<.25),good=ride((p,t)=>t%2.4<.7&&p>.5&&p<.6),never=ride(()=>false)
console.log('Now and then and beside the beat',seldom,'on the beat',good,'without a leg',never)
assert(seldom.wished>=8,'Nobody would have been told anything '+seldom.wished)
assert.equal(seldom.asked,1);assert.equal(seldom.well,0)
assert.equal(good.asked,1);assert.equal(good.well,1,'Nobody tells him that he has it')
// A fence takes the line away for a moment, and then it comes back once more.
assert(never.asked>1&&never.asked<=most+1,'Who has forgotten his legs is not told')
for(const r of [seldom,good,never])assert.equal(r.over,0,'A line about the leg in the air')
{// Between two of them there is time to do something about it.
 const n=new Nudge,s=new Float32Array(192);s[19]=-1;const at:number[]=[];let was=false
 for(let t=0;t<60;t+=.1){s[0]=t*120;const on=!!n.look(s,true);if(on&&!was)at.push(t);was=on}
 assert.equal(at.length,most);for(let i=1;i<at.length;i++)assert(at[i]-at[i-1]>forgotten-.05,at.join())
}
