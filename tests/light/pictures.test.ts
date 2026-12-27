// Every compressed picture is a file that a card can take, is as new as its
// master, and is asked for by the game in the way it was made.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {existsSync,readFileSync,readdirSync} from 'node:fs'
import {alsoWebp,bodies,master,mastersIn} from '../../tools/assets/compress-sets.mjs'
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
// The packed game leaves the WebP of a compressed picture out. Whoever reads one
// by its own name, and not through picture(), has to have it kept.
let plain=0
for(const f of readdirSync(root+'web',{recursive:true}).map(String))if(f.endsWith('.ts')&&f!=='view/textures.ts'&&f!=='view/packed.ts'){
 const text=readFileSync(root+'web/'+f,'utf8'),both=/import .*\bpicture\b.*view\/textures'/.test(text)
 // A file that reads both ways names the few of its own just before: if(name==='turf').
 const near=both?[...text.matchAll(/\.webp/g)].map(m=>text.slice(Math.max(0,m.index-200),m.index)).join('\n'):text
 const said=[...near.matchAll(both?/\bname==='([\w./-]+)'/g:/'([\w./-]+)'/g)].map(m=>m[1])
 const folders=[...text.matchAll(/[`'](?:\.\/)?([\w/-]+\/)(?:\$\{[^}]*\}|'\+[\w.]+\+')\.webp/g)].map(m=>m[1]),asked=new Set(folders.flatMap(d=>said.map(n=>d+n)))
 for(const n of said)if(n.endsWith('.webp'))asked.add(n.replace('./','').slice(0,-5))
 if(/'\.\/'\+\w+\+'\.webp'/.test(text))for(const n of said)asked.add(n)
 for(const n of asked)if(packed[n]){plain++;assert.ok(alsoWebp(n),`web/${f} reads ${n}.webp, which the packed game leaves out. Give it also:1 in tools/assets/compress-sets.mjs`)}
}
assert.ok(plain>=6,'the ground at the stable door and the floor of the big screen are read by name: '+plain)
assert.ok(existsSync(root+'node_modules/three/examples/jsm/libs/basis/basis_transcoder.wasm'))
console.log('pictures: ok, '+names.length+' compressed, '+(bytes/1048576).toFixed(0)+' MB')
