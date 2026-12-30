import {readFileSync,writeFileSync,readdirSync,copyFileSync,rmSync,existsSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {gzipSync} from 'node:zlib'
import {credit} from './credits.mjs'
import {alsoWebp} from './assets/compress-sets.mjs'
import {lighterModels} from './speed/models.mjs'
// GAME names another folder for a build that is not to be shipped.
const dist=process.env.GAME||'dist'
let hash=d=>createHash('sha256').update(d).digest('hex')
for(let [source,name] of [['@fontsource/barlow-condensed/LICENSE','Barlow'],['@fontsource-variable/archivo/LICENSE','Archivo'],['@fontsource-variable/saira/LICENSE','Saira'],['three/LICENSE','Three']])copyFileSync('node_modules/'+source,dist+'/'+name+'-license.txt')
copyFileSync('node_modules/typescript/LICENSE.txt',dist+'/Basis-license.txt') // Apache 2.0, the licence of the part that unpacks pictures
// A picture that stays compressed on the card ships once. Its WebP is the master
// and stays here, except where the game also paints with it.
for(const f of readdirSync(dist,{recursive:true}).map(f=>String(f).replaceAll('\\','/')).filter(f=>f.endsWith('.ktx2'))){
 const master=dist+'/'+f.slice(0,-5)+'.webp'
 if(existsSync(master)&&!alsoWebp(f.slice(0,-5)))rmSync(master)
}
await lighterModels(dist)
// Optional peer build hooks (geom-pieces offline DAG baker, audio-wasm Opus transcoder).
if(existsSync('tools/assets/bake-pieces.mjs')){
 try{const m=await import('./assets/bake-pieces.mjs');if(typeof m.bakePieces==='function')await m.bakePieces(dist)}
 catch(e){console.warn('bakePieces skipped:',e?.message??e)}
}
if(existsSync('tools/assets/audio-opus.mjs')){
 try{const m=await import('./assets/audio-opus.mjs');if(typeof m.encodeAudioOpus==='function')await m.encodeAudioOpus(dist)}
 catch(e){console.warn('encodeAudioOpus skipped:',e?.message??e)}
}
// Build indexed binary EQMP boot metadata mega-pack (collapses core JSON/index fetches into 1 read).
try{
 const bootMeta=['rounds.json','trees/trees.json','trees/wild.json','trees/near/near.json','sky/plates.json','land/land.json','extension.json','thalia.json','orion.json'].filter(p=>existsSync(dist+'/'+p))
 if(bootMeta.length){
  const {crc32}=await (async()=>{
   // Inline pure EQMP writer so tools/pack.mjs runs under plain `node tools/pack.mjs` without tsx.
   const tbl=new Uint32Array(256)
   for(let i=0;i<256;i++){let c=i;for(let k=0;k<8;k++)c=(c&1)?(0xedb88320^(c>>>1)):(c>>>1);tbl[i]=c>>>0}
   return {crc32:(b,from=0,len=b.length-from)=>{let c=0xffffffff;for(let i=from,end=from+len;i<end;i++)c=tbl[(c^b[i])&0xff]^(c>>>8);return (c^0xffffffff)>>>0}}
  })()
  // Use engine.wasm eq_lz when available for compact LZ-compressed EQMP payloads.
  let lz
  if(existsSync(dist+'/engine.wasm')){
   const mod=new WebAssembly.Module(readFileSync(dist+'/engine.wasm'))
   const clock=()=>performance.now()
   let mem
   const inst=new WebAssembly.Instance(mod,{
    wasi_snapshot_preview1:{fd_write:(_,__,___,d)=>{new DataView(mem.buffer).setUint32(d,0,true);return 0},fd_close:()=>0,fd_seek:()=>70,fd_read:()=>8,clock_time_get:(_,__,t)=>{new DataView(mem.buffer).setBigUint64(t,BigInt(Math.round(clock()*1e6)),true);return 0},proc_exit:c=>{throw Error('exit '+c)},environ_sizes_get:(n,b)=>{const v=new DataView(mem.buffer);v.setUint32(n,0,true);v.setUint32(b,0,true);return 0},environ_get:()=>0},
    env:{emscripten_notify_memory_growth:()=>{},emscripten_get_now:clock}
   })
   mem=inst.exports.memory;inst.exports._initialize();inst.exports.eq_start(0)
   lz=inst.exports
  }
  const enc=new TextEncoder(),prepared=[]
  for(const name of bootMeta){
   const raw=new Uint8Array(readFileSync(dist+'/'+name)),nameBytes=enc.encode(name),rawCrc=crc32(raw)
   let codec=0,data=raw
   if(lz&&raw.byteLength>=256){
    const room=lz.eq_lz_room(raw.byteLength),src=lz.eq_alloc(raw.byteLength,8),dst=lz.eq_alloc(room,8)
    try{
     new Uint8Array(lz.memory.buffer,src,raw.byteLength).set(raw)
     const n=lz.eq_lz(src,raw.byteLength,dst,48)
     if(n>0&&n+64<raw.byteLength&&n<raw.byteLength*0.95){data=new Uint8Array(lz.memory.buffer,dst,n).slice();codec=1}
    }finally{lz.eq_free(dst,room,8);lz.eq_free(src,raw.byteLength,8)}
   }
   prepared.push({nameBytes,codec,data,rawSize:raw.byteLength,crc:rawCrc})
  }
  let tocBytes=0;for(const p of prepared)tocBytes+=20+p.nameBytes.byteLength
  const dataStart=(24+tocBytes+7)&~7
  let dataLen=0;const offsets=[]
  for(const p of prepared){dataLen=(dataLen+7)&~7;offsets.push(dataLen);dataLen+=p.data.byteLength}
  const out=new Uint8Array(dataStart+dataLen),v=new DataView(out.buffer)
  let at=24
  for(let i=0;i<prepared.length;i++){
   const p=prepared[i]
   v.setUint16(at,p.nameBytes.byteLength,true);out[at+2]=p.codec;out[at+3]=0
   v.setUint32(at+4,offsets[i],true);v.setUint32(at+8,p.data.byteLength,true);v.setUint32(at+12,p.rawSize,true);v.setUint32(at+16,p.crc,true)
   out.set(p.nameBytes,at+20);at+=20+p.nameBytes.byteLength;out.set(p.data,dataStart+offsets[i])
  }
  v.setUint32(0,0x504d5145,true);v.setUint32(4,1,true);v.setUint32(8,prepared.length,true);v.setUint32(12,tocBytes,true);v.setUint32(16,dataStart,true);v.setUint32(20,crc32(out,24,tocBytes),true)
  mkdirSync(dist+'/packs',{recursive:true})
  writeFileSync(dist+'/packs/boot.eqmp',out)
 }
}catch(e){console.warn('EQMP boot pack skipped:',e?.message??e)}

let files=readdirSync(dist,{recursive:true,withFileTypes:true}).filter(f=>f.isFile()).map(f=>(f.parentPath+'/'+f.name).slice(dist.length+1)).filter(name=>name!=='sw.js'&&name!=='manifest.json').sort()
// A picture takes four bytes a pixel on the card, plus its smaller copies.
function resident(id,b){
 // Compressed pictures take one byte for each pixel.
 if(id.endsWith('.ktx2'))return Math.ceil(b.readUInt32LE(20)*b.readUInt32LE(24)*Math.max(1,b.readUInt32LE(32))*4/3)
 if(!id.endsWith('.webp'))return b.length
 const kind=b.toString('latin1',12,16)
 const [w,h]=kind==='VP8X'?[1+b.readUIntLE(24,3),1+b.readUIntLE(27,3)]:kind==='VP8L'?[1+(b.readUInt32LE(21)&16383),1+(b.readUInt32LE(21)>>>14&16383)]:[b.readUInt16LE(26)&16383,b.readUInt16LE(28)&16383]
 return Math.ceil(w*h*4*(/^(stable|venues|home)/.test(id)?1:4/3))
}
let manifest=files.map(id=>{
 const buf=readFileSync(dist+'/'+id)
 const made=credit(id)
 if(made)return {id,...made,status:'runtime',bytes:buf.length,gzip:gzipSync(buf).length,sha256:hash(buf),estimatedResident:resident(id,buf)}
 if(/^(sky|footing|country|trees|flora|wear|cloth|wild|land|horse|rider|crowd|stable|venues|places|models)\//.test(id))throw Error('Missing credit '+id)
 if(id==='sound/stride.wav')return {id,author:'craigsmith, gbnelso, Garuda1982 and mrrap4food',source:'Freesound CC0 recordings via tools/field_audio.py, see docs/field-audio.md',rights:'CC0 1.0',status:'runtime',bytes:buf.length,gzip:gzipSync(buf).length,sha256:hash(buf),modification:'Forty trimmed, filtered and faded mono cues at 24 kHz',clips:[{duration:10.72}],estimatedResident:buf.length}
 if(id.startsWith('sound/'))throw Error('Missing credit '+id)
 const author=id.includes('barlow')||id.includes('Barlow')?'Barlow Project Authors':id.includes('archivo')||id.includes('Archivo')?'Archivo Project Authors':id.includes('saira')||id.includes('Saira')?'Saira Project Authors':id.includes('Three')?'Three.js authors':'Showjumper'
 const source=id==='extension.json'?'tests/studies/extension.ts':id==='thalia.json'?'tests/push-off.ts':id==='orion.json'?'tests/orion.ts':id.startsWith('packs/')?'tools/pack.mjs':id.startsWith('pieces/')?'tools/assets/bake-pieces.mjs':/^engine(-threads)?\.(wasm|js)$/.test(id)?'engine/':id.endsWith('wasm')?'sim/'+id.slice(0,-5)+'.cpp':id.includes('woff')?'npm / Fontsource':'Vite / web and content'
 const rights=author.includes('Project')?'OFL 1.1':author.includes('Three')?'MIT':'Original work with bundled dependencies credited in licenses'
 return {id,author,source,rights,status:'runtime',bytes:buf.length,gzip:gzipSync(buf).length,sha256:hash(buf),modification:'See build recipe',estimatedResident:buf.length}
})
writeFileSync(dist+'/manifest.json',JSON.stringify(manifest,null,2))
let version=hash(JSON.stringify(manifest)).slice(0,16)
console.log({version,bytes:manifest.reduce((n,f)=>n+f.bytes,0),gzip:manifest.reduce((n,f)=>n+f.gzip,0)})
// Staging adds a private link to index.html, all package data and scripts stay identical.
const records=manifest.map(m=>['./'+m.id,m.id==='index.html'?null:m.sha256])
const manifestHash=hash(readFileSync(dist+'/manifest.json'))
records.push(['./manifest.json',manifestHash])
// Boot-shell-only precache (<1 MB) for sw.js install: includes index.html, manifest.json, rounds.json,
// boot EQMP pack, and small boot CSS/entry JS referenced by index.html; all heavy venues cache on demand.
const html=existsSync(dist+'/index.html')?readFileSync(dist+'/index.html','utf8'):''
const htmlRefs=new Set([...html.matchAll(/(?:src|href)="\.\/([^"]+)"/g)].map(m=>m[1]))
const shellBudget=960*1024
let shellBytes=0
const shell=['./index.html','./manifest.json']
const shellPriority=manifest.filter(m=>m.id==='rounds.json'||m.id==='packs/boot.eqmp'||htmlRefs.has(m.id)||/^assets\/(early|index)-.*\.(js|css)$/.test(m.id)).sort((a,b)=>(a.id==='rounds.json'?-1:b.id==='rounds.json'?1:a.bytes-b.bytes))
for(const m of shellPriority){
 const p='./'+m.id
 if(shell.includes(p))continue
 if(m.id==='rounds.json'||shellBytes+m.bytes<=shellBudget){shell.push(p);shellBytes+=m.bytes}
}
writeFileSync(dist+'/sw.js',`const version='${version}', files=${JSON.stringify(records)}, shell=${JSON.stringify(shell)}\n`+readFileSync('tools/worker.js','utf8'))
