// The pictures of the packaged game: a KTX2 file with blocks folded by our own packer.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Engine} from '../../web/engine/engine'
import {fold,ours,unfold,type Blocks} from '../../web/view/blocks'
import {textureOf} from '../../web/view/blocks-read'
import {read} from '../../node_modules/three/examples/jsm/libs/ktx-parse.module.js'
import {RGBA_BPTC_Format,SRGBColorSpace} from 'three'
const e=new Engine(new WebAssembly.Module(readFileSync(new URL('../../public/engine.wasm',import.meta.url))))
let seed=7;const rnd=()=>(seed=Math.imul(seed^seed>>>15,2246822519)+1|0)>>>0
const sample=(width:number,height:number,layers:number,rough=false):Blocks=>({width,height,layers,srgb:true,levels:Array.from({length:Math.floor(Math.log2(Math.max(width,height)))+1},(_,i)=>{
 const w=Math.max(1,width>>i),h=Math.max(1,height>>i),n=Math.ceil(w/4)*Math.ceil(h/4)*16*Math.max(1,layers)
 return {width:w,height:h,data:Uint8Array.from({length:n},(_,k)=>rough?rnd():k%16<8?64:(k>>6)*7)}
})})
test('what goes in comes out, also layers and what cannot be made smaller',()=>{
 for(const b of [sample(256,128,0),sample(64,64,5),sample(100,60,0),sample(64,64,0,true)]){const f=fold(e,b,16);assert.ok(ours(f));assert.deepEqual(unfold(e,f),b)}
 const smooth=sample(512,512,0);assert.ok(fold(e,smooth,16).length<smooth.levels[0].data.length/10)
})
test('it is a KTX2 file as the standard has it',()=>{
 const f=fold(e,sample(256,128,3),16),k=read(f)
 assert.deepEqual([k.vkFormat,k.pixelWidth,k.pixelHeight,k.layerCount,k.faceCount,k.levels.length],[146,256,128,3,1,9])
 assert.deepEqual([k.dataFormatDescriptor[0].colorModel,k.dataFormatDescriptor[0].transferFunction,k.dataFormatDescriptor[0].colorPrimaries],[134,2,1])
})
test('a damaged file and one of another kind are refused',()=>{
 const f=fold(e,sample(256,256,0),16)
 assert.throws(()=>unfold(e,f.slice(0,f.length-400)));assert.equal(ours(readFileSync(new URL('../../public/horse/form.ktx2',import.meta.url))),false)
 const wrong=f.slice();new DataView(wrong.buffer).setUint32(20,1024,true);assert.throws(()=>unfold(e,wrong))
})
test('as a texture',()=>{
 const t=textureOf(sample(64,64,5));assert.equal(t.format,RGBA_BPTC_Format);assert.equal(t.colorSpace,SRGBColorSpace);assert.equal(t.image.depth,5);assert.equal(t.mipmaps.length,7)
})
