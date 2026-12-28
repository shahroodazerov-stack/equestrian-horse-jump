// The packed game behind the desktop shell's own file server, content policy
// and save files, with Chromium standing in for Electron.
// GAME=/path/to/build node tests/shell.mjs
import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {mkdtempSync,readFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import assert from 'node:assert/strict'
import {answer} from '../desktop/files.mjs'
import {saves} from '../desktop/saves.mjs'
import {achievements} from '../desktop/achievements.mjs'
const root=resolve(process.env.GAME||'dist'),box=mkdtempSync(join(tmpdir(),'stride-')),store=saves(join(box,'saves'),0),awards=await achievements(box,store)
const server=createServer(async(q,r)=>{
 const a=await answer(root,{method:q.method,url:'stride://game'+new URL(q.url,'http://x').pathname})
 r.writeHead(a.status,Object.fromEntries(a.headers));r.end(Buffer.from(await a.arrayBuffer()))
})
await new Promise(done=>server.listen(0,'127.0.0.1',done))
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
async function open(){
 // A new context has empty browser storage, like a second computer.
 const c=await b.newContext({viewport:{width:960,height:540}}),p=await c.newPage(),errors=[]
 p.setDefaultTimeout(240000)
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))})
 await p.exposeFunction('_store',(k,t)=>store.write(k,t));await p.exposeFunction('_load',k=>store.read(k));await p.exposeFunction('_unlock',id=>awards.unlock(id));await p.exposeFunction('_quit',()=>{p.quit=true})
 await p.addInitScript(()=>{window.desktop={platform:'linux',version:'0',store:(k,t)=>window._store(k,t),load:k=>window._load(k),unlock:id=>void window._unlock(id),quit:()=>void window._quit(),fullscreen(){},savePicture:async n=>n}})
 await p.goto('http://127.0.0.1:'+server.address().port+'/index.html');await p.waitForSelector('body:not(.coming) .home')
 return {p,errors,close:()=>c.close()}
}
const act=(p,a)=>p.locator(`[data-act="${a}"]`).first().click({force:true})
try{
 {
  const {p,errors,close}=await open()
  assert.equal(await p.locator('[data-act=quit]').count(),1,'The desktop has a way out')
  await act(p,'settings');await act(p,'tab3');await p.locator('[data-step=captions]').click();await p.waitForTimeout(700)
  await act(p,'back')
  // One clear round, guided, for the archive and the first achievement.
  await act(p,'ride');await act(p,'help0');await act(p,'start');await p.waitForSelector('#hud',{state:'attached'})
  await p.keyboard.press('w');await p.waitForSelector('.stats .stat')
  await act(p,'home');await act(p,'quit');await p.waitForTimeout(200);assert.equal(p.quit,true)
  assert.deepEqual(errors,[],'Nothing is stopped by the content policy');await close()
 }
 await store.settled()
 assert.equal(JSON.parse(readFileSync(join(box,'saves/settings.json'),'utf8')).captions,true)
 assert.equal(JSON.parse(readFileSync(join(box,'saves/progress.json'),'utf8')).rides.length,1)
 assert.deepEqual(JSON.parse(readFileSync(join(box,'saves/awards.json'),'utf8')),['first'])
 {
  const {p,errors,close}=await open()
  await act(p,'archive');await p.waitForSelector('[data-act=watch0]')
  await act(p,'back');await act(p,'settings');await act(p,'tab3')
  assert.match(await p.locator('[data-step=captions] output').innerText(),/On/)
  assert.deepEqual(errors,[]);await close()
 }
 console.log('Content policy, save files, achievements and a second computer passed')
}finally{await b.close();server.close();rmSync(box,{recursive:true,force:true})}
