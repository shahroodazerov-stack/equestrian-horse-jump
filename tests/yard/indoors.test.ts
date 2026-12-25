// The box takes light from everything that stands in it, once. A headcollar on another horse is a copy of the same brass that still
// asks the first for its shader, and when both had come indoors the words stood there twice and the brass was not drawn.
import assert from 'node:assert/strict'
import * as T from 'three'
import {indoors} from '../../web/yard/barn/things'
const brass=new T.MeshStandardMaterial(),copy=brass.clone(),box=(m:T.Material)=>new T.Mesh(new T.BufferGeometry(),m)
copy.onBeforeCompile=(s,r)=>brass.onBeforeCompile(s,r)
const plane={value:new T.Vector4(1,0,0,2)};indoors(box(copy),plane);indoors(box(brass));indoors(box(brass))
for(const m of [brass,copy]){
 const s={uniforms:{} as Record<string,unknown>,vertexShader:'#include <project_vertex>',fragmentShader:'vec3 totalDiffuse ='}
 m.onBeforeCompile(s as never,undefined as never)
 assert.equal(s.vertexShader.split('varying float inside_;').length,2);assert.equal(s.fragmentShader.split('varying float inside_;').length,2)
 assert.equal(s.uniforms.indoors_===plane,m===copy,'Each goes by the door of its own box')
}
console.log('what stands in the box is in the shade of it once')
