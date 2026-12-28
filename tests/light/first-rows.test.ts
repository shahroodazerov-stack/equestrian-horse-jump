// As many rows of a list as are used go to the card in one call (web/view/first-rows.ts).
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {firstRows} from '../../web/view/first-rows'
test('The whole picture first, then the rows in use, and the whole again after the card was lost',()=>{
 const t=new T.DataTexture(new Float32Array(4*8*10),8,10,T.RGBAFormat,T.FloatType),known=new Map<object,object>(),r={properties:{get:(o:object)=>known.get(o)??known.set(o,{}).get(o)}},high=()=>(t.image as {height:number}).height
 let v=t.version;firstRows(r,t,3,10);assert.equal(high(),10);assert.ok(t.version>v)
 known.set(t,{__webglInit:true});known.set(t.source,{__version:1});v=t.version;firstRows(r,t,3,10);assert.equal(high(),3);assert.ok(t.version>v);assert.equal(t.updateRanges.length,0)
 firstRows(r,t,30,10);assert.equal(high(),10);firstRows(r,t,0,10);assert.equal(high(),1)
 known.clear();firstRows(r,t,3,10);assert.equal(high(),10)
})
