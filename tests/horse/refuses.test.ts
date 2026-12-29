// He says no. The core does that in one tick: the gait he was asked for is gone, the fence is gone, and a good part of his speed.
// Nothing of a horse of half a ton, and nothing of the rider on him, may be somewhere else in that tick. 240 pictures a second, as in even.test.ts.
// A new riding rides these rounds another way, so every moment is looked for in the round and none is written down here.
import assert from 'node:assert/strict'
import {Happens} from '../../content/ride-events'
import {pictures,uneven} from '../../tools/shoot/even'
import {ridden} from '../../tools/shoot/scripted'
import type {Run} from '../../web/run'

// The two loose points at the poll show a turn of the head five times as large, and an ear is allowed to flick.
const body=/^(?!lever|head [LR])/
async function worst(run:Run,from:number,to:number,which=body){
 const p=await pictures(run,from-130,to);let most=0,said=''
 uneven(p).forEach((o,i)=>o.forEach((x,j)=>{if(p.when[i+4]>from&&x>most&&which.test(p.names[j])){most=x;said=`${p.names[j]} by ${x.toFixed(1)} mm at tick ${p.when[i+4]}`}}));return {most,said}
}
// Asked for a canter and still trotting, he lost a canter that he never had: a foreleg and the face of the rider jumped by three to five centimetres. Out of a slow canter
// a hind leg flicked, and one who stopped with a hind foot in the air had it up by forty centimetres in a sixteenth of a second.
let noes=0
for(const [seed,horse] of [[8,3],[63,4],[2,2]]){
 const run=ridden({rider:'stop',seed,horse}),no=run.rec.events.find(e=>e.type===Happens.Refusal&&!(e as {side?:number}).side);if(!no)continue
 noes++;const w=await worst(run,no.tick-6,no.tick+45);assert(w.most<14,`seed ${seed}, a no at tick ${no.tick}: ${w.said}`)
}
assert(noes>1,'hardly any of these horses says no any more: other seeds are needed')
// Round a turn he sees the fence from one stride away, and his rider sat back for it in the tick in which he did.
{
 const run=ridden({rider:'stop',seed:6,horse:1});let near=-1,late=0
 for(let t=200;t<Math.min(5000,run.rec.ticks-60)&&!late;t++){run.seek(t);const s=run.s;if(near<0&&s[20]>=0&&s[21]<2.5&&s[19]<0&&s[4]>5)late=t;near=s[20]}
 if(late){const w=await worst(run,late-3,late+4,/^r /);assert(w.most<8,`the rider, who sees the fence at tick ${late}: ${w.said}`)}
}
console.log(`${noes} refusals go through the horse and his rider, and nothing jumps`)
