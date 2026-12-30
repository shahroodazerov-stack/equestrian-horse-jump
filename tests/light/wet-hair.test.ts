// Hair and hide read the rain in their vertex shader. The shared block of numbers only reaches the fragment shader, so whatever
// the renderer, a wet material must be handed the wetness itself. Without it tail and mane hung dry and full in the rain.
import assert from 'node:assert/strict'
import * as T from 'three'
import {schooling} from '../../content/courses'
import {soak,soakFor,soakWith} from '../../web/light/soak'
import {weatherAt,type Conditions} from '../../web/light/conditions'
const pour:Conditions={seed:77,hour:14,cloud:1,rain:.8,wet:.9,mist:0,wind:[6,.6]}
soakFor({...schooling,conditions:pour},false)
const hair=new T.MeshStandardMaterial();hair.name='hair'
const dry={value:new T.Vector4()}
hair.onBeforeCompile=s=>{s.uniforms.soakNow=dry}
soak(hair,'coat');soakWith(weatherAt(pour,60),60)
const gl=new Proxy({},{get:(_,k)=>k==='createBuffer'?()=>({}):typeof k==='string'&&/^[A-Z]/.test(k)?1:()=>undefined})
for(const places of [undefined,{EqUber:3,EqContact:4}]){
 const shader={uniforms:{} as Record<string,T.IUniform>,vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader}
 hair.onBeforeCompile(shader as never,{places,getContext:()=>gl} as never)
 assert.ok(shader.uniforms.soakNow.value.x>.5,`hair stays dry ${places?'with':'without'} the shared block`)
}
