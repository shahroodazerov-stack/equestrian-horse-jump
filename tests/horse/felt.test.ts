// What a rider has of the horse in a real round (web/horse/felt.ts): over a stride his legs bear his weight, at a fence his hind legs push him off
// with a multiple of it, in the air the saddle falls away, and he comes down on a foreleg. A ride looked at again feels the same.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Happens as H} from '../../content/ride-events'
import {Engine} from '../../web/engine/engine'
import {Felt} from '../../web/horse/felt'
import {Landed} from '../../web/horse/landed'
import {empty} from '../../web/sim'
import {ridden} from '../../tools/shoot/scripted'
const e=new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm')))
const run=ridden({rider:'good',ring:1,seed:2,version:37} as Parameters<typeof ridden>[0]);run.seek(0);run.snaps.length=1;run.landed=new Landed(e);const felt=run.felt=new Felt(e)
const total=()=>[0,1,2,3].reduce((n,k)=>n+felt.leg(k),0),ends=Math.min(6000,run.rec.ticks)
let mean=0,seat=0,n=0,took=0,rein=0;const push:number[]=[],hangs:number[]=[],fore:number[]=[],back:number[]=[];let flying=false,since=99,kept=''
while(run.s[0]<ends){
 const before=performance.now();run.step(empty());took+=performance.now()-before;const s=run.s,over=s[19]>=0
 if(over&&!flying)push.push(0),hangs.push(9);if(!over&&flying)since=0,fore.push(0),back.push(0);flying=over;since++
 const i=push.length-1;if(over)push[i]=Math.max(push[i],felt.push),hangs[i]=Math.min(hangs[i],felt.seat)
 else if(since<24&&fore.length)fore[fore.length-1]=Math.max(fore[fore.length-1],felt.leg(1),felt.leg(3)),back[back.length-1]=Math.max(back[back.length-1],felt.leg(0),felt.leg(2))
 if(!over&&since>150&&s[6]===3){mean+=total();seat+=felt.seat;rein+=felt.left;n++}
 assert.ok([0,1,2,3].every(k=>felt.leg(k)>=0&&felt.leg(k)<5)&&felt.seat>=0&&felt.seat<=5&&Math.abs(felt.surge)<30&&Math.abs(felt.nods)<9,`nothing that a horse does, at tick ${s[0]}`)
 if(s[0]===4000)kept=[felt.leg(0),felt.leg(1),felt.seat,felt.surge].map(v=>v.toFixed(2)).join()
}
const least=(a:number[])=>Math.min(...a),most=(a:number[])=>Math.max(...a)
console.log(`felt: ${(mean/n).toFixed(2)} of his weight on his legs and ${(seat/n).toFixed(2)} in the saddle in the canter, ${(rein/n).toFixed(0)} N in a rein; at ${push.length} fences ${least(push).toFixed(1)} to ${most(push).toFixed(1)} behind as he leaves, ${most(hangs).toFixed(2)} in the saddle in the air, ${least(fore).toFixed(1)} to ${most(fore).toFixed(1)} on a foreleg as he lands`)
assert.ok(push.length>=5&&run.rec.events.some(e=>e.type===H.Landing),'no fence')
assert.ok(Math.abs(mean/n-1)<.15&&Math.abs(seat/n-1)<.1,'his legs do not bear his weight')
assert.ok(least(push)>1.8&&most(push)<5,'no push at the fence');assert.ok(most(hangs)<.1,'he does not fly')
assert.ok(least(fore)>1.2,'he lands on nothing')
assert.ok(rein/n>5&&rein/n<60,'nothing in the hand')
run.seek(3000);while(run.s[0]<4000)run.step(empty())
assert.equal([felt.leg(0),felt.leg(1),felt.seat,felt.surge].map(v=>v.toFixed(2)).join(),kept,'the same ride feels otherwise the second time')
// In a stumble the saddle goes with the body that looks for its feet, and after it he stands no higher than before, also where the ground does.
{
 const wild=ridden({rider:'good',seed:1,land:203,horse:3,version:37} as Parameters<typeof ridden>[0]),e_=wild.rec.events.find(e=>e.type===H.Stumble)!;assert.ok(e_,'no stumble')
 wild.seek(e_.tick-240);wild.landed=new Landed(e);const f=wild.felt=new Felt(e);let hard=0,light=9,looked=0
 while(wild.s[0]<e_.tick+300){wild.step(empty());if((wild.footing?.now.seen??0)>.5){looked++;hard=Math.max(hard,f.seat);light=Math.min(light,f.seat)}}
 console.log(`felt: a stumble of ${(looked/120).toFixed(1)} s, from ${light.toFixed(1)} to ${hard.toFixed(1)} in the saddle, and it is ${(100*f.up).toFixed(0)} cm from the mean after it`)
 assert.ok(looked>40&&hard>1.8&&light<.5,'a stumble that nobody feels');assert.ok(Math.abs(f.up)<.15,'the saddle stays up')
}
const t=performance.now();for(let i=0;i<2e4;i++)felt.step(run.s,run.landed);console.log(`felt: ${((performance.now()-t)/20).toFixed(1)} µs a tick with the way over from script`)
