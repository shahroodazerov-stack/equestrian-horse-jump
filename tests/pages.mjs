// Every page of the interface by keyboard, controller and touch, on the still
// picture of still-view.ts. The rounds are ridden in the real simulation.
// Needs the development server: DEV=http://127.0.0.1:5173/ node tests/pages.mjs
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']})
const base=process.env.DEV||'http://127.0.0.1:5173/',errors=[]
// `fresh` is a player who has never been here: for them there is no first page
// yet, but the first minute.
async function open(size={width:1280,height:720},more={},fresh=false,before=async()=>{}){
 const c=await b.newContext({viewport:size,...more}),p=await c.newPage()
 p.setDefaultTimeout(30000);await before(p)
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))})
 for(const part of ['scene','stable-set'])await p.route(`**/web/${part}.ts*`,r=>r.fulfill({contentType:'text/javascript',body:"export * from '/tests/still-view.ts'"}))
 // The clock can run faster than life, for long rounds. Then every picture is a sixtieth
 // of a second of it, however long the machine needs for one: a busy machine rides slower,
 // but it rides the same round. A pad and its motors are stood in for as well.
 await p.addInitScript(()=>{
  window.warp=1
  const now=performance.now.bind(performance),raf=requestAnimationFrame.bind(window)
  let last=now(),t=last,picture=0
  const at=()=>{const n=now();if(window.warp===1)t+=n-last;last=n;return t}
  performance.now=at;window.requestAnimationFrame=f=>raf(q=>{if(q!==picture){picture=q;if(window.warp>1)t+=window.warp*1000/60}f(at())})
  window.buzz=[]
  window.pad={id:'Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e)',index:0,connected:false,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0})),vibrationActuator:{playEffect:async(_,o)=>{window.buzz.push(o)}}}
  navigator.getGamepads=()=>window.pad.connected?[window.pad]:[]
  // Ask when the mark says so. The signal is the same one a player has.
  window.ride=()=>{let down=false;const look=()=>{const on=!!document.querySelector('#cue.ready,#mark.ready');if(on!==down){down=on;dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code:'Space',key:' ',bubbles:true}))}requestAnimationFrame(look)};look()}
 })
 if(!fresh)await p.addInitScript(()=>localStorage.setItem('last-stride-first','1'))
 // Longer words need more room: SPEAK=de runs the sizes in that language.
 if(process.env.SPEAK)await p.addInitScript(l=>localStorage.setItem('last-stride-language',l),process.env.SPEAK)
 await p.goto(base);await p.waitForSelector(fresh?'#first':'body:not(.coming) .home')
 return p
}
// W makes him walk on, and into the canter he goes from both legs, for as long as somebody
// rides him there. A lesson lasts longer: there they go on by the clock of the ride.
async function canter(p){
 await p.keyboard.press('KeyW')
 await p.evaluate(()=>{const key=t=>dispatchEvent(new KeyboardEvent(t,{code:'Space',key:' ',bubbles:true})),pace=()=>Number(document.querySelector('#hud')?.dataset.pace)
  const legs=setInterval(()=>{if(!(pace()<5.5))return clearInterval(legs);key('keydown');setTimeout(()=>key('keyup'),160)},480)})
}
const legs=p=>p.evaluate(()=>{const key=t=>dispatchEvent(new KeyboardEvent(t,{code:'Space',key:' ',bubbles:true}));let on=false
 const go=()=>{if(!document.querySelector('#hud'))return on&&key('keyup');const now=performance.now()%540<170;if(now!==on)key((on=now)?'keydown':'keyup');requestAnimationFrame(go)};go()})
