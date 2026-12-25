// Every compressed picture is a file that a card can take, is as new as its
// master, and is asked for by the game in the way it was made.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {existsSync,readFileSync,readdirSync} from 'node:fs'
import {bodies,master,mastersIn} from '../../tools/assets/compress-sets.mjs'
import {packed} from '../../web/view/packed'
const root=new URL('../../',import.meta.url).pathname,at=root+'public/',names=Object.keys(packed)
assert.ok(names.length>20,'there are compressed pictures')
let bytes=0
for(const [name,[w,h,layers,up,srgb,seal]] of Object.entries(packed)){
 const b=readFileSync(at+name+'.ktx2'),n=(i:number)=>b.readUInt32LE(i);bytes+=b.length
 assert.equal(b.toString('latin1',1,7),'KTX 20',name)
 assert.deepEqual([n(20),n(24),n(32)],[w,h,layers],name+' has the size that the list says')
 assert.ok(w%4===0&&h%4===0,name+': a card takes blocks of four by four')
 assert.equal(n(40),1+Math.floor(Math.log2(Math.max(w,h))),name+' carries all its smaller copies')
 // The transfer function in the description of the data: 2 is sRGB, 1 is linear.
 assert.equal(b[n(48)+4+8+2],srgb?2:1,name+(srgb?' holds colour':' holds numbers'))
 assert.equal(createHash('sha256').update(master(at,name)).digest('hex').slice(0,16),seal,'The WebP of '+name+' has changed. Run node tools/assets/compress.mjs '+name)
 assert.ok(!(up&&layers),name)
}
for(const f of readdirSync(at,{recursive:true}).map(String))if(f.endsWith('.ktx2'))assert.ok(packed[f.slice(0,-5)],f+' is not in the list. Run node tools/assets/compress.mjs --list')
for(const [file,folder] of Object.entries(bodies))for(const who of Object.keys(mastersIn(at+file)))assert.ok(packed[folder+'/'+who],folder+'/'+who+' is in '+file+' and not compressed. Run node tools/assets/compress.mjs '+folder)
assert.ok(existsSync(root+'node_modules/three/examples/jsm/libs/basis/basis_transcoder.wasm'))
console.log('pictures: ok, '+names.length+' compressed, '+(bytes/1048576).toFixed(0)+' MB')
