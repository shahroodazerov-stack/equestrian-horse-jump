import assert from 'node:assert/strict'
// A pole comes down between his legs, and he pecks as he lands: nose and knees go to the sand. The next stride throws him up again.
// For two seconds he crept on with his withers at 1.32 m, over forelegs that stood on the ground with their knees bent to 90 degrees.
import {Happens} from '../../content/ride-events'
import {angle,skeleton} from '../../tools/jump/joints'
import {ridden} from '../../tools/shoot/scripted'
import {fright,getsUp,left,liftsHead,scared} from '../../web/jump/peck'

assert.deepEqual(left(500,[]),{body:1,neck:1});assert.equal(getsUp(0,1),0);assert.equal(getsUp(3.4,1),0);assert.equal(liftsHead(.3,1),0)
// Behind it is only a hip, and what is still to come says nothing.
assert.equal(left(400,[{type:Happens.Stumble,tick:300,limb:2,value:1}]).body,1);assert.equal(left(200,[{type:Happens.Stumble,tick:300,limb:1,value:1}]).body,1)
for(const size of [.2,.6,1])for(let t=0;t<4;t+=1/120)for(const f of [getsUp,liftsHead])assert(Math.abs(f(t+1/120,size)-f(t,size))<.05&&f(t,size)>=liftsHead(t,size)-1e-9)

// The moments below were found on riding 34, so it is ridden here. How he is drawn is the same for both.
const run=ridden({rider:'near',seed:8,site:5,tall:150,version:34}),bodies=await skeleton(run),e=run.rec.events.find(e=>e.type===Happens.Stumble&&e.value!>.4)!
assert(e,'nobody stumbles in this round any more: look for another one')
const rows:ReturnType<typeof bodies.at>[]=[],feels:{ears:readonly number[],white:number}[]=[];for(let i=-90;i<300;i++){const j=bodies.at(e.tick+i,i/120);if(i>=0){rows.push(j);feels.push({ears:[...bodies.actor.way.mood.ears],white:bodies.actor.way.mood.white})}}
const nose=Math.min(...rows.map(r=>r.nose.y)),low=Math.min(...rows.map(r=>r.withers.y)),later=rows.filter(r=>r.t>.75&&!r.air),up=Math.min(...later.map(r=>r.withers.y))
const knees=Math.min(...later.flatMap(r=>[1,3].filter(i=>r.mask>>i&1&&r.legs[i][5].y<.01).map(i=>angle(r.legs[i][1],r.legs[i][2],r.legs[i][3]))))
const fast=120*Math.max(...rows.slice(1).map((r,k)=>r.poll.y-rows[k].poll.y)),steps=(['withers','croup','seat','poll'] as const).map(k=>1000*Math.max(...rows.slice(2).map((r,i)=>Math.abs(r[k].y-2*rows[i+1][k].y+rows[i][k].y))))
console.log(`nose down to ${nose.toFixed(2)} m, withers to ${low.toFixed(2)} m; three quarters of a second later they stay above ${up.toFixed(2)} m over knees of ${knees.toFixed(0)} degrees. The poll comes up at ${fast.toFixed(1)} m/s, and no part changes its speed by more than ${Math.max(...steps).toFixed(1)} mm in a tick`)
assert(nose<.45&&low<1.4,'he does not go down');assert(up>1.48,'he creeps on with his chest near the ground');assert(knees>135,'he stands on bent knees');assert(fast<6.6,'his head is thrown up');assert(Math.max(...steps)<10,'he jerks')

// His ears said nothing of it: one stood pricked while his nose was at the sand. Both fall back while he hangs there. Then one stays
// with his rider, on the side of the leg that gave way, and the other goes ahead.
const down=feels.filter((_,i)=>rows[i].nose.y<.6),after=feels.slice(120,190),flick=Math.max(...feels.slice(1).flatMap((f,i)=>f.ears.map((x,j)=>rows[i+1].t<1.8?Math.abs(x-feels[i].ears[j]):0)))
assert(down.length>8&&down.every(f=>Math.max(...f.ears)<-.5&&f.white>.6),'he is not frightened');assert(after.every(f=>Math.max(...f.ears)>.3&&Math.min(...f.ears)<-.4),'he does not ask his rider')
assert(flick<.2,`an ear leaps by ${flick.toFixed(2)}`)
// It is the same moment at any size, and it never leaps. The next take-off ends it, a hind leg does not begin it.
for(const size of [.2,.5,1]){let last=fright(0,size,true);assert.equal(last.much,0);for(let t=1/120;t<4;t+=1/120){const f=fright(t,size,true);for(const k of ['much','lid','white','nostril','heave'] as const)assert(Math.abs(f[k]-last[k])<.17,k);last=f}assert.equal(last.much,0)}
const told=[{type:Happens.Stumble,tick:300,limb:1,value:.6}];assert(scared(340,told));assert(!scared(290,told));assert(!scared(340,[{...told[0],limb:2}]));assert(!scared(360,[...told,{type:Happens.TakeOff,tick:340}]))
