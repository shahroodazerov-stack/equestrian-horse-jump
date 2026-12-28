// Nine places in whole rounds where horse or rider twitched: something that he was doing was cut off in one tick, a height was put on in
// one, or an arm ran out of length. What a joint is thrown with is counted in times its own weight. 26 cm in one tick are 383 of it.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {mare} from '../rig-canvas'
import {poseOf} from './behind-kit'
import {ridden} from '../../tools/shoot/scripted'
import {Engine,setEngine} from '../../web/engine/engine'
import {pair} from '../../web/pair'
import {lookOf} from '../../web/wardrobe'
setEngine(new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm'))))
const all:[{rider:string,seed:number,who?:number},number,[string,number,number,number][]][]=[
 [{rider:'good',seed:1},0,[['startled while she shakes her head',1705,1735,22],['the rider\'s head as she lands',2895,2912,16]]],
 [{rider:'near',seed:3},3,[['in the first stride behind a fence',1078,1092,14],['startled while she looks round at him',1596,1612,22],['a leg that she takes ill',4538,4556,24]]],
 // Nobody told him about the leg of before, and a guess held it against him one tick and not the next.
 [{rider:'good',seed:2},1,[['a replay that begins as he lands',1600,1640,16]]],
 [{rider:'good',seed:7,who:3},5,[['a leg that is nearly straight',3640,3670,12]]],
 [{rider:'good',seed:2},1,[['the boots as he changes the lead',650,665,15]]],
 [{rider:'beginner',seed:1},4,[['the arm that pats',5795,5812,16]]]
]
for(const [ride,mount,places] of all){
 const run=ridden(ride as Parameters<typeof ridden>[0]),a=pair(await mare(true),mount,run.course.mode,true,run.course,false,{...lookOf(0),who:ride.who??0}),{bones}=a.horse.skeleton
 const of=(o:T.Object3D)=>()=>new T.Vector3().setFromMatrixPosition(o.matrixWorld),on=(name:string,...p:[number,number,number])=>{const b=bones.find(b=>b.name===name)!;return ()=>new T.Vector3(...p).applyMatrix4(b.matrix).applyMatrix4(a.horse.matrixWorld)}
 const l=a.limbs[1],points:Record<string,()=>T.Vector3>={nose:on('Poll',1.55,1.5,0),saddle:on('Spine',-.034,1.733,0),croup:on('Pelvis',-.8,1.55,0),head:of(a.face),seat:of(a.torso),shoulder:of(l.arm),elbow:of(l.sleeve),hand:of(l.hand),knee:of(l.shin),'other knee':of(a.limbs[0].shin),boot:of(l.shoe)}
 for(const [what,from,to,most] of places){
  const was=new Map<string,T.Vector3[]>();let worst=0,where=''
  for(let t=from;t<=to;t++){
   poseOf(a,run,t);a.root.updateMatrixWorld(true)
   for(const [name,at] of Object.entries(points)){
    const h=was.get(name)??[];was.set(name,h);h.push(at());if(h.length>3)h.shift()
    if(h.length===3){const g=h[0].clone().add(h[2]).addScaledVector(h[1],-2).length()*120*120/9.81;if(g>worst){worst=g;where=`${name} at ${t-1}`}}
   }
  }
  console.log(`${what}: ${worst.toFixed(0)} times its weight at most, ${where}`);assert(worst<most,`${what}: ${where} is thrown with ${worst.toFixed(0)}`)
 }
}
