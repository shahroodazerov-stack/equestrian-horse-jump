// The first snow in the real page, with the clock held still between two pictures.
//   flock /tmp/render.lock node tools/yard/snow.mjs OUT-PREFIX   (BASE, W, H, Q quality 1 to 3, BY=mouse|keys|touch, LOOK 0 to 5, ROW=1 the row at the box first)
import {chromium} from 'playwright'
const out=process.argv[2],base=process.env.BASE||'http://127.0.0.1:5183/',W=Number(process.env.W||1280),H=Number(process.env.H||720),by=process.env.BY||'mouse'
const browser=await chromium.launch({env:{...process.env,SWIFTSHADER_THREADS:process.env.THREADS||'4'},executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader']})
try{
 const p=await (await browser.newContext({viewport:{width:W,height:H},hasTouch:by==='touch',isMobile:by==='touch'})).newPage();p.setDefaultTimeout(200000)
 p.on('pageerror',e=>{console.log('PAGE',e.stack?.slice(0,900));process.exitCode=1});p.on('console',m=>{if(m.type()==='error')console.log('ERR',m.text().slice(0,900))})
 await p.routeWebSocket(/./,()=>{})
 await p.addInitScript(q=>{performance.setResourceTimingBufferSize(4000);localStorage.setItem('athens-04',JSON.stringify({quality:q}))
  const real=requestAnimationFrame.bind(window),clock=performance.now.bind(performance);let mine=0,held=false,queue=[]
  performance.now=()=>held?mine:clock();window.requestAnimationFrame=f=>{if(!held)return real(f);queue.push(f);return queue.length}
  window.hold=()=>{mine=clock();held=true};window.tick=ms=>{mine+=ms;const q=queue;queue=[];for(const f of q)f(mine)}},Number(process.env.Q||2))
 await p.goto(base);await p.waitForSelector('body:not(.coming) .home')
 const act=a=>p.evaluate(a=>{let b=document.querySelector(`[data-act="${a}"]`);if(!b){b=document.createElement('button');b.dataset.act=a;document.querySelector('#ui').firstElementChild.append(b)}b.click()},a)
 await act('career');if(await p.locator('#horsename').count())await p.locator('#horsename').fill('Bright Harbour');await act('c-look'+(process.env.LOOK||0));await act('c-found')
 console.log(await p.evaluate(async afraid=>{const own=f=>performance.getEntriesByType('resource').map(e=>e.name).find(u=>u.split('?')[0].endsWith(f))??f;window.s=(await import(own('/web/app/state.ts'))).app;window.peek=(await import(own('/web/yard/pages/snow.ts'))).peekSnow;window.R=await import(own('/web/yard/record.ts'));window.L=await import(own('/web/yard/life.ts'));window.N=await import(own('/web/yard/happens.ts'));window.y=await import(own('/web/yard/pages/yard.ts'));window.F=(await import(own('/web/yard/pages/stalls.ts'))).front;const c=s.disk.career,q=c.state;delete q.visit;const h=q.horses[0];F.horse=h;const began=q.week,had=JSON.stringify(R.lifeOf(q,h,L.moment(c.season,q.week)).met??0);if(h.record?.life){delete h.record.life.met;delete h.record.life.clip}
  for(q.week=2;q.week<9;q.week++){for(let k=1;k<300;k++){q.seed=k;const t=N.thisWeek(c);if(t&&t.kind==='snow'&&t.id===h.id&&!t.done){const at=L.moment(c.season,q.week),l=R.lifeOf(q,h,at);l.fears=[l.fears.find(f=>f!=='clippers')??'bag',afraid?'clippers':'umbrella'];R.keep(q,h,l,at);return 'began in week '+began+' '+had+', week '+q.week+' seed '+k+' trust '+l.trust.toFixed(1)+' '+JSON.stringify(t)}}}return 'no week '+JSON.stringify([c.season,q.week,q.visit??0,q.past??0,q.horses.map(h=>[h.id,h.age]),R.lifeOf(q,h,5).born,R.lifeOf(q,h,5).met??0,R.lifeOf(q,h,5).body.hurt??0,[1,2,3,4].map(w=>{q.week=w;return N.thisWeek(c)??0})])},!!process.env.AFRAID))
 const names=()=>p.evaluate(()=>[...document.querySelectorAll('.actions button')].map(b=>b.textContent+(b.getAttribute('aria-pressed')==='true'?'*':'')).join(' | ')),say=()=>p.evaluate(()=>document.querySelector('.firstsnow .tells')?.textContent)
 const t0=Date.now(),shot=async n=>{await p.waitForTimeout(300);await p.screenshot({path:out+n+'.png'});console.log(n,((Date.now()-t0)/1000).toFixed(1)+' s',await names(),'/',await say(),'/',await p.evaluate(()=>{const q=window.peek?.();return q?.play?JSON.stringify({phase:q.play.live.phase,doing:q.play.state.doing,near:+q.play.state.near.toFixed(2),open:+q.play.live.open.toFixed(2),since:+q.play.live.since.toFixed(1)}):''}))}
 if(process.env.ROW){await act('yard');await p.waitForFunction(()=>!document.body.classList.contains('yard-dark')&&document.body.classList.contains('in-yard'));await p.waitForTimeout(3000);await shot('row')}else{await act('yard');await p.waitForSelector('.yard.box');console.log('row',await names())}
 await act('yard-snow');await p.waitForFunction(()=>window.peek().showing);await p.evaluate(()=>hold());await p.waitForTimeout(200)
 const run=async sec=>{const n=Math.max(1,Math.round(sec*30));for(let i=0;i<n;i+=8)await p.evaluate(k=>{for(let i=0;i<k;i++){s.lastView=1e15;tick(1000/30)}s.lastView=0},Math.min(8,n-i))}
 const drawn=async()=>{await p.evaluate(()=>{s.lastView=0;tick(16)});await p.waitForTimeout(250);await p.evaluate(()=>{s.lastView=0;tick(16)})}
 await run(1.2);await drawn();await shot('there')
 // Hold until the gate is open, watch, and call: with the button, a finger, or the keys alone.
 const cdp=by==='touch'?await p.context().newCDPSession(p):undefined,X=W*.5,Y=H*.55
 if(by==='keys')await p.keyboard.down('Space');else if(by==='touch')await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:X,y:Y}]});else{await p.mouse.move(X,Y);await p.mouse.down()}
 await run(2.6);if(by==='keys')await p.keyboard.up('Space');else if(by==='touch')await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});else await p.mouse.up()
 await drawn();await shot('open');await run(Number(process.env.SEE||5));await drawn();await shot('out')
 for(let i=0;i<60&&!await p.evaluate(()=>peek().may||peek().over);i++)await run(1);await drawn();await shot('may')
 if(by==='keys')await p.keyboard.press('Enter');else{const b=await p.evaluate(()=>{const r=document.querySelector('[data-act="snow-call"]').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.dataset?.act]});console.log('call at',b.join());if(by==='touch')await p.touchscreen.tap(b[0],b[1]);else await p.mouse.click(b[0],b[1])}
 for(let i=0;i<40&&!await p.evaluate(()=>['here','done'].includes(peek().play.live.phase));i++)await run(.5);await run(1.6);await drawn();await shot('here');await run(3);await drawn();await shot('after')
 console.log(await p.evaluate(()=>JSON.stringify([s.disk.career.state.horses[0].record.life.trust,s.disk.career.state.horses[0].record.life.met,s.disk.career.state.horses[0].record.life.diary.at(-1)])))
 await act('back');for(let i=0;i<60;i++){await p.evaluate(()=>tick(30));if(await p.evaluate(()=>!!document.querySelector('.yard.box')))break;await p.waitForTimeout(100)}console.log('row after',await names())
 if(process.env.ROW){for(let i=0;i<500;i++){if(await p.evaluate(()=>{tick(16);return y.peek().showing}))break;await p.waitForTimeout(100)}await run(3.6);for(let i=0;i<3;i++){await drawn();await p.waitForTimeout(500)}await p.screenshot({path:out+'box.png'})}
}finally{await browser.close()}
