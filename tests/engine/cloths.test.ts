// The cloths around a ring as the engine moves them beside the script that they come from: the same corners, normals and light.
import {backlot} from '../rig-canvas'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {schooling} from '../../content/courses'
import {Engine,setEngine} from '../../web/engine/engine'
import {fabric,railFlags} from '../../web/perimeter'
await backlot()
const e=new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm'))),course=schooling
const held=()=>e.report().memory.find(m=>m[0]==='anim')?.[1]??0;let first:number|undefined
const flags=Array.from({length:9},(_,i)=>({x:7*i-20,y:6+.1*i,z:-31+i,turn:.4*i,phase:i*.71,width:[2.44,1.6,3.1][i%3],band:i%4===3?16:i%14}))
const panels=Array.from({length:12},(_,i)=>({x:4*i,y:.1,z:i,turn:i*.55,phase:i*1.3,width:3+.4*i,band:1,use:[.05,.16,.19,.5,.95,.7][i%6],lot:[.2,.7,.95,.4][i%4]}))
const make=(who:'flags'|'panels'|'rail',low:boolean)=>{
 const sc=new T.Scene(),cloth=new T.MeshLambertMaterial()
 const pose=who==='rail'?railFlags(sc,new T.Texture(),true,low,new T.Vector3(.4,.7,.2)):fabric(sc,course,who==='flags'?flags:panels,who==='flags',low,cloth)
 return {pose,g:(sc.children[0] as T.Mesh).geometry}
}
const list=(a:unknown)=>Float32Array.from((a as T.BufferAttribute).array)
for(const who of ['flags','panels','rail'] as const)for(const low of [false,true]){
 setEngine(undefined);const script=make(who,low);setEngine(e);const engine=make(who,low)
 let far=0,turned=0,light=0,time=[0,0],moved=0,last:Float32Array|undefined
 for(const t of [0,.37,12.9,61.2,999.5,1800.25]){
  const a=performance.now();script.pose(t);const b=performance.now();engine.pose(t);time=[time[0]+b-a,time[1]+performance.now()-b]
  for(const [k,to] of [['position',0],['normal',1],['color',2]] as const){
   if(!script.g.attributes[k])continue
   const p=list(script.g.attributes[k]),q=list(engine.g.attributes[k]);assert.equal(p.length,q.length)
   let d=0;p.forEach((v,i)=>{d=Math.max(d,Math.abs(v-q[i]))});assert.ok(Number.isFinite(d));if(!to)far=Math.max(far,d);else if(to===1)turned=Math.max(turned,d);else light=Math.max(light,d)
   if(!to){if(last)moved=Math.max(moved,...q.map((v,i)=>Math.abs(v-last![i])));last=q}
  }
 }
 console.log(`${who} ${low?'low':'fine'}: ${far.toExponential(1)} m, normals ${turned.toExponential(1)}, light ${light.toExponential(1)}. Script ${(time[0]/6).toFixed(2)} ms, engine ${(time[1]/6).toFixed(2)}`)
 assert.ok(far<2e-4&&turned<4e-3&&light<4e-3);assert.ok(moved>.01)
 script.g.dispose();engine.g.dispose();first??=held();assert.equal(held(),first,'the memory comes back')
}
setEngine(undefined)
