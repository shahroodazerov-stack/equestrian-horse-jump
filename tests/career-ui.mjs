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
// What is written, not how it is drawn: the letters of a title are capitals on the page.
const title=()=>p.locator('h2').textContent()
const sound=async name=>{
 const text=await p.locator('#ui').innerText()
 assert.doesNotMatch(text,/undefined|NaN|\[object|null/,name)
 const [right,has,room]=await p.locator('#ui .body, #ui .before').first().evaluate(e=>[e.getBoundingClientRect().right-innerWidth,e.scrollWidth,e.clientWidth])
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
 // Three presses from "Career" to the ring: this one, the class, and the ride. The
 // nation and the strength of the others are there for whoever asks.
 const words=()=>p.locator('#ui').innerText().then(t=>(t.match(/[\p{L}][\p{L}’'.-]+/gu)||[]).length)
 let read=await words()
 assert.equal(await p.locator('#level,.lands').count(),0)
 await act('c-more')
 await p.locator('#ridername').fill('Test <b>Rider</b>')
 await act('c-nationIRL');await act('c-look3')
 await p.locator('#horsename').fill('Bright Harbour')
 // One number for the strength of the others, with the word for it.
 const strength=()=>p.locator('.strength .line').innerText().then(t=>t.replace(/\s+/g,' '))
 assert.equal(await strength(),'50 National')
 await p.locator('#level').focus();for(let i=0;i<30;i++)await p.keyboard.press('ArrowRight')
 assert.equal(await strength(),'80 International')
 await act('c-found')
 read+=await words();assert.ok(read<=60,read+' words before the first ride')
 // The page before a round is the arena with the button. The list is one press away.
 const gate=async()=>{await p.waitForSelector('#ui .before');assert.equal((await p.locator('#ui .primary').textContent()).toLowerCase(),'ride')}
 await gate();assert.equal(await p.locator('.order').count(),0)
 for(const [w,h] of [[1920,1080],[1280,720],[390,844]]){await p.setViewportSize({width:w,height:h});await sound('The first start list at '+w);await p.screenshot({path:out+'/'+w+'-first.jpg',quality:88})}
 await p.setViewportSize({width:1280,height:720})
 // Every class of the first show is left out. Then it is evening, and the next show has
 // a name and a date.
 await act('before-list');const rowsOf=()=>p.locator('.order tbody tr').count();assert.ok(await rowsOf()>9)
 // Escape closes the list, then leads out to the main menu, and "Career" comes back here.
 await p.keyboard.press('Escape');await gate()
 await p.keyboard.press('Escape');await p.waitForSelector('.home')
 await p.evaluate(()=>{const b=document.createElement('button');b.dataset.act='career';b.textContent='Career';document.querySelector('.home nav').append(b)})
 await act('career');await gate()
 await act('before-list');await act('c-scratch');await act('c-scratch')
 for(let i=0;i<9&&await p.locator('[data-act=c-skip]').count();i++)await act('c-skip')
 assert.match(await p.locator('.kicker').textContent(),/day evening · week \d+/)
 assert.match(await p.locator('.nextshow').innerText(),/Week \d+\s+\d/)
 for(const [w,h] of [[1920,1080],[1280,720],[390,844]]){await p.setViewportSize({width:w,height:h});await sound('The evening at '+w);await p.screenshot({path:out+'/'+w+'-evening.jpg',quality:88})}
 await p.setViewportSize({width:1280,height:720})
 const named=await p.locator('.nextshow b').first().innerText()
 await act('c-leave')
 assert.match(await title(),/^Week \d+$/)
 assert.equal(await p.locator('.nextshow b').first().innerText(),named,'The show that the evening named')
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
  // What you ride for and what others want stands beside the plan as long as no show is open.
  await act('c-tab1');await act('c-filter0');if(w===1920){assert.equal(await p.locator('.yearplan .ridefor').first().locator('div').count(),3)}await p.locator('[data-act^=c-stop]').nth(1).click();await sound('The plan at '+w)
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
 // The week names the next show with its reason and what the way costs, and one press leads there.
 assert.match(await p.locator('.athome').innerText(),/Getting there €/);assert.match(await p.locator('.primary').textContent(),new RegExp('^To '+named))
 assert.ok((await p.locator('.nextshow~p').first().innerText()).length>10,'The next show has a reason')
 // The first show of the week that a new rider may enter.
 await act('c-all')
 await p.locator('.showrow:not(.shut)').first().click()
 assert.equal(await p.locator('.entries tbody tr').count(),5)
 const [best]=await p.locator('.entries tbody td:first-child').allInnerTexts()
 await act('c-travel');await act('c-enter')
 // The whole list with the aids and the question of the course.
 await gate();await act('before-list');assert.ok(await p.locator('.order tbody tr').count()>9)
 assert.match(await p.locator('.order .me').innerText(),/Test bRider\/b\s+Bright Harbour/i)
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
 assert.match(await p.locator('h1').textContent(),/Retired/)
 assert.ok((await p.locator('.talk p').first().innerText()).length>5,'Somebody says something about the round')
 assert.match(await p.locator('#ui .primary').textContent(),/^On to |evening$/)
 // The report has the whole class, and Escape leads back out of it.
 await act('whole');const table=p.locator('.report [data-act=view1]');if(await table.count())await table.click()
 assert.match(await p.locator('.classend .me').textContent(),/RT|Ret\./)
 await p.keyboard.press('Escape');await act('c-here')
 assert.match(await p.locator('.classes2 tbody tr').first().textContent(),/Retired/)
 // Every step is saved, so a reload comes back to the same show.
 const town=await title()
 await p.waitForTimeout(600);await p.reload()
 // The line for the career says whose it is and where, as soon as it has the focus.
 assert.match(await p.locator('[data-act=career]').getAttribute('data-fact'),/^Test bRider\/b · Season 1, /)
 await act('career')
 assert.equal(await title(),town)
 assert.notEqual((await p.locator('.wallet').innerText()).match(/€[\d\s]+/)[0],cash,'The journey and the entry were paid')
 // From here to the ring of the next show nobody has to choose anything: the evening,
 // the weeks at home, the classes, the start list.
 for(let i=0;i<9&&await p.locator('[data-act=c-skip]').count();i++)await act('c-skip')
 let pages=0;read=0
 for(;pages<9&&!await p.locator('#ui .before').count();pages++){read+=await words();await p.locator('#ui .primary').first().click();await p.waitForTimeout(150)}
 read+=await words();pages++
 assert.ok(pages<=5,pages+' pages from one ring to the next');assert.ok(read<=330,read+' words from one ring to the next')
 await p.screenshot({path:out+'/next.jpg',quality:88})
 // One round of it, and then straight to the start list of the next class. The page of the
 // show comes between them only with somebody who has something to say, or with the evening
 // in the stable before the next day.
 await act('before-ride');await p.waitForSelector('#hud');await p.waitForFunction(()=>!document.getElementById('preparing')&&!document.querySelector('.before'))
 await p.keyboard.press('Escape');await act('retire');await act('retired');await act('c-back')
 assert.ok(await p.locator('#ui .before').count()||await p.locator('.show .talk,[data-act=yard-evening]').count(),'A page between two rounds without a reason: '+await title())
 assert.deepEqual(errors,[])
 console.log(`Career pages: three sizes, two classes, one reload. ${pages} pages and ${read} words from one show to the next`)
}finally{await b.close()}
