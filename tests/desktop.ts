// The parts of the desktop shell that do not need Electron: which files the
// page can reach, how saves survive a crash, and where the window opens.
import assert from 'node:assert/strict'
import {mkdirSync,mkdtempSync,readFileSync,readdirSync,rmSync,utimesSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {answer,laterParts,locate,others} from '../desktop/files.mjs'
import {place} from '../desktop/window.mjs'
import {saves} from '../desktop/saves.mjs'
import {achievements} from '../desktop/achievements.mjs'
const box=mkdtempSync(join(tmpdir(),'stride-'))
try{
 // Nothing outside the folder of the game.
 const root=join(box,'game')
 assert.equal(locate(root,'stride://game/assets/a.js'),join(root,'assets/a.js'))
 assert.equal(locate(root,'stride://game/'),join(root,'index.html'))
 for(const bad of ['stride://game/%2e%2e/%2e%2e/etc/passwd','stride://game/..%2f..%2fetc/passwd','stride://game/..%5c..%5csecret','stride://other/index.html','file:///etc/passwd','https://game/index.html','stride://game/a%00.js','nonsense']){
  const at=locate(root,bad)
  assert.ok(at===undefined||at.startsWith(root+'/'),bad+' leads to '+at)
 }
 assert.equal((await answer(process.cwd()+'/public',new Request('stride://game/none.js'))).status,404)
 const wasm=await answer('public',new Request('stride://game/ride.wasm'))
 assert.equal(wasm.headers.get('content-type'),'application/wasm');assert.ok((await wasm.arrayBuffer()).byteLength>1000)
 assert.match(wasm.headers.get('content-security-policy')!,/default-src 'self'/)
 // The part that unpacks compressed pictures writes functions of its own. Forbidden, it leaves every surface black, and only in the packed program.
 assert.match(wasm.headers.get('content-security-policy')!,/script-src [^;]*'unsafe-eval'/)
 // In several parts: each is found beside the first or in a folder of its own, one that is missing or of another day is not,
 // and what is in none of them is not there.
 {
  const program=join(box,'x/Showjumper-Windows-1/Showjumper'),rest=laterParts.map((p,i)=>join(box,`x/Showjumper-Windows-${i+2} (1)`,p.name,'game')),none=laterParts.map(()=>undefined)
  mkdirSync(join(program,'resources/game'),{recursive:true});assert.deepEqual(others(program),none)
  for(const [i,p] of laterParts.entries())for(const n of p.holds)mkdirSync(join(rest[i],n),{recursive:true})
  writeFileSync(join(program,'resources/game/part.txt'),'new');for(const at of rest)writeFileSync(join(at,'part.txt'),'old');assert.deepEqual(others(program),none)
  writeFileSync(join(rest[0],'part.txt'),'new');assert.deepEqual(others(program),[rest[0],...none.slice(1)])
  for(const at of rest)writeFileSync(join(at,'part.txt'),'new');assert.deepEqual(others(program),rest)
  const last=rest.length-1,name=laterParts[last].holds[0];writeFileSync(join(rest[last],name,'a.json'),'1')
  assert.equal(await (await answer([join(program,'resources/game'),...rest],new Request(`stride://game/${name}/a.json`))).text(),'1')
  assert.equal((await answer([join(program,'resources/game'),...rest],new Request(`stride://game/${name}/b.json`))).status,404)
 }
 // Saves: last write wins, a damaged file falls back to the copy before it.
 const folder=join(box,'saves'),s=saves(folder,0)
 assert.equal(await s.read('progress'),null)
 for(let i=0;i<6;i++)await s.write('progress',JSON.stringify({i}))
 assert.equal(await s.read('progress'),'{"i":5}')
 assert.deepEqual(readdirSync(folder).sort(),['progress.1.json','progress.2.json','progress.3.json','progress.json'])
 assert.equal(readFileSync(join(folder,'progress.1.json'),'utf8'),'{"i":4}')
 writeFileSync(join(folder,'progress.json'),'{"i":')
 assert.equal(await s.read('progress'),'{"i":4}');assert.ok(readdirSync(folder).includes('progress.json.damaged'))
 await assert.rejects(s.write('../../evil','{}'));await assert.rejects(s.write('progress','not json'))
 assert.equal(await s.read('progress'),'{"i":4}','A refused write changes nothing')
 // Copies are taken at intervals, so a busy evening does not use them up.
 const slow=saves(join(box,'slow'),60e3)
 for(let i=0;i<6;i++)await slow.write('settings',JSON.stringify({i}))
 assert.equal(readFileSync(join(box,'slow/settings.1.json'),'utf8'),'{"i":0}')
 const old=new Date(Date.now()-120e3);utimesSync(join(box,'slow/settings.1.json'),old,old)
 await slow.write('settings','{"i":9}')
 assert.equal(readFileSync(join(box,'slow/settings.1.json'),'utf8'),'{"i":5}')
 // Writes in flight finish in order.
 void s.write('settings','{"a":1}');void s.write('settings','{"a":2}');await s.settled()
 assert.equal(readFileSync(join(folder,'settings.json'),'utf8'),'{"a":2}')
 // Achievements are kept without Steam and passed on once.
 const a=await achievements(box,s)
 assert.equal(a.provider.name,'local')
 a.unlock('first');a.unlock('first');a.unlock('<bad>');await s.settled()
 assert.equal(readFileSync(join(folder,'awards.json'),'utf8'),'["first"]')
 // The window comes back where it was, unless that screen is gone.
 const screens=[{workArea:{x:0,y:0,width:1920,height:1040}}]
 assert.equal(place(undefined,screens).fullscreen,true)
 assert.deepEqual(place({x:100,y:80,width:1280,height:720,fullscreen:false},screens),{x:100,y:80,width:1280,height:720,fullscreen:false,maximised:false})
 assert.equal('x' in place({x:2500,y:80,width:1280,height:720,fullscreen:false},screens),false)
 assert.equal(place({x:0,y:0,width:10,height:10},screens).width,960)
 console.log('Files, saves, achievements and window placement passed')
}finally{rmSync(box,{recursive:true,force:true})}
