// The two ribbons of a rosette: engine/soft/cord.h by way of web/show/honour/rosette.ts. They stream back in the canter, never get longer, stay on the
// outside of the cheek, and hang down on a horse who stands.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {Engine,setEngine} from '../../web/engine/engine'
import {ridden} from '../../tools/shoot/scripted'
import {poseOf} from '../people/behind-kit'
import {mare} from '../rig-canvas'
import {lookOf} from '../../web/wardrobe'
setEngine(new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm'))))
const {pair}=await import('../../web/pair'),{rosette}=await import('../../web/show/honour/rosette')
const run=ridden({rider:'good'}),actor=pair(await mare(true),0,0,true,run.course,false,{...lookOf(0),who:0}),made=rosette(actor,1);actor.hangs.push(made.hang)
const ribbons=(made.root.children[0].children[0] as T.Mesh).geometry.getAttribute('position'),rows=ribbons.count/6,v=new T.Vector3(),at=(k:number,j:number)=>new T.Vector3().fromBufferAttribute(ribbons,3*(k*rows+j)+1)
const long=(k:number)=>{let l=0;for(let j=2;j<rows;j++)l+=at(k,j-1).distanceTo(at(k,j-2));return l}
const sewn=[long(0),long(1)];let short=9,far=0,in_=0,leap=0,was:T.Vector3[]|undefined,ms=0;const lags:number[]=[]
for(let t=600;t<1700;t++){
 const a=performance.now();poseOf(actor,run,t);ms+=performance.now()-a
 for(const k of [0,1]){const l=long(k)/sewn[k];short=Math.min(short,l);far=Math.max(far,l);for(let j=0;j<rows;j++)in_=Math.min(in_,at(k,j).z)}
 const ends=[0,1].map(k=>at(k,rows-1));assert(ends.every(e=>Number.isFinite(e.x+e.y+e.z)));if(was)leap=Math.max(leap,...ends.map((e,i)=>e.distanceTo(was![i])));was=ends
 // How far behind the pin the end is, on the ground.
 actor.root.updateMatrixWorld(true);v.copy(ends[0]).applyMatrix4(made.root.matrixWorld);actor.root.worldToLocal(v);const pin=actor.root.worldToLocal(made.root.getWorldPosition(new T.Vector3()));lags.push(pin.x-v.x)
}
const lag=lags.slice(120).reduce((a,b)=>a+b,0)/(lags.length-120)
assert(lag>.08&&lag<.23,`in the canter their ends are ${lag.toFixed(3)} m behind the pin`);assert(short>.93&&far<1.06,`they are ${short.toFixed(3)} to ${far.toFixed(3)} of their length`)
assert(in_>-.02,`they are ${in_.toFixed(3)} in the cheek`);assert(leap<.09,`they leap ${leap.toFixed(3)} m in a tick`)
// He stands: the same place, second after second.
for(let i=0;i<360;i++)made.hang(1700/120+i/120,[0,0])
actor.root.updateMatrixWorld(true);const pin=made.root.getWorldPosition(new T.Vector3()),end=at(0,rows-1).applyMatrix4(made.root.matrixWorld);assert(pin.y-end.y>.12,`on a horse who stands they hang ${(pin.y-end.y).toFixed(3)} m down`)
made.drop();console.log(`OK the ribbons: ${lag.toFixed(2)} m behind the pin in the canter, ${short.toFixed(2)} to ${far.toFixed(2)} of their length, ${leap.toFixed(3)} m a tick, and down by ${(pin.y-end.y).toFixed(2)} m when he stands`)
