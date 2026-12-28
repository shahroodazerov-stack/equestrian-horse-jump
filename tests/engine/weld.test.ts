// Equal corners found by the engine are those that script finds, in the same order.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {Engine,setEngine} from '../../web/engine/engine'
import {joinCorners} from '../../web/view/corners'
const e=new Engine(new WebAssembly.Module(readFileSync('public/engine.wasm')))
test('with and without the engine a shape comes out the same',()=>{
 for(const of of [new T.SphereGeometry(1,40,30),new T.TorusKnotGeometry(1,.3,200,12),new T.BoxGeometry(1,2,3,4,5,6)])for(const always of [false,true]){
  const [a,b]=[0,1].map(way=>{const g=of.toNonIndexed();g.clearGroups();setEngine(way?e:undefined);assert.ok(joinCorners(g,always));return g})
  assert.deepEqual(a.index!.array,b.index!.array);for(const k of Object.keys(a.attributes))assert.deepEqual(a.attributes[k].array,b.attributes[k].array)
 }
 setEngine(undefined)
})
