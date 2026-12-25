// Skin in the ring. The light of the place (web/light/bounce.ts) is laid over every material of the pair by day. It took skin for
// wool, and what the skin had found out about the shade under a peak was written over.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {litByPlace} from '../../web/light/bounce'
import {skinMaterial} from '../../web/people/skin-shader'
import {noShade} from '../../web/faces/face-shadow'
const none=()=>new T.Texture()
function skin(){
 const m=skinMaterial({maps:{pigment:none(),relief:none(),shade:none(),sun:none()},tone:[.6,.35,.25],shirt:new T.Color(),roots:0,beard:0,drawn:false,moves:{fold:[0,0,0,0]},felt:{},shade:noShade()} as never)
 litByPlace(m,none(),true)
 const shader={uniforms:{},vertexShader:T.ShaderLib.physical.vertexShader,fragmentShader:T.ShaderLib.physical.fragmentShader};m.onBeforeCompile(shader as never,undefined as never)
 return {text:shader.fragmentShader,key:m.customProgramCacheKey()}
}
test('no skin has the bright edge of wool',()=>{
 const {text,key}=skin(),found=/float fuzz_=([^;]+);/.exec(text);assert.ok(found);assert.equal(Number(found[1]),0,key)
})
test('the light of the place comes first, then skin says from where and in which colour, then it counts',()=>{
 const {text}=skin(),place=text.lastIndexOf('groundSeen('),own=text.lastIndexOf('irradiance*=here_*mix(stand_'),count=text.indexOf('#include <lights_fragment_end>')
 assert.ok(place>0&&own>place&&count>own,[place,own,count].join())
 // What the place gives is measured before it is replaced.
 assert.ok(text.indexOf('float here_=')>place&&text.indexOf('float here_=')<own)
})
