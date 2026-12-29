// Shapes that nobody sees yet are sent behind the loading screen (web/view/send.ts).
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {sendShapes} from '../../web/view/send'
const shape=(n:number)=>{const g=new T.BufferGeometry();for(const k of ['position','normal'])g.setAttribute(k,new T.BufferAttribute(new Float32Array(3*n),3));g.setIndex(new T.BufferAttribute(new Uint16Array(3*n),1));return g}
test('Each large list once, in turns, and everything is as it was afterwards',()=>{
 const root=new T.Group(),big=shape(9000),hidden=new T.Mesh(big),twin=new T.Mesh(big),apart=new T.Mesh(shape(9000)),small=new T.Mesh(shape(50)),row=new T.InstancedMesh(shape(9000),undefined,2)
 hidden.visible=false;apart.layers.mask=0;root.add(hidden,twin,apart,small,row)
 const moving=shape(9000);(moving.attributes.normal as T.BufferAttribute).setUsage(T.DynamicDrawUsage);root.add(new T.Mesh(moving))
 const sent=new Map<object,number>(),before='before',note=(a:object|null)=>{if(a)sent.set(a,(sent.get(a)??0)+1)};let target:unknown=before;const met:T.BufferGeometry[]=[]
 const r={shadowMap:{autoUpdate:true,needsUpdate:true},getRenderTarget:()=>target,setRenderTarget(t:unknown){target=t},render(scene:T.Scene){assert.notEqual(target,before);assert.equal(r.shadowMap.needsUpdate,false);const g=(scene.children[0] as T.Mesh).geometry;if(!g.drawRange.count){met.push(g);return}if(g.index)note(g.index);else note(g.attributes.position)}}
 let turns=0;for(const _ of sendShapes(r as unknown as T.WebGLRenderer,root,1e5)){turns++;assert.equal(target,before);assert.deepEqual(r.shadowMap,{autoUpdate:true,needsUpdate:true})}
 const want=[big,row.geometry].flatMap(g=>[g.attributes.position,g.attributes.normal,g.index!]).concat(moving.attributes.position,moving.index!)
 assert.equal(sent.size,want.length);for(const a of want)assert.equal(sent.get(a),1)
 assert.ok(turns>=4)
 // three has seen each shape itself once, or it would not take its lists off the card with it.
 assert.deepEqual(new Set(met),new Set([big,row.geometry,moving]));assert.equal(met.length,3)
 for(const g of met){assert.equal(g.drawRange.count,Infinity);assert.equal(g.boundingSphere,null)}
})
