import {chromium} from 'playwright'
import {strict as assert} from 'node:assert'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const page=await browser.newPage({viewport:{width:1200,height:750}})
let err=[]
page.on('pageerror',e=>{err.push(e);console.log('ERROR',e)})
page.on('console',e=>{if(['error','warning'].includes(e.type()))console.log(e.text().slice(0,230))})
page.setDefaultTimeout(Number(process.env.TIMEOUT||45000))
const screenshot=async name=>{await page.screenshot({path:(process.env.OUT||'..')+'/'+name+'.png',timeout:Number(process.env.TIMEOUT||50000)});console.log(name,Date.now(),(await page.locator('main').innerText()).slice(0,300))}
const leave=async()=>{await click('leave');if(!await page.locator('.home').count())await click('home')}
const click=async a=>page.locator('[data-act="'+a+'"]').first().click({force:true})
try {
// Compare the clock on the scoreboard in the arena with the HUD whenever the
// HUD changes. Neither the clock nor any input to the simulation is replaced.
await page.addInitScript(()=>{
 const make=document.createElement.bind(document),boards=[],log=window.compareClocks={hud:[]}
 document.createElement=(name,...args)=>{const el=make(name,...args);if(String(name).toLowerCase()==='canvas')boards.push(new WeakRef(el));return el}
 const changes=new MutationObserver(list=>{
  // The last change and the removal of the HUD can arrive together.
  const clock=list.findLast(m=>m.target.id==='clock'&&m.target.textContent)?.target
  if(!clock)return
  log.last=clock.textContent
  log.hud.push([boards.map(b=>b.deref()?.dataset.clock).filter(Boolean),log.last])
 })
 changes.observe(document,{subtree:true,childList:true})
})
console.log('start',Date.now())
await page.goto(process.env.BASE||'http://localhost:5173/')
await page.locator('.home').waitFor()
await screenshot('opening')
await click('ride');await screenshot('brief')
await click('help0')
await click('start')
await page.locator('.hud').waitFor()
await page.keyboard.press('w');await page.keyboard.press('w');await page.keyboard.press('w')
console.log('three taps')
await page.waitForTimeout(620)
console.log('approach',await page.locator('main').innerText())
await page.keyboard.press('Escape')
await screenshot('paused')
await click('continue')
await page.locator('[data-act="last"]').waitFor()
await screenshot('finish');assert.match(await page.locator('main').innerText(),/^Clear$/m)
const times=await page.evaluate(()=>window.compareClocks)
assert.ok(times.hud.length>=5,'Need more in-ride timestamps')
for(const [boards,hud] of times.hud)assert.ok(boards.includes(hud),'The board shows '+boards+' and the HUD '+hud)
assert.equal(times.last,'0:06.50','Last HUD update, before removal')
assert.ok((await page.locator('main').innerText()).includes('Time\n'+times.last),'Results and HUD clocks differ')
console.log('All',times.hud.length,'updates of the board agree with the HUD. Board, HUD and sheet end at',times.last)
await click('last')
await page.waitForSelector('#seek');await screenshot('repeat')
await click('back');await click('home')
await click('comp');await click('disc1');await click('quick0');await click('start');await page.locator('.hud').waitFor()
await screenshot('dressage')
await page.keyboard.press('Escape');await leave()
await click('train');await click('school3');await click('start');await page.locator('.hud').waitFor()
await screenshot('country')
await page.keyboard.press('Escape');await leave()
await click('comp');await click('disc0');await click('quick3');await click('start');await page.locator('.hud').waitFor()
await screenshot('night')
assert.equal(err.length,0)
} catch(e){console.log(e);await screenshot('failure');process.exitCode=1}finally{await browser.close()}
