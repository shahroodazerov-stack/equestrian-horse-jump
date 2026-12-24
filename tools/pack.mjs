import {readFileSync,writeFileSync,readdirSync,copyFileSync,rmSync,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {gzipSync} from 'node:zlib'
import {credit} from './credits.mjs'
import {alsoWebp} from './assets/compress-sets.mjs'
// GAME names another folder for a build that is not to be shipped.
const dist=process.env.GAME||'dist'
let hash=d=>createHash('sha256').update(d).digest('hex')
for(let [source,name] of [['@fontsource/barlow-condensed/LICENSE','Barlow'],['@fontsource-variable/archivo/LICENSE','Archivo'],['three/LICENSE','Three']])copyFileSync('node_modules/'+source,dist+'/'+name+'-license.txt')
copyFileSync('node_modules/typescript/LICENSE.txt',dist+'/Basis-license.txt') // Apache 2.0, the licence of the part that unpacks pictures
// A picture that stays compressed on the card ships once. Its WebP is the master
// and stays here, except where the game also paints with it.
for(const f of readdirSync(dist,{recursive:true}).map(f=>String(f).replaceAll('\\','/')).filter(f=>f.endsWith('.ktx2'))){
 const master=dist+'/'+f.slice(0,-5)+'.webp'
 if(existsSync(master)&&!alsoWebp(f.slice(0,-5)))rmSync(master)
}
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
 if(/^(sky|footing|country|trees|flora|wear|cloth|wild|land|horse|rider|crowd|stable|venues|places)\//.test(id))throw Error('Missing credit '+id)
 if(id==='sound/stride.wav')return {id,author:'craigsmith, gbnelso, Garuda1982 and mrrap4food',source:'Freesound CC0 recordings via tools/field_audio.py, see docs/field-audio.md',rights:'CC0 1.0',status:'runtime',bytes:buf.length,gzip:gzipSync(buf).length,sha256:hash(buf),modification:'Forty trimmed, filtered and faded mono cues at 24 kHz',clips:[{duration:10.72}],estimatedResident:buf.length}
 if(id.startsWith('sound/')){
  const duration=({'tribune.mp3':6.15,'hillside.mp3':10.77,'finish.mp3':3.88,'before-the-bell.mp3':58.72})[id.slice(6)]
  if(!duration)throw Error('Missing credit '+id)
  return {id,author:'The Last Stride with Suno',source:'audio-source/'+id.slice(6)+' via tools/sound.py',rights:'Suno generated output, see docs/sound.md',status:'runtime',bytes:buf.length,gzip:gzipSync(buf).length,sha256:hash(buf),modification:'Stereo edit, gain and encode at 32 kHz',clips:[{duration}],estimatedResident:Math.ceil(duration*32000)*8}
 }
 const author=id.includes('barlow')||id.includes('Barlow')?'Barlow Project Authors':id.includes('archivo')||id.includes('Archivo')?'Archivo Project Authors':id.includes('Three')?'Three.js authors':'The Last Stride'
 const source=id==='extension.json'?'tests/studies/extension.ts':id==='thalia.json'?'tests/push-off.ts':id==='orion.json'?'tests/orion.ts':id.endsWith('wasm')?'sim/'+id.slice(0,-5)+'.cpp':id.includes('woff')?'npm / Fontsource':'Vite / web and content'
 const rights=author.includes('Project')?'OFL 1.1':author.includes('Three')?'MIT':'Original work with bundled dependencies credited in licenses'
 return {id,author,source,rights,status:'runtime',bytes:buf.length,gzip:gzipSync(buf).length,sha256:hash(buf),modification:'See build recipe',estimatedResident:buf.length}
})
writeFileSync(dist+'/manifest.json',JSON.stringify(manifest,null,2))
let version=hash(JSON.stringify(manifest)).slice(0,16)
console.log({version,bytes:manifest.reduce((n,f)=>n+f.bytes,0),gzip:manifest.reduce((n,f)=>n+f.gzip,0)})
// Staging adds a private link to index.html, all package data and scripts stay identical.
const records=manifest.map(m=>['./'+m.id,m.id==='index.html'?null:m.sha256])
records.push(['./manifest.json',hash(readFileSync(dist+'/manifest.json'))])
writeFileSync(dist+'/sw.js',`const version='${version}', files=${JSON.stringify(records)}\n`+readFileSync('tools/worker.js','utf8'))
