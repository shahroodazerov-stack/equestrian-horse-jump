// The last round at night in the real page, step by step.
//   flock /tmp/render.lock node tools/yard/round.mjs OUT-PREFIX   (BASE, W, H, Q quality 1 to 3, TRUST, HOW=near|scare|off, BY=mouse|keys|touch, LOOK 0 to 5)
import {chromium} from 'playwright'
const out=process.argv[2],base=process.env.BASE||'http://127.0.0.1:5182/',W=Number(process.env.W||1280),H=Number(process.env.H||720),by=process.env.BY||'mouse',how=process.env.HOW||'near'
const browser=await chromium.launch({env:{...process.env,SWIFTSHADER_THREADS:process.env.THREADS||'4'},executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader']})
try{
 const p=await (await browser.newContext({viewport:{width:W,height:H},hasTouch:by==='touch',isMobile:by==='touch'})).newPage();p.setDefaultTimeout(400000)
 p.on('pageerror',e=>{console.log('PAGE',e.stack?.slice(0,900));process.exitCode=1});p.on('console',m=>{if(m.type()==='error')console.log('ERR',m.text().slice(0,900))})
 await p.routeWebSocket(/./,()=>{})
 await p.addInitScript(q=>{performance.setResourceTimingBufferSize(4000);localStorage.setItem('athens-04',JSON.stringify({quality:q}))},Number(process.env.Q||2))
 await p.goto(base);await p.waitForSelector('body:not(.coming) .home')
 const act=a=>p.evaluate(a=>{let b=document.querySelector(`[data-act="${a}"]`);if(!b){b=document.createElement('button');b.dataset.act=a;document.querySelector('#ui').firstElementChild.append(b)}b.click()},a)
 await act('career');await p.locator('#horsename').fill('Bright Harbour');await act('c-look'+(process.env.LOOK||0));await act('c-found')
 await p.evaluate(async trust=>{const own=f=>performance.getEntriesByType('resource').map(e=>e.name).find(u=>u.split('?')[0].endsWith(f))??f;window.s=(await import(own('/web/app/state.ts'))).app;window.peek=(await import(own('/web/yard/pages/last-round.ts'))).peekRound;const {lifeOf,keep}=await import(own('/web/yard/record.ts')),{moment}=await import(own('/web/yard/life.ts')),c=s.disk.career,y=c.state;delete y.visit;y.week=20;const h=y.horses[0],at=moment(c.season,20),l=lifeOf(y,h,at);l.trust=trust;l.sour=5;l.body.legs=90;keep(y,h,l,at)},Number(process.env.TRUST||84))
 const t=Date.now(),shot=async n=>{await p.screenshot({path:out+n+'.png'});console.log(n,((Date.now()-t)/1000).toFixed(1)+' s',await p.evaluate(()=>{const q=window.peek?.();return q?.play?JSON.stringify({found:q.found,came:+q.play.state.came.toFixed(2),nerve:+q.play.state.nerve.toFixed(2),rise:+q.play.state.rise.toFixed(1),hand:+q.play.state.hand.toFixed(2)}):''}))}
 await act('yard');await p.waitForSelector('.yard.box');if(process.env.ROW){await p.waitForFunction(()=>!document.body.classList.contains('yard-dark')&&document.body.classList.contains('in-yard'));await p.waitForTimeout(9000);await shot('row')}
 await act('yard-round');await p.waitForFunction(()=>window.peek().showing);await p.waitForTimeout(3000);await shot('there')
 const down=()=>by==='keys'?p.keyboard.down('Space'):by==='touch'?p.evaluate(()=>{const c=document.querySelector('canvas#arena');c.setPointerCapture=()=>{};c.dispatchEvent(new PointerEvent('pointerdown',{pointerId:1,pointerType:'touch',clientX:innerWidth*.55,clientY:innerHeight*.78,bubbles:true}))}):p.mouse.down(),
  up=()=>by==='keys'?p.keyboard.up('Space'):by==='touch'?p.evaluate(()=>document.querySelector('canvas#arena').dispatchEvent(new PointerEvent('pointerup',{pointerId:1,pointerType:'touch',bubbles:true}))):p.mouse.up()
 if(by==='mouse')await p.mouse.move(W*.55,H*(how==='scare'?.30:.76))
 const state=f=>p.waitForFunction(f,undefined,{timeout:200000})
 if(how==='off'){await act('back')}
 else if(how==='scare'){await down();await state(()=>peek().play.state.rise>1.4);await up();await shot('rises');await state(()=>peek().play.state.rise>3.9);await shot('stands')}
 else{
  // A few steps, then wait until the ears are quiet, and again.
  for(let i=0;i<12;i++){if(await p.evaluate(()=>peek().play.state.came>=1))break;await down();await p.waitForFunction(()=>peek().play.state.came>=1||peek().play.state.run>1.2,undefined,{timeout:200000});await up();await state(()=>peek().play.state.nerve<.05)}
  await shot('near');if(await p.evaluate(()=>peek().found==='lies')){await down();await state(()=>peek().play.state.laid>1.2);await shot('hand');await up()}
 }
 if(how!=='off')await act('back');await p.waitForTimeout(700);await shot('dark');await p.waitForSelector('.yard.box');console.log('row after',await p.evaluate(()=>[...document.querySelectorAll('.bar .actions button')].map(b=>b.textContent).join(' | ')));console.log(await p.evaluate(()=>JSON.stringify([s.disk.career.state.horses[0].record.life.trust,s.disk.career.state.horses[0].record.life.did,s.disk.career.state.horses[0].record.life.diary.at(-1)])))
}finally{await browser.close()}
