// The night in which the foal is born, in the real game from its first picture to the last, at the moments that are asked for.
// Each picture is written as OUT-moment.png too.
//   BASE=http://127.0.0.1:5321/ flock /tmp/render.lock node tools/yard/foal-night.mjs OUT.png 2 14 40 60 72 84
// Moments are seconds of the night (`moments` in web/yard/barn/newborn.ts). W, H (800, 450), Q (3). It gets there by the way of scenes.mjs.
import {chromium} from 'playwright'
import {writeFileSync} from 'node:fs'
const [out,...at]=process.argv.slice(2),W=Number(process.env.W||800),H=Number(process.env.H||450)
const browser=await chromium.launch({env:{...process.env,SWIFTSHADER_THREADS:'4'},executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader']})
try{
 const p=await (await browser.newContext({viewport:{width:W,height:H}})).newPage();p.setDefaultTimeout(240000)
 p.on('pageerror',e=>{console.log('PAGE',(e.stack??e.message).slice(0,600));process.exitCode=1});p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/GPU stall|vite|parallel_shader|AudioContext|willReadFrequently/.test(m.text()))console.log(m.type(),m.text().slice(0,600))})
 await p.routeWebSocket(/./,()=>{})
 await p.addInitScript(q=>{
  performance.setResourceTimingBufferSize(6000);localStorage.setItem('last-stride-first','1');localStorage.setItem('athens-04',JSON.stringify({quality:q}))
  const real=requestAnimationFrame.bind(window),clock=performance.now.bind(performance);let mine=0,held=false,queue=[]
  performance.now=()=>held?mine:clock();window.requestAnimationFrame=f=>{if(!held)return real(f);queue.push(f);return queue.length}
  window.hold=()=>{mine=clock();held=true};window.tick=ms=>{mine+=ms;const q=queue;queue=[];for(const f of q)f(mine)}
 },Number(process.env.Q||3))
 await p.goto(process.env.BASE||'http://127.0.0.1:5183/');await p.waitForSelector('body:not(.coming) .home')
 await p.evaluate(async()=>{const own=f=>performance.getEntriesByType('resource').map(e=>e.name).find(u=>u.split('?')[0].endsWith(f))??f;window.Q=await import('/tools/yard/scenes-page.ts');window.N=await import(own('/web/yard/pages/night.ts'));Q.listen();Q.act('career')})
 if(await p.locator('#horsename').count())await p.locator('#horsename').fill('Bright Harbour')
 await p.evaluate(()=>{Q.act('c-look3');Q.act('c-found');Q.founded();Q.act('back');hold()});await p.waitForTimeout(150)
 await p.evaluate(()=>Q.scenes.night.open());const began=Date.now();while(!await p.evaluate(()=>{tick(4);return Q.scenes.night.up()})){await p.waitForTimeout(40);if(Date.now()-began>100000)throw Error('The night stays dark')}
 console.log('light after',Date.now()-began)
 const shots=[];for(const t of at){await p.evaluate(t=>{Q.goes(.3);N.peekNight().play.to(t);Q.goes(.5)},Number(t));await p.evaluate(()=>Q.horses());await p.waitForTimeout(120);const shot=await p.screenshot();writeFileSync(out.replace(/\.png$/,`-${t}.png`),shot);shots.push(shot.toString('base64'));console.log(t,JSON.stringify(await p.evaluate(()=>N.peekNight().mode)))}
 const sheet=await browser.newPage({viewport:{width:W*2,height:H*Math.ceil(shots.length/2)}});await sheet.setContent('<body style="margin:0;display:flex;flex-wrap:wrap">'+shots.map(s=>`<img style="display:block;width:${W}px;height:${H}px" src="data:image/png;base64,${s}">`).join(''));writeFileSync(out,await sheet.screenshot())
}finally{await browser.close()}
