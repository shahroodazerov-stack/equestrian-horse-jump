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
// A new place is shown for some seconds first, and any key goes on to its page.
const there=async()=>{await p.waitForSelector('.before');if(await p.locator('.before.arriving').count())await p.keyboard.press('KeyX')}
// The start list stands beside RIDE, and before somebody's first show under More.
const list=async()=>{if(!await p.locator('[data-act=before-list]').first().isVisible())await act('before-more');await act('before-list')}
const title=()=>p.locator('#ui :is(h1,h2)').first().innerText()
const any=t=>t.replace(/\s+/g,' ').trim(),shown=q=>p.locator(q).first().innerText().then(any)
const sound=async name=>{
 const text=await p.locator('#ui').innerText()
 assert.doesNotMatch(text,/undefined|NaN|\[object|null/,name)
 // No letter runs out at the side, unless it stands in a row that can be moved along.
 const out=await p.evaluate(()=>[...document.querySelectorAll('#ui :is(h1,h2,p,dt,dd,b,span,td,button)')].filter(e=>{const r=e.getBoundingClientRect();if(e.closest('[aria-hidden=true]')||!r.width||!r.height||![...e.childNodes].some(n=>n.nodeType===3&&n.data.trim()))return false
  for(let q=e.parentElement;q&&q.id!=='ui';q=q.parentElement)if(q.scrollWidth>q.clientWidth+1&&/auto|scroll/.test(getComputedStyle(q).overflowX))return false
  return r.right>innerWidth+2||r.left<-2}).map(e=>e.textContent.trim().slice(0,30)))
 assert.deepEqual(out,[],name+' is wider than the screen')
}
try{
 // Somebody who has been here before: the first minute of the game is not in question.
 await p.addInitScript(()=>localStorage.setItem('last-stride-first','1'))
 await p.goto(process.env.BASE||'http://localhost:5330/?graphics=gl')
 // A new player has only "Ride" on the first page. The line for the career comes
 // after the first round, so here the test hangs it up.
 await p.waitForSelector('body:not(.coming) .home')
 await p.evaluate(()=>{const b=document.createElement('button');b.dataset.act='career';b.textContent='Start a career';document.querySelector('.home nav').append(b)})
 await act('career')
 // Three presses from "Career" to the ring: this one, the class, and the ride. The
 // nation and the strength of the others are there for whoever asks.
 const words=()=>p.locator('#ui').innerText().then(t=>(t.match(/[\p{L}][\p{L}’'.-]+/gu)||[]).length)
 let read=await words()
 assert.equal(await p.locator('#level,.lands').count(),0)
 await act('c-look3');await act('c-more')
 await p.locator('#ridername').fill('Test <b>Rider</b>')
 await act('c-nationIRL')
 await p.locator('#horsename').fill('Bright Harbour')
 // One number for the strength of the others, with the word for it.
 const strength=()=>p.locator('.strength .line').innerText().then(t=>t.replace(/\s+/g,' '))
 assert.equal(await strength(),'50 National')
 await p.locator('#level').focus();for(let i=0;i<30;i++)await p.keyboard.press('ArrowRight')
 assert.equal(await strength(),'80 International')
 await act('c-found');await there()
 read+=await words();assert.ok(read<=60,read+' words before the first ride')
 assert.match(await shown('.primary'),/^Ride$/i);assert.match(await shown('.before dl'),/^[\d.]+ metres \d+ fences (\d+ metres long )?\d+ seconds$/,'What it is, and the time');assert.match(await shown('.before'),/To beat \d+ ?\/ ?[\d.]+/,'What the leader has done')
 for(const [w,h] of [[1920,1080],[1280,720],[390,844]]){await p.setViewportSize({width:w,height:h});await sound('The first start list at '+w);await p.screenshot({path:out+'/'+w+'-first.jpg',quality:88})}
 await p.setViewportSize({width:1280,height:720})
 // Every class of the first show is left out. Then it is evening, and the next show has
 // a name and a date.
 const rowsOf=()=>p.locator('.campaign .full tbody tr').count();await list();assert.ok(await rowsOf()>9)
 // Escape closes the list, then leads out to the main menu, and "Career" comes back here.
 await p.keyboard.press('Escape');await p.waitForSelector('.before')
 // With the second row open the first press closes that.
 await p.keyboard.press('Escape');if(await p.locator('.before').count()){assert.match(await shown('.primary'),/^Ride$/i);await p.keyboard.press('Escape')}
 await p.waitForSelector('body:not(.coming) .home')
 await p.evaluate(()=>{const b=document.createElement('button');b.dataset.act='career';b.textContent='Career';document.querySelector('.home nav').append(b)})
 await act('career');assert.match(await shown('.primary'),/^Ride$/i)
 await list();await act('c-scratch');await act('c-scratch')
 for(let i=0;i<9&&await p.locator('[data-act=c-skip]').count();i++)await act('c-skip')
 assert.match(await title(),/^.+, \w+day evening$/i)
 // The town of the next show stands large, and under it the day and who waits there.
 assert.match(await shown('.sunday .at'),/^\w+day \d+ [A-Z][a-z]+\./)
 for(const [w,h] of [[1920,1080],[1280,720],[390,844]]){await p.setViewportSize({width:w,height:h});await sound('The evening at '+w);await p.screenshot({path:out+'/'+w+'-evening.jpg',quality:88})}
 await p.setViewportSize({width:1280,height:720})
 const named=await shown('.sunday p.town')
 await act('c-leave')
 assert.match(await title(),/^Week \d+$/i)
 assert.equal((await shown('p.town')).toLowerCase(),named.toLowerCase(),'The show that the evening named')
 for(const [w,h] of [[1920,1080],[1280,720],[390,844]]){
  await p.setViewportSize({width:w,height:h})
  for(let i=0;i<5;i++){
   await act('c-tab'+i);await sound('Page '+i+' at '+w)
   for(const kind of ['sub','filter']){
    const parts=await p.locator('[data-act^=c-'+kind+']').count()
    for(let j=0;j<parts;j++){await act('c-'+kind+j);await sound('Page '+i+', part '+j+' at '+w)}
    if(parts)await act('c-'+kind+'0')
   }
   await p.screenshot({path:out+'/'+w+'-'+i+'.jpg',quality:88})
  }
  // The horse and its book, you and your rating, a show of the plan.
  await act('c-tab2');await act('c-sub0');await act('c-horse1');await sound('A horse at '+w)
  assert.equal(await p.locator('.onehorse .numbers').first().locator('div').count(),6,'The whole, and what it is made of');await act('c-leaf1');assert.ok(await p.locator('.diary li').count()>0,'The book has a line')
  await p.screenshot({path:out+'/'+w+'-horse.jpg',quality:88})
  await act('back');await act('c-tab3');await act('c-sub0');await act('c-who0');await sound('Yourself at '+w)
  assert.equal(await p.locator('.stake .numbers>div').count(),5,'The whole, and what it is made of')
  // What you ride for and what others want has a part of its own beside the shows. The show
  // of the plan that has the cursor tells about itself, and a press opens it.
  await act('c-tab1');await act('c-filter4');await sound('What the season is about at '+w);assert.ok((await shown('.campaign .body')).length>40)
  await act('c-filter0');const second=p.locator('.year [data-show]').nth(1);await second.focus();await sound('The plan at '+w);assert.match(await shown('.year .chosen'),/First prize €/)
  const there=(await shown('.year p.town')).toLowerCase();await second.press('Enter');assert.equal((await title()).toLowerCase(),there,'The show of the plan has a page')
  await p.screenshot({path:out+'/'+w+'-plan.jpg',quality:88})
 }
 await p.setViewportSize({width:1280,height:720})
 await act('c-tab0')
 const [cash]=(await p.locator('.account').innerText()).match(/€[\d\s]+/)
 // At a show the account is not on the page, so it is read from the save.
 const saved=()=>p.evaluate(()=>new Promise((yes,no)=>{const o=indexedDB.open('stride_athens');o.onerror=()=>no(o.error);o.onsuccess=()=>{const q=o.result.transaction('progress').objectStore('progress').get('now');q.onsuccess=()=>{o.result.close();yes(q.result.career.cash)};q.onerror=()=>no(q.error)}}))
 assert.equal(await saved(),+cash.replace(/\D/g,''),'The account on the page is the one of the save')
 // One show of the plan makes room for another one, and Hanneke's plan comes back.
 await act('c-tab1')
 const stops=()=>p.locator('.year .stop').evaluateAll(l=>l.map(e=>e.dataset.show)),drawn=await stops();assert.ok(drawn.length>3)
 await p.locator('[data-act="c-show'+drawn[1]+'"]').click();await act('c-unplan'+drawn[1]);await act('c-tab1');assert.deepEqual(await stops(),drawn.filter((_,i)=>i!==1))
 // Every career is drawn anew, and some of these shows do not take a beginner yet.
 await act('c-filter2');const others=await p.locator('.year [data-show]').evaluateAll((l,had)=>l.map(e=>e.dataset.show).filter(id=>!had.includes(id)),drawn);
 let other;for(const id of others){await act('c-show'+id);if(await p.locator('[data-act="c-plan'+id+'"]').count()){other=id;break}await act('c-tab1');await act('c-filter2')}
 assert.ok(other,'A show that is open and not in the plan');await act('c-plan'+other);await act('c-tab1');await act('c-filter0');assert.ok((await stops()).includes(other))
 await act('c-replan');assert.deepEqual(await stops(),drawn)
 // A horse for sale: the question, the papers, an offer nobody takes seriously.
 await act('c-tab2');await act('c-sub1');await act('c-lot0')
 await act('c-test-ask');await act('c-test-papers')
 assert.equal(await p.locator('.classrows .done').count(),2,'What was heard stays on the page')
 const price=(await shown('.onelot .numbers dd'))
 await act('c-bid');assert.ok((await shown('.tell.says')).length>5,'Every offer gets an answer')
 await sound('A horse for sale');await p.screenshot({path:out+'/market.jpg',quality:88})
 assert.ok(price.startsWith('€'))
 await act('back');await act('c-tab0')
 // The week names the next show with its reason and what the way costs, and one press leads there.
 assert.match(await shown('.primary'),new RegExp('^To '+named+' €\\d','i'))
 assert.ok((await shown('.campaign.town :is(.tell,.says)')).length>10,'The next show has a reason')
 // The first show of the week that a new rider may enter.
 await act('c-all')
 await p.locator('.classrows [data-act^=c-show]:not(.shut)').first().click()
 assert.ok(await p.locator('.classrows [data-act^=c-class]').count()>2,'The classes of the show')
 await act('c-travel');await act('c-enter')
 // In short first, then the whole list.
 await there();assert.match(await shown('.before dl'),/ \d+ seconds$/);await list();assert.ok(await rowsOf()>9)
 assert.match(await shown('.full .me'),/Test BRIDER\/B Bright Harbour/i)
 await sound('Start list')
 // The longest names of the world list still leave room for the places.
 await p.locator('.full tbody tr').evaluateAll(rows=>rows.forEach(r=>{r.children[1].lastChild.textContent='Charlotte VANDERMEULEN';r.children[2].textContent='Northern Rambler'}))
 for(const [w,h] of [[1920,1080],[1366,768],[1280,720],[1024,768],[390,844]]){
  await p.setViewportSize({width:w,height:h})
  assert.ok(await p.locator('.campaign .full').evaluate(e=>e.scrollWidth<=e.clientWidth+1),'Start list at '+w)
 }
 await p.setViewportSize({width:1280,height:720});await p.screenshot({path:out+'/start.jpg',quality:88})
 await act('c-ride')
 await p.waitForSelector('#hud');await p.waitForFunction(()=>!document.getElementById('preparing'))
 await p.keyboard.press('Escape')
 assert.equal(await p.locator('[data-act=retry]').count(),0,'A round of the career has one go')
 await act('retire');await act('retired')
 assert.match(await title(),/Retired/i)
 assert.ok((await shown('.after :is(.says,.tell,.why)')).length>5,'Somebody says something about the round')
 await act('whole');const table=p.locator('.report [data-act=view1]');if(await table.count())await table.click()
 assert.match(await shown('.report .me'),/\bRT\b/)
 // The report lies over the page of the round: back there, and the way on stands in the row.
 await p.keyboard.press('Escape')
 assert.match(await shown('.after .primary'),/^On to |evening$/i)
 await p.keyboard.press('Escape');await p.waitForSelector('.classrows')
 assert.match(await shown('.classrows'),/\bRT\b|Retired/i)
 // Every step is saved, so a reload comes back to the same show.
 const town=await title()
 await p.waitForTimeout(600);await p.reload()
 assert.match((await p.locator('.card[data-act=career]').innerText()).toLowerCase(),new RegExp(town.toLowerCase()),'The start page names the show the rider is at')
 await act('career')
 assert.equal(await title(),town)
 assert.ok(await saved()<+cash.replace(/\D/g,''),'The journey and the entry were paid')
 // From here to the ring of the next show nobody has to look for anything: the evening,
 // the weeks at home, the classes, the start list.
 for(let i=0;i<9&&await p.locator('[data-act=c-skip]').count();i++)await act('c-skip')
 // Only the question of the evening wants an answer.
 let pages=0,asked=0;read=0
 for(;pages<9&&!await p.locator('.before [data-act=before-ride]').count();pages++){read+=await words();if(await p.locator('[data-act=c-fork0]').count()){asked++;assert.equal(await p.locator('#ui .primary').count(),0,'The answers are the way on');await act('c-fork0');assert.equal(await p.locator('[data-act=c-fork0]').count(),0)}await p.locator('#ui .primary').first().click();await p.waitForTimeout(150)}
 read+=await words();pages++
 assert.ok(asked<2);assert.ok(pages<=4,pages+' pages from one ring to the next');assert.ok(read<=160,read+' words from one ring to the next')
 await p.screenshot({path:out+'/next.jpg',quality:88})
 // One round of it, and then straight to the start list of the next class. The page of the
 // show comes between them only with somebody who has something to say, or with the evening
 // in the stable before the next day.
 await act('before-ride');await p.waitForSelector('#hud');await p.waitForFunction(()=>!document.getElementById('preparing')&&!document.querySelector('.before'))
 await p.keyboard.press('Escape');await act('retire');await act('retired');await act('c-back')
 assert.ok(await p.locator('.before').count()||await p.locator('.campaign .talk,.campaign .tell,[data-act=yard-evening]').count(),'A page between two rounds without a reason: '+await title())
 assert.deepEqual(errors,[])
 console.log(`Career pages: three sizes, two classes, one reload. ${pages} pages and ${read} words from one show to the next`)
}finally{await b.close()}
