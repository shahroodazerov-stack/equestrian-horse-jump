// RIDE at the box in the real game, with the three-dimensional picture and keys. The
// clock stands still between two steps, so a slow machine rides the same ride.
//   flock /tmp/render.lock node tools/yard/homeride.mjs OUT-PREFIX step step ...   (BASE, W, H, Q, TOUCH, LOOK; PLAIN=1 without a career, HELP=0 guided, 1 club, 2 expert; SET is run with c, h, l before the box opens)
// Steps: box (opens it and waits for light), press (RIDE), ring (waits until the ride stands there), down=KeyW, up=KeyW, tap=Space, key=Escape,
//   go=2.5 (seconds of the ride), pic=name (one picture now), shot=name (after four), act=, until=, eval=, real=300, box2 (light after the ride)
import {chromium} from 'playwright'
const [out,...steps]=process.argv.slice(2),W=Number(process.env.W||1280),H=Number(process.env.H||720),base=process.env.BASE||'http://127.0.0.1:5183/'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader']})
try{
 const x=await browser.newContext({viewport:{width:W,height:H},...(process.env.TOUCH?{hasTouch:true,isMobile:true}:{})}),p=await x.newPage();p.setDefaultTimeout(600000)
 p.on('pageerror',e=>{console.log('PAGE',e.stack?.slice(0,900));process.exitCode=1});p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/GPU stall|vite|parallel_shader/.test(m.text()))console.log(m.type(),m.text().slice(0,700))})
 await p.routeWebSocket(/./,()=>{})
 await p.addInitScript(([q,help])=>{
  localStorage.setItem('last-stride-first','1')
  localStorage.setItem('athens-04',JSON.stringify({...JSON.parse(localStorage.getItem('athens-04')||'{}'),quality:q,...(help<0?{}:{help,cues:help<2})}))
  const real=requestAnimationFrame.bind(window),clock=performance.now.bind(performance);let mine=0,held=false,queue=[]
  performance.now=()=>held?mine:clock();window.requestAnimationFrame=f=>{if(!held)return real(f);queue.push(f);return queue.length}
  window.hold=()=>{mine=clock();held=true};window.tick=ms=>{mine+=ms;const q=queue;queue=[];for(const f of q)f(mine)}
 },[Number(process.env.Q||3),Number(process.env.HELP??-1)])
 await p.goto(base);await p.waitForSelector('.home')
 await p.evaluate(async()=>{performance.setResourceTimingBufferSize?.(6000);const own=f=>performance.getEntriesByType('resource').map(e=>e.name).find(u=>u.split('?')[0].endsWith(f))??f;window.s=(await import(own('/web/app/state.ts'))).app;window.R=await import(own('/web/yard/record.ts'));window.L=await import(own('/web/yard/life.ts'));window.Y=await import(own('/web/yard/pages/yard.ts'));window.F=await import(own('/web/yard/pages/home-ride.ts'))})
 const act=a=>p.evaluate(a=>{let b=document.querySelector(`[data-act="${a}"]`);if(!b){b=document.createElement('button');b.dataset.act=a;document.querySelector('#ui').firstElementChild.append(b)}b.click()},a)
 if(!process.env.PLAIN){
  await act('career');await p.locator('#horsename').fill('Bright Harbour');await act('c-look'+(process.env.LOOK||3));await act('c-found')
  await p.evaluate(set=>{window.c=s.disk.career;window.h=c.state.horses[0];delete c.state.visit;c.state.week=Number(20);const at=L.moment(c.season,c.state.week);window.l=R.lifeOf(c.state,h,at);if(set)(0,eval)(set);R.keep(c.state,h,l,L.moment(c.season,c.state.week))},process.env.SET||'')
 }
 await p.evaluate(()=>window.hold());await p.waitForTimeout(150)
 const run=async sec=>{const n=Math.max(1,Math.round(sec*60));for(let i=0;i<n;i+=6)await p.evaluate(k=>{for(let i=0;i<k;i++){s.lastView=1e15;s.lastDisplay=performance.now()+20;tick(1000/60)}s.lastView=0},Math.min(6,n-i))}
 const lit=async(ask,what)=>{const t=Date.now();for(;;){if(await p.evaluate(ask))break;await p.waitForTimeout(60);if(Date.now()-t>300000)throw Error(what+' stays dark')}console.log(what,'after',Date.now()-t,'ms')}
 const one=async(ms=16)=>p.evaluate(async ms=>{const {firstView}=await import('/web/present.ts');s.lastView=0;tick(ms);const w=firstView(s.view.r);while(w.poll()==='pending')await new Promise(r=>setTimeout(r,8));w.dispose()},ms)
 for(const step of steps){
  const [k,...rest]=step.split('='),v=rest.join('='),t=Date.now()
  if(k==='act'){await act(v);await p.waitForTimeout(300)}
  else if(k==='box'||k==='box2'){if(k==='box')await act('yard');await lit(()=>{tick(1);return Y.peek().showing},'the box');await run(4)}
  else if(k==='press')await act('yard-ride')
  else if(k==='ring')await lit(()=>{tick(1);return s.screen==='riding'&&!!s.run&&!s.startWait&&!s.presentation&&!document.querySelector('#preparing')},'the ring')
  else if(k==='down')await p.keyboard.down(v)
  else if(k==='up')await p.keyboard.up(v)
  else if(k==='tap'){await p.keyboard.down(v);await run(.12);await p.keyboard.up(v)}
  else if(k==='key'){await p.keyboard.press(v);await p.waitForTimeout(200)}
  else if(k==='go')await run(+v)
  else if(k==='real')await p.waitForTimeout(+v)
  else if(k==='until'){for(let i=0;i<4000&&!await p.evaluate(v);i++)await run(1/20)}
  else if(k==='eval')console.log(JSON.stringify(await p.evaluate(v)))
  else if(k==='pic'){await one();await p.waitForTimeout(150);await p.screenshot({path:out+v+'.png'})}
  else if(k==='shot'){await p.waitForTimeout(300);for(let i=0;i<4;i++)await one();await p.waitForTimeout(700);await p.screenshot({path:out+v+'.png'})}
  else throw Error('No step '+k)
  console.log(k,v.slice(0,40),Date.now()-t)
 }
}finally{await browser.close()}
