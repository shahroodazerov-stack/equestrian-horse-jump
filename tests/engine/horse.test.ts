// The horse of the engine as the page has him: he canters over a fence in WebAssembly, his bones fit the drawn horse, and what a step
// costs. How well he goes is tested in engine/horse/tests.
import {mare} from '../rig-canvas'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {Engine} from '../../web/engine/engine'
import {Gaits,Horse} from '../../web/engine/horse'
import {articulate} from '../../web/anatomy'
import {fit} from '../../web/fit'
const e=new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm'))),he=new Horse(e)
const model=await mare(true),skin=model.getObjectByName('Thalia') as T.SkinnedMesh,flesh=articulate(skin.skeleton,fit)
he.ask({gait:Gaits.Canter,speed:5.6,seat:.6,fold:.35});he.enter(0,0)
const drawn=[...new Set(skin.geometry.index!.array.slice(0,skin.geometry.drawRange.count))]
const box=new T.Box3(),v=new T.Vector3(),times:number[]=[];let up=0,jumps=0,least=9,most=0
for(let i=0;i<360;i++){
 he.ask({high:jumps===0&&i>100?1:0,ahead:.01})
 const t=performance.now();he.step();times.push(performance.now()-t)
 const {hoof,down}=he.tells;assert.equal(down,0);if(Math.min(...hoof.map(h=>h.y))>.3)jumps=1
 if(i%6)continue
 he.show()
 flesh(he.trunk,he.hips,he.neck,he.head,he.limbs,he.shoulders,{breath:0,jaw:.02,flare:0,blink:0,ears:[new T.Euler(),new T.Euler()]})
 model.updateMatrixWorld(true);skin.skeleton.update();box.makeEmpty()
 for(let k=0;k<drawn.length;k+=5)box.expandByPoint(skin.getVertexPosition(drawn[k],v))
 least=Math.min(least,box.min.y);most=Math.max(most,box.max.y);up=Math.max(up,Math.min(...hoof.map(h=>h.y)))
 // His skin ends where his hooves are, and nothing of him is torn out.
 assert.ok(Math.abs(box.min.y-Math.min(...he.tells.hoof.map(h=>h.y)))<.17,`his lowest hoof is at ${box.min.y}`)
 assert.ok(box.max.x-box.min.x<3.6&&box.max.z-box.min.z<1.3)
 assert.equal(hoof.length,4)
}
assert.ok(he.z<-14,`he went ${-he.z} m ahead`)
assert.ok(up>.5,`all four hooves were ${up} m up over the fence`);assert.ok(least>-.06&&most>1.9&&most<2.9)
times.sort((a,b)=>a-b);console.log(`horse and rider: ${times[180].toFixed(3)} ms a step in WebAssembly, ${times[342].toFixed(3)} at the 95th of a hundred`)
const has=()=>e.report().memory.find(m=>m[0]==='horse')![1],before=has();he.free();const again=new Horse(e);assert.equal(has(),before,'his memory is free again');again.free()
