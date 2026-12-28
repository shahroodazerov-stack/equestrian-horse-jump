// Corners that say the same become one, and every triangle stays what it was.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {Engine,setEngine} from '../../web/engine/engine'
import {welded} from '../../web/engine/weld'
const e=new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm')))
const spread=(g:T.BufferGeometry)=>Object.fromEntries(Object.entries(g.attributes).map(([k,a])=>{const out:number[]=[];for(let i=0;i<g.index!.count;i++)for(let j=0;j<a.itemSize;j++)out.push(a.array[g.index!.array[i]*a.itemSize+j]);return [k,out]}))
test('a loose shape comes back with a third of its corners and the same triangles',()=>{
 setEngine(e)
 const g=new T.SphereGeometry(1,40,30).toNonIndexed(),was=Object.fromEntries(Object.entries(g.attributes).map(([k,a])=>[k,Array.from(a.array)]));g.setAttribute('tone',new T.Uint8BufferAttribute(new Uint8Array(4*g.attributes.position.count).fill(200),4,true));was.tone=Array.from(g.attributes.tone.array)
 g.addGroup(0,30,0);const n=g.attributes.position.count;welded(g);assert.ok(g.index);assert.ok(g.attributes.position.count<n*.3);assert.equal(g.index.count,n);assert.deepEqual(spread(g),was);assert.ok(g.attributes.tone.normalized);assert.equal(g.groups.length,1)
 setEngine(undefined)
})
test('what gains nothing, and what cannot be joined, stays as it is',()=>{
 setEngine(e)
 // Every corner is its own.
 const lone=new T.BufferGeometry();lone.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:900},(_,i)=>i),3));assert.equal(welded(lone).index,null)
 const row=new T.PlaneGeometry(1,1,4,4).toNonIndexed();row.setAttribute('at',new T.InstancedBufferAttribute(new Float32Array(9),3));assert.equal(welded(row).index,null)
 const has=new T.PlaneGeometry(),index=has.index;assert.equal(welded(has).index,index)
 setEngine(undefined);const bare=new T.PlaneGeometry(1,1,4,4).toNonIndexed();assert.equal(welded(bare).index,null)
})
