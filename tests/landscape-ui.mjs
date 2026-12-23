// From the front page into a landscape: choose it, ride it, hear it, leave it.
import {chromium} from 'playwright'
import {strict as assert} from 'node:assert'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const page=await browser.newPage({viewport:{width:1280,height:720}}),err=[],land=Number(process.env.LAND??3)
page.on('pageerror',e=>err.push(e.stack))
page.on('console',e=>{if(e.type()==='error')err.push(e.text().slice(0,300))})
page.setDefaultTimeout(Number(process.env.TIMEOUT||240000))
const shot=async name=>{if(process.env.OUT)await page.screenshot({path:process.env.OUT+'/'+name+'.png'})},click=a=>page.locator('[data-act="'+a+'"]').first().click({force:true})
try{
 // Count what the game plays: loops and single sounds with a side.
 await page.addInitScript(()=>{
  const heard=window.heard={loops:0,calls:0,stopped:0},make=BaseAudioContext.prototype.createBufferSource,fill=BaseAudioContext.prototype.createBuffer,own=new WeakSet
  // Recordings, such as the music of the menu, are decoded. The landscape writes its own buffers.
  BaseAudioContext.prototype.createBuffer=function(...a){const b=fill.apply(this,a);if(a[2]===32000)own.add(b);return b}
  BaseAudioContext.prototype.createBufferSource=function(){
   const n=make.call(this),start=n.start,stop=n.stop;let long=false
   n.start=function(...a){long=this.loop&&own.has(this.buffer);if(long)heard.loops++;else if(own.has(this.buffer))heard.calls++;return start.apply(this,a)}
   n.stop=function(...a){if(long)heard.stopped++;return stop.apply(this,a)};return n
  }
 })
 await page.goto(process.env.BASE||'http://localhost:5173/')
 await page.locator('.home').waitFor()
 await click('trails');await click('land'+land)
 assert.equal(await page.locator('.cities [aria-pressed=true]').count(),1);assert.ok(await page.locator('.cities button:visible').count()>=8)
 await page.waitForTimeout(800);await shot('land-choice')
 await click('enterLand');await page.locator('[data-act=start]').waitFor();await page.waitForTimeout(800);await shot('land-brief')
 await click('start');await page.locator('.hud').waitFor()
 // Without a graphics card a picture can take longer than the three seconds
 // after which the game holds the clock. Go on each time.
 await page.keyboard.press('w')
 const until=Date.now()+Number(process.env.RIDE||60000);let at={loops:0},goes=0
 while(Date.now()<until&&(at.loops<1||goes<2)){
  if(await page.locator('[data-act=continue]').count()){await click('continue');goes++;await page.keyboard.press('w')}
  await page.waitForTimeout(1500);at=await page.evaluate(()=>({...heard}))
 }
 await shot('land-ride');console.log('heard',JSON.stringify(at),'after',goes,'holds');assert.ok(at.loops>=1,'The landscape is silent')
 if(!await page.locator('[data-act=leave]').count())await page.keyboard.press('Escape');await page.locator('[data-act=leave]').waitFor();await shot('land-paused')
 await click('leave');if(!await page.locator('.home').count())await click('home')
 await page.locator('.home').waitFor();const end=await page.evaluate(()=>({...heard}));assert.equal(end.stopped,end.loops,'A loop goes on after the ride')
 // Grand Prix opens on a stadium, not on the landscape of the last visit.
 await click('circuit');assert.ok(await page.locator('.classes').count())
 assert.deepEqual(err,[]);console.log('landscape-ui passed')
}catch(e){console.log(err.join('\n'));await shot('land-error').catch(()=>{});throw e}finally{await browser.close()}
