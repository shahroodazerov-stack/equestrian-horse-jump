import assert from 'node:assert/strict'
import * as T from 'three'
import {pair} from '../../web/pair'
import {receiveLight} from '../../web/riding-light'
import {plume} from '../../web/tail'
import {schooling} from '../../content/courses'
import {mare} from '../rig-canvas'

// The tail knows nothing of the frame before, so a replay may run backwards.
{
 const root=new T.Group(),tail=plume(root,false),p=tail.mesh.geometry.attributes.position
 const at=(t:number)=>{tail.set(t,6.5,9.4*t,0,.1,0,0);return Float32Array.from(p.array)}
 const first=at(4.2);at(9.7);at(1.1);const again=at(4.2)
 assert(first.every((v,i)=>v===again[i]),'the tail remembers')
 assert(first.every(Number.isFinite))
 const single=root.getObjectByName('Tail strands') as T.Mesh
 // Drawn strand by strand, with fewer joints from a horse's length behind him on: the index holds both, and the range
 // says which one is drawn. 112 000 close up (146 000 until round 12), and no strand goes into a shadow or a mirror.
 const count=(single.geometry as T.InstancedBufferGeometry).instanceCount*single.geometry.drawRange.count/3;assert(count>50000&&count<=115000,`${count} triangles of single strands`);assert(!single.castShadow)
}
// Neither single strands nor short hair on low, and on high no more than agreed.
const whole=(o:T.Object3D)=>{while(o.parent)o=o.parent;return o as T.Group}
const low=whole(pair(await mare(true),0,0,true,schooling).horse)
assert(!low.getObjectByName('Tail strands')&&!low.getObjectByName('Short hair'))
const {horse}=pair(await mare(false),0,0,false,schooling) as unknown as {horse:T.SkinnedMesh},rich=whole(horse)
const fur=rich.getObjectByName('Short hair') as T.SkinnedMesh,g=fur.geometry as T.InstancedBufferGeometry
assert(g.instanceCount*g.index!.count/3<=120000)
// The short hair borrows the shader of the coat. A show ground adds its light to
// both afterwards, and what it adds must stand only once in each: declared twice
// the shader does not compile, and the horse is bald without a word in any test.
const map=new T.Data3DTexture(new Uint8Array(4),1,1,1),release=receiveLight(rich,map)
for(const o of [horse,fur]){
 const m=o.material as T.MeshPhysicalMaterial,base=T.ShaderLib.physical
 const shader={uniforms:T.UniformsUtils.clone(base.uniforms),vertexShader:base.vertexShader,fragmentShader:base.fragmentShader}
 m.onBeforeCompile(shader as unknown as T.WebGLProgramParametersWithUniforms,undefined as unknown as T.WebGLRenderer)
 for(const once of ['uniform highp sampler3D riding;','vec3 coatPoint=','varying vec3 restAt'])assert.equal(shader.fragmentShader.split(once).length,2,o.name+' '+once)
 assert.equal(shader.fragmentShader.split('varying vec4 tuftAt').length,o===fur?2:1)
}
release()
console.log('tail and short hair',g.instanceCount)
