// The replay as a player uses it, on the still picture of tests/still-view.ts:
// button, key and pad, the fence after the round, the speed in the player's
// hand, little motion, a touch screen. It serves the files itself.
//   node tests/show/replay-ui.mjs      CHROME= another browser, SHOTS=dir keeps pictures
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {chromium} from 'playwright'
import {serve} from '../../tools/shoot/host.mjs'
// Two paper rounds, one with a rail and one clear, and what a replay of each of them has to say. The courses change from
// time to time, and with them the fence and the reason.
const source=`import {again,klass} from './tests/show/rides.ts';import {Stock} from './web/show/replay/stock.ts';import {decisive} from './web/show/replay/decisive.ts'
const k=klass(0,0,2,9);console.log(JSON.stringify([k[1],k[0]].map((r,i)=>{const d=decisive(new Stock(again(r)),true);return {ride:{...r,id:'paper'+i},label:d.label+'\\n'+d.what.toUpperCase(),kind:d.kind,words:d.say.map(q=>q.text).join(' ')}})))`
const paper=JSON.parse(execFileSync('node_modules/.bin/tsx',['--input-type=module','--eval',source],{maxBuffer:1e8}).toString()),rides=paper.map(q=>q.ride),[rail,clear]=paper
assert.equal(rail.kind,'rail');assert.notEqual(clear.kind,'rail')
const {vite,base}=await serve(m=>console.log(m),5197),errors=[]
const b=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']})
async function open(size={width:1280,height:720},more={},cfg={}){
 const p=await(await b.newContext({viewport:size,...more})).newPage()
 p.setDefaultTimeout(20000);p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))})
 for(const part of ['scene','stable-set'])await p.route(`**/web/${part}.ts*`,r=>r.fulfill({contentType:'text/javascript',body:"export * from '/tests/still-view.ts'"}))
 await p.addInitScript(()=>{
  // A new player begins with the lesson. This one has been here before.
  localStorage.setItem('last-stride-first','1')
  window.warp=1;const now=performance.now.bind(performance),raf=requestAnimationFrame.bind(window);let last=now(),t=last
  const at=()=>{const n=now();t+=(n-last)*window.warp;last=n;return t}
  performance.now=at;window.requestAnimationFrame=f=>raf(()=>f(at()))
  window.pad={id:'Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e)',index:0,connected:false,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}
  navigator.getGamepads=()=>window.pad.connected?[window.pad]:[]
 })
 await p.goto(base);await p.waitForSelector('body:not(.coming) .home')
 await p.evaluate(async([rides,cfg])=>{
  const {app}=await import('/web/app/state.ts');window.app=app;Object.assign(app.cfg,cfg);app.disk.rides=rides;window.seek=(await import('/web/app/ride/replay.ts')).seek
 },[rides,cfg])
 return p
}
const act=(p,a)=>p.locator(`[data-act="${a}"]`).first().click()
const state=p=>p.evaluate(()=>({tick:app.run.s[0],speed:app.seekSpeed,play:app.play,cam:app.cam,hud:app.hud,list:app.directed?.length??0,why:(document.querySelector('#why')?.innerText??'').replace(/\n+/g,'\n'),on:document.querySelector('[data-act=decisive]')?.getAttribute('aria-pressed'),wipes:document.querySelectorAll('#wipe').length,ticks:app.run.rec.ticks}))
const until=(p,f,arg)=>p.waitForFunction(f,arg,{polling:20})
const shot=async(p,n)=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+n+'.png'})}
// Straight to the list of rides: the way there through the menu is walked in tests/pages.mjs.
const list=p=>p.evaluate(async()=>(await import('/web/app/pages/archive.ts')).archive())
const watch=async(p,i)=>{await list(p);await act(p,'watch'+i);await p.waitForSelector('#seek')}
try{
 {
  const p=await open();await watch(p,0)
  let s=await state(p);assert.ok(s.list>10,'A round is cut');assert.equal(s.on,'false')
  assert.equal(await p.locator('#bookmark + [data-act=decisive]').count(),1,'The button stands beside the moments')
  // One press: the wipe, then the fence, slower and slower, then the round again.
  await act(p,'decisive');assert.equal((await state(p)).wipes,1);await until(p,()=>!!document.querySelector('#why'))
  s=await state(p);assert.equal(s.on,'true');assert.ok(s.play&&s.hud);assert.equal(s.why,rail.label)
  assert.equal(await p.locator('#speedplay').inputValue(),'0')
  const from=s.tick;await until(p,()=>app.seekSpeed<.25);assert.ok((await state(p)).tick>from)
  await until(p,()=>app.seekSpeed<.09);await shot(p,'hoof')
  await until(p,w=>document.querySelector('#why')?.innerText.endsWith(w),rail.words);s=await state(p)
  assert.equal(s.why,rail.label+'\n'+rail.words)
  assert.ok(!await p.locator('#spoken').isVisible(),'The two voices are silent while the lines explain')
  await p.evaluate(()=>{warp=4});await until(p,()=>!document.querySelector('#why'));await p.evaluate(()=>{warp=1})
  s=await state(p);assert.ok(s.play&&s.speed===1&&!s.hud&&s.on==='false'&&s.list>10,'The round goes on');assert.equal(await p.locator('#speedplay').inputValue(),'1')
  // The key, and the speed in the hand of the player.
  await p.keyboard.press('KeyD');await until(p,()=>!!document.querySelector('#why'))
  await p.selectOption('#speedplay','0.5');await p.waitForTimeout(500);assert.equal((await state(p)).speed,.5,'The player sets the speed')
  await p.selectOption('#speedplay','0');await p.waitForTimeout(200);assert.ok((await state(p)).speed>0&&(await state(p)).speed!==.5,'And gives it back')
  // Another place in the round ends it. So does the key.
  await p.evaluate(()=>seek(3000));await until(p,()=>!document.querySelector('#why'));assert.equal((await state(p)).speed,1)
  await p.keyboard.press('KeyD');await until(p,()=>!!document.querySelector('#why'));await p.keyboard.press('KeyD');assert.equal((await state(p)).why,'')
  // The other cameras, graphics and photo still answer.
  await p.keyboard.press('KeyC');assert.equal(await p.locator('#camname').innerText(),'Follow');await p.keyboard.press('KeyU');assert.ok((await state(p)).hud);await p.keyboard.press('KeyU')
  for(let i=0;i<8;i++)await p.keyboard.press('KeyC');assert.equal(await p.locator('#camname').innerText(),'Director')
  // The round to its end: the fence comes by itself and stands there with its words.
  await p.evaluate(()=>{seek(app.run.rec.ticks-200)});if(!(await state(p)).play)await act(p,'play')
  await until(p,()=>!!document.querySelector('#why'));s=await state(p);assert.ok(s.tick<s.ticks-1000,'Back at the fence')
  await p.evaluate(()=>{warp=4});await until(p,()=>!app.play);await p.evaluate(()=>{warp=1});s=await state(p);assert.ok(s.why.endsWith(rail.words))
  // The bar comes back, and the words and plates make room for it.
  await p.waitForTimeout(900);const lap=await p.evaluate(()=>{const top=document.querySelector('.ride-ui').getBoundingClientRect().top;return [...document.querySelectorAll('#why,#lines .tip:not([hidden])')].filter(e=>e.getBoundingClientRect().bottom>top+1).map(e=>e.innerText)})
  assert.deepEqual(lap,[],'Nothing lies over the buttons');await shot(p,'end')
  // Play once more is the round from the start.
  await p.keyboard.press('Space');await p.waitForTimeout(100);s=await state(p);assert.ok(s.play&&s.tick<100&&s.why===''&&s.list>10)
  // The bar goes while nobody touches it, and the picture takes its place.
  await until(p,()=>document.querySelector('.ride-ui.asleep')&&app.bottomInset<.01);await p.mouse.move(300,300);await until(p,()=>!document.querySelector('.ride-ui.asleep')&&app.bottomInset>.1)
  await p.keyboard.press('Space');await p.waitForTimeout(3200);assert.equal(await p.locator('.ride-ui.asleep').count(),0,'It stays while the picture stands')
  await p.keyboard.press('Escape');await p.waitForSelector('[data-act=watch0]');assert.equal(await p.locator('#why,#wipe,#lines').count(),0)
  console.log('Button, key, speed, cameras, the fence after the round, and back')
  // The clear round has a fence as well.
  await act(p,'watch1');await p.waitForSelector('#seek');await p.keyboard.press('KeyD');await until(p,()=>!!document.querySelector('#why'));assert.ok((await state(p)).why.startsWith(clear.label))
  // Two presses in a row are one.
  await p.keyboard.press('KeyD');await p.keyboard.press('KeyD');await p.keyboard.press('KeyD');await p.waitForTimeout(900);assert.ok((await state(p)).why)
  await p.context().close()
 }
 {
  // A fence on the result sheet is shown the same way.
  const p=await open()
  await p.evaluate(async()=>{const {results}=await import('/web/app/pages/results.ts');app.lastResult=app.disk.rides[0];app.course=app.lastResult.c;app.horse=app.lastResult.horse;app.outcome=undefined;results()})
  // The rows stand on the whole report (web/interface/report.ts), one for each fence.
  const rows=async()=>{await p.waitForSelector('.after');if(!await p.locator('.fencerow').count())await act(p,'whole');await p.waitForSelector('.fencerow');return p.locator('.fencerow .fence')}
  assert.ok(await (await rows()).count()>10)
  for(const i of [0,4]){await (await rows()).nth(i).click();await until(p,()=>!!document.querySelector('#why'));assert.match((await state(p)).why,/^\d+[A-C]?\n[A-Z]/);await p.keyboard.press('Escape')}
  await rows();await p.locator('.fencerow .fence.bad').first().click();await until(p,()=>!!document.querySelector('#why'));assert.match((await state(p)).why,/RAIL DOWN/i);await p.keyboard.press('Escape');await rows()
  await act(p,'last');await p.waitForSelector('#seek');assert.ok((await state(p)).list>10)
  console.log('Result sheet: every fence, Watch it and Replay')
  await p.context().close()
 }
 {
  // The right shoulder button of a controller.
  const p=await open();await watch(p,0)
  const tap=async i=>{for(const down of [true,false]){await p.evaluate(([i,down])=>{pad.connected=true;pad.buttons[i]={pressed:down,value:+down};return new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))},[i,down]);await p.waitForTimeout(60)}}
  await tap(5);await until(p,()=>!!document.querySelector('#why'));await tap(2);assert.equal((await state(p)).play,false);await tap(5);assert.equal((await state(p)).why,'')
  console.log('Controller');await p.context().close()
 }
 {
  // Little motion: no wipe, no change of speed, one camera, no fence after the round.
  const p=await open(undefined,{},{reduced:true});await watch(p,0);await act(p,'decisive')
  let s=await state(p);assert.equal(s.wipes,0);assert.ok(s.why&&s.list===1&&s.speed===.25);await p.waitForTimeout(1500);s=await state(p);assert.equal(s.speed,.25);assert.equal(await p.locator('.ride-ui.asleep').count(),0)
  await p.evaluate(()=>seek(app.run.rec.ticks-60));await until(p,()=>!app.play);await p.waitForTimeout(900);assert.equal((await state(p)).why,'')
  console.log('Little motion');await p.context().close()
 }
 for(const [w,h] of [[844,390],[390,844]]){
  const p=await open({width:w,height:h},{hasTouch:true,isMobile:true});await list(p);await p.locator('[data-act=watch0]').tap();await p.waitForSelector('#seek')
  // However long the ring takes to load, the bar is there when the replay begins.
  await until(p,()=>app.screen==='replay'&&app.lastView>0);assert.equal(await p.locator('.ride-ui.asleep').count(),0)
  await p.evaluate(()=>window.dispatchEvent(new Event('pointermove')))
  await p.locator('[data-act=decisive]').tap();await until(p,w=>document.querySelector('#why')?.innerText.endsWith(w),rail.words)
  const bad=await p.evaluate(()=>[...document.querySelectorAll('.ride-ui button,.ride-ui select,#why,#lines .tip:not([hidden])')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.left<-1||r.right>innerWidth+1||r.top<-1||r.bottom>innerHeight+1)}).map(e=>e.outerHTML.slice(0,80)))
  assert.deepEqual(bad,[],`Inside ${w} × ${h}`);await shot(p,'touch-'+w)
  // The first finger only wakes the bar.
  await until(p,()=>document.querySelector('.ride-ui.asleep'));const was=(await state(p)).play;await p.locator('[data-act=play]').tap();assert.equal((await state(p)).play,was);await p.locator('[data-act=play]').tap();assert.equal((await state(p)).play,!was)
  console.log('Touch '+w+' × '+h);await p.context().close()
 }
 assert.deepEqual([...new Set(errors)],[])
}catch(e){console.error(e);console.error(errors.slice(0,5));process.exitCode=1}
finally{await b.close();await vite.close()}
process.exit()
