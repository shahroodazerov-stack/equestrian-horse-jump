// How smoothly horse and rider go, as they are drawn, 120 times a second: the change of the acceleration of a place on them from one tick to the
// next, in g. A leap of a centimetre within one tick is 15 to 30, and is seen as a jerk. The hardest one tick in a thousand counts, for the whole
// of what a rider looks at: his trunk, his withers, the saddle and the rider's own head.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Matrix4,Vector3} from 'three'
import {Engine,setEngine} from '../../web/engine/engine'
import {follow} from '../../web/horse/life'
import {Landed} from '../../web/horse/landed'
import {pair} from '../../web/pair'
import {setWorld} from '../../web/physics/module'
import {empty} from '../../web/sim'
import {deepOn,standOn} from '../../web/wild-relief'
import {ridden} from '../../tools/shoot/scripted'
import {mare} from '../rig-canvas'
const e=new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm')));setWorld(new WebAssembly.Module(readFileSync('public/world.wasm')));setEngine(e)
type Ridden=ReturnType<typeof ridden>
const goes=async(name:string,run:Ridden,from:number,to:number,most:Record<string,number>)=>{
 run.seek(from);const landed=run.landed=new Landed(e)
 if(run.course.mode===2){landed.ground=(x,v)=>standOn(run.course,x,v);landed.water=(x,v)=>deepOn(run.course,x,v)}
 const p=pair(await mare(false),0,run.course.mode,true,run.course),way=p.root.userData.way
 const bones=(n:string)=>(p.root.getObjectByName(n) as unknown as {skeleton:{bones:{name:string,matrix:Matrix4}[]}}).skeleton.bones,his=bones('Thalia')[0],head=bones('Rider suit').find(b=>b.name==='Head')!,spine=p.root.getObjectByName('Spine')!
 const at=(m:Matrix4,x:number,y:number)=>new Vector3(x,y,0).applyMatrix4(m).applyMatrix4(p.root.matrixWorld)
 const places:Record<string,()=>Vector3>={trunk:()=>at(his.matrix,0,1.3),withers:()=>at(his.matrix,.45,1.6),saddle:()=>at(spine.matrix,0,1.45),rider:()=>at(head.matrix,.3,.7)}
 const was:Record<string,Vector3[]>={},jerks:Record<string,[number,number][]>={}
 while(run.s[0]<Math.min(to,run.rec.ticks-1)){
  run.step(empty());const s=run.s
  way.footed=run.footing;way.landed=landed.footing;follow(way,run.rec,s,s[0]/120);p.pose(s,s[0]/120,0,run.landingAt(),false,run.prepared,run.leanAt(s),undefined,run.version);p.root.updateMatrixWorld(true)
  for(const k in places){
   const o=was[k]??=[];o.push(places[k]());if(o.length>4)o.shift();if(o.length<4)continue
   const a=(i:number)=>o[i+2].clone().addScaledVector(o[i+1],-2).add(o[i])
   ;(jerks[k]??=[]).push([a(1).sub(a(0)).length()*14400/9.81,s[0]])
  }
 }
 for(const k in jerks){
  const t=jerks[k].sort((a,b)=>b[0]-a[0]),hard=t[t.length/1000|0]
  console.log(`${name}, ${k}: ${hard[0].toFixed(1)} g in the hardest tick of a thousand, ${t[t.length>>1][0].toFixed(2)} in most; the worst ${t[0][0].toFixed(1)} at ${t[0][1]}`)
  assert.ok(hard[0]<most[k],`${name}: a jerk of ${hard[0].toFixed(1)} g in his ${k} at tick ${hard[1]}`)
 }
}
await goes('arena',ridden({rider:'good',seed:2,ring:1,version:37} as Parameters<typeof ridden>[0]),0,3700,{trunk:8,withers:9,saddle:8,rider:8})
await goes('country',ridden({rider:'near',seed:3,land:203,version:37} as Parameters<typeof ridden>[0]),5700,9100,{trunk:8,withers:10,saddle:8,rider:10})
