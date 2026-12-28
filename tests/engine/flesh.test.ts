// The loose flesh from the engine (engine/soft/flesh.h). It begins where script has it, trembles about as far as script lets it at an even canter,
// lies still under a horse that stands, and says the same however the pictures fall.
import '../rig-canvas'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Matrix4} from 'three'
import {mare} from '../rig-canvas'
import {pair} from '../../web/pair'
import {schooling} from '../../content/courses'
import {shakes,shakeAt} from '../../web/horse/muscles'
import {Engine,setEngine} from '../../web/engine/engine'
import {engineFlesh,lumps} from '../../web/engine/flesh'
setEngine(new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm'))))
const {horse}=pair(await mare(false),2,0,false,schooling),bones=horse.skeleton.bones,rest=bones.map(b=>b.matrix.clone()),world=new Matrix4(),work=new Float32Array(64)
const mine=lumps.flatMap(l=>l.side?[shakeAt(l.up),shakeAt(l.side)]:[shakeAt(l.up)])
for(const l of lumps)assert.ok(bones.some(b=>b.name===l.joint),`no joint ${l.joint}`)
assert.ok(mine.length<=shakes.length&&new Set(mine).size===mine.length)
const feet=['LFFoot','RFFoot','LHFoot','RHFoot'].map(n=>bones.findIndex(b=>b.name===n)),lift=new Matrix4()
// A canter reduced to what flesh feels: the trunk bobs, each hoof comes down in its turn.
const canter=(t:number)=>{
 const turn=(at:number)=>((t/.6+at)%1+1)%1
 world.makeTranslation(5.8*t,.045*Math.sin(2*Math.PI*t/.6),0)
 feet.forEach((f,i)=>{const p=turn([.0,.33,.66,.33][i]);bones[f].matrix.copy(rest[f]).premultiply(lift.makeTranslation(0,p<.6?.22*Math.sin(Math.PI*p/.6):0,0))})
}
const ride=(fps:number)=>{
 const o=engineFlesh(bones)!,seen=mine.map(()=>[0,0,0]);work.fill(0);work[mine[0]]=.012;canter(0);o.step(0,world,work)
 assert.ok(Math.abs(work[mine[0]]-.012)<1e-8,'begins somewhere else')
 for(let i=1;i<=8*fps;i++){canter(i/fps);o.step(i/fps,world,work);if(i>2*fps)mine.forEach((k,j)=>{const v=work[k];seen[j][0]+=v*v/6/fps;seen[j][1]=Math.min(seen[j][1],v);seen[j][2]=Math.max(seen[j][2],v)})}
 const end=8,still=(s:number)=>{for(let i=1;i<=s*fps;i++)o.step(end+i/fps,world,work)};still(3)
 assert.ok(mine.every(k=>Math.abs(work[k])<2e-4),'a horse that stands trembles')
 return seen.map(([s,a,b])=>[1e3*Math.sqrt(s),1e3*a,1e3*b])
}
const at60=ride(60),at120=ride(120),at30=ride(30)
at60.forEach((r,i)=>{
 const name=lumps.flatMap(l=>l.side?[l.up,l.side]:[l.up])[i];console.log(name.padEnd(14),r.map(v=>v.toFixed(1)).join(' '),'mm; at 120 and 30 pictures',at120[i][0].toFixed(1),at30[i][0].toFixed(1))
 assert.ok(r[1]>-40&&r[2]<40)
 if(r[0]>.3){assert.ok(at120[i][0]/r[0]>.7&&at120[i][0]/r[0]<1.45,`${name} at 120`);assert.ok(at30[i][0]/r[0]>.5&&at30[i][0]/r[0]<1.6,`${name} at 30`)}
})
assert.ok(at60[0][0]>2&&at60[0][0]<20,'the belly');assert.ok(at60[2][0]>.5&&at60[2][0]<5,'the quarters')
