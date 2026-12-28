// What stands in the ring is there for the horse, too. He goes round hedges and
// tables, along the rail and past the side of a fence, he never stands inside of
// one, and the ride can be shown again with only the things that he minded.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {again,Run} from '../../web/run'

import {fieldCourses} from '../field-courses'
import {empty,type Controls} from '../../web/sim'
import type {Things} from '../../web/ride/core'
import {neutral} from '../../content/horse'

const wasm=new WebAssembly.Module(readFileSync('public/ride25.wasm')),c=fieldCourses(1)[0],[u,v]=c.spawn
const far=(s:Float32Array,t:readonly number[])=>Math.hypot(s[1]-t[0],s[2]-t[1])-t[2]
const start=(things?:Things)=>new Run(wasm,c,1,0,0,3,undefined,{version:25,mount:neutral,things})
// Straight ahead from where he comes in, whatever is there.
const dash=(run:Run,ticks:number,steer=0,each?:(s:Float32Array)=>void)=>{for(let i=0;i<ticks&&!run.finished;i++){const m=empty() as Controls;m[0]=steer;run.step(m);each?.(run.s)}return run}

// A hedge of four metres across his way: round it, without a stop and in canter.
const du=Math.sin(c.yaw),dv=Math.cos(c.yaw),row=(ahead:number,half:number,r=.6):Things=>Array.from({length:Math.ceil(half/r)*2+1},(_,i)=>{const b=-half+i*half/Math.ceil(half/r);return [u+du*ahead+dv*b,v+dv*ahead-du*b,r]})
{
 const hedge=row(14,1.2);let near=99,slow=99
 dash(start(hedge),420,0,s=>{for(const t of hedge)near=Math.min(near,far(s,t));slow=Math.min(slow,s[4])})
 assert(near>.45&&near<2,'He goes round it and not a long way, '+near.toFixed(2));assert(slow>3,'He stays in canter, '+slow.toFixed(1))
 const free=dash(start(),420),there=dash(start([[u-40,v+40,1]]),420)
 assert.deepEqual([...free.s.slice(0,60)],[...there.s.slice(0,60)],'A thing somewhere else changes nothing')
}
// A wall of hedge from side to side: he pulls up, stands in front of it or turns, and is never in it.
{
 const wall=row(16,24);let near=99;dash(start(wall),900,0,s=>{for(const t of wall)near=Math.min(near,far(s,t))})
 assert(near>.3,'Nobody rides through a hedge, '+near.toFixed(2))
}
// The rail: whoever rides at it goes along it, and does not run on the spot.
{
 const run=start();let still=0,was=[run.s[1],run.s[2]];dash(run,1500,.55,s=>{const way=Math.hypot(s[1]-was[0],s[2]-was[1])*120;if(s[4]>1.5&&way<s[4]*.5&&s[19]<0)still++;was=[s[1],s[2]]})
 assert(still<40,'He canters without coming on for '+still+' ticks')
}
// A saved ride keeps the few things he minded, and comes out the same.
{
 const things:Things=[...row(14,1.2),...row(40,3),[u+30,v+5,1],[u-30,v+9,1.4]],run=start(things)
 for(let i=0;i<1400&&!run.finished;i++){const m=empty() as Controls;m[0]=i<500?0:Math.sin(i/170)*.7;run.step(m)}
 const ride=run.finish(run.finished?0:6);assert(ride.things&&ride.things.length>1&&ride.things.length<things.length,'Kept '+ride.things?.length+' of '+things.length)
 const shown=new Run(wasm,ride.c,1,0,0,3,structuredClone(ride));shown.seek(ride.ticks);assert.deepEqual([...shown.s.slice(0,64)],[...run.s.slice(0,64)])
 const half=again(wasm,ride,700,things);assert.equal((half.sim as unknown as {setup:{things:Things}}).setup.things.length,things.length,'From there on the whole ring is back')
 const other=again(wasm,ride,700,[[...ride.things[0].slice(0,2),3] as unknown as Things[number]]);assert.equal(other.s[0],700)
}

console.log('ok a horse goes round hedges, along the rail and never through')
