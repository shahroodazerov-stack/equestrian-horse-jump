// The eleven months in the real game, with the three-dimensional picture. A
// mare of the career is covered by the rules of the stud, the weeks are moved,
// and each hour is photographed. The clock stands still between two pictures.
//   node /tmp/vite.mjs &   (a server of your own, BASE says where)
//   flock /tmp/render.lock node tools/yard/wait.mjs OUT-PREFIX step step ...
// Steps: weeks=34 (since the covering), end=foal, twins, seed=N, act=yard-wait, hand (waits for light), at=x/y/z (the pointer over a point of her body),
//   press, release, wait=2.5, shot=name, act=..., eval=... (with c, S, H, W for career, shelf, page of the hand, page of the wait), until=... (runs until it is true)
import {chromium} from 'playwright'
const [out,...steps]=process.argv.slice(2),W=Number(process.env.W||1280),H=Number(process.env.H||720),base=process.env.BASE||'http://127.0.0.1:5183/'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader']})
try{
 const x=await browser.newContext({viewport:{width:W,height:H},...(process.env.TOUCH?{hasTouch:true,isMobile:true}:{})}),p=await x.newPage();p.setDefaultTimeout(600000)
 p.on('pageerror',e=>{console.log('PAGE',e.stack?.slice(0,900));process.exitCode=1});p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/GPU stall|vite|parallel_shader/.test(m.text()))console.log(m.type(),m.text().slice(0,700))})
 await p.routeWebSocket(/./,()=>{})
 await p.addInitScript(q=>{
  // The browser forgets what it has loaded after 250 files, and then a page would be loaded twice.
  performance.setResourceTimingBufferSize(4000)
  localStorage.setItem('athens-04',JSON.stringify({...JSON.parse(localStorage.getItem('athens-04')||'{}'),quality:q}))
  const real=requestAnimationFrame.bind(window),clock=performance.now.bind(performance);let mine=0,held=false,queue=[]
  performance.now=()=>held?mine:clock();window.requestAnimationFrame=f=>{if(!held)return real(f);queue.push(f);return queue.length}
  window.hold=()=>{mine=clock();held=true};window.tick=ms=>{mine+=ms;const q=queue;queue=[];for(const f of q)f(mine)}
 },Number(process.env.Q||3))
 await p.goto(base);await p.waitForSelector('body:not(.coming) .home')
 await p.evaluate(async()=>{const own=f=>performance.getEntriesByType('resource').map(e=>e.name).find(u=>u.split('?')[0].endsWith(f))??f;window.s=(await import(own('/web/app/state.ts'))).app;window.S=await import(own('/web/yard/shelf.ts'));window.H=await import(own('/web/yard/pages/hand.ts'));window.W=await import(own('/web/yard/pages/wait.ts'));window.F=await import(own('/web/yard/pages/field.ts'))})
 // A picture takes longer than a sentence stands. For the camera the last one stays.
 await p.addStyleTag({content:'.said:not(:empty){opacity:1!important}'})
 const act=a=>p.evaluate(a=>{let b=document.querySelector(`[data-act="${a}"]`);if(!b){b=document.createElement('button');b.dataset.act=a;document.querySelector('#ui').firstElementChild.append(b)}b.click()},a)
 await act('career');await p.locator('#horsename').fill('Bright Harbour');await act('c-look'+(process.env.LOOK||3));await act('c-found');await act('back');await p.waitForSelector('body:not(.coming) .home')
 await p.evaluate(()=>{window.c=s.disk.career;const m=c.state.horses[0];m.sex=0;if(m.record?.life)m.record.life.sex=0;c.state.week=12;c.cash=90000;const no=S.coverMare(c,m.id,S.suitors(c)[1].key);if(no)throw Error(no);window.due=()=>S.shelfOf(c.state).due[0]})
 await p.evaluate(()=>window.hold());await p.waitForTimeout(150)
 const run=async sec=>{const n=Math.max(1,Math.round(sec*30));for(let i=0;i<n;i+=6)await p.evaluate(k=>{for(let i=0;i<k;i++){s.lastView=1e15;tick(1000/30)}s.lastView=0},Math.min(6,n-i))}
 const lit=async(ask,what)=>{const t=Date.now();for(;;){if(await p.evaluate(ask))break;await p.waitForTimeout(60);if(Date.now()-t>240000)throw Error(what+' stays dark')}console.log(what,'after',Date.now()-t,'ms')}
 const drawn=async()=>{await p.waitForTimeout(420);await p.evaluate(async()=>{for(let i=0;i<4;i++){const {firstView}=await import('/web/present.ts');s.lastView=0;tick(16);const w=firstView(s.view.r);while(w.poll()==='pending')await new Promise(r=>setTimeout(r,8));w.dispose()}});await p.waitForTimeout(900)}
 for(const step of steps){
  const [k,...rest]=step.split('='),v=rest.join('='),t=Date.now()
  if(k==='weeks')await p.evaluate(n=>{const d=due();d.c.at=S.now(c)-n;if(n>2)d.seen=1;d.end=['foal',d.c.at+48,'']},+v)
  else if(k==='seed')await p.evaluate(n=>{due().c.seed=n},+v)
  else if(k==='act'){await act(v);await p.waitForTimeout(300)}
  else if(k==='hand')await lit(()=>{tick(1);return H.peekHand().showing},'the flank')
  else if(k==='field')await lit(()=>{tick(1);return F.peekField().showing},'the field')
  else if(k==='at'){const [x,y,z]=v.split('/').map(Number),q=await p.evaluate(([x,y,z])=>H.peekHand().play.where(x,y,z),[x,y,z||-.3]);await p.mouse.move((q[0]+1)/2*W,(1-q[1])/2*H,{steps:3});await run(.1)}
  else if(k==='press')await p.mouse.down()
  else if(k==='release')await p.mouse.up()
  else if(k==='wait')await run(+v)
  else if(k==='real')await p.waitForTimeout(+v)
  else if(k==='until'){for(let i=0;i<400&&!await p.evaluate(v);i++)await run(1/30)}
  else if(k==='eval')console.log(JSON.stringify(await p.evaluate(v)))
  else if(k==='shot'){await drawn();await p.screenshot({path:out+v+'.png'})}
  else throw Error('No step '+k)
  console.log(k,v.slice(0,30),Date.now()-t)
 }
}finally{await browser.close()}
