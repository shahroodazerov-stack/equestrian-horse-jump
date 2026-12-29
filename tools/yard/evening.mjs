// The evening at a show in the real game, with the three-dimensional picture. A
// career rides the first day of a show by script and goes to the stable. The
// clock stands still between two pictures.
//   flock /tmp/render.lock node tools/yard/evening.mjs OUT-PREFIX step step ...   (BASE: a server of your own)
// PARIS=1 takes the small show in Paris to the evening before its Grand Prix. Then act=eve-hall goes into the hall (with Q=3), and hall waits for its light.
// SET is run before the horse leaves for the show (with c, h the horse, l its life). Steps:
//   act=yard-evening, box (waits for light), at=k (the pointer over leg k), to=.5,.4 (the pointer there, in shares of the page), press, release, wait=2.5, real=300, key=ArrowDown,
//   last=0 (the rest of the show is ridden with so many faults: act=c-leave leaves it, and night waits for the light in the yard), home (the show ends and it is Monday: act=yard opens the box then, barn waits for light), over=oats (at the bucket, also hay and manger), shot=name, until=... (runs until it is true), eval=... (with c, h, K the career, V the rules, E the page, Y the yard)
import {chromium} from 'playwright'
const [out,...steps]=process.argv.slice(2),W=Number(process.env.W||1280),H=Number(process.env.H||720),base=process.env.BASE||'http://127.0.0.1:5183/'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader']})
try{
 const x=await browser.newContext({viewport:{width:W,height:H},...(process.env.TOUCH?{hasTouch:true,isMobile:true}:{})}),p=await x.newPage();p.setDefaultTimeout(600000)
 p.on('pageerror',e=>{console.log('PAGE',e.stack?.slice(0,900));process.exitCode=1});p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/GPU stall|vite|parallel_shader/.test(m.text()))console.log(m.type(),m.text().slice(0,700))})
 await p.routeWebSocket(/./,()=>{})
 await p.addInitScript(q=>{
  localStorage.setItem('last-stride-first','1');performance.setResourceTimingBufferSize(4000);localStorage.setItem('athens-04',JSON.stringify({...JSON.parse(localStorage.getItem('athens-04')||'{}'),quality:q}))
  const real=requestAnimationFrame.bind(window),clock=performance.now.bind(performance);let mine=0,held=false,queue=[]
  performance.now=()=>held?mine:clock();window.requestAnimationFrame=f=>{if(!held)return real(f);queue.push(f);return queue.length}
  window.hold=()=>{mine=clock();held=true};window.tick=ms=>{mine+=ms;const q=queue;queue=[];for(const f of q)f(mine)}
 },Number(process.env.Q||3))
 await p.goto(base);await p.waitForSelector('body:not(.coming) .home')
 await p.evaluate(async()=>{const own=f=>performance.getEntriesByType('resource').map(e=>e.name).find(u=>u.split('?')[0].endsWith(f))??f;window.s=(await import(own('/web/app/state.ts'))).app;window.K=await import(own('/web/career.ts'));window.C=await import(own('/web/contest.ts'));window.P=await import(own('/content/season-plan.ts'));window.R=await import(own('/web/yard/record.ts'));window.L=await import(own('/web/yard/life.ts'));window.V=await import(own('/web/yard/evening.ts'));window.E=await import(own('/web/yard/pages/evening.ts'));window.Y=await import(own('/web/yard/pages/yard.ts'));window.N=await import(own('/web/yard/pages/hall.ts'));window.H=await import(own('/web/yard/hall/rules.ts'));window.M=await import(own('/web/yard/pages/homecoming.ts'));window.G=await import(own('/web/yard/homecoming/rules.ts'))})
 const act=a=>p.evaluate(a=>{let b=document.querySelector(`[data-act="${a}"]`);if(!b){b=document.createElement('button');b.dataset.act=a;document.querySelector('#ui').firstElementChild.append(b)}b.click()},a)
 await act('career');await p.waitForTimeout(400);if(await p.locator('#horsename').count())await p.locator('#horsename').fill('Bright Harbour');await act('c-look'+(process.env.LOOK||3));await act('c-found');
