// The iron without a foot in it, on the cantering horse: engine/soft/stirrup.h by way of web/engine/stirrup.ts. It hangs on its leather,
// it stays outside him, it does not leap, and it moves otherwise than the drawn one.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Matrix4,Vector3} from 'three'
import {Engine,setEngine} from '../../web/engine/engine'
import {Happens as H} from '../../content/ride-events'
import {stage} from '../people/jolt-kit'
const lost={type:H.StirrupLost,side:1,speed:6.2},ticks=600
async function seen(){
 const {actor,show}=await stage(),irons:(Matrix4|undefined)[]=[],{person}=actor,was=person.iron
 person.iron=(j,m)=>{irons[j]=m?.clone();was(j,m)}
 // The eye in the world without the way he goes, and in the frame of the rider. With a foot in it, it is where the boot is.
 const at=(tick:number)=>{show(lost,tick/120);const m=irons[1],{shoe}=actor.limbs[1],own=m?new Vector3().setFromMatrixPosition(m):person.eyelet[1].clone().applyQuaternion(shoe.quaternion).add(shoe.position);return {own,eye:own.clone().applyMatrix4(actor.rider.matrixWorld)}}
 return {at,actor}
}
setEngine(undefined);const drawn=await seen(),plain=Array.from({length:ticks},(_,i)=>drawn.at(i-10))
setEngine(new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm'))))
const {at,actor}=await seen(),real=Array.from({length:ticks},(_,i)=>at(i-10))
let leap=0,apart=0,wide=0,still=9
for(let i=2;i<ticks;i++){
 const [a,b,c]=[real[i-2],real[i-1],real[i]].map(p=>p.eye),jump=c.clone().sub(b).sub(b.clone().sub(a)).length()*1000
 leap=Math.max(leap,jump);assert(jump<30,`the iron leaps ${jump.toFixed(0)} mm at ${((i-10)/120).toFixed(2)} s`)
 apart=Math.max(apart,real[i].own.distanceTo(plain[i].own));wide=Math.max(wide,Math.abs(real[i].own.z));if(i>120)still=Math.min(still,Math.abs(real[i].own.z))
}
for(let i=0;i<10;i++)assert(real[i].eye.distanceTo(plain[i].eye)<1e-9,'before he loses it nothing is different')
assert(apart>.04,'it goes the drawn way');assert(still>.2&&wide<.5,`${still.toFixed(2)} to ${wide.toFixed(2)} m beside the middle of him`)
// Opened in the middle it stands as drawn, and goes on from there.
{const other=await seen(),first=other.at(300);assert(first.own.distanceTo(plain[310].own)<1e-6,'the first picture is not the drawn one')
 const again=other.at(300);assert(again.own.distanceTo(first.own)<1e-6,'the same picture twice');other.at(301)}
console.log(`OK an empty iron by its own weight: hardest knock ${leap.toFixed(0)} mm a tick, up to ${(apart*100).toFixed(0)} cm from the drawn one, ${still.toFixed(2)} to ${wide.toFixed(2)} m beside his middle`)
