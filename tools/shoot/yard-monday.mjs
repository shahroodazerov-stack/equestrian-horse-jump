// Monday after a show in the real game: a career rides one show by script, the
// week is closed, and one goes into the yard as a player does. The clock stands
// still between two pictures.
//   flock /tmp/render.lock node tools/shoot/yard-monday.mjs OUT-PREFIX step step ...
// HOW=won|small|bad|plain (what became of the show), LEVEL (0 to 5), W, H, Q, TOUCH=1, LOOK=3, SET (run with c, h, l before the yard is opened), HOUR=12.5
// Steps: in, wait=2.5, shot=name, at=won|groom|... (the pointer over a thing), press, tap=won, key=Tab, act=yard-pin, real=300, eval=..., cost
import {chromium} from 'playwright'
const [out,...steps]=process.argv.slice(2),W=Number(process.env.W||1280),H=Number(process.env.H||720),base=process.env.BASE||'http://127.0.0.1:5191/'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader']})
try{
 const x=await browser.newContext({viewport:{width:W,height:H},...(process.env.TOUCH?{hasTouch:true,isMobile:true}:{})}),p=await x.newPage();p.setDefaultTimeout(600000)
 p.on('pageerror',e=>{console.log('PAGE',e.stack?.slice(0,900));process.exitCode=1});p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/GPU stall|vite|parallel_shader/.test(m.text()))console.log(m.type(),m.text().slice(0,700))})
 await p.routeWebSocket(/./,()=>{})
 await p.addInitScript(q=>{performance.setResourceTimingBufferSize(4000)
  localStorage.setItem('athens-04',JSON.stringify({...JSON.parse(localStorage.getItem('athens-04')||'{}'),quality:q}))
  const real=requestAnimationFrame.bind(window),clock=performance.now.bind(performance);let mine=0,held=false,queue=[]
  performance.now=()=>held?mine:clock();window.requestAnimationFrame=f=>{if(!held)return real(f);queue.push(f);return queue.length}
  window.hold=()=>{mine=clock();held=true};window.tick=ms=>{mine+=ms;const q=queue;queue=[];for(const f of q)f(mine)}
 },Number(process.env.Q||3))
 await p.goto(base);await p.waitForSelector('body:not(.coming) .home')
 await p.evaluate(async()=>{const own=f=>performance.getEntriesByType('resource').map(e=>e.name).find(u=>u.split('?')[0].endsWith(f))??f;window.s=(await import(own('/web/app/state.ts'))).app;window.K=await import(own('/web/career.ts'));window.P=await import(own('/content/season-plan.ts'));window.R=await import(own('/web/yard/record.ts'));window.L=await import(own('/web/yard/life.ts'));window.y=await import(own('/web/yard/pages/yard.ts'));window.X=await import(own('/web/yard/won.ts'))})
 const act=a=>p.evaluate(a=>{let b=document.querySelector(`[data-act="${a}"]`);if(!b){b=document.createElement('button');b.dataset.act=a;document.querySelector('#ui').firstElementChild.append(b)}b.click()},a)
 await act('career');await p.locator('#horsename').fill('Bright Harbour');await act('c-look'+(process.env.LOOK||3));await act('c-found')
 console.log(JSON.stringify(await p.evaluate(([how,level,set,shows])=>{
  window.c=s.disk.career;window.h=c.state.horses[0];const past=[];c.cash=90000;h.grade=130;h.scope=160;c.state.licence=3;c.state.rep=70;h.fresh=95
  // A few shows before the one that counts, so that something hangs already.
  const list=P.calendar(1).filter(q=>q.week>3&&q.level<=level&&!P.places[q.place].land)
  let from=4;for(let i=0;i<=shows;i++){
   const last=i===shows,show=list.find(q=>q.week>=from&&(!last||q.level===level)&&!K.admission(c,q).open===false)??list.find(q=>q.week>=from);if(!show)break
   from=show.week+4;c.state.week=show.week;h.fresh=95;delete h.hurt;delete c.state.visit;const no=K.arrive(c,show.id,[h.id]);if(no){past.push(no);continue}
   for(let n=0;n<24&&c.state.visit.next<c.state.visit.done.length;n++){
    if(K.enter(c,h.id)){K.skip(c);continue}
    const how_=last?how:i%2?'won':'small',q={won:{status:1,score:0,time:44},small:{status:1,score:0,time:71},plain:{status:1,score:8,time:70},bad:{status:n?2:1,score:16,time:79}}[how_]
    while(c.state.visit?.live)K.ridden(c,q)
   }
   if(last&&how==='bad')h.fresh=Math.min(h.fresh,44)
   K.endWeek(c)
  }
  const at=window.at=L.moment(c.season,c.state.week);window.l=R.lifeOf(c.state,h,at);if(set)(0,eval)(set);R.keep(c.state,h,l,at);K.wanted(c)
  return {week:c.state.week,fresh:h.fresh,legs:l.body.legs,signs:l.signs,hurt:l.body.hurt,dirt:l.body.dirt,past,log:c.state.log.map(r=>[r.w,r.p,r.n,r.of,r.e,r.l].join(' ')),won:X.rosettesOf(c,h),fresh_:X.loose(X.rosettesOf(c,h),l,at),back:X.backFrom(c.state,h,l,at)}
 },[process.env.HOW||'won',Number(process.env.LEVEL||0),process.env.SET||'',Number(process.env.SHOWS??3)])))
 await act('career').catch(()=>{});await p.evaluate(()=>window.hold());await p.waitForTimeout(150)
 const run=async sec=>{const n=Math.max(1,Math.round(sec*30));for(let i=0;i<n;i+=6)await p.evaluate(k=>{for(let i=0;i<k;i++){s.lastView=1e15;tick(1000/30)}s.lastView=0},Math.min(6,n-i))}
 const up=async()=>{const t=Date.now();for(;;){const d=await p.evaluate(()=>{tick(1);return y.peek().showing});if(d)break;await p.waitForTimeout(60);if(Date.now()-t>240000)throw Error('the yard stays dark')}console.log('light after',Date.now()-t)}
 const drawn=async()=>{await p.waitForTimeout(420);await p.evaluate(async()=>{const own=f=>performance.getEntriesByType('resource').map(e=>e.name).find(u=>u.split('?')[0].endsWith(f))??f,{firstView}=await import(own('/web/present.ts'));for(let i=0;i<Number(3);i++){s.lastView=0;tick(16);const w=firstView(s.view.r);while(w.poll()==='pending')await new Promise(r=>setTimeout(r,8));w.dispose()}});await p.waitForTimeout(300)}
 const spot=k=>p.evaluate(k=>{const r=document.querySelector(`[data-hung="${k}"]`)?.getBoundingClientRect();return r&&[r.x+r.width/2,r.y+r.height/2,r.width,r.height]},k)
 for(const step of steps){
  const [k,...rest]=step.split('='),v=rest.join('='),t=Date.now()
  if(k==='in'){await act('yard');await up();if(process.env.HOUR)await p.evaluate(h=>{const [at,wet]=h.split('/').map(Number);y.peek().made.noon({at,wet:wet||0})},process.env.HOUR)}
  else if(k==='up')await up()
  else if(k==='act'){await act(v);await p.waitForTimeout(200)}
  else if(k==='at'){const q=await spot(v);console.log(v,JSON.stringify(q));if(q)await p.mouse.move(q[0],q[1],{steps:3});await run(.1)}
  else if(k==='tap'){const q=await spot(v);console.log('tap',v,JSON.stringify(q));await p.touchscreen.tap(q[0],q[1]);await run(.05)}
  // The way out of the barn: from the press to its first picture, however long that takes here.
  else if(k==='film'){await p.evaluate(async()=>{const own=f=>performance.getEntriesByType('resource').map(e=>e.name).find(u=>u.split('?')[0].endsWith(f))??f;window.O=await import(own('/web/yard/pages/riding-out.ts'));O.patience.ms=1e8});const has=await p.evaluate(()=>!!document.querySelector('[data-act="monday-first"]')&&!/^(Field|Check)/.test(document.querySelector('[data-act="monday-first"]').textContent.trim()));console.log('button',await p.evaluate(()=>document.querySelector('[data-act="monday-first"]')?.textContent));if(has)await act('monday-first');else await p.evaluate(()=>O.goRiding(h,()=>{window.went=1}));for(;;){const d=await p.evaluate(()=>{tick(1);const r=O.riding();return !r||r.shown});if(d)break;await p.waitForTimeout(40)}console.log('film after',Date.now()-t,await p.evaluate(()=>s.screen))}
  else if(k==='press'){await p.mouse.down();await run(.05);await p.mouse.up();await run(.05)}
  else if(k==='key'){await p.keyboard.press(v);await run(.05)}
  else if(k==='wait')await run(+v)
  else if(k==='real')await p.waitForTimeout(+v)
  else if(k==='cost')console.log('cost',JSON.stringify(await p.evaluate(()=>{const i=s.view.r.info,auto=i.autoReset;i.autoReset=false;i.reset();y.peek().made.draw();const c={calls:i.render.calls,triangles:i.render.triangles};i.autoReset=auto;return c})))
  else if(k==='eval')console.log(JSON.stringify(await p.evaluate(v)))
  else if(k==='shot'){await drawn();await p.screenshot({path:out+v+'.png'})}
  else throw Error('No step '+k)
  console.log(k,v.slice(0,30),Date.now()-t)
 }
}finally{await browser.close()}
