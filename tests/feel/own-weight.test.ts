// The landing is felt as his own body makes it: eyes, hands and ears go by what his feet push against the ground, first the
// forefeet and then the hind feet (web/feel.ts, web/horse/own-feet.ts). Whole rounds with the real body beside the ride.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Happens as H} from '../../content/ride-events'
import {Engine,setEngine} from '../../web/engine/engine'
import {comesDown,landing} from '../../web/feel'
import {Landed} from '../../web/horse/landed'
import {OwnFeet} from '../../web/horse/own-feet'
import {setWorld} from '../../web/physics/module'
import {empty} from '../../web/sim'
import {ridden} from '../../tools/shoot/scripted'
const e=new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm')))
setWorld(new WebAssembly.Module(readFileSync('public/world.wasm')));setEngine(e)
const run=ridden({rider:'good',ring:1,seed:2}),lands=run.rec.events.filter(e=>e.type===H.Landing).map(e=>e.tick)
run.seek(0);run.snaps.length=1;run.landed=new Landed(e)
const knees=comesDown(),feet=new OwnFeet(),deep:number[]=[],own:number[]=[],hinds=lands.map(()=>[] as {at:number,own:number}[]),low:number[]=[];let of=-1,silent=0,steps=0,wrong=0
while(run.s[0]<run.rec.ticks&&!run.finished){
 run.step(empty(),e=>{if(e.type!==H.Step)return;const n=e.tick-(lands[of]??-1e9);if(feet.silent(e,run.landed!.felt)){silent++;if(n<=14||n>=62)wrong++}else if(n>14&&n<62)steps++})
 const s=run.s;if(lands[of+1]===s[0])of++
 const n=s[0]-(lands[of]??-1e9),w=run.landed.felt,q=feet.step(s,w);if(q)hinds[of].push({at:n,own:q.own})
 const l=knees(s[0]/120,s[19]>=0||of<0?9:n/120,w,false);deep[s[0]]=l.land;own[s[0]]=l.own;if(w)low[s[0]]=w.high
}
const whole=lands.filter((l,i)=>(lands[i+1]??1e9)>l+100&&[10,40,70].every(k=>own[l+k]>.9)),told=whole.map(l=>hinds[lands.indexOf(l)])
assert.ok(whole.length>=6,`only ${whole.length} landings are his own to the end`)
assert.equal(wrong,0);assert.ok(silent>whole.length,'the beat of the ride goes on beside his own feet');assert.ok(told.filter(h=>h.length===1).length>=whole.length-1,`the hind feet are told ${told.map(h=>h.length)} times`)
for(const h of told)for(const q of h)assert.ok(q.at>=30&&q.at<62&&q.own>.3&&q.own<4,`hind feet at ${q.at} with ${q.own}`)
const best=(l:number,a:number,b:number)=>{let m=a;for(let k=a;k<b;k++)if(deep[l+k]>deep[l+m])m=k;return m}
const twice=whole.map(l=>{const a=best(l,0,30),b=best(l,38,90);let up=9;for(let k=a;k<b;k++)up=Math.min(up,deep[l+k]);let deepest=38;for(let k=38;k<90;k++)if(low[l+k]<low[l+deepest])deepest=k;for(let k=89;k>deepest;k--)if(low[l+k]<low[l+deepest]+.011)deepest=k // He may stay down a while: the end of it counts.
 return {a,b,first:deep[l+a],second:deep[l+b],up,late:b-deepest}})
console.log(twice.map(q=>`${q.first.toFixed(2)} at ${(q.a/120).toFixed(2)} s, ${q.second.toFixed(2)} at ${(q.b/120).toFixed(2)} s, ${(q.late/120).toFixed(2)} after his trunk`).join('\n'))
for(const q of twice){assert.ok(q.first>.6&&q.first<1.8,'the first blow');assert.ok(q.second>.35&&q.up<.75*q.second,'the hind feet are not felt');assert.ok(Math.abs(q.late)<18,'felt long after it is seen')}
// No picture of it jumps, and what is over is over.
for(const l of lands)for(let k=-20;k<200;k++)assert.ok(Math.abs((deep[l+k+1]??0)-(deep[l+k]??0))<.12,`it jumps at ${k}`)
// Without his own body it is the curve that it was.
{const old=comesDown();for(let t=0;t<2;t+=1/60)assert.equal(old(t,t,undefined,false).land,landing(t))}
