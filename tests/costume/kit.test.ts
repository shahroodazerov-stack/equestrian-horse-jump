// The person and what he wears lie in two files, so that two people can work on them, and the suit
// leaves room for the lamps of the night: graphics cards read sixteen textures in one draw, no more.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {stage} from '../people/jolt-kit'
const names=['elena','marcus','marta','halvard','luana','valentin']
const read=(file:string)=>{const d=readFileSync(new URL('../../public/rider/'+file+'.glb',import.meta.url));return JSON.parse(d.toString('utf8',20,20+d.readUInt32LE(12)))}
const parts=(doc:ReturnType<typeof read>)=>doc.meshes.flatMap((m:{primitives:{extras:{part:string}}[]})=>m.primitives.map(p=>p.extras.part)) as string[]
test('six riders, each a person and a suit',()=>{
 for(const n of names){
  const person=read(n),suit=read(n+'-suit')
  assert.deepEqual(parts(person).sort(),['eye','hair','skin','strand'],n)
  assert.deepEqual(parts(suit).sort(),['badge','boot','collar','hard','hide','jersey','linen','shell','stand','tails','twill','vest','wool'],n)
  assert.deepEqual(Object.keys(person.extras.fit).filter(k=>k in suit.extras.fit),[],n)
  assert.ok(suit.extras.bones.length>20&&person.extras.fit.neck,n)
 }
})
test('the suit reads four textures of its own at most',async()=>{
 for(const mode of [0,3]){
  const {actor}=await stage(false,mode),suit=actor.root.getObjectByName('Rider suit') as T.SkinnedMesh,m=suit.material as T.MeshPhysicalMaterial
  const shader={uniforms:{} as Record<string,T.IUniform>,vertexShader:T.ShaderLib.physical.vertexShader,fragmentShader:T.ShaderLib.physical.fragmentShader}
  m.onBeforeCompile(shader as never,undefined as never)
  const own=[...shader.fragmentShader.matchAll(/uniform (?:highp |lowp |mediump )?sampler\w+ (\w+)/g)].map(q=>q[1]).filter(n=>n.includes('_'))
  assert.ok(own.length>1&&own.length<=4,own.join());assert.equal(new Set(own).size,own.length)
  for(const n of own)assert.ok(shader.uniforms[n]?.value,n)
  assert.ok((shader.uniforms.weaves_.value as T.Texture).isTexture)
 }
})
