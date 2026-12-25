// Light from behind goes through the ends of fibres, so cloth has a soft bright edge. A rein, a stirrup and a
// polished boot have no fibres: with that edge the rein stood as grey as tin before the rider in a bright hall.
import assert from 'node:assert/strict'
import * as T from 'three'
import {litByPlace} from '../../web/light/bounce'
import {receiveLight} from '../../web/riding-light'
import {fibresOf} from '../../web/people/suit'
import {supple} from '../../web/costume/fabrics'

function edge(key:string){
 const m=new T.MeshPhysicalMaterial();m.customProgramCacheKey=()=>key;litByPlace(m,new T.Texture(),false)
 const shader={uniforms:{},vertexShader:'',fragmentShader:T.ShaderLib.physical.fragmentShader};m.onBeforeCompile(shader as never,undefined as never)
 const found=/float fuzz_=([^;]+);/.exec(shader.fragmentShader);assert.ok(found,key);return found[1]
}
for(const key of ['tack-rein','tack-leather','tack-steel'])assert.equal(Number(edge(key)),0,key)
for(const key of ['tack-fleece','tack-quilt'])assert.ok(Number(edge(key))>.5,key)
// Fine worsted is shorn short: less than fleece, more than nothing.
assert.ok(Number(edge('tack-sleeve-wool'))>.2&&Number(edge('tack-sleeve-wool'))<.5)
assert.ok(Number(edge('hide-30'))>0&&Number(edge('hide-30'))<.5)
assert.match(edge('tack-suit-wool'),/sheens_\[kind_\]\.w/)
const plain={uniforms:{},pars:'',colour:''}
assert.equal(fibresOf({rough:.4,coat:.4,...plain}),0)
assert.equal(fibresOf({rough:.4,...plain}),0)
assert.equal(fibresOf({rough:.8,sheen:.2,...plain}),1)
const glove=fibresOf(supple(new T.Color('#1b1b1d'),new T.Color('#1b1b1d'),new T.Texture()));assert.ok(glove>0&&glove<.5)
console.log('edge of leather 0, of a glove',glove,'of cloth',edge('tack-sleeve-wool'))
// The pair that rides beside him wears copies of coats, some of which have the light of the place already.
{
 const m=new T.MeshPhysicalMaterial();litByPlace(m,new T.Texture(),false)
 const copy=m.clone();copy.onBeforeCompile=m.onBeforeCompile;copy.customProgramCacheKey=m.customProgramCacheKey;litByPlace(copy,new T.Texture(),false)
 const shader={uniforms:{},vertexShader:'',fragmentShader:T.ShaderLib.physical.fragmentShader};copy.onBeforeCompile(shader as never,undefined as never)
 assert.equal(shader.fragmentShader.split('vec3 roomRay(').length,2)
}
// A rein is one material for every pair in the ring. It takes the light of the ring once, however many
// come, or each of them would need a shader of its own. And it keeps it until the last one has gone.
{
 const rein=new T.MeshPhysicalMaterial(),pairs=[0,1,2].map(()=>{const g=new T.Group();g.add(new T.Mesh(new T.BufferGeometry(),rein));return g}),map=new T.Data3DTexture(new Uint8Array(4),1,1,1),plain=rein.customProgramCacheKey()
 const gone=pairs.map(p=>receiveLight(p,map)),lit=rein.customProgramCacheKey();assert.equal(lit,plain+'-riding-light')
 gone[0]();gone[1]();assert.equal(rein.customProgramCacheKey(),lit);gone[2]();assert.equal(rein.customProgramCacheKey(),plain)
}
