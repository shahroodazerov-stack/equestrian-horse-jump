// THE SHADERS OF THE WINDOWS PROGRAM, COMPILED BEFORE A PLAYER HAS IT.
//   npm run build
//   npx tsx tools/windows/finished-shaders.mjs PROGRAM STORE            everything
//   npx tsx tools/windows/finished-shaders.mjs PROGRAM STORE --only=paris --card=nvidia --quality=3
//   npx tsx tools/windows/finished-shaders.mjs PROGRAM STORE --no-tour  only what was taken down already
// PROGRAM is Electron for Windows, unpacked. STORE keeps every text and every answer under its key,
// so after a change to the game only the shaders that changed are compiled. At the end it holds
//   ready/d3dcompiler_47.dll, ready/shaders.vault
// and SHADERS=STORE npm run build -- win32 in desktop/ puts both into the package.
import {execFileSync,spawn} from 'node:child_process'
import {cpSync,existsSync,mkdirSync,readdirSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {begin,end,env,start,z} from './wine.mjs'
const words=process.argv.slice(2),[program,to]=words.filter(w=>!w.startsWith('--')),here=import.meta.dirname,root=resolve(here,'../..'),real=process.platform==='win32'
if(!program||!to)throw Error('npx tsx tools/windows/finished-shaders.mjs PROGRAM STORE')
const store=resolve(to),bin=join(store,'bin'),taken=join(store,'taken'),done=join(store,'done'),ready=join(store,'ready');for(const d of [bin,taken,done,ready])mkdirSync(d,{recursive:true})
const ends=child=>new Promise((good,bad)=>child.on('error',bad).on('exit',code=>good(code)))
execFileSync('bash',['engine/stream/windows/build.sh',bin.replaceAll('\\','/')],{cwd:root,stdio:'inherit'})
const ms=['d3dcompiler_ms.dll','d3dcompiler_47.dll'].map(f=>join(program,f)).find(existsSync);cpSync(ms,join(bin,'d3dcompiler_ms.dll'))
if(!words.includes('--no-tour')){
 const recording=join(tmpdir(),'recording-'+process.pid);cpSync(program,recording,{recursive:true})
 cpSync(ms,join(recording,'d3dcompiler_ms.dll'));cpSync(join(bin,'recorder.dll'),join(recording,'d3dcompiler_47.dll'));rmSync(join(recording,'shaders.vault'),{force:true})
 const code=await ends(spawn(process.execPath,[...process.execArgv,join(here,'shader-tour.mjs'),recording,taken,...words.filter(w=>w.startsWith('--'))],{stdio:'inherit',cwd:root}))
 rmSync(recording,{recursive:true,force:true});if(code)throw Error('The tour did not come to its end')
}
const home=join(tmpdir(),'baking-'+process.pid);await begin(home)
const baker=start(join(bin,'bake.exe'),[z(taken),z(done)],{env:{...env(home),WINEDLLOVERRIDES:'mscoree,mshtml='},stdio:['ignore','pipe','ignore']});let said='';baker.stdout.on('data',d=>{said+=d})
const code=await ends(baker);await end(home);rmSync(home,{recursive:true,force:true})
const rows=said.split(/\r?\n/).filter(Boolean).map(l=>l.split(' ')),refused=rows.filter(r=>r[3]==='REFUSED')
if(code)throw Error('Some shaders could not be written:\n'+rows.filter(r=>!/^ps|^vs|REFUSED/.test(r[3])).map(r=>r.join(' ')).join('\n'))
console.log(`${rows.length} compiled now, ${(rows.reduce((n,r)=>n+ +r[1],0)/1000).toFixed(0)} s of one core that no player waits for${refused.length?`. ${refused.length} refused, as they would be on a player's machine`:''}`)
if(rows.length)writeFileSync(join(store,`times-${new Date().toISOString().slice(0,16).replace(':','')}.txt`),said)
execFileSync(join(bin,real?'vault.exe':'vault'),['pack',join(ready,'shaders.vault'),done],{stdio:'inherit'})
cpSync(join(bin,'d3dcompiler_47.dll'),join(ready,'d3dcompiler_47.dll'))
console.log(readdirSync(ready).join(', ')+' in '+ready)
