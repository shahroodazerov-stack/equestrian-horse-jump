// Open water as the engine moves it beside the script that it comes from: the same heights, light and foam, and the memory comes back.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {Engine,setEngine} from '../../web/engine/engine'
import {surface} from '../../web/open-water'
import type {Gate} from '../../content/courses'
const e=new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm'))),g={p:[12,-30],d:[.6,.8],w:4,l:3.7} as unknown as Gate
const held=()=>e.report().memory.find(m=>m[0]==='anim')?.[1]??0
function pool(){
 const geo=new T.PlaneGeometry(g.w,g.l,60,46).rotateX(-Math.PI/2);geo.setAttribute('color',new T.Float32BufferAttribute(Array.from({length:geo.attributes.position.count},()=>[1,1,1,0]).flat(),4))
 for(let i=0;i<geo.attributes.position.count;i++)geo.attributes.position.setY(i,.052)
 return {geo,...surface(geo,g)}
}
const script=pool();setEngine(e);const core=pool()
let time=[0,0],foam=0;const far={position:0,normal:0,color:0}
for(const tick of [0,1,240,241,260,300,380,430,431,900,86400,216000]){
 // Hoofs go in side by side: metres of the course.
 if(tick===240||tick===300)for(const w of [script,core])assert.ok(w.add(12+.6*1.4+.8*.3,-30+.8*1.4-.6*.3-(tick-240)*.004,tick))
 const a=performance.now();script.draw(tick);const b=performance.now();core.draw(tick);time=[time[0]+b-a,time[1]+performance.now()-b]
 for(const k of ['position','normal','color'] as const){const p=script.geo.attributes[k].array,q=core.geo.attributes[k].array;assert.equal(p.length,q.length);for(let i=0;i<p.length;i++)far[k]=Math.max(far[k],Math.abs(p[i]-q[i]));if(k==='color')for(let i=3;i<q.length;i+=4)foam=Math.max(foam,q[i])}
}
console.log('furthest apart',Object.entries(far).map(([k,v])=>k+' '+v.toExponential(1)).join(', '),`foam ${foam.toFixed(2)}. Script ${(time[0]/12).toFixed(2)} ms, engine ${(time[1]/12).toFixed(3)}`)
assert.ok(far.position<2e-5&&far.normal<1e-3&&far.color<1e-3&&foam>.1)
// Without foam its colours are not sent again.
const c=core.geo.attributes.color as T.BufferAttribute;core.draw(900);core.draw(901);const v=c.version;core.draw(902);assert.equal(c.version,v)
core.geo.dispose();const first=held();for(let i=0;i<40;i++)pool().geo.dispose();assert.equal(held(),first,'the memory comes back');setEngine(undefined)
