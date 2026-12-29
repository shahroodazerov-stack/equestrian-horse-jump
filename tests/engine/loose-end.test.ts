// The loose end of the reins through a round, by its own weight: engine/anim/neck.h. It swings with the stride, floats over a fence, stays one strap
// as long as it is and outside the horse, and comes to rest where it was drawn before.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Vector3} from 'three'
import {Engine,setEngine} from '../../web/engine/engine'
import {EngineBight} from '../../web/engine/neck'
import {byWeight} from '../../web/people/ride-skirts'
import {ridden} from '../../tools/shoot/scripted'
import {poseOf} from '../people/behind-kit'
import {mare} from '../rig-canvas'
import {lookOf} from '../../web/wardrobe'
setEngine(new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm'))))
const {pair}=await import('../../web/pair'),scene=await mare(true)
function round(weight:boolean){
 byWeight.loose=weight
 const run=ridden({rider:'good'}),actor=pair(scene,0,0,true,run.course,false,{...lookOf(0),who:0}),all:Vector3[][]=[],s:{air:boolean,v:number}[]=[]
 for(let t=600;t<3000;t++){poseOf(actor,run,t);all.push(actor.spare!.points.map(p=>p.clone()));s.push({air:run.s[19]>=0,v:Math.hypot(run.s[3],run.s[4])})}
 return {all,s}
}
const {all,s}=round(true),still=round(false).all,n=all[0].length-1,long=(l:Vector3[])=>l.reduce((a,p,i)=>i?a+p.distanceTo(l[i-1]):0,0)
let least=9,most=0,leap=0,at=0;const off:number[]=[],up:number[]=[],air:number[]=[],ground:number[]=[]
all.forEach((l,t)=>{
 assert(l.every(p=>Number.isFinite(p.x+p.y+p.z)));const length=long(l);least=Math.min(least,length);most=Math.max(most,length)
 const k=l.reduce((a,p,i)=>p.y<l[a].y?i:a,0),d=Math.max(...l.map((p,i)=>p.distanceTo(still[t][i])));off.push(d);up.push(l[k].y-Math.min(...still[t].map(p=>p.y)));(s[t].air?air:ground).push(d)
 if(t)for(let i=0;i<=n;i++){const a=l[i].distanceTo(all[t-1][i]);if(a>leap){leap=a;at=t}}
})
const mean=(x:number[])=>x.reduce((a,b)=>a+b,0)/x.length,cm=(x:number)=>(100*x).toFixed(1)
assert(mean(ground)>.02&&mean(ground)<.10&&mean(air)>mean(ground),`it swings by ${cm(mean(ground))} cm in the canter and ${cm(mean(air))} in the air`)
assert(least>.79&&most<.875,`it is ${cm(least)} to ${cm(most)} cm long`);assert(leap<.075,`it leaps ${cm(leap)} cm in a tick`)
// Out of the blue it lies where it was drawn before.
assert(Math.max(...all[0].map((p,i)=>p.distanceTo(still[0][i])))<1e-4)
console.log(`it swings by ${cm(mean(ground))} cm on the ground, ${cm(mean(air))} in the air, at most ${cm(Math.max(...off))}, its lowest place between ${cm(Math.min(...up))} and ${cm(Math.max(...up))} from where it was; long ${cm(least)} to ${cm(most)}, before ${cm(Math.min(...still.map(long)))} to ${cm(Math.max(...still.map(long)))}; ${cm(leap)} in a tick at ${at+600}`)
