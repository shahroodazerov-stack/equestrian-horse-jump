// The rug of a winner on a horse in the canter: engine/soft/rug.h by way of web/show/honour/rug.ts. It lifts and falls, stays on the outside of his
// coat, never leaps, lies still on a horse who stands, and is gone from him when it is taken off. SPEED=1 also says what it costs.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {Engine,setEngine} from '../../web/engine/engine'
import {ridden} from '../../tools/shoot/scripted'
import {poseOf} from '../people/behind-kit'
import {mare} from '../rig-canvas'
import {lookOf} from '../../web/wardrobe'
setEngine(new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm'))))
const {pair}=await import('../../web/pair'),{rug}=await import('../../web/show/honour/rug')
const run=ridden({rider:'good'}),actor=pair(await mare(true),0,0,true,run.course,false,{...lookOf(0),who:0}),made=rug(actor.horse,'Grand Prix','Rome')!
actor.root.add(made.root);actor.hangs.push(made.fly)
let wool:T.Mesh|undefined,was:Float32Array|undefined,leap=0,lifts=0,deep=0,looked=0
// Each place of it, counted from where it would be if it were glued to him.
const v=new T.Vector3(),off=()=>{actor.root.updateMatrixWorld(true);const p=wool!.geometry.getAttribute('position'),a=new Float32Array(3*p.count);for(let i=0;i<p.count;i++){made.root.getVertexPosition(i,v);a[3*i]=p.getX(i)-v.x;a[3*i+1]=p.getY(i)-v.y;a[3*i+2]=p.getZ(i)-v.z}return a}
const hem=(a:Float32Array)=>{let y=0;for(let c=0;c<=made.columns;c++)y+=a[3*(c*(made.rows+1)+made.rows)+1]/(made.columns+1);return y}
// How far the coat stands out of the wool, seen from above and from the side.
const ray=new T.Raycaster(),coat=()=>{
 actor.root.updateMatrixWorld(true);const p=actor.horse.geometry.getAttribute('position'),m=new T.Mesh(wool!.geometry,new T.MeshBasicMaterial({side:T.DoubleSide}));wool!.geometry.computeBoundingSphere()
 for(let i=0;i<p.count;i+=5){
  if(p.getX(i)>-.45||p.getX(i)<-.72||p.getY(i)<1.32)continue;actor.horse.getVertexPosition(i,v);const top=p.getY(i)>1.5,way=top?new T.Vector3(0,-1,0):new T.Vector3(0,0,-Math.sign(v.z))
  ray.set(v.clone().addScaledVector(way,-1),way);const hit=ray.intersectObject(m)[0];if(hit&&hit.distance<1.2){deep=Math.max(deep,hit.distance-1);looked++}
 }
}
let least=9,most=0
for(let t=600;t<1700;t++){
 poseOf(actor,run,t);wool??=actor.root.children.find(o=>o instanceof T.Mesh&&!(o instanceof T.SkinnedMesh)&&o.name==='Winner rug') as T.Mesh
 const p=off();assert(p.every(Number.isFinite))
 if(was)for(let i=0;i<p.length;i+=3)leap=Math.max(leap,Math.hypot(p[i]-was[i],p[i+1]-was[i+1],p[i+2]-was[i+2]));was=p
 const y=hem(p);least=Math.min(least,y);most=Math.max(most,y);if(t%50===0)coat()
}
lifts=most-least
assert(!made.root.visible&&looked>200,`${looked} places seen`);assert(lifts>.05,`the hem moves by ${lifts.toFixed(3)} m`);assert(leap<.07,`it leaps ${leap.toFixed(3)} m in a tick`);assert(deep<.015,`the coat stands ${deep.toFixed(3)} m out of it`)
// A picture out of the blue has it as it was cut.
poseOf(actor,run,3000);{const far=Math.max(...off().map(Math.abs));assert(far<.01,`out of the blue it is ${far.toFixed(4)} m from its cut`)}
if(process.env.SPEED){let ms=0;const fly=actor.hangs[0];for(let t=3001;t<3601;t+=2){poseOf(actor,run,t);const a=performance.now();fly(t/120+.0001,[0,0]);ms+=performance.now()-a};console.log(`${(ms/300).toFixed(3)} ms a picture`)}
made.drop();assert(!actor.root.children.includes(wool!))
console.log(`OK the rug: its hem lifts by ${lifts.toFixed(2)} m, at most ${leap.toFixed(3)} m a tick, the coat ${deep.toFixed(3)} m out of it at ${looked} places`)
