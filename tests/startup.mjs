import {chromium} from 'playwright'
import assert from 'node:assert/strict'
// Delay delivery of a real animation callback after the first 3D frame
// and, separately, while riding. No changes to inputs, game data or time.
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1080,height:600}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{
  const raf=window.requestAnimationFrame.bind(window)
  window.stalled=0;window.cycle=0
  window.requestAnimationFrame=fn=>raf(now=>{
   if(document.querySelector('#hud')&&++window.cycle===2&&!window.stalled||window.stallAgain){
    window.stallAgain=false;window.stalled++
    const time=performance.now()
    setTimeout(()=>{window.lag=performance.now()-time;fn(performance.now())},3350)
   }else fn(now)
  })
 })
 p.setDefaultTimeout(+process.env.TIMEOUT||30000)
 const click=id=>p.locator('[data-act="'+id+'"]').first().click({force:true})
 await p.goto(process.env.BASE||'http://localhost:4173/')
 await p.waitForSelector('body:not(.coming) .home')
 await click('ride');await click('help0');await click('start')
 await p.waitForSelector('#hud')
 for(let i=0;i<3;i++)await p.keyboard.press('w')
 await p.waitForFunction(()=>window.lag>=3200,{},{polling:100})
 await p.waitForTimeout(250)
 const paused=()=>p.locator('[data-act="continue"]').count()
 console.log('At startup',await p.evaluate(()=>window.lag),'ms, pause count',await paused(),(await p.locator('main').innerText()).slice(0,160).replaceAll('\n',' '))
 if(process.argv.includes('--before')){assert.equal(await paused(),1);returnBefore()}
 else{
  assert.equal(await paused(),0)
  // Read the clock and stop the picture in one step. The ride lasts six
  // seconds and could be over before a second request arrives.
  const before=await (await p.waitForFunction(()=>{const t=document.querySelector('#clock')?.textContent;return parseFloat(t)>=.55&&(window.stallAgain=true,t)},null,{polling:80})).jsonValue()
  await p.waitForSelector('[data-act="continue"]')
  // The ride goes on without a picture for up to three seconds. Then the
  // guard holds the clock until the rider continues.
  const read=async()=>(await p.locator('main').innerText()).match(/\d:\d\d\.\d\d/)[0],seconds=t=>60*Number(t[0])+Number(t.slice(2))
  assert.ok((await p.locator('main').innerText()).includes('Display interrupted'))
  const held=await read(),ran=seconds(held)-seconds(before)
  assert.ok(ran>=0&&ran<3.2,'Clock ran for '+ran+' s after the picture stopped')
  await p.waitForTimeout(700);assert.equal(await read(),held)
  console.log('During ride delay',await p.evaluate(()=>window.lag),'ms. Clock at',before,'held at',held)
  await click('continue')
  await p.waitForFunction(()=>/^Clear$/m.test(document.querySelector('main').innerText))
  assert.match(await p.locator('main').innerText(),/0:06.50/)
  console.log('Three queued gait changes, recovery and clear finish at 0:06.50 verified')
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
function returnBefore(){console.log('Previous failure reproduced')}
