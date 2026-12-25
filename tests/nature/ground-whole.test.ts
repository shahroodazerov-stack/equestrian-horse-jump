// The shader of the ground is put together from parts, other parts in every landscape. An instruction of the
// preprocessor that does not begin its line breaks it, and the ground is gone without a word.
import assert from 'node:assert/strict'
import * as T from 'three'
import {trails} from '../../content/country'
import {relief} from '../../web/wild-relief'
import {groundMaterial} from '../../web/wild-ground'

let n=0;const lands=new Set<string>()
for(const c of trails){
 if(lands.has(c.land!))continue;lands.add(c.land!)
 const r=relief(c)!
 for(const low of [false,true]){
  const m=groundMaterial(r,new T.Vector3(.4,.7,.5),{value:new T.Vector3()},{value:0},low),s=T.ShaderLib.standard
  const shader={uniforms:{} as Record<string,T.IUniform>,vertexShader:s.vertexShader,fragmentShader:s.fragmentShader}
  m.onBeforeCompile(shader as never,undefined as never)
  for(const text of [shader.vertexShader,shader.fragmentShader]){
   for(const [i,line] of text.split('\n').entries())if(line.replace(/\/\/.*/,'').includes('#'))assert.match(line,/^\s*#/,`${c.land}${low?', Performance':''}, line ${i+1}: ${line.slice(0,160)}`)
   const count=(q:string)=>text.replace(/\/\/.*/g,'').split(q).length;assert.equal(count('{'),count('}'),c.land+': as many { as }');assert.equal(count('('),count(')'),c.land+': as many ( as )')
   n++
  }
 }
}
assert.ok(lands.size>=8,[...lands].join())
console.log(n+' shaders of the ground in '+lands.size+' landscapes are whole')
