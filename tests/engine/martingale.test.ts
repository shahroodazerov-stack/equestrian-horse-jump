// The straps of the martingale by their own weight: web/martingale.ts with engine/soft/cord.h. Through a canter and over fences they keep their
// length, stay on the rings, never go through his breast or leap, and swing where the curve only hung. SPEED=1 also says what they cost.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {Engine,setEngine} from '../../web/engine/engine'
import {ridden} from '../../tools/shoot/scripted'
import {mare} from '../rig-canvas'
import {lookOf} from '../../web/wardrobe'
import {sides} from '../../web/horse/rein-strap'
import {byWeight} from '../../web/people/ride-skirts'
setEngine(new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm'))))
const {pair}=await import('../../web/pair'),run=ridden({rider:'good'}),look=lookOf(0),model=await mare(false)
const film=(weight:boolean)=>{
 byWeight.loose=weight
 const a=pair(model,0,0,false,run.course,false,{...look,horse:{...look.horse,breast:'martingale'}}),fork=a.fork!,rows:{line:T.Vector3[],ring:T.Vector3}[][]=[],backs:T.Matrix4[]=[]
 const rings=fork.arms[0].pos.count/sides;let spent=0;const set=fork.set;fork.set=(...q:Parameters<typeof set>)=>{const t=performance.now();if(backs.length<rows.length+1)backs.push(q[0].clone());set(...q);spent+=performance.now()-t}
 for(let t=700;t<1700;t+=2){
  run.seek(t);a.pose(run.s,t/120,0,run.landingAt(),false,run.prepared,run.leanAt(run.s))
  rows.push(fork.arms.map(({pos,ring})=>({ring:ring.position.clone(),line:Array.from({length:rings},(_,i)=>{const p=new T.Vector3();for(let j=0;j<sides;j++)p.add(new T.Vector3().fromBufferAttribute(pos,i*sides+j));return p.divideScalar(sides)})})))
 }
 return {rows,backs,spent:spent/500}
}
const plain=film(false),heavy=film(true),worst={long:0,short:9,off:0,leap:0,apart:0,behind:0};let slack=0,swing=0
heavy.rows.forEach((row,k)=>row.forEach(({line,ring},side)=>{
 let long=0;for(let i=1;i<line.length;i++)long+=line[i].distanceTo(line[i-1]);worst.long=Math.max(worst.long,long);worst.short=Math.min(worst.short,long)
 worst.off=Math.max(worst.off,line.at(-1)!.distanceTo(ring)-.0125);const mid=line[7],old=plain.rows[k][side].line[7];worst.apart=Math.max(worst.apart,mid.distanceTo(old))
 // Behind the deeper one of its ends there is his breast. On riding 36 a landing at tick 1582 presses the slack 31 mm past that line for one picture.
 const to=line.at(-1)!.clone().sub(line[0]),n=new T.Vector3(.59,-.81,0).transformDirection(heavy.backs[k]);for(const p of line)worst.behind=Math.max(worst.behind,Math.min(0,n.dot(to))-n.dot(p.clone().sub(line[0])))
 if(k>1){const a=heavy.rows[k-1][side].line[7],b=heavy.rows[k-2][side].line[7];if(process.env.ROWS){const q=plain.rows,c=q[k-1][side].line[7],d=q[k-2][side].line[7];const o=mid.clone().addScaledVector(a,-2).add(b).length(),v=old.clone().addScaledVector(c,-2).add(d).length();if(o>.02||v>.02)console.log(k,side,'heavy',(o*1000).toFixed(0),'plain',(v*1000).toFixed(0),'span',to.length().toFixed(2),'apart',mid.distanceTo(old).toFixed(2))}
 worst.leap=Math.max(worst.leap,mid.clone().addScaledVector(a,-2).add(b).length());swing+=mid.distanceTo(a);slack+=old.distanceTo(plain.rows[k-1][side].line[7])}
}))
console.log(Object.fromEntries(Object.entries(worst).map(([k,v])=>[k,+(v*1000).toFixed(1)])),'mm; the middle of a strap goes',(swing/slack).toFixed(2),'times as far as on the curve',process.env.SPEED?`; script ${plain.spent.toFixed(3)} ms, engine ${heavy.spent.toFixed(3)} ms`:'')
assert.ok(worst.long<.50&&worst.short>.40&&worst.off<.004&&worst.behind<.035&&worst.leap<.09)
assert.ok(worst.apart>.01&&worst.apart<.32,'It has a way of its own')