const act=(p,a)=>p.locator(`[data-act="${a}"]`).first().click()
// The way to a page. A new player has only "Ride" on the first page, so there
// the test hangs up the lines that come later, or only the one that it wants to press. They hang at
// the right edge, where they are in nobody's way in a low window.
async function hub(p,only){
 if(await p.locator('.home').count())await p.evaluate(only=>{for(const a of only?[only]:['rides','circuit','trails','comp','train','stable','archive','duel','career','night-home'])if(!document.querySelector(`.home [data-act=${a}]`)){const b=document.createElement('button');b.className='less';b.dataset.act=a;b.textContent=a;b.style.cssText=`position:fixed;right:0;top:${document.querySelectorAll('.home nav .way').length*1.2}rem;height:1.2rem;z-index:9`;b.classList.add('way');document.querySelector('.home nav').append(b)}},only)
}
// A career with one horse, so that the yard has a week to plan. Founded once,
// then the way leads on through "Everything else". The dice of it are always the
// same: in one career out of a few somebody asks something in the very first week, and
// then the plate stands on the answers.
async function found(p){
 if(!await p.evaluate(()=>window.founded)){
  await p.evaluate(()=>{window.founded=true;const b=document.createElement('button');b.dataset.act='career';b.textContent='Career';document.querySelector('.home nav').append(b);const r=Math.random;Math.random=()=>.4;b.click();Math.random=r})
  // A new career stands at the start of its first class. The horse is away until the show
  // is over: its sheet in the yard can only be read then, and the plate is on "Last week".
  if(await p.locator('[data-act=c-found]').count()){
   await act(p,'c-found')
   for(let i=0;i<9&&!await p.locator('.home').count();i++){await p.keyboard.press('Escape');await p.waitForTimeout(30)}
   await hub(p);await act(p,'stable');await act(p,'yard-week');assert.equal(await at(p),'week-turn','The sheet of a horse that is away');await plate(p,'The week of a horse that is away')
   for(let i=0;i<9&&!await p.locator('.home').count();i++){await p.keyboard.press('Escape');await p.waitForTimeout(30)}
   await p.evaluate(()=>{const b=document.createElement('button');b.dataset.act='career';b.textContent='Career';document.querySelector('.home nav').append(b);b.click()})
   await act(p,'before-more');await act(p,'before-list');await act(p,'c-scratch');await act(p,'c-scratch')
   for(let i=0;i<9&&await p.locator('[data-act=c-skip]').count();i++)await act(p,'c-skip')
   await act(p,'c-leave')
  }
  for(let i=0;i<9&&!await p.locator('.home').count();i++){await p.keyboard.press('Escape');await p.waitForTimeout(30)}
 }
 await hub(p)
}
// Writes a save into the store of the page, where the game finds it when it is opened next.
const put=(p,disk)=>p.evaluate(disk=>new Promise((done,no)=>{const q=indexedDB.open('stride_athens');q.onerror=no;q.onsuccess=()=>{const tx=q.result.transaction('progress','readwrite'),s=tx.objectStore('progress');s.clear();s.put(disk,'now');tx.oncomplete=()=>{q.result.close();done()};tx.onerror=no}}),disk)
// A reload throws away what the browser is still writing. A question to the same store
// is only answered once everything before it is on the disk.
const stored=p=>p.evaluate(()=>new Promise((done,failed)=>{const q=indexedDB.open('stride_athens');q.onerror=failed;q.onsuccess=()=>{const t=q.result.transaction('progress').objectStore('progress').get('now');t.onsuccess=()=>{q.result.close();done()};t.onerror=failed}}))
// The brass plate is the cursor: one on every page, never two, never none, on
// the control that has the focus and inside the window.
async function plate(p,name){
 await still(p)
 const bad=await p.evaluate(()=>{
  const all=[...document.querySelectorAll('.here,.rim')],e=document.activeElement,r=all[0]?.getBoundingClientRect()
  return all.length!==1?all.length+' plates':!all[0].contains(e)?'the plate is not where the focus is: '+e.outerHTML.slice(0,80):r.bottom<=0||r.top>=innerHeight||r.right<=0||r.left>=innerWidth?'the plate lies outside the window: '+all[0].textContent.slice(0,30):''
 })
 assert.equal(bad,'',name)
}
const at=p=>p.evaluate(()=>document.activeElement?.dataset?.act||document.activeElement?.dataset?.pref||document.activeElement?.dataset?.step||'')
// What is written there, not how the letters are set.
const heading=async p=>(await p.locator('h1,h2').first().textContent()).trim()
const tap=async(p,i)=>{
 // The game reads a pad once a frame, and an arrow that is held for .38 s goes on by itself. On a busy machine two
 // frames can lie farther apart than that. So the button is let go as soon as one frame has read it, however long that takes.
 await p.evaluate(async i=>{
  const frame=()=>new Promise(requestAnimationFrame);pad.connected=true
  await new Promise(read=>{let once=false;pad.buttons[i]={get pressed(){if(!once){once=true;setTimeout(()=>{pad.buttons[i]={pressed:false,value:0};read()})}return true},value:1}})
  await frame();await frame()
 },i)
 await p.waitForTimeout(60)
}
// While a horse stands ready the pad is read between two frames as well, and `tap` may be over before the page of the
// first minute, which looks once a frame, has seen it. A finger stays for longer than two frames.
const hold=(p,i)=>p.evaluate(async i=>{const frame=()=>new Promise(requestAnimationFrame);pad.connected=true;await frame();pad.buttons[i]={pressed:true,value:1};await frame();await frame();pad.buttons[i]={pressed:false,value:0}},i)
// A page of leather needs a moment to come in, longer on a busy machine, and so do the letters before a ride.
// Whatever slides in has to have arrived: sheets, bars, and rows of the controls, of which a slow machine catches some on their way.
const still=p=>p.evaluate(()=>Promise.all(document.getAnimations().filter(a=>a.playState==='running'&&a.effect?.getComputedTiming().endTime<1500).map(a=>a.finished.catch(()=>{}))).then(()=>{}))
// Nothing runs off the page or under the footer, and every control in sight
// can be reached with the arrows.
async function sound(p,name){
 await still(p)
 const bad=await p.evaluate(()=>{
  const list=[],body=document.querySelector('.body')
  if(document.documentElement.scrollWidth>innerWidth+1)list.push('page wider than the window')
  if(body&&body.scrollWidth>body.clientWidth+1){
   const edge=body.getBoundingClientRect().right+1,over=[...body.querySelectorAll('*')].filter(e=>e.getBoundingClientRect().right>edge).slice(0,3)
   list.push('body scrolls sideways: '+(over.map(e=>e.tagName.toLowerCase()+'.'+(e.getAttribute('class')||'')+' '+e.textContent.trim().slice(0,40)).join(', ')||body.scrollWidth-body.clientWidth))
  }
  for(const e of document.querySelectorAll('#ui :is(h1,h2,h3,button,strong,small,dt,dd)')){
   const r=e.getBoundingClientRect()
   if(!r.width||e.closest('.scroll,.towns,.fencerow,.zones,.boxes,.tabs[data-main],.sr'))continue
   if(r.left<-1||r.right>innerWidth+1)list.push('cut off: '+e.textContent.slice(0,30))
   // The box of a title or a number ends at the edge, its letters may not.
   const q=document.createRange();q.selectNodeContents(e);const l=q.getBoundingClientRect()
   if(l.right>innerWidth+1&&e.matches('h1,h2,h3,dt,dd'))list.push('letters cut off: '+e.textContent.slice(0,30))
   if(e.matches('.bar button')&&r.bottom>innerHeight+1)list.push('below the window: '+e.textContent)
  }
  if(document.querySelector('#ui')?.innerText.match(/undefined|NaN|\[object/))list.push('broken text')
  return list
 })
 assert.deepEqual(bad,[],name)
}
// The result has to fit on small phones too, on their side and upright: nothing on top of
// something else, and nothing cut off at the edge.
async function apart(p,name){
 const was=p.viewportSize()
 for(const [width,height] of [[640,360],[568,320],[667,375],[844,390],[360,640],[390,844]]){
  await p.setViewportSize({width,height});await p.waitForTimeout(260)
  assert.deepEqual(await p.evaluate(()=>{
   const all=[...document.querySelectorAll('.after :is(.where,.top,.five,.why,.tell,.levelled,.note,.bar)')].map(e=>[e.className,e.getBoundingClientRect()]).filter(([,r])=>r.height).sort((a,b)=>a[1].top-b[1].top),bad=[]
   for(let i=1;i<all.length;i++)if(all[i][1].top<all[i-1][1].bottom-2)bad.push(all[i][0]+' on '+all[i-1][0])
   const no=document.querySelector('.after .five .no'),box=document.querySelector('.after>.body')
   if(no&&getComputedStyle(box).overflowX!=='visible'&&no.getBoundingClientRect().left<box.getBoundingClientRect().left)bad.push('places cut off')
   for(const e of document.querySelectorAll('.after button')){const r=e.getBoundingClientRect();if(r.width&&(r.left<0||r.right>innerWidth))bad.push(e.textContent+' cut off, '+Math.round(r.left)+' to '+Math.round(r.right))}
   // On its side the words are at the top left, and the shade has to be there too.
   if(innerWidth>innerHeight&&!getComputedStyle(document.querySelector('.after'),'::before').backgroundImage.includes('90deg'))bad.push('no shade behind the words')
   return bad
  }),[],name+' at '+width+' by '+height)
 }
 await p.setViewportSize(was);await p.waitForTimeout(260)
}
// The words of the commentators and a note to the rider at the same time, in small windows.
async function heard(p){
 const was=p.viewportSize()
 for(const [width,height] of [[640,360],[800,450],[896,504],[1280,720]]){
  await p.setViewportSize({width,height});await p.waitForTimeout(120)
  assert.ok(await p.evaluate(()=>{
   const note=document.getElementById('note'),spoken=document.getElementById('spoken'),kept=[note.innerHTML,spoken.innerHTML,spoken.hidden]
   // The hud shows one line at a time (one-line.ts). Whether the note of the start still had its turn was a matter of how fast the machine is.
   const hud=note.closest('.hud'),line=hud?.dataset.line;if(hud)hud.dataset.line='note'
   note.innerHTML='<kbd>W</kbd> Come round again';spoken.hidden=false;spoken.innerHTML='<b>Isolde Farrant</b><p>Just come straight back round, leg on.</p>'
   const a=note.getBoundingClientRect(),b=spoken.getBoundingClientRect();[note.innerHTML,spoken.innerHTML,spoken.hidden]=kept;if(hud){if(line===undefined)delete hud.dataset.line;else hud.dataset.line=line}
   return a.height&&b.height&&(b.top>=a.bottom||b.bottom<=a.top||b.left>=a.right||b.right<=a.left)
  }),`The note lies on the words at ${width} by ${height}`)
 }
 await p.setViewportSize(was);await p.waitForTimeout(120)
}
async function reach(p,name,again=2){
 // What is folded away counts as well.
 await p.evaluate(()=>document.querySelectorAll('#ui details').forEach(d=>d.open=true))
 await p.evaluate(()=>document.activeElement?.blur())
 const all=await p.evaluate(()=>{const l=[...document.querySelectorAll('#ui :is(button,summary,input:not([hidden]),select,a[href],.scroll,tr[data-act])')].filter(e=>e.offsetWidth);l.forEach((e,i)=>e.dataset.n=i);return l.length})
 const seen=new Set()
 // Follow every direction from every control that has been reached.
 await p.keyboard.press('ArrowDown')
 const queue=[await p.evaluate(()=>document.activeElement?.dataset.n)]
 // A line may write others anew. Those are walked through as well, but only what stood there first has to be reached.
 for(;queue.length&&seen.size<all*4;){
  const n=queue.pop() // The last one first: what a line has just written is walked before another line writes it again.
  if(n===undefined||seen.has(n))continue
  seen.add(n)
  for(const way of ['ArrowDown','ArrowUp','ArrowRight','ArrowLeft']){
   const next=await p.evaluate(({n,way})=>{
    const e=document.querySelector(`[data-n="${n}"]`)
    if(!e)return
    // In a row of tabs a step leads to the next one of them.
    if((way==='ArrowLeft'||way==='ArrowRight')&&(e.matches('input,select')||e.dataset.step&&!e.closest('.tabs')))return
    e.scrollIntoView({block:'nearest'})
    e.focus()
    // A list scrolls to its end first.
    for(let i=0;i<40&&document.activeElement===e;i++)e.dispatchEvent(new KeyboardEvent('keydown',{key:way,code:way,bubbles:true}))
    const to=document.activeElement
    if(to&&to!==document.body&&!to.dataset.n)to.dataset.n='new'+(window.anew=(window.anew||0)+1)
    return to?.dataset.n
   },{n,way})
   if(next!==undefined&&!seen.has(next))queue.push(next)
  }
 }
 const missed=await p.evaluate(seen=>[...document.querySelectorAll('#ui [data-n]')].filter(e=>!e.dataset.n.startsWith('new')&&!seen.includes(e.dataset.n)).map(e=>e.textContent.trim().slice(0,24)||e.outerHTML.slice(0,60)),[...seen])
 // A page may go on by itself while it is walked, as when the probe has found the foal: some of what
 // was counted is gone then, and what stands there now is walked from the start.
 if(missed.length&&again&&await p.evaluate(all=>document.querySelectorAll('#ui [data-n]:not([data-n^=new])').length<all,all)){
  await p.evaluate(()=>document.querySelectorAll('#ui [data-n]').forEach(e=>delete e.dataset.n))
  return reach(p,name,again-1)
 }
 assert.deepEqual(missed,[],name+': out of reach of the arrows')
}
// Pages and the way to each from the main menu.
const routes={
 'Main menu':[],'All rides':['else','rides'],Training:['else','train'],'Less help':['else','train','drill2'],'Before a ride with less help':['else','train','drill2','less4'],'Cross-country school':['else','train','drill3','field'],Championships:['else','comp'],'Grand Prix':['else','circuit'],'Cross-country':['else','trails'],'Cities against the clock':['else','cities'],Stable:['else','stable'],Replays:['else','archive'],
 'Before a Grand Prix':['else','circuit','enterGP'],'The second row before a ride':['else','circuit','enterGP','before-more'],'Course guide':['else','circuit','enterGP','before-more','guide'],'Plan the turns':['else','circuit','enterGP','before-more','design'],
 Assists:['else','circuit','enterGP','aids'],'Before a dressage test':['else','comp','disc1','quick0'],'Dressage guide':['else','comp','disc1','quick0','guide'],'Before a cross-country ride':['else','train','drill3','school5'],'Before a championship round':['else','comp','disc0','program0'],'Start list':['else','comp','disc0','program0','before-more','draw'],
 'Controls, reins':['else','settings','controls'],...Object.fromEntries(['legs','seat','gaits','camera','game','sticks'].map(g=>['Controls, '+g,['else','settings','controls','group-'+g]])),'Controls of a dressage test':['else','comp','disc1','quick0','before-more','controls'],
 ...Object.fromEntries(['Riding','Graphics','Sound','Display','Save data','Credits'].map((n,i)=>['Settings, '+n,['settings','tab'+i]]))
}
// Last, because from here on there is a career.
Object.assign(routes,{'The week':['found','stable','yard-week'],'The week that was':['found','stable','yard-week','week-turn'],
 'The stud book':['found','stable','yard-stud'],'The field':['found','stable','yard-field-page'],'Other fields':['found','stable','yard-field-page','field-others'],'A youngster':['found','stable','yard-field-page','field-others','field-buy']})
Object.assign(routes,{'A light in the box':['foaled','stable','yard-night'],'The name of a foal':['foaled','stable','yard-night','night-on']})
Object.assign(routes,{'The grey picture':['scanned','stable','yard-wait','wait-seek'],'Filly or colt':['asked','stable','yard-wait'],'Who sits up':['watched','stable','yard-wait'],'Who sat up':['watched','stable','yard-wait','wait-by-you'],
 'The morning after':['scanned','stable','yard-morning'],'A letter':['scanned','stable','yard-letters']})
// Three years old, and nobody has sat on it yet.
Object.assign(routes,{'Before the first rider':['raised','stable','yard-field-page'],'The years of a horse':['raised','stable','yard-field-page','yard-years2'],'The last round at night':['raised','stable','yard-round']})
// The morning after the first evening. The button to it stands on the page after the jump-off.
routes['The morning after Paris']=['evening','night-home']
// Other saves: a mare has foaled this week and there is a light in her box, or
// she is two, ten or forty-six weeks in foal.
const saved=(file,...more)=>JSON.parse(spawnSync('node_modules/.bin/tsx',['tools/yard/'+file,...more],{encoding:'utf8',maxBuffer:1e8}).stdout)
const saves={foaled:['foaled.ts'],raised:['raised.ts'],scanned:['waited.ts','2'],asked:['waited.ts','10'],watched:['waited.ts','46'],evening:['../interface/evening.ts']},read_={}
async function foaled(p,which='foaled'){
 const born=read_[which]??=saved(...saves[which])
 if(which==='watched'||!await p.evaluate(which=>window.founded===which,which)){
  await put(p,born)
  await p.reload();await p.waitForSelector('body:not(.coming) .home');await p.evaluate(which=>{window.founded=which},which)
 }
 await hub(p)
}
// Before a ride in a new place one sees the place first, and any key goes on to the page. That key does nothing else.
async function there(p){
 if(!await p.locator('.before.arriving').count())return
 await p.keyboard.press('KeyX');assert.equal(await p.locator('.before.arriving').count(),0,'A key goes on from the arrival');assert.ok(await p.locator('.before .primary').count()&&await at(p),'The page stands there, with the cursor on it')
}
// In the still picture there is no foal to watch, and after .9 s the page asks for its name by itself. A slow machine
// presses later than that, and then the button is gone because the page is already where it leads.
const named=async p=>{const on=p.locator('[data-act="night-on"]').first();for(let i=0;i<9&&!await p.locator('#foalname').count();i++)await on.click({timeout:500}).catch(()=>{});await p.waitForSelector('#foalname')}
async function visit(p,path){
 for(let i=0;i<9&&!await p.locator('.home').count();i++){await p.keyboard.press('Escape');await p.waitForTimeout(30)}
 for(const [k,a] of path.entries()){await (a==='else'?hub(p,path[k+1]):a==='found'?found(p):a==='night-on'?named(p):saves[a]?foaled(p,a):act(p,a));await p.waitForTimeout(40);await there(p)}
 await p.waitForTimeout(240)
}
try{
 const only=process.env.ONLY||'' // One part: a width, keys, pad, first, lesson, many or text.
 for(const [w,h,touch] of [[1920,1080],[1280,720],[844,390,true],[390,844,true]].filter(q=>!only||only===String(q[0]))){
  const p=await open({width:w,height:h},touch?{hasTouch:true,isMobile:true}:{})
  // PAGES='Before|Assists' takes only pages with these words in the name.
  const bad=[]
  for(const [name,path] of Object.entries(routes).filter(([n])=>new RegExp(process.env.PAGES||'').test(n)))try{
   await visit(p,path);await sound(p,`${name} at ${w} × ${h}`);await plate(p,`${name} at ${w} × ${h}`)
   // On the years the arrows draw along the line, as on any slider. Esc is the way back.
   if(w===1280&&name!=='The years of a horse')await reach(p,name)
  }catch(e){bad.push(name+': '+e.message.replace(/\s+/g,' ').slice(0,420))}
  // The ride at home has a pause of its own, and it leads back to the box. A page before it cannot be reached with Escape.
  if(new RegExp(process.env.PAGES||'').test('At home on a horse'))try{
   await visit(p,['raised','stable','yard-ride']);await p.waitForSelector('#hud',{timeout:90000});await p.waitForTimeout(200);if(touch)await act(p,'pause');else await p.keyboard.press('Escape');await p.waitForSelector('[data-act=ride-home]')
   await sound(p,`At home on a horse at ${w} × ${h}`);await plate(p,`At home on a horse at ${w} × ${h}`);await act(p,'ride-home');await p.waitForSelector('.yard.box');await sound(p,`Home again at ${w} × ${h}`)
  }catch(e){bad.push('At home on a horse: '+e.message.replace(/\s+/g,' ').slice(0,420))}
  assert.deepEqual(bad,[],bad.length+' pages at '+w+' × '+h)
  console.log(Object.keys(routes).length+' pages fit '+w+' × '+h+(w===1280?', every control within reach of the arrows':''))
  await p.context().close()
 }
 if(only==='text'){
  // Which texts did not come through content/text? Names belong here, sentences do not.
  // With SPEAK=de and SHOTS=folder it photographs every page in that language instead, for whoever translates.
  const p=await open(),shots=process.env.SHOTS;await p.goto(base+(base.includes('?')?'&':'?')+'language='+(process.env.SPEAK||'xx'));await p.waitForSelector('body:not(.coming) .home')
  const found=new Map()
  for(const [name,path] of Object.entries({...routes,Career:['else','career']})){
   await visit(p,path)
   if(shots){await p.waitForTimeout(350);await p.screenshot({path:shots+'/'+name.replace(/\W+/g,'-').toLowerCase()+'.png'})}
   for(const line of await p.evaluate(()=>{
    let html=document.querySelector('#ui').innerHTML,before
    do{before=html;html=html.replace(/⟦[^⟦⟧]*⟧/g,'')}while(html!==before)
    const box=document.createElement('template');box.innerHTML=html
    const out=[],walk=document.createTreeWalker(box.content,NodeFilter.SHOW_TEXT);while(walk.nextNode())out.push(walk.currentNode.data.trim())
    for(const e of box.content.querySelectorAll('[title],[aria-label]'))out.push(e.title??'',e.getAttribute('aria-label')??'')
    return out.filter(t=>/\p{L}{3}/u.test(t))
   }))if(!found.has(line))found.set(line,name)
  }
  console.log([...found].map(([t,name])=>name.padEnd(26)+t).join('\n'))
  await p.context().close()
 }
 if(!only||only==='keys'){
  // Keyboard alone, from the menu to a changed setting and back to the line
  // the player came from.
  const p=await open()
  assert.deepEqual((await p.locator('.home nav button').allTextContents()).map(t=>t.trim()),['Ride','Two riders','Settings'],'The first start has one thing to do, two can sit down together, and the settings')
  assert.equal(await at(p),'lesson','The plate waits on it without a key');await plate(p,'First start')
  for(let i=0;await at(p)!=='settings'&&i<12;i++){await p.keyboard.press('ArrowDown');await plate(p,'First page')}
  await p.keyboard.press('Enter');assert.equal(await heading(p),'Settings')
  await p.keyboard.press('KeyE')
  assert.match(await p.locator('.tab.active').innerText(),/Graphics/i)
  await p.locator('[data-step=quality]').focus()
  await p.keyboard.press('ArrowRight');assert.match(await p.locator('[data-step=quality] output').innerText(),/Performance/i)
  assert.match(await p.locator('#about').innerText(),/Preset/i)
  await p.keyboard.press('ArrowDown');assert.equal(await at(p),'render')
  await p.keyboard.press('ArrowLeft');assert.notEqual(await p.locator('[data-pref=render]').inputValue(),'1')
  await act(p,'reset');assert.equal(await p.locator('[data-pref=render]').inputValue(),'1')
  // Give the legs the J key with keys alone: the line, the key, and the prompt follows.
  const key=k=>p.locator(`[data-act=bind-${k}] .key`).innerText(),told=()=>p.locator('#aid').innerText()
  await act(p,'tab0');await p.locator('[data-act=controls]').focus();await p.keyboard.press('Enter')
  assert.equal(await heading(p),'Controls');assert.equal(await at(p),'bind-short');await plate(p,'Controls')
  await p.keyboard.press('KeyE');assert.equal(await at(p),'bind-jump','The next group, on the same line of the list');await plate(p,'The next group')
  await p.keyboard.press('Enter');assert.match(await told(),/Press a key or a button/);await p.keyboard.press('KeyJ');assert.equal(await key('jump'),'J');assert.equal(await at(p),'bind-jump','The cursor stays on the line')
  // Esc leaves a line that waits, and only that.
  await p.keyboard.press('Enter');await p.keyboard.press('Escape');assert.equal(await key('jump'),'J');assert.equal(await heading(p),'Controls')
  // A key that was in use changes places, and the page says so with both lines.
  await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter');await p.keyboard.press('KeyQ')
  assert.equal(await key('latL'),'Q');assert.match(await told(),/Left leg\s+Q\s+Left rein\s+Z/);await act(p,'group-reins');assert.equal(await key('short'),'Z')
  await p.keyboard.press('Escape');assert.equal(await at(p),'controls','The cursor returns to its line')
  await p.keyboard.press('Escape');assert.equal(await at(p),'settings','The cursor returns to its line')
  // The assists page names the key of the player.
  await act(p,'settings');await act(p,'aids');await act(p,'preset-expert');assert.match(await p.locator('#yours').innerText(),/distance, legs, reins, turns and seat/,'The mouse chooses a set as well');await p.locator('[data-aid=balance]').focus();assert.match(await told(),/Off\s+Z\s+E/,'The rein has the key of the player')
  // One key from there to the training ring, and in its pause both pages again.
  await act(p,'preset-club');await p.keyboard.press('KeyT');await p.waitForSelector('#hud');await p.waitForFunction(()=>window.still.draws>5);await p.keyboard.press('Escape');await p.waitForSelector('[data-act=continue]')
  await act(p,'aids');assert.equal(await p.locator('[data-act=try-it]').count(),0,'The ride is one press away');await p.keyboard.press('Escape');await act(p,'controls');assert.equal(await heading(p),'Controls');await p.keyboard.press('Escape');assert.equal(await at(p),'controls')
  // From the first line of the pause up round to the last one, as the eye sees them.
  await p.locator('[data-act=continue]').focus();await p.keyboard.press('ArrowUp');assert.equal(await at(p),'leave','Up from the first line of the pause');await p.keyboard.press('ArrowDown');assert.equal(await at(p),'continue')
  await act(p,'leave');if(await p.locator('[data-act=home]').count())await act(p,'home');for(let i=0;i<9&&!await p.locator('.home').count();i++){await p.keyboard.press('Escape');await p.waitForTimeout(30)}
  // Through the second page and back out the same way. A page opens on its
  // main control, and the way back leads to where one was.
  await hub(p);await p.locator('.home [data-act=circuit]').focus()
  await p.keyboard.press('Enter');assert.equal(await at(p),'enterGP');assert.match(await p.locator('.events [aria-pressed=true]').innerText(),/Grand Prix/i,'Grand Prix opens a Grand Prix')
  // The time of day turns from RIDE, which keeps the frame, and goes along to the page before the ride.
  const hour=()=>p.locator('.tourpage .tab.active').innerText(),morning=await hour();await p.keyboard.press('e');assert.notEqual(await hour(),morning);assert.equal(await at(p),'enterGP')
  await p.keyboard.press('q');assert.equal(await hour(),morning)
  await act(p,'class2');assert.equal(await at(p),'class2');await plate(p,'After a choice on the same page')
  await p.keyboard.press('Escape');assert.equal(await p.locator('.home').count(),1)
  // Up and down lead out of the field for a name, which has one line.
  await hub(p);await act(p,'duel');await p.locator('#two0').focus();await p.keyboard.press('ArrowDown');assert.notEqual(await p.evaluate(()=>document.activeElement.id),'two0','A name holds the arrows fast')
  await p.keyboard.press('Escape');await p.waitForSelector('body:not(.coming) .home')
  // The mouse takes the same plate along, but only when it moves.
  await hub(p);await still(p)
  const box=await p.locator('[data-act=train]').boundingBox()
  await p.mouse.move(box.x+20,box.y+12);await p.mouse.move(box.x+24,box.y+14);assert.equal(await at(p),'train');await plate(p,'Under the mouse')
  await p.mouse.move(1200,300);assert.equal(await at(p),'train','The plate stays when the mouse leaves it')
  await p.keyboard.press('ArrowUp');assert.notEqual(await at(p),'train','Keys go on from where the mouse was')
  await p.keyboard.press('Escape');await p.waitForSelector('body:not(.coming) .home')
  await p.reload();await p.waitForSelector('body:not(.coming) .home');await act(p,'settings');await act(p,'controls');await act(p,'group-legs')
  assert.equal(await key('jump'),'J','Keys are kept')
  // Everything back, on the second press.
  await p.keyboard.press('KeyR');assert.equal(await key('jump'),'J');await p.keyboard.press('KeyR');assert.equal(await key('jump'),'Space');assert.equal(await key('latL'),'Z')
  // The week of a horse: the arrows go through the days and through what a day
  // can be, Sunday answers at once, and there is a way back.
  await visit(p,['found','stable','yard-week']);assert.equal(await at(p),'week-day0','The sheet starts on Monday')
  const day=i=>p.locator(`[data-act=week-day${i}] strong`).innerText(),sunday=()=>p.locator('.sunday').innerText(),before=[await day(2),await sunday()]
  await p.keyboard.press('ArrowRight');await p.keyboard.press('ArrowRight');assert.equal(await at(p),'week-day2')
  for(let i=0;i<3;i++)await p.keyboard.press('ArrowDown')
  assert.equal(await at(p),'week-day2','Up and down stay on the day');assert.notEqual(await day(2),before[0]);assert.notEqual(await sunday(),before[1]);await plate(p,'On a day of the week')
  await p.keyboard.press('Enter');assert.match(await at(p),/^week-kind/,'Enter goes to what the day can be');await p.keyboard.press('ArrowRight');await p.keyboard.press('Enter');assert.equal(await at(p),'week-day2','and a choice leads back to the day')
  const chosen=await day(2);await p.keyboard.press('Escape');await act(p,'yard-week');assert.equal(await day(2),chosen,'What was written still stands there')
  await act(p,'week-groom');assert.equal(await day(2),before[0],'The groom writes his own week again')
  // Pressing goes on through the weeks he would write, and up leads back to the day.
  await p.keyboard.press('Enter');assert.notEqual(await sunday(),before[1],'The next of his weeks');await act(p,'week-undo');await p.keyboard.press('ArrowUp')
  // The same with a controller.
  await tap(p,15);assert.equal(await at(p),'week-day3','A pad goes through the days');await tap(p,13);assert.equal(await at(p),'week-day3');assert.notEqual((await day(3)).toLowerCase(),'field','and through what they can be')
  await p.evaluate(()=>{pad.connected=false})
  await act(p,'week-turn');assert.equal(await at(p),'week-turn');await p.keyboard.press('Escape');assert.equal(await p.locator('.week .chart').count(),1,'Back from the back of the sheet is its front')
  for(let i=0;i<9&&!await p.locator('.home').count();i++){await p.keyboard.press('Escape');await p.waitForTimeout(30)}
  // The first night: one press gives the name, and then the light is out.
  await visit(p,['foaled','stable','yard-night','night-on']);const name=await p.locator('#foalname').inputValue();assert.ok(name.length>2,'A name is suggested');await plate(p,'The name of a foal')
  await p.locator('#foalname').focus();await p.keyboard.press('Enter');await p.waitForSelector('#foalname',{state:'detached'});assert.match(await p.locator('.night header').textContent(),new RegExp('^'+name),'Enter in the field is enough')
  await p.keyboard.press('Escape');await p.waitForSelector('.yard.box');assert.equal(await p.locator('[data-act=yard-night]').count(),0,'No light when everybody has a name')
  await stored(p);await p.reload();await p.waitForSelector('body:not(.coming) .home');await p.evaluate(()=>{window.founded='foaled'});await visit(p,['foaled','stable']);assert.equal(await p.locator('[data-act=yard-night]').count(),0,'The name is saved')
  for(let i=0;i<9&&!await p.locator('.home').count();i++){await p.keyboard.press('Escape');await p.waitForTimeout(30)}
  // RIDE is the first word at the box, and one press is enough. No card, no bell, no result.
  await visit(p,['raised','stable']);await p.waitForSelector('.yard.box');const first=await at(p)
  // A quiet week has one thing in it, and that comes before riding, which is the next word then.
  if(first!=='yard-ride'){assert.ok(['yard-clip','yard-loose'].includes(first),'The week or riding is the first thing at the box, not '+first);await p.keyboard.press('ArrowRight');assert.equal(await at(p),'yard-ride','Riding comes right behind it')}
  await p.keyboard.press('Enter');await p.waitForSelector('#hud',{timeout:90000});await canter(p);await p.waitForFunction(()=>Number(document.querySelector('#hud').dataset.pace)>4)
  assert.equal(await p.locator('#card:visible').count(),0,'No card before it');assert.ok(await p.evaluate(()=>document.body.classList.contains('free-ride')))
  await p.keyboard.press('Escape');await p.waitForSelector('[data-act=ride-home]');for(const a of ['retry','retire','leave'])assert.equal(await p.locator(`[data-act="${a}"]`).count(),0,a+' has no place in it')
  await p.locator('[data-act=ride-home]').focus();await p.keyboard.press('Enter');await p.waitForSelector('.yard.box');assert.equal(await at(p),first,'Back in front of the same box')
  // The years of a youngster: the arrows go along its life, the ends are its first day and today.
  await visit(p,['raised','stable','yard-field-page']);assert.equal(await at(p),'field-ride','A first rider goes before every other word')
  await act(p,'yard-years2');const old=()=>p.locator('.agenow').innerText(),tall=()=>p.locator('.tallness b').innerText().then(Number)
  await p.keyboard.press('Home');await p.waitForFunction(()=>document.querySelector('.agenow').textContent==='First day');const small=await tall()
  await p.keyboard.press('ArrowUp');await p.waitForFunction(()=>document.querySelector('.diaryline').textContent.length>6);await p.keyboard.press('End');await p.waitForFunction(()=>/^3 years/.test(document.querySelector('.agenow').textContent.replace(/\u00a0/g,' ')));assert.ok(await tall()>small+.4,'It has grown')
  await p.keyboard.press('Escape');await p.waitForSelector('.meadow');assert.equal(await p.locator('.lifetime').count(),0,'Back in the field')
  for(let i=0;i<9&&!await p.locator('.home').count();i++){await p.keyboard.press('Escape');await p.waitForTimeout(30)}
  // A new name for a horse. The click that ends the typing counts, it goes to the horse it was typed for, and Escape takes it along.
  const dress=async()=>{for(let i=0;i<9&&!await p.locator('.home').count();i++){await p.keyboard.press('Escape');await p.waitForTimeout(30)}await p.evaluate(()=>{const b=document.createElement('button');b.dataset.act='pair';document.querySelector('.home nav').append(b);b.click()});await p.waitForSelector('.fitting');await p.locator('.mounts button').nth(0).click()}
  const call=async name=>{if(!await p.locator('#fit-text').count())await act(p,'fit-open-name-horses');await p.locator('#fit-text').fill(name)},row=()=>p.locator('.mounts button').allInnerTexts()
  await dress();await call('Zebedee');await p.locator('.mounts button').nth(1).click();assert.equal(await p.locator('.mounts [aria-pressed=true]').innerText(),(await row())[1],'One click is enough after typing');assert.equal((await row())[0],'Zebedee')
  const second=(await row())[1];await p.locator('.mounts button').nth(0).click();await call('Marigold');await p.locator('.mounts button').nth(1).evaluate(e=>e.click());assert.deepEqual((await row()).slice(0,2),['Marigold',second],'The name stays with its horse')
  await p.locator('.mounts button').nth(0).click();await call('Paperboat');await p.keyboard.press('Escape');await p.waitForSelector('.fitting',{state:'detached'});await dress();assert.equal((await row())[0],'Paperboat','Escape keeps the name')
  console.log('Keyboard: menu, settings, rebinding and reset, a week written in the yard, a foal with a name, a ride at home, and the years of a horse')
  await p.context().close()
  // Once the sign of the loading is gone, a button of the first page answers at once, however late its file came.
  // Career used to open some seconds later, over the settings the player had gone on to.
  const late=await open({width:1280,height:720},{},false,async p=>p.route(/assets\/feature-.*\.js/,async r=>{const f=await r.fetch();if((await f.body()).length>5e5)await new Promise(d=>setTimeout(d,1500));await r.fulfill({response:f})}))
  await late.evaluate(()=>{const b=document.createElement('button');b.dataset.act='career';document.querySelector('.home nav').append(b);b.click()})
  assert.match(await heading(late),/career/i,'Career opens with the press');assert.deepEqual(errors,[]);await late.context().close()
  // A championship given up before the first round, by somebody who has not ridden today.
  const given=await open();await visit(given,['else','comp','disc0','program0','before-more','draw','withdraw','withdrawn'])
  assert.equal(await heading(given),'Out');assert.match(await given.locator('.five .mine').innerText(),/WD/);assert.deepEqual(errors,[]);await given.context().close()
  // Two riders in turns, and both give up: whoever rode first is out as well, and stands there as one who is.
  const two=await open(),away=async()=>{await two.waitForFunction(()=>window.still.draws>5&&document.querySelector('#hud'));await two.keyboard.press('Escape');await act(two,'retire');await act(two,'retired');await two.waitForSelector('.after')}
  await visit(two,['else','duel','duel-way','duel-ride']);await away();await act(two,'duel-next');await away()
  const board=await two.locator('.five li:not(.head)').allInnerTexts();assert.equal(board.length,2);assert.ok(board.every(t=>/RT/.test(t)&&!/undefined|false/.test(t)),board.join(' | '));assert.deepEqual(errors,[]);await two.context().close()
  // The final on four horses: his own first, then the one of the next rider, and what he gives up counts as five fences.
  const four=await open(),table=()=>four.locator('.swap tbody tr.me td').allInnerTexts();await visit(four,['else','comp','disc0','four'])
  assert.equal(await four.locator('.swap tbody tr').count(),4);assert.equal((await table()).filter(t=>t==='Next').length,1);await act(four,'four-ride')
  await four.waitForFunction(()=>window.still.draws>5&&document.querySelector('#hud'));await four.keyboard.press('Escape');await act(four,'retire');await act(four,'retired');await four.waitForSelector('.after')
  assert.match(await four.locator('.after .sum').innerText(),/20 faults/);assert.match(await four.locator('.after .primary').innerText(),/^ride (?!thalia)/i,'The next horse is not his own');await act(four,'four')
  assert.equal((await table()).filter(t=>t==='RT').length,1);assert.equal((await table())[4],'20');await four.reload();await four.waitForSelector('body:not(.coming) .home');await visit(four,['else','comp','disc0','four']);assert.equal((await table())[4],'20','It is still there after a restart')
  // A rival's number opens his ride once it has been found, any key ends it, and one is back at that number. More of them are found meanwhile, so the first is soon another.
  await four.waitForSelector('.swap .see',{timeout:60000});const see=await four.locator('.swap .see').first().getAttribute('data-act');await four.locator(`.swap [data-act="${see}"]`).click();await four.waitForSelector('#hud');await four.waitForTimeout(700)
  assert.ok(await four.locator('.onward').count());await four.keyboard.press('Enter');await four.waitForSelector('.fourpage');assert.equal(await four.evaluate(()=>document.activeElement?.dataset.act),see)
  assert.deepEqual(errors,[]);await four.context().close()
 }
 if(!only||only==='pad'){
  // The same with a controller, through the first round.
  const p=await open()
  assert.equal(await at(p),'lesson');await tap(p,13);assert.notEqual(await at(p),'lesson');await plate(p,'Controller')
  assert.match(await p.evaluate(()=>document.body.className),/\bpad\b/)
  for(let i=0;await at(p)!=='settings'&&i<12;i++)await tap(p,13)
  await tap(p,0);assert.equal(await heading(p),'Settings')
  assert.match(await p.locator('.crumb').innerText(),/^B/)
  for(let i=0;await at(p)!=='controls'&&i<14;i++)await tap(p,13)
  assert.equal(await at(p),'controls')
  await tap(p,0);assert.match(await p.locator('#under').innerText(),/Reins on the triggers, Xbox Wireless Controller/)
  // The left rein goes to the button of the left leg, and that one takes the trigger.
  const but=k=>p.locator(`[data-act=bind-${k}] .but`).innerText()
  assert.equal(await but('short'),'LT');await tap(p,0);assert.match(await p.locator('#aid').innerText(),/Press a key or a button/);await tap(p,4)
  assert.equal(await but('short'),'LB');assert.match(await p.locator('#aid').innerText(),/Left rein\s+LB\s+Left leg\s+LT/);assert.match(await p.locator('#under').innerText(),/^Your own/)
  // The bumpers lead to the next group, on a pad that has moved as well.
  await tap(p,5);assert.equal(await but('latL'),'LT')
  // A layout puts all buttons where it has them.
  await act(p,'group-sticks');await p.locator('[data-act=stick-layout]').focus();await tap(p,15);assert.match(await p.locator('#under').innerText(),/^Reins on the triggers/);await tap(p,15);assert.match(await p.locator('#under').innerText(),/^Legs on the triggers/);await act(p,'group-legs');assert.equal(await but('latL'),'LT');await act(p,'group-sticks');await p.locator('[data-act=stick-layout]').focus();await tap(p,14);await act(p,'group-legs');assert.equal(await but('latL'),'LB')
  // The first round is ridden with the leg on X.
  await p.locator('[data-act=bind-jump]').focus();await tap(p,0);await tap(p,2);assert.equal(await but('jump'),'X')
  await tap(p,1);await tap(p,1);await p.waitForSelector('body:not(.coming) .home')
  for(let i=0;await at(p)!=='lesson'&&i<12;i++)await tap(p,12)
  await tap(p,0);await p.waitForSelector('#hud')
  await p.waitForFunction(()=>document.querySelector('#note')?.innerText)
  assert.match(await p.locator('#note').innerText(),/^X\s/,'The prompt names the button in use: the leg is the first thing he needs')
  // Half a pull on the trigger is enough to set off in canter.
  await p.waitForFunction(()=>window.still.draws>5)
  // A push of the stick makes the horse walk on, and X, both legs once a stride, does the rest.
  await p.evaluate(()=>{pad.axes[1]=-.9});await p.waitForTimeout(400);await p.evaluate(()=>{pad.axes[1]=0})
  await p.evaluate(()=>{window.named=new Set();const look=()=>{const on=performance.now()%540<170;for(const k of document.querySelectorAll('#note kbd,#cue kbd'))window.named.add(k.textContent);pad.buttons[2]={pressed:on,value:+on};if(document.querySelector('#hud'))requestAnimationFrame(look)};look()})
  await p.waitForFunction(()=>Number(document.querySelector('#hud').dataset.pace)>4)
  // The lesson lasts a minute. The clock may run faster from here.
  await p.evaluate(()=>{window.warp=4})
  await p.locator('.after').waitFor();await p.evaluate(()=>{window.warp=1});assert.match(await heading(p),/^(\d+) of \1 standing$/i)
  assert.ok((await p.evaluate(()=>window.buzz.length))>8,'Footfalls, take-off and landing are felt')
  const names=await p.evaluate(()=>[...window.named]);assert.ok(names.includes('X')&&!names.includes('A'),'The ring names the button of the player: '+names)
  await p.evaluate(()=>{pad.connected=false});await p.waitForTimeout(80)
  console.log('Controller: menu, settings and a clear first round')
  await p.context().close()
 }
 if(!only||only==='first'){
  // The very first start: no menu, one line, and every press leads on.
  const p=await open(undefined,{},true),note=()=>p.locator('#note').innerText(),told=async(words,name)=>{await p.waitForFunction(w=>document.querySelector('#note')?.innerText.includes(w),words,{timeout:20000}).catch(async()=>assert.fail(name+': '+await note()))}
  assert.equal(await p.locator('.home').count(),0,'A menu before the horse');await told('Start riding','The arena is not ready')
  assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('#goal,#card,#mark,.strap')].filter(e=>e.checkVisibility()).map(e=>e.id)),[],'More than one thing to look at')
  // The other language of the row, where there is one, on the button that is written there.
  if(await p.locator('[data-act=first-language]').count())for(const l of ['de','en']){await hold(p,4).catch(()=>{});await p.waitForFunction(l=>document.documentElement.lang===l&&document.querySelector('#first'),l,{timeout:20000});await p.waitForTimeout(300);await p.waitForFunction(()=>/\S/.test(document.querySelector('#note')?.innerText)&&!/%$/.test(document.querySelector('#note').innerText),null,{timeout:20000})}
  const size=()=>p.evaluate(()=>getComputedStyle(document.documentElement).fontSize),small=await size()
  await p.keyboard.press('2');await p.waitForTimeout(80);assert.notEqual(await size(),small,'The text does not grow');assert.match(await note(),/Start riding/)
  await p.keyboard.press('2');await p.keyboard.press('2');await sound(p,'First minute')
  // Help is about the lesson that is being ridden: she says what is different.
  await p.keyboard.press('3');await told('only what you ask','Help changes nothing');await p.keyboard.press('3');await told('jumps alone','Help changes nothing');await p.keyboard.press('3');await told('Start riding','The line comes back')
  // Whatever is pressed first takes the reins. Many try Enter.
  await p.keyboard.press('Enter');await told('walks on','The first press takes the reins')
  await p.keyboard.press('Enter');assert.ok(await p.locator('#hud').count(),'A second Enter leaves the lesson')
  await p.keyboard.press('KeyW');await told('look around','The next one is already riding')
  assert.ok(await p.locator('#first').isVisible());await p.locator('#goal').waitFor({state:'visible',timeout:5000}) // with the next picture
  await p.keyboard.press('4');await p.waitForSelector('body:not(.coming) .home');assert.equal(await at(p),'lesson')
  await p.evaluate(()=>localStorage.getItem('last-stride-first')).then(v=>assert.equal(v,'1'))
  await p.reload();await p.waitForSelector('body:not(.coming) .home')
  // It comes back when it is asked for, and a controller can leave it too.
  await hub(p);await act(p,'train');await act(p,'first');await told('Start riding','The first minute again')
  const letters=await size()
  await hold(p,0);await told('walks on','A press of the controller takes the reins, and is no squeeze as well');assert.equal(await size(),letters,'The press that takes the reins presses the row as well');await hold(p,8);await p.waitForSelector('body:not(.coming) .home')
  // Clear in Paris, and then the game was left before the jump-off: the menu leads into it,
  // and after it the second lesson comes.
  const evening=JSON.parse(spawnSync('node_modules/.bin/tsx',['tests/evening-save.ts'],{encoding:'utf8',maxBuffer:1e8}).stdout),main=()=>p.locator('.home .modes button').first()
  const rode=async which=>{await put(p,evening[which]);await p.reload();await p.waitForSelector('body:not(.coming) .home')}
  await rode('rail');assert.equal(await main().getAttribute('data-act'),'lesson','A rail in the first round, and the class is over')
  await rode('after');assert.equal(await main().getAttribute('data-act'),'lesson','The jump-off is ridden once')
  await rode('clear');assert.equal(await main().getAttribute('data-act'),'night-off');assert.match(await main().getAttribute('data-fact'),/jump-off/)
  await main().click();await there(p);assert.match(await p.locator('.before').innerText(),/First night[^]*Leads/)
  await p.context().close();console.log('The first minute')
 }
 if(!only||only==='lesson'){
  // The first lesson on his own legs, in a beat that is only roughly the horse's. The
  // other eight with all the help there is: the hands never hold anything.
  const p=await open(),second=()=>p.evaluate(()=>{const b=document.createElement('button');b.dataset.act='lesson1';document.querySelector('.home nav').append(b);b.click()})
  await act(p,'lesson')
  for(let n=0;n<9;n++){
   if(n===1){
    await p.evaluate(()=>{const c=JSON.parse(localStorage.getItem('athens-04')||'{}');delete c.aids;localStorage.setItem('athens-04',JSON.stringify({...c,help:0}))})
    await p.reload();await p.waitForSelector('body:not(.coming) .home');await p.evaluate(()=>window.ride());await second()
   }
   await p.waitForFunction(()=>window.still.draws>5&&document.querySelector('#hud'))
   if(await p.locator('#card').count())assert.match(await p.locator('#card').textContent(),new RegExp('Lesson '+(n+1)))
   await p.keyboard.press('KeyW')
   if(!n)await legs(p)
   // It comes with the next picture, and a busy machine takes its time for one.
   await p.waitForFunction(on=>document.querySelectorAll('#goal').length===on,n<8?1:0,{timeout:5000}).catch(()=>assert.fail('The goal of lesson '+(n+1)));assert.ok(await p.locator('.strap').isVisible()===(n===8))
   await p.evaluate(()=>{window.warp=5})
   await p.locator('.after').waitFor({timeout:240000});await p.evaluate(()=>{window.warp=1})
   assert.match(await heading(p),/^(\d+) of \1 standing$/i,'Lesson '+(n+1));assert.match(await p.locator('.five .mine').innerText(),new RegExp('^'+(n+1)+'\\b'),'Its line in the row of the lessons')
   await sound(p,'Lesson result '+(n+1))
   // She says something about a fence, or nothing. One press for the rest of
   // it, and every fence on it.
   if(await p.locator('.after .why').count())assert.match(await p.locator('.after .why').innerText(),/\d|jumps|fences|strides|doubles|course/)
   if(n===8){
    await act(p,'whole');assert.equal(await p.locator('.fencerow .fence').count(),7);assert.equal(await p.locator('.ridden .gate').count(),9)
    await sound(p,'The whole report');await reach(p,'The whole report')
    // The fence under the cursor is the one that is told about, with the time on the way there.
    await p.locator('.fencerow .fence').nth(2).focus();assert.match(await p.locator('.report dl').innerText(),/From \S+\s+\d+\.\d\d s/)
    await p.locator('.fencerow .fence').first().click();await p.waitForSelector('#seek')
    await p.keyboard.press('Escape');assert.equal(await p.locator('.report .fencerow .fence').count(),7,'Back from the replay the report lies open as before')
    await act(p,'whole')
   }
   // The plate has the cursor: from the finish to the next start it is one key.
   if(!n){
    // After the first jump it is Paris that waits, with the line kept by the horse and the leg
    // in the rider's hands. The main menu knows it as well, and the helps go back afterwards.
    const helps=()=>p.locator('[data-act=aids]').innerText()
    assert.equal(await at(p),'first-night');await p.keyboard.press('Enter');await p.waitForSelector('.before');await there(p);assert.match(await p.locator('.before header').innerText(),/^Paris\s+First night\s[^]*\s1\.20\s+metres\s/i)
    await p.keyboard.press('Escape');for(let i=0;i<3&&!await p.locator('.home').count();i++)await p.keyboard.press('Escape')
    assert.match(await p.locator('[data-act=first-night]').getAttribute('data-fact'),/^Paris/);await act(p,'first-night');await act(p,'before-ride');await p.waitForFunction(()=>document.querySelector('#hud:not(.coming)'))
    await heard(p);await p.keyboard.press('Escape');assert.match(await helps(),/Your own/);assert.match(await p.locator('[data-act=line]').innerText(),/Steer it yourself/i)
    // Whoever gives up is taken home as well: the way at night, and out of it the morning with the next lesson.
    await act(p,'retire');await act(p,'retired');await p.waitForSelector('.after');const home=p.locator('.after [data-act=night-home]');assert.match(await home.innerText(),/^Take \w+ home$/i);assert.equal(await at(p),'start');await home.click()
    for(let i=0;i<40&&!await p.locator('.morning').count();i++){await p.keyboard.press('Escape');await p.waitForTimeout(250)}
    assert.match(await p.locator('.morning').innerText(),/Paris is still open/);assert.equal(await at(p),'lesson')
    // From here to Rome, and once more: until lesson 2 the horse keeps to the line in each of these rides.
    await act(p,'morning-show')
    for(const again of [true,false]){
     await p.waitForFunction(()=>document.querySelector('#hud:not(.coming)'));await p.keyboard.press('Escape');assert.match(await p.locator('[data-act=line]').innerText(),/Steer it yourself/i,again?'The first ride against the clock':'And the second')
     await act(p,again?'retry':'leave')
    }
    if(await p.locator('[data-act=home]').count())await act(p,'home');for(let i=0;i<3&&!await p.locator('.home').count();i++)await p.keyboard.press('Escape')
    assert.equal(await p.locator('[data-act=night-home]').count(),0,'Once')
    await act(p,'settings');await act(p,'tab0');assert.match(await helps(),/Club/,'What was lent for Paris is back')
   }else if(n<4){
    // What was learned is ridden at once in Rome. The lessons go on from there.
    assert.equal(await at(p),'morning-show');assert.match(await p.locator('.after .why').innerText(),/Rome/)
    if(n===1){
     await p.keyboard.press('Enter');await p.waitForFunction(()=>document.querySelector('#hud:not(.coming)'));await p.keyboard.press('Escape')
     assert.match(await p.locator('[data-act=aids]').innerText(),/Guided/,'Whoever has chosen his assists rides with them there as well')
     await act(p,'leave');if(await p.locator('[data-act=home]').count())await act(p,'home');for(let i=0;i<3&&!await p.locator('.home').count();i++)await p.keyboard.press('Escape')
     assert.match(await p.locator('[data-act=lesson]').getAttribute('data-fact'),/^Lesson 3/);await act(p,'lesson')
    }else await act(p,'lesson'+(n+1))
   }else if(n<8){assert.equal(await at(p),'lesson'+(n+1));await p.keyboard.press('Enter')}
  }
  // After the first course the strength of the others is offered, once, with
  // what was seen, and one press takes it to the first class.
  await apart(p,'The first result')
  // As many buttons as after a jump-off, and a line under the advice.
  await p.evaluate(()=>{
   const row=document.querySelector('.after .actions'),one=row.querySelector('.secondary'),was=[...row.children],body=document.querySelector('.after>.body'),offer=body.querySelector('.levelled'),note=document.createElement('p')
   note.className='note';note.textContent='2 more clear courses, then you ride without the line on the ground.';offer.replaceWith(note)
   const more=['Jump-off again','Both rounds','Monaco, 1.40 m','Report','Replay'].map(text=>{const b=one.cloneNode();b.textContent=text;return b}),first=was[0].cloneNode();first.textContent='Prize-giving'
   row.replaceChildren(first,...more);window.back=()=>{row.replaceChildren(...was);note.replaceWith(offer)}
  })
  await apart(p,'The result of a jump-off');await p.evaluate(()=>window.back())
  // The same offer after a round with mistakes: its reason is longer, and both buttons are in the line.
  await p.evaluate(()=>{
   const row=document.querySelector('.levelled>div'),was=row.innerHTML;row.querySelector('small').textContent='7 of 15 fences right, 2 rails down. Help: Guided.'
   row.querySelector('p').innerHTML='<button class="link">Set it</button><button class="link">Choose another</button>';window.back=()=>{row.innerHTML=was}
  })
  await apart(p,'The offer after a first round');await p.evaluate(()=>window.back())
  assert.match(await p.locator('.levelled').innerText(),/^\d+\n[^]*Other riders/);const offered=parseInt(await p.locator('.levelled').innerText());assert.equal(await p.locator('.after .primary').getAttribute('data-act'),'level-take')
  await act(p,'level');await sound(p,'Other riders');assert.match(await p.locator('#level-does').innerText(),/21 starters/)
  await p.keyboard.press('Escape');await act(p,'level-take');await there(p);assert.match(await p.locator('.before').innerText(),/Chelsea Trophy[^]*\s1\.10\s+metres/);assert.equal(await p.locator('.primary').getAttribute('data-act'),'before-ride','The lessons end before a small first class')
  // What was offered is what is kept.
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('athens-04')).level),offered,'The number is kept')
  assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('last-stride-awards')).sort()),['first','lesson'])
  await visit(p,[]);assert.equal(await p.locator('[data-act=lesson]').count(),0,'The lesson leaves the menu once it is done')
  assert.deepEqual(await p.locator('.home nav button:not(.less)').evaluateAll(l=>l.map(b=>b.dataset.act)),['first-class','career','circuit','trails','duel'],'Five things large, and no more')
  assert.deepEqual(await p.locator('.home nav .less').evaluateAll(l=>l.map(b=>b.dataset.act)),['rides','train','stable','archive','settings'],'Everything else small, under the line')
  await act(p,'rides');assert.deepEqual(await p.locator('.home nav button').evaluateAll(l=>l.map(b=>b.dataset.act)),['today','clock','circuit','trails','comp','train','archive'],'Everything that can be ridden, one step deeper');await p.keyboard.press('Escape');assert.equal(await at(p),'rides','And back to its line')
  assert.match(await p.locator('[data-act=first-class]').getAttribute('data-fact'),/London, 1\.10 m/)
  console.log('Lesson: nine clear rounds on the marks')
  // Restarting is immediate and costs one key.
  await visit(p,['else','comp','quick0']);await act(p,'before-ride')
  await p.waitForFunction(()=>window.still.draws>5&&document.querySelector('#hud'))
  await canter(p)
  await p.waitForFunction(()=>Number(document.querySelector('#hud').dataset.pace)>3)
  const took=await p.evaluate(()=>new Promise(done=>{const t=performance.now();dispatchEvent(new KeyboardEvent('keydown',{code:'KeyR',key:'r',bubbles:true}));const look=()=>Number(document.querySelector('#hud')?.dataset.pace)===0?done(performance.now()-t):requestAnimationFrame(look);look()}))
  assert.ok(took<400,'Restart took '+Math.round(took)+' ms')
  console.log('Restart in '+Math.round(took)+' ms')
  // Off, minimal and full graphics.
  const cfg=v=>p.evaluate(v=>{const c=JSON.parse(localStorage.getItem('athens-04')||'{}');localStorage.setItem('athens-04',JSON.stringify({...c,hud:v}))},v)
  for(const [v,strap,name] of [[1,true,false],[2,false,false],[0,true,true]]){
   await cfg(v);await p.reload();await p.waitForSelector('body:not(.coming) .home');await hub(p);await act(p,'comp');await act(p,'quick0');await act(p,'before-ride')
   await p.waitForFunction(()=>window.still.draws>5&&document.querySelector('#hud:not(.coming)'))
   assert.equal(await p.locator('#clock').isVisible(),strap);assert.equal(await p.locator('.who').isVisible(),name)
  }
  // Photo mode from the pause menu, with the picture handed over as a file.
  await p.keyboard.press('Escape');await act(p,'photo');await p.waitForSelector('.photo')
  const saved=p.waitForEvent('download');await act(p,'shutter');assert.match((await saved).suggestedFilename(),/\.png$/)
  await p.keyboard.press('Escape');assert.equal(await heading(p),'Paused')
  await p.keyboard.press('Escape');await p.waitForSelector('#hud')
  // Back at a canter, the ride and its clock wait for a count of three.
  await canter(p);await p.waitForFunction(()=>parseFloat(document.getElementById('clock').textContent)>.4)
  await p.keyboard.press('Escape');await p.waitForSelector('.stats .stat');await p.keyboard.press('Escape')
  await p.waitForSelector('#count');const held=await p.locator('#clock').innerText();await p.waitForTimeout(300)
  assert.equal(await p.locator('#count').count(),1);assert.equal(await p.locator('#clock').innerText(),held)
  await p.waitForFunction(t=>!document.getElementById('count')&&document.getElementById('clock').textContent>t,held)
  console.log('Graphics settings, photo mode, pause and the count back in')
  await p.context().close()
 }
 if(!only||only==='many'){
  // Many rounds in one sitting leave nothing behind.
  const p=await open(),cdp=await p.context().newCDPSession(p)
  await cdp.send('Performance.enable')
  // Every sound that still plays holds the handler for its end, and faster than life the
  // sounds of a whole round lie on each other. The page after a ride also reads and writes
  // rides. So it looks until no more handlers go away, and what stays is the least it saw.
  const measure=async()=>{
   for(let heap=Infinity,least=Infinity,same=0;;){
    await cdp.send('HeapProfiler.collectGarbage');await p.waitForTimeout(700);await cdp.send('HeapProfiler.collectGarbage')
    const m=Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(q=>[q.name,q.value])),listeners=m.JSEventListeners
    heap=Math.min(heap,m.JSHeapUsedSize/1e6)
    if(listeners<least){least=listeners;same=0}else if(++same===4)return {heap,nodes:m.Nodes,listeners}
   }
  }
  const rounds=Number(process.env.ROUNDS||40)
  // Guided, so that a slow machine cannot miss a jump.
  const round=async()=>{
   await act(p,await p.locator('[data-act=before-ride]').count()?'before-ride':'start');await p.locator('#hud').waitFor({state:'attached'});await p.waitForTimeout(40)
   await p.keyboard.press('KeyW');await p.locator('.after').waitFor()
   // At six times the speed a stall of the machine counts as an interruption, and the game holds the ride.
   while(await p.locator('[data-act=continue]').count()){await act(p,'continue');await p.locator('.after').waitFor()}
  }
  await visit(p,['else','comp','quick0','aids']);await act(p,'preset-guided');await p.keyboard.press('Escape');await p.locator('.before').waitFor();await there(p)
  await p.evaluate(()=>{window.warp=6})
  // The archive keeps eight rides, so it has to be full before the count.
  for(let i=0;i<10;i++)await round()
  const before=await measure()
  for(let i=0;i<rounds;i++)await round()
  const after=await measure()
  console.log(rounds+' rounds: heap '+before.heap.toFixed(1)+' to '+after.heap.toFixed(1)+' MB, nodes '+before.nodes+' to '+after.nodes+', listeners '+before.listeners+' to '+after.listeners)
  assert.ok(after.heap-before.heap<4,'The heap grew');assert.ok(after.nodes-before.nodes<400,'Page elements were left behind');assert.ok(after.listeners-before.listeners<40,'Listeners were left behind')
  await p.context().close()
 }
 assert.deepEqual([...new Set(errors)],[])
 console.log('No errors in the console')
}catch(e){console.error(e);console.error([...new Set(errors)].slice(0,6));process.exitCode=1}
finally{await b.close()}
