// The first seconds of a visit as they are, nothing held: what stands on the screen
// between the press on the first page and the horse, and the way from RIDE to the ring.
//   flock /tmp/render.lock node tools/yard/enter.mjs OUT-PREFIX   (BASE, W, H, Q, RIDE=1)
import {chromium} from 'playwright'
const out=process.argv[2],base=process.env.BASE||'http://127.0.0.1:5181/',W=Number(process.env.W||1280),H=Number(process.env.H||720)
const browser=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader']})
try{
 const p=await (await browser.newContext({viewport:{width:W,height:H}})).newPage();p.setDefaultTimeout(400000)
 p.on('pageerror',e=>{console.log('PAGE',e.stack?.slice(0,600));process.exitCode=1});p.on('console',m=>{if(m.type()==='error')console.log('ERR',m.text().slice(0,400))})
 await p.routeWebSocket(/./,()=>{})
 await p.addInitScript(q=>localStorage.setItem('athens-04',JSON.stringify({quality:q})),Number(process.env.Q||2))
 await p.goto(base);await p.waitForSelector('body:not(.coming) .home')
 const act=a=>p.evaluate(a=>{let b=document.querySelector(`[data-act="${a}"]`);if(!b){b=document.createElement('button');b.dataset.act=a;document.querySelector('#ui').firstElementChild.append(b)}b.click()},a)
 await act('career');await p.locator('#horsename').fill('Bright Harbour');await act('c-look1');await act('c-found')
 await p.evaluate(async()=>{const own=f=>performance.getEntriesByType('resource').map(e=>e.name).find(u=>u.split('?')[0].endsWith(f))??f;window.s=(await import(own('/web/app/state.ts'))).app;const c=s.disk.career;delete c.state.visit;c.state.week=20})
 const t=Date.now(),shot=async n=>{await p.screenshot({path:out+n+'.png'});console.log(n,((Date.now()-t)/1000).toFixed(1)+' s')}
 await act('yard');await p.waitForTimeout(600);await shot('first')
 await p.waitForFunction(()=>!document.body.classList.contains('yard-dark')&&document.body.classList.contains('in-yard'));await shot('light');await p.waitForTimeout(9000);await shot('there')
 if(process.env.RIDE){await act('yard-ride');await p.waitForFunction(()=>s.screen==='riding');await p.waitForTimeout(15000);await shot('ring')}
}finally{await browser.close()}