await p.evaluate(([set,faults,paris])=>{
  window.c=s.disk.career;window.h=c.state.horses[0];const show=P.calendar(1).find(q=>q.week>3&&!q.level&&(paris?q.place==='paris':!P.places[q.place].land));c.state.week=show.week;c.cash=9000;h.grade=130
  const at=L.moment(c.season,c.state.week);window.l=R.lifeOf(c.state,h,at);if(set)(0,eval)(set);R.keep(c.state,h,l,at)
  delete c.state.visit;const no=K.arrive(c,show.id,[h.id]);if(no)throw Error(no+' '+c.season+' '+c.state.week+' '+show.id)
  for(let n=0;n<9&&!(V.evenings(c.state).length&&(!paris||H.eveOfParis(c,V.evenings(c.state)[0])));n++){
   if(K.enter(c,h.id)){K.skip(c);continue}
   while(c.state.visit.live)K.ridden(c,{status:1,score:faults,time:64.2})
  }
  if(!V.evenings(c.state).length)throw Error('No evening');K.wanted(c)
 },[process.env.SET||'',Number(process.env.FAULTS||4),!!process.env.PARIS])
 await p.evaluate(()=>window.hold());await p.waitForTimeout(150)
 const run=async sec=>{const n=Math.max(1,Math.round(sec*30));for(let i=0;i<n;i+=6)await p.evaluate(k=>{for(let i=0;i<k;i++){s.lastView=1e15;tick(1000/30)}s.lastView=0},Math.min(6,n-i))}
 const lit=async(ask,what)=>{const t=Date.now();for(;;){if(await p.evaluate(ask))break;await p.waitForTimeout(60);if(Date.now()-t>240000)throw Error(what+' stays dark')}console.log(what,'after',Date.now()-t,'ms')}
 const drawn=async()=>{await p.waitForTimeout(420);await p.evaluate(async()=>{for(let i=0;i<4;i++){const {firstView}=await import('/web/present.ts');s.lastView=0;tick(16);const w=firstView(s.view.r);while(w.poll()==='pending')await new Promise(r=>setTimeout(r,8));w.dispose()}});await p.waitForTimeout(900)}
 for(const step of steps){
  const [k,...rest]=step.split('='),v=rest.join('='),t=Date.now()
  if(k==='act'){await act(v);await p.waitForTimeout(300)}
  else if(k==='box')await lit(()=>{tick(1);return E.peekEvening().showing},'the box')
  else if(k==='hall')await lit(()=>{tick(1);return N.peekHall().showing},'the hall')
  else if(k==='home')await p.evaluate(()=>{while(C.classes(K.visiting(c))[c.state.visit.next])K.skip(c);K.endWeek(c);window.l=R.lifeOf(c.state,h,L.moment(c.season,c.state.week))})
  // The rest of the show is ridden as well as the first day, and it is the evening after it. night waits for the light in the yard.
  else if(k==='last')await p.evaluate(score=>{const w=()=>C.classes(K.visiting(c));while(w()[c.state.visit.next]){if(K.enter(c,h.id)){K.skip(c);continue}while(c.state.visit.live)K.ridden(c,{status:1,score,time:60.2})}},+v||0)
  else if(k==='night')await lit(()=>{tick(1);return M.peekHomecoming().showing},'the yard')
  else if(k==='barn')await lit(()=>{tick(1);return Y.peek().showing},'the barn')
  else if(k==='at'){const q=await p.evaluate(k=>E.peekEvening().play.where(k),+v);await p.mouse.move((q[0]+1)/2*W,(1-q[1])/2*H,{steps:3});await run(.1)}
  else if(k==='over'){const q=await p.evaluate(k=>{const w=Y.peek().made.work.scene;return w.screen(w.spots[k])},v);await p.mouse.move((q[0]+1)/2*W,(1-q[1])/2*H,{steps:4});await run(.25)}
  else if(k==='key'){await p.keyboard.press(v);await p.waitForTimeout(200)}
  else if(k==='to'){const q=v.split(',').map(Number);await p.mouse.move(q[0]*W,q[1]*H,{steps:4});await run(.1)}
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
