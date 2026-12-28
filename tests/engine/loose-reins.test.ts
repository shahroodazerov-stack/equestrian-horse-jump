// The rider is gone: the reins are one strap with weight that lies on the neck, neither longer nor shorter than before, and hair and
// leather end at the ground. The first picture is the one before, so that nobody sees the hands open.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {mare} from '../rig-canvas'
import {follow} from '../../web/horse/life'
import {pair} from '../../web/pair'
import {Engine,setEngine} from '../../web/engine/engine'
import {setWorld} from '../../web/physics/module'
import {ridden} from '../../tools/shoot/scripted'
setWorld(new WebAssembly.Module(readFileSync('public/world.wasm')));setEngine(new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm'))))
const run=ridden({rider:'good',seed:1,land:202,most:60,version:33}),p=pair(await mare(false),0,run.course.mode,false,run.course),version=33
run.seek(10) // he stands

const straps=()=>{const list:T.BufferAttribute[]=[];p.root.traverse(o=>{if((o as T.Mesh).isMesh&&/^Rein( bight)?$/.test(o.name))list.push((o as T.Mesh).geometry.attributes.core as T.BufferAttribute)});return list}
const pose=(clock:number)=>{follow(p.way,{events:run.rec.events,c:run.course,version,steps:run.rec.steps},run.s);p.pose(run.s,clock,0,run.sinceTouchdown(run.s),false,run.prepared,run.leanAt(),run.lookAt(),version,run.shoesAt());p.root.updateMatrixWorld(true)}
const places=(a:T.BufferAttribute)=>Array.from({length:a.count/10},(_,i)=>new T.Vector3().fromBufferAttribute(a,10*i)),length=(q:T.Vector3[])=>q.slice(1).reduce((s,v,i)=>s+v.distanceTo(q[i]),0)
const clock=10/120;pose(clock)
const before=straps().map(places);assert.equal(before.length,3)
// He stands. That he falls is said by nobody but this test, whatever horse/falls.ts finds.
const way={falling:{thrown:{t:0,tick:10,start:{x:run.s[1],z:-run.s[2],ground:run.s[33],yaw:Math.PI/2-run.s[3],speed:0,side:1,kind:'over',push:.6}}}};Object.defineProperty(p.way,'falling',{get:()=>way.falling,set(){}});pose(clock+1/120)
// In the same tick each place still is on the line it was on, but for what the fist has moved by then. In the fist the ends of two straps were hidden, and are one now.
const line=new T.Line3(),near=new T.Vector3(),off=(v:T.Vector3)=>Math.min(...before.flatMap(q=>q.slice(1).map((b,i)=>line.set(q[i],b).closestPointToPoint(v,true,near).distanceTo(v)))),fists=before.filter(q=>q.length===21).map(q=>q[20])
straps().map(places).forEach((q,k)=>q.forEach((v,i)=>{if(fists.every(f=>f.distanceTo(v)>.07))assert.ok(off(v)<.025,`ring ${i} of strap ${k} jumps by ${off(v)} m`)}))
const long=straps().map(places).reduce((s,q)=>s+length(q),0);assert.ok(Math.abs(long-before.reduce((s,q)=>s+length(q),0))<.15)
const times:number[]=[]
for(let i=1;i<=180;i++){way.falling.thrown.t=i/60;const t=performance.now();pose(clock+i/60);times.push(performance.now()-t)}
const floor=p.root.userData.floor as number[]
const now=straps().map(places),bits=now.filter(q=>q.length===21).map(q=>q[0])
assert.ok(Math.abs(now.reduce((s,q)=>s+length(q),0)/long-1)<.03,'leather does not stretch')
for(const q of now)for(const v of q){assert.ok([v.x,v.y,v.z].every(Number.isFinite));assert.ok(p.root.localToWorld(v.clone()).sub(p.root.position).setY(v.y-floor[3]).dot(near.fromArray(floor))>-.01,'not under the ground')}
// He stands with his head up, so the loose end stays over his neck: some of it is higher than both rings of the bit.
assert.ok(Math.max(...now.flat().map(v=>v.y))>Math.max(...bits.map(b=>b.y))+.1)
// And from there to here it was held by nobody: a second round gives the same.
way.falling=undefined;pose(clock+4);assert.equal(p.root.userData.floor,undefined)
straps().map(places).forEach((q,k)=>assert.ok(Math.abs(length(q)-length(before[k]))<.02,'back in the hands'))
console.log(`OK loose reins of ${long.toFixed(2)} m keep their length and lie on him`)
