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
 const [right,has,room]=await p.locator('.body').evaluate(e=>[e.getBoundingClientRect().right-innerWidth,e.scrollWidth,e.clientWidth])
 // The paper lies a fifth of a degree askew, which is a little more than a pixel here.
 assert.ok(right<=2&&has<=room+1,`${name} is wider than the screen: ${right.toFixed(1)}, ${has} in ${room}`)
}
try{
 // Somebody who has been here before: the first minute of the game is not in question.
 await p.addInitScript(()=>localStorage.setItem('last-stride-first','1'))
 await p.goto(process.env.BASE||'http://localhost:5330/?graphics=gl')
 // A new player has only "Ride" on the first page. The line for the career comes
 // after the first round, so here the test hangs it up.
 await p.waitForSelector('.home')
 await p.evaluate(()=>{const b=document.createElement('button');b.dataset.act='career';b.textContent='Start a career';document.querySelector('.home nav').append(b)})
 await act('career')
 await p.locator('#ridername').fill('Test <b>Rider</b>')
 await act('c-nationIRL');await act('c-look3')
 await p.locator('#horsename').fill('Bright Harbour')
 // One number for the strength of the others, with the word for it.
 const strength=()=>p.locator('.strength .line').innerText().then(t=>t.replace(/\s+/g,' '))
 assert.equal(await strength(),'50 National')
 await p.locator('#level').focus();for(let i=0;i<30;i++)await p.keyboard.press('ArrowRight')
 assert.equal(await strength(),'80 International')
 await act('c-found')
 assert.match(await title(),/^Week \d+$/)
 for(const [w,h] of [[1920,1080],[1280,720],[390,844]]){
  await p.setViewportSize({width:w,height:h})
  for(let i=0;i<5;i++){
   await act('c-tab'+i);await sound('Page '+i+' at '+w)
   for(const kind of ['sub','filter']){
    const parts=await p.locator('[data-act^=c-'+kind+']').count()
    for(let j=0;j<parts;j++){await act('c-'+kind+j);await sound('Page '+i+', part '+j+' at '+w)}
    if(parts&&kind==='filter')await act('c-filter0')
   }
   await p.screenshot({path:out+'/'+w+'-'+i+'.jpg',quality:88})
  }
  // The horse and its book, you and your rating, a show of the plan.
  await act('c-tab2');await act('c-sub0');await act('c-horse1');await sound('A horse at '+w)
  assert.equal(await p.locator('.rated dl>div').count(),5);assert.equal(await p.locator('.book').count(),1)
  await p.screenshot({path:out+'/'+w+'-horse.jpg',quality:88})
  await act('c-tab3');await act('c-sub0');await act('c-who0');await sound('Yourself at '+w)
  assert.equal(await p.locator('.rated dl>div').count(),4)
  await act('c-tab1');await act('c-filter0');await p.locator('[data-act^=c-stop]').nth(1).click();await sound('The plan at '+w)
  assert.ok(await p.locator('.yearplan .venue').count(),'The show of the plan has a page')
  await p.screenshot({path:out+'/'+w+'-plan.jpg',quality:88})
 }
 await p.setViewportSize({width:1280,height:720})
 await act('c-tab0')
 const [cash]=(await p.locator('.wallet').innerText()).match(/€[\d\s]+/)
 // A show of the plan is swapped for another one, and Hanneke's plan comes back.
 await act('c-tab1')
 const stops=()=>p.locator('[data-act^=c-stop]').evaluateAll(l=>l.map(e=>e.dataset.act)),drawn=await stops()
 for(const a of drawn){await act(a);if(await p.locator('[data-act^=c-swap]').count())break}
 await p.locator('[data-act^=c-swap]').first().click();assert.notDeepEqual(await stops(),drawn);assert.equal((await stops()).length,drawn.length)
 await act('c-replan');assert.deepEqual(await stops(),drawn)
 // A horse for sale: the question, the papers, an offer nobody takes seriously.
 await act('c-tab2');await act('c-sub1');await act('c-lot0')
 await act('c-test-ask');await act('c-test-papers')
 assert.equal(await p.locator('.steps .done').count(),2,'What was said stays on the page')
 const price=await p.locator('.bid .sum b').innerText()
 await act('c-bid');assert.ok((await p.locator('.bid .says').innerText()).length>5,'Every offer gets an answer')
 await sound('A horse for sale');await p.screenshot({path:out+'/market.jpg',quality:88})
 assert.ok(price.startsWith('€'))
 await act('c-tab0')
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
 assert.ok((await p.locator('.talk p').first().innerText()).length>5,'Somebody says something about the round')
 await act('whole');const parts=p.locator('.report [data-act^=part]');if(await parts.count())await parts.last().click()
 assert.match(await p.locator('.classend .me').innerText(),/Ret\./)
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
