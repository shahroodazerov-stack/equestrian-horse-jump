// RIDE at the box in the real game, with the three-dimensional picture and keys. The
// clock stands still between two steps, so a slow machine rides the same ride.
//   flock /tmp/render.lock node tools/yard/homeride.mjs OUT-PREFIX step step ...   (BASE, W, H, Q, TOUCH, LOOK; PLAIN=1 without a career, HELP=0 guided, 1 club, 2 expert; SET is run with c, h, l before the box opens, SAVE=file takes a save as tools/yard/raised.ts prints it)
// Steps: box (opens it and waits for light), press (RIDE), ring (waits until the ride stands there), down=KeyW, up=KeyW, tap=Space, key=Escape,
//   ride=60 (a hand with keys: it looks for the next fence ahead, comes to it straight, and presses the legs when the pace falls)
//   go=2.5 (seconds of the ride), pic=name (one picture now), shot=name (after four), act=, until=, eval=, real=300, box2 (light after the ride)
import {chromium} from 'playwright'
import {readFileSync} from 'node:fs'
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
 await p.goto(base);await p.waitForSelector('body:not(.coming) .home')
 if(process.env.SAVE){await p.evaluate(disk=>new Promise((done,no)=>{const q=indexedDB.open('stride_athens');q.onerror=no;q.onsuccess=()=>{const tx=q.result.transaction('progress','readwrite'),s=tx.objectStore('progress');s.clear();s.put(disk,'now');tx.oncomplete=()=>{q.result.close();done()};tx.onerror=no}}),JSON.parse(readFileSync(process.env.SAVE,'utf8')));await p.reload();await p.waitForSelector('body:not(.coming) .home')}
 await p.evaluate(async()=>{performance.setResourceTimingBufferSize?.(6000);const own=f=>performance.getEntriesByType('resource').map(e=>e.name).find(u=>u.split('?')[0].endsWith(f))??f;window.s=(await import(own('/web/app/state.ts'))).app;window.R=await import(own('/web/yard/record.ts'));window.L=await import(own('/web/yard/life.ts'));window.Y=await import(own('/web/yard/pages/yard.ts'));window.F=await import(own('/web/yard/pages/home-ride.ts'))})
 const act=a=>p.evaluate(a=>{let b=document.querySelector(`[data-act="${a}"]`);if(!b){b=document.createElement('button');b.dataset.act=a;document.querySelector('#ui').firstElementChild.append(b)}b.click()},a)
 if(!process.env.PLAIN&&!process.env.SAVE){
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
  else if(k==='field'){await act('yard-field-page');await lit(()=>{tick(1);return document.body.classList.contains('meadow-live')},'the field');await run(2)}
  else if(k==='press')await act('yard-ride')
  else if(k==='ring')await lit(()=>{tick(1);return s.screen==='riding'&&!!s.run&&!s.startWait&&!s.presentation&&!document.querySelector('#preparing')},'the ring')
  else if(k==='down')await p.keyboard.down(v)
  else if(k==='up')await p.keyboard.up(v)
  else if(k==='tap'){await p.keyboard.down(v);await run(.12);await p.keyboard.up(v)}
  else if(k==='key'){await p.keyboard.press(v);await p.waitForTimeout(200)}
  else if(k==='go')await run(+v)
  else if(k==='ride'){
   // The hand sees what a player sees: where the fence stands and how far off the line one is. It has four keys and a tenth of a second.
   let held='',goal=-1,legs=0;for(let n=0;n<+v*10;n++){
    const q=await p.evaluate(goal=>{const x=s.run.s,g=s.run.course.g,at=i=>{const f=g[i];return [(x[1]-f.p[0])*f.d[0]+(x[2]-f.p[1])*f.d[1],(x[1]-f.p[0])*f.d[1]-(x[2]-f.p[1])*f.d[0]]};if(goal<0||at(goal)[0]>1.5||at(goal)[0]>-7&&Math.abs(at(goal)[1])>3){let best=1e9;goal=-1;g.forEach((f,i)=>{if(!f.k||f.h<.4)return;const [a]=at(i),px=f.p[0]-f.d[0]*18,py=f.p[1]-f.d[1]*18,far=Math.hypot(px-x[1],py-x[2]),turn=Math.abs(Math.atan2(Math.sin(Math.atan2(px-x[1],py-x[2])-x[3]),Math.cos(Math.atan2(px-x[1],py-x[2])-x[3])));const c=far+turn*14+(a>-6?40:0);if(c<best){best=c;goal=i}})}
     const f=g[goal],[a,b]=at(goal),ahead=a<-20||Math.abs(b)>6&&a<-9?Math.max(-18,-18):Math.min(a+7,3),to=[f.p[0]+f.d[0]*ahead,f.p[1]+f.d[1]*ahead];const e=Math.atan2(Math.sin(Math.atan2(to[0]-x[1],to[1]-x[2])-x[3]),Math.cos(Math.atan2(to[0]-x[1],to[1]-x[2])-x[3]));return {goal,e,gait:x[6],v:x[4],down:x[142]}},goal)
    goal=q.goal;const want=q.e>.09?'KeyD':q.e<-.09?'KeyA':'';if(want!==held){if(held)await p.keyboard.up(held);if(want)await p.keyboard.down(want);held=want}
    if(q.gait<3||q.v<5.5){if(legs--<=0){await p.keyboard.press(q.gait<3?'KeyW':'Space',{delay:0});await p.keyboard.down('Space');await run(.16);await p.keyboard.up('Space');legs=3}}
    await run(.1)
   }if(held)await p.keyboard.up(held)}
  else if(k==='real')await p.waitForTimeout(+v)
  else if(k==='until'){for(let i=0;i<4000&&!await p.evaluate(v);i++)await run(1/20)}
  else if(k==='eval')console.log(JSON.stringify(await p.evaluate(v)))
  else if(k==='pic'){await one();await p.waitForTimeout(150);await p.screenshot({path:out+v+'.png'})}
  else if(k==='shot'){await p.waitForTimeout(300);for(let i=0;i<4;i++)await one();await p.waitForTimeout(700);await p.screenshot({path:out+v+'.png'})}
  else throw Error('No step '+k)
  console.log(k,v.slice(0,40),Date.now()-t)
 }
}finally{await browser.close()}
