// The sheet of the week, photographed without the three-dimensional picture,
// so that it takes seconds. Founds a career and opens the sheet.
//   npx vite --port 5185 &
//   flock /tmp/render.lock node tools/shoot/yard-week.mjs OUT-PREFIX step step ...
// Steps: shot=name, act=week-kind3, key=ArrowDown, hover=week-kind3, wait=300, size=390x844, eval=... (with c, the career, and s, the app), again (opens the sheet anew), week (ends a week)
// W, H, TEXT=1.3, HC=1, TOUCH=1.
import {chromium} from 'playwright'
const [out,...steps]=process.argv.slice(2),W=Number(process.env.W||1280),H=Number(process.env.H||720),base=process.env.BASE||'http://127.0.0.1:5185/'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox']})
try{
 const x=await browser.newContext({viewport:{width:W,height:H},...(process.env.TOUCH?{hasTouch:true,isMobile:true}:{})}),p=await x.newPage();p.setDefaultTimeout(40000)
 p.on('pageerror',e=>{console.log('PAGE',e.stack?.slice(0,900));process.exitCode=1});p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,400))})
 for(const part of ['scene','stable-set'])await p.route(`**/web/${part}.ts*`,r=>r.fulfill({contentType:'text/javascript',body:"export * from '/tests/still-view.ts'"}))
 await p.routeWebSocket(/./,()=>{})
 await p.addInitScript(([hc,text])=>{const had=JSON.parse(localStorage.getItem('athens-04')||'{}');localStorage.setItem('athens-04',JSON.stringify({...had,contrast:hc,...(text?{text}:{})}))},[process.env.HC==='1',Number(process.env.TEXT||0)])
 await p.goto(base);await p.waitForSelector('body:not(.coming) .home')
 await p.evaluate(async()=>{const own=f=>performance.getEntriesByType('resource').map(e=>e.name).find(u=>u.split('?')[0].endsWith(f))??f;window.s=(await import(own('/web/app/state.ts'))).app;window.K=await import(own('/web/career.ts'));window.B=await import(own('/web/yard/board.ts'));window.R=await import(own('/web/yard/record.ts'));window.S=await import(own('/web/yard/shelf.ts'));window.L=await import(own('/web/yard/life.ts'))})
 const act=a=>p.evaluate(a=>{let b=document.querySelector(`[data-act="${a}"]`);if(!b){b=document.createElement('button');b.dataset.act=a;document.querySelector('#ui').firstElementChild.append(b)}b.click()},a)
 await act('career');if(await p.locator('#horsename').count()){await p.locator('#horsename').fill('Bright Harbour');await act('c-look3')}await act('c-found');await p.waitForTimeout(200);await p.evaluate(()=>{window.c=s.disk.career})
 const sheet=async()=>{for(let i=0;i<6&&!await p.locator('.home').count();i++){await p.keyboard.press('Escape');await p.waitForTimeout(60)}await act(process.env.OPEN||'yard-week');await p.waitForSelector(process.env.WAIT||'.week .day');await p.waitForTimeout(1000)}
 for(const step of steps){
  const [k,...rest]=step.split('='),v=rest.join('=')
  if(k==='again')await sheet()
  else if(k==='act'){await act(v);await p.waitForTimeout(/horse|say|turn/.test(v)?1000:330)}
  else if(k==='key'){await p.keyboard.press(v);await p.waitForTimeout(330)}
  else if(k==='hover'){const b=await p.locator(`[data-act="${v}"]`).boundingBox();await p.mouse.move(b.x+3,b.y+3);await p.mouse.move(b.x+b.width/2,b.y+b.height/2,{steps:3});await p.waitForTimeout(400)}
  else if(k==='size'){const [w,h]=v.split('x').map(Number);await p.setViewportSize({width:w,height:h});await p.waitForTimeout(400)}
  else if(k==='wait')await p.waitForTimeout(+v)
  else if(k==='week')await p.evaluate(()=>K.endWeek(c))
  else if(k==='eval')console.log(JSON.stringify(await p.evaluate(v)))
  else if(k==='shot')await p.screenshot({path:out+v+'.png'})
  else throw Error('No step '+k)
 }
}finally{await browser.close()}
