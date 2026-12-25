// The shader of the country's ground is put together from many texts, and which of them depends on the
// course. A # that does not begin its line does not compile, and then the whole ground is missing.
import assert from 'node:assert/strict'
import * as T from 'three'
import {trails} from '../../content/country'
import {biomes} from '../../web/wild-lands'
import {relief} from '../../web/wild-relief'
import {groundMaterial,loadWildGround} from '../../web/wild-ground'
// No pictures are needed for the text: one dot stands in for every sheet.
const ink={clearRect(){},drawImage(){},getImageData:()=>({data:new Uint8Array(4)})}
Object.assign(globalThis,{Image:class{src='';naturalWidth=4;naturalHeight=3;async decode(){}},document:{createElement:()=>({getContext:(k:string)=>k==='2d'?ink:null})}})
const say=console.error;console.error=console.warn=()=>{}
await loadWildGround();console.error=say
const std=T.ShaderLib.standard,lands=Object.keys(biomes) as (keyof typeof biomes)[]
for(const land of lands)for(const low of [false,true]){
 const c=trails.find(t=>t.land===land);assert.ok(c,land)
 const r=relief(c)!;r.map??=new T.DataTexture(new Uint8Array(4),1,1)
 const s={uniforms:{} as Record<string,T.IUniform>,vertexShader:std.vertexShader,fragmentShader:std.fragmentShader}
 groundMaterial(r,new T.Vector3(1,2,1),{value:new T.Vector3()},{value:0},low).onBeforeCompile(s as never,undefined as never)
 for(const text of [s.vertexShader,s.fragmentShader])for(const line of text.split('\n'))
  assert.ok(!/^\s*[^\s#/].*#(define|undef|if|ifdef|ifndef|else|elif|endif|include)\b/.test(line.replace(/\/\/.*/,'')),`${land}: ${line.trim().slice(-120)}`)
}
console.log('The ground of',lands.length,'countries is put together line by line')
