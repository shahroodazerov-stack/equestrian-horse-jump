import {chromium} from 'playwright'
import {mkdirSync} from 'node:fs'
const out=process.env.OUT||'../circuit-ui'
mkdirSync(out,{recursive:true})
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const p=await b.newPage({viewport:{width:1240,height:740}})
p.setDefaultTimeout(90000)
const errors=[]
p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))})
const act=a=>p.locator('[data-act="'+a+'"]').first().click({timeout:60000})
// A venue sits under its part of the world.
const city=async i=>{
 const b=p.locator(`[data-act="city${i}"]`)
 for(let z=0;!await b.isVisible();z++)await act('zone'+z)
 await b.click()
}
const shot=n=>p.screenshot({path:out+'/'+n+'.jpg',quality:88})
try{
 await p.goto(process.env.BASE||'http://localhost:5330/?graphics=gl')
 await p.waitForSelector('[data-act=circuit]',{timeout:60000})
 await shot('home')
 await act('circuit')
 const titles=new Set()
 for(let i=0;i<32;i++){
  await city(i)
  const names=await p.locator('.classes b').allTextContents()
  assert.equal(names.length,4)
  assert.match(await p.locator('.classes [aria-pressed=true]').innerText(),/Challenge · (21|22|23|24) efforts/i)
  names.forEach(n=>titles.add(n))
 }
 assert.equal(titles.size,4*32)
 await act('zone1')
 assert.equal(await p.locator('.cities button:visible').count(),6)
 await city(5)
 await act('stable')
 const horses=p.locator('.mounts button')
 assert.equal(await horses.count(),6)
 await p.locator('.mounts img').evaluateAll(imgs=>Promise.all(imgs.map(i=>i.decode())))
 const builds=new Set()
 for(let i=0;i<6;i++){
  await horses.nth(i).click()
  assert.equal(await p.locator('.mounts [aria-pressed=true]').count(),1)
  assert.equal(await horses.nth(i).getAttribute('aria-pressed'),'true')
  builds.add(await p.locator('#build').innerText())
 }
 assert.equal(builds.size,6)
 await shot('stable')
 await act('mount3');await act('back')
 assert.match(await p.locator('.mountchip').innerText(),/Selene/)
 await act('class1')
 assert.match(await p.locator('.classes [aria-pressed=true]').innerText(),/Speed class · 9 efforts/i)
 await act('footing0')
 await shot('config')
 await p.setViewportSize({width:390,height:844})
 await act('stable')
 await horses.nth(2).focus()
 await p.keyboard.press('Enter')
 assert.equal(await horses.nth(2).getAttribute('aria-pressed'),'true')
 await horses.nth(3).click();await act('back')
 assert.ok(await p.locator('.body').evaluate(o=>o.scrollWidth<=o.clientWidth+1))
 await shot('phone')
 await p.setViewportSize({width:1240,height:740})
 await act('enterGP')
 console.log(await p.locator('h2').innerText())
 assert.match(await p.locator('.sheet').innerText(),/Selene/i)
 assert.match(await p.locator('h2').innerText(),/Speed class/i)
 await act('back')
 assert.equal(await p.locator('[data-act=footing0]').getAttribute('class'),'tab active')
 await city(6)
 assert.match(await p.locator('.mountchip').innerText(),/Selene/)
 await act('stable');await act('mount5');await act('back')
 await act('class0')
 await act('enterGP')
 assert.match(await p.locator('h2').innerText(),/Grand Prix de Monaco/i)
 assert.match(await p.locator('.sheet').innerText(),/jump-off/i)
 await act('back')
 await act('class3');await act('footing1')
 await act('enterGP')
 assert.match(await p.locator('h2').innerText(),/Speed Derby/i)
 assert.match(await p.locator('.goals').innerText(),/Record[\s\S]*\d{3}\.\d\d/)
 const plans=new Set()
 for(let i=0;i<4;i++){
  const stage=p.locator('[data-stage="'+i+'"]')
  await stage.click()
  assert.equal(await stage.getAttribute('aria-pressed'),'true')
  plans.add(await p.locator('#course').evaluate(e=>e.toDataURL()))
  await shot(i?'stage'+i:'brief')
 }
 assert.equal(plans.size,4)
 await p.setViewportSize({width:390,height:844})
 await p.locator('[data-stage="2"]').click()
 assert.ok(await p.locator('.maptabs').evaluate(o=>o.scrollWidth<=o.clientWidth+1))
 await p.locator('.keyline').scrollIntoViewIfNeeded()
 await shot('study')
 await p.setViewportSize({width:1240,height:740})
 await act('start')
 await p.waitForSelector('#hud',{timeout:90000})
 assert.equal(await p.locator('[data-held=long]').count(),1)
 // One tap from a halt asks for canter.
 await p.keyboard.press('w')
 // A timer can expire before a software-rendered ride has started.
 // Check actual forward travel and fail if the game pauses itself.
 // Read the hint in the same moment. A second later the horse may already
 // have stopped at the first fence, where the hint is right to return.
 const moving=await (await p.waitForFunction(()=>document.querySelector('[data-act=continue]')?{paused:true}:
  Number(document.getElementById('hud')?.dataset.pace)>=2&&{cue:document.getElementById('cue').innerText})).jsonValue()
 assert.ok(!moving.paused,'Ride was interrupted')
 assert.doesNotMatch(moving.cue,/canter/i)
 await shot('ride')
 console.log((await p.locator('body').innerText()).slice(-220))
 await p.keyboard.press('Escape')
 await p.waitForSelector('[data-act=continue]')
 await shot('paused')
 await act('retire');await act('retired')
 // The retirement sheet appears before the asynchronous IndexedDB
 // write completes. Wait for the write to commit before navigating away.
 await p.locator('[data-act=last]').waitFor()
 const saved=await p.evaluate(async()=>{
  const db=await new Promise((resolve,reject)=>{
   const q=indexedDB.open('stride_athens')
   q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)
  })
  try{
   return await new Promise((resolve,reject)=>{
    const q=db.transaction('progress').objectStore('progress').get('now')
    q.onsuccess=()=>resolve(q.result?.rides?.[0]?.c?.circuit)
    q.onerror=()=>reject(q.error)
   })
  }finally{db.close()}
 })
 assert.deepEqual(saved,{site:6,mount:5,sand:true})
 await p.reload();await act('archive');await p.locator('[data-act=watch0]').waitFor({timeout:60000})
 assert.match(await p.locator('[data-act=watch0]').innerText(),/Vesper/)
 await act('watch0');await p.waitForSelector('#camname',{timeout:60000});await shot('replay')
 console.log('Monaco replay restored')
 assert.deepEqual(errors,[])
}finally{await b.close()}
