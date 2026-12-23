// The pages of the career at three sizes, a class entered and left, and the
// same career after a reload. BASE and CHROME as in the other page checks.
import {chromium} from 'playwright'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const out=process.env.OUT||'../career-ui'
mkdirSync(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']})
const p=await b.newPage({viewport:{width:1280,height:720}})
p.setDefaultTimeout(90000)
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))})
const act=a=>p.locator('[data-act="'+a+'"]').first().click()
const title=()=>p.locator('h2').innerText()
const sound=async name=>{
 const text=await p.locator('#ui').innerText()
 assert.doesNotMatch(text,/undefined|NaN|\[object|null/,name)
 assert.ok(await p.locator('.body').evaluate(e=>e.getBoundingClientRect().right<=innerWidth+1&&e.scrollWidth<=e.clientWidth+1),name+' is wider than the screen')
}
try{
 await p.goto(process.env.BASE||'http://localhost:5330/?graphics=gl')
 assert.match(await p.locator('[data-act=career]').innerText(),/Start your first season/)
 await act('career')
 await p.locator('#ridername').fill('Test <b>Rider</b>')
 await act('c-nationIRL');await act('c-look3')
 await p.locator('#horsename').fill('Bright Harbour')
 await act('c-found')
 assert.match(await title(),/^Week \d+$/)
 for(const [w,h] of [[1920,1080],[1280,720],[390,844]]){
  await p.setViewportSize({width:w,height:h})
  for(let i=0;i<5;i++){
   await act('c-tab'+i);await sound('Page '+i+' at '+w)
   const parts=await p.locator('[data-act^=c-sub]').count()
   for(let j=0;j<parts;j++){await act('c-sub'+j);await sound('Page '+i+', part '+j+' at '+w)}
   await p.screenshot({path:out+'/'+w+'-'+i+'.jpg',quality:88})
  }
 }
 await p.setViewportSize({width:1280,height:720})
 await act('c-tab0')
 const [cash]=(await p.locator('.wallet').innerText()).match(/€[\d\s]+/)
 // The week names a person, what the season is for, and the next show with its reason.
 assert.match(await p.locator('.talk h4').first().innerText(),/Hanneke Boswinkel/)
 assert.equal(await p.locator('.ridefor div').count(),3);assert.ok((await p.locator('.nextshow~p').first().innerText()).length>10,'The next show has a reason')
 // The first show of the week that a new rider may enter.
 await act('c-all')
 await p.locator('.showrow:not(.shut)').first().click()
 assert.equal(await p.locator('.entries tbody tr').count(),5)
 const [best]=await p.locator('.entries tbody td:first-child').allInnerTexts()
 await act('c-travel');await act('c-enter')
 assert.match(await p.locator('.order .me').innerText(),/Test bRider\/b\s+Bright Harbour/)
 assert.ok((await p.locator('.order').innerText()).includes(best.trim())||await p.locator('.order tbody tr').count()<40,'The best rider entered is on the list')
 await sound('Start list')
 // The longest names of the world list still leave room for the places.
 await p.locator('.order tbody tr').evaluateAll(rows=>rows.forEach(r=>{r.children[1].lastChild.textContent='Charlotte Vandermeulen';r.children[2].textContent='Northern Rambler'}))
 for(const [w,h] of [[1920,1080],[1366,768],[1280,720],[1024,768],[390,844]]){
  await p.setViewportSize({width:w,height:h})
  assert.ok(await p.locator('.order').evaluate(e=>e.scrollWidth<=e.clientWidth+1),'Start list at '+w)
 }
 await p.setViewportSize({width:1280,height:720});await p.screenshot({path:out+'/start.jpg',quality:88})
 await act('c-ride')
 await p.waitForSelector('#hud');await p.waitForFunction(()=>!document.getElementById('preparing'))
 await p.keyboard.press('Escape')
 assert.equal(await p.locator('[data-act=retry]').count(),0,'A round of the career has one go')
 await act('retire');await act('retired')
 assert.match(await title(),/Retired/)
 assert.match(await p.locator('.classend .me').innerText(),/Ret\./)
 assert.ok((await p.locator('.talk p').first().innerText()).length>5,'Somebody says something about the round')
 await act('c-back')
 assert.match(await p.locator('.classes2 tbody tr').first().innerText(),/Retired/)
 // Every step is saved, so a reload comes back to the same show.
 const town=await title()
 await p.waitForTimeout(600);await p.reload()
 assert.match(await p.locator('[data-act=career]').innerText(),/Test bRider\/b/)
 await act('career')
 assert.equal(await title(),town)
 assert.notEqual((await p.locator('.wallet').innerText()).match(/€[\d\s]+/)[0],cash,'The journey and the entry were paid')
 assert.deepEqual(errors,[])
 console.log('Career pages: three sizes, one class, one reload')
}finally{await b.close()}
