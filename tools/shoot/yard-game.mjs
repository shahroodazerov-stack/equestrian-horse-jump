// Goes into the yard through the real game and photographs what the player
// sees. The clock stands still between two pictures, so that a slow machine
// shows the same as a fast one.
//   npx vite --port 5183 &
//   flock /tmp/render.lock node tools/shoot/yard-game.mjs OUT-PREFIX step step ...
// Steps: in, wait=2.5, shot=name, point=x/y, press, release, finger=x/y/x2/y2/times, pad=x/y/trigger/seconds, key=Escape, act=yard-do-groom,
//   box=2, door=turns (sets the life of the horse and lets it greet you again), career, listen=3 (how loud it is), round=10 (leave and come back), cost=name (calls and triangles), done (ends the work), eval=...
// W, H, Q (quality 0 to 3), REDUCED=1, HC=1, TOUCH=1.
import {chromium} from 'playwright'
const window_={}
const [out,...steps]=process.argv.slice(2),W=Number(process.env.W||1280),H=Number(process.env.H||720),base=process.env.BASE||'http://127.0.0.1:5183/'
const browser=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader','--autoplay-policy=no-user-gesture-required']})
try{
 const c=await browser.newContext({viewport:{width:W,height:H},...(process.env.TOUCH?{hasTouch:true,isMobile:true}:{})}),p=await c.newPage();p.setDefaultTimeout(900000)
 p.on('pageerror',e=>{console.log('PAGE',e.stack?.slice(0,900));process.exitCode=1});p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/GPU stall|vite|parallel_shader/.test(m.text()))console.log(m.type(),m.text().slice(0,+(process.env.LONG||900)))})
 await p.routeWebSocket(/./,()=>{})
 const save=process.env.SAVE
 await p.addInitScript(([q,reduced,hc])=>{
  localStorage.setItem('athens-04',JSON.stringify({...JSON.parse(localStorage.getItem('athens-04')||'{}'),quality:q,reduced,contrast:hc}))
  // Who still listens to something that outlives a page.
  const lasting=t=>t===window||t===document||t===document.body||t instanceof Element&&(t.tagName==='CANVAS'||t.id==='ui'||t.parentElement===document.body)||t instanceof MediaQueryList,heard=new Map(),of=(t,e,f)=>{if(!heard.has(t))heard.set(t,new Map());const m=heard.get(t),k=e;if(!m.has(k))m.set(k,new Set());return m.get(k)}
  const add=EventTarget.prototype.addEventListener,off=EventTarget.prototype.removeEventListener
  EventTarget.prototype.addEventListener=function(e,f,o){if(f&&!(o&&o.once)&&!(o&&o.signal&&o.signal.aborted)){of(this,e).add(f);if(o&&o.signal)add.call(o.signal,'abort',()=>of(this,e).delete(f))}return add.call(this,e,f,o)}
  EventTarget.prototype.removeEventListener=function(e,f,o){of(this,e).delete(f);return off.call(this,e,f,o)}
  window.listeners=()=>{let n=0;for(const [t,m] of heard)if(lasting(t))for(const q of m.values())n+=q.size;return n}
  // Pictures are asked for by hand once the game is up.
  performance.setResourceTimingBufferSize(5000)
  const real=requestAnimationFrame.bind(window),clock=performance.now.bind(performance);let mine=0,held=false,queue=[]
  performance.now=()=>held?mine:clock();window.requestAnimationFrame=f=>{if(!held)return real(f);queue.push(f);return queue.length}
  window.hold=()=>{mine=clock();held=true};window.tick=ms=>{mine+=ms;const q=queue;queue=[];for(const f of q)f(mine)}
  window.pad={id:'Xbox Wireless Controller',index:0,connected:false,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>window.pad.connected?[window.pad]:[]
 },[Number(process.env.Q||3),process.env.REDUCED==='1',process.env.HC==='1'])
 void save
 const t0=Date.now();await p.goto(base);await p.waitForSelector('body:not(.coming) .home');console.log('game open',Date.now()-t0)
 await p.evaluate(()=>window.hold());await p.waitForTimeout(150)
 // After a change vite gives a file a new address, and the page has to be the same one.
 await p.evaluate(async()=>{const own=f=>performance.getEntriesByType('resource').map(e=>e.name).find(u=>u.split('?')[0].endsWith(f))??f;window.y=await import(own('/web/yard/pages/yard.ts'));window.hc=(await import(own('/web/yard/pages/homecoming.ts'))).peekHomecoming;window.s=(await import(own('/web/app/state.ts'))).app;window.keepIt=(await import(own('/web/yard/pages/stalls.ts'))).store;window.n=await import(own('/web/yard/pages/night.ts'));window.shelf=await import(own('/web/yard/shelf.ts'))})
 // The rest of the world goes on in real time: files, shaders, short waits.
 // Nobody looks while time passes, so nothing is drawn until a picture is asked for.
 const run=async sec=>{const n=Math.max(1,Math.round(sec*30));for(let i=0;i<n;i+=6)await p.evaluate(k=>{for(let i=0;i<k;i++){s.lastView=1e15;tick(1000/30)}s.lastView=0},Math.min(6,n-i))}
 const up=async()=>{const t=Date.now();for(;;){const s=await p.evaluate(()=>{tick(1);const q=window.y.peek();return q.showing||(!q.running&&q.mode==='after')});if(s)break;await p.waitForTimeout(60);if(Date.now()-t>240000)throw Error('the yard stays dark')}console.log('light after',Date.now()-t)}
 // One picture for the camera, and the end of every fade.
 const drawn=async()=>{await p.waitForTimeout(420);await p.evaluate(async()=>{for(let i=0;i<Number(6);i++){const {firstView}=await import('/web/present.ts');s.lastView=0;tick(16);const w=firstView(s.view.r);while(w.poll()==='pending')await new Promise(r=>setTimeout(r,8));w.dispose()}});await p.waitForTimeout(300)}
 // A new player has only one plate on the first page. What comes later is hung up here.
 const act=a=>p.evaluate(a=>{let b=document.querySelector(`[data-act="${a}"]`);if(!b){if(!document.querySelector('.home'))throw Error('No button '+a);b=document.createElement('button');b.dataset.act=a;document.querySelector('.home nav').append(b)}b.click()},a)
 for(const step of steps){
  const [k,...rest]=step.split('='),v=rest.join('='),t=Date.now()
  if(k==='in'){await act('stable');await up()}
  else if(k==='up')await up()
  else if(k==='box'){await p.evaluate(i=>document.querySelector(`[data-act=yard-box${i}]`).click(),v);await p.waitForTimeout(300);await up()}
  // How the horse takes you: comes, looks, waits or turns.
  else if(k==='door'){
   await p.evaluate(d=>{const {life,all,at}=y.peek();life.trust={comes:88,looks:50,waits:34,turns:12}[d];life.nature.fill(50);life.drift.fill(0);life.sour=d==='turns'?60:0;keepIt(all.list[at],life,all.at)},v)
   // Off to the neighbour and back again, so that it greets you once more.
   const i=await p.evaluate(()=>y.peek().at);for(const n of [i?0:1,i]){await p.evaluate(n=>document.querySelector(`[data-act=yard-box${n}]`).click(),n);await p.waitForTimeout(300);await up()}
  }
  // A career with horses of its own, so that something is saved.
  else if(k==='career'){await act('career');if(await p.locator('[data-act=c-found]').count()){if(await p.locator('#horsename').count()){await p.locator('#horsename').fill('Bright Harbour');await act('c-look3')}await act('c-found')}await act('back');await p.waitForSelector('body:not(.coming) .home')}
  // A mare of the career foals this week: covered eleven months ago by the rules of the stud. foal=SEED for another one.
  else if(k==='foal')console.log('foal',JSON.stringify(await p.evaluate(v=>{
   const c=s.disk.career,y=c.state,m=y.horses[0];m.sex=0;if(m.record?.life)m.record.life.sex=0;y.week=12;c.cash=60000;const why=shelf.coverMare(c,m.id,shelf.suitors(c)[+(v||0)%5].key);if(why)throw Error('She is not covered: '+why)
   const d=shelf.shelfOf(y).due[0];if(v)d.c.seed=+v;d.end=['foal',shelf.now(c),''];d.seen=1;d.c.at-=48;shelf.passShelf(y,c.season);y.week++;const q=shelf.shelfOf(y).young[0];return {id:q.id,sex:q.life.sex,...shelf.night(q),trust:q.life.trust,mare:m.name}
  },v)))
  // Into the night and until it can be seen. nto=58 goes to a moment of it.
  else if(k==='night'){await act('yard-night');const t=Date.now();for(;;){if(await p.evaluate(()=>{tick(1);return n.peekNight().showing}))break;await p.waitForTimeout(60);if(Date.now()-t>200000)throw Error('the night stays dark')}console.log('night after',Date.now()-t)}
  else if(k==='nto'){await p.evaluate(t=>n.peekNight().play.to(t),+v);await run(.1)}
  else if(k==='nstate')console.log(JSON.stringify(await p.evaluate(()=>{const q=n.peekNight();return {mode:q.mode,line:q.line,name:q.foal?.name,trust:q.foal?.life.trust,...q.play?.state}})))
  else if(k==='wait')await run(+v)
  else if(k==='real')await p.waitForTimeout(+v)
  else if(k==='point'){const [x,y]=v.split('/').map(Number);await p.mouse.move(x*W,y*H,{steps:4});await run(.1)}
  else if(k==='press')await p.mouse.down()
  else if(k==='release')await p.mouse.up()
  else if(k==='stroke'){const [x,y,x2,y2,n]=v.split('/').map(Number);for(let j=0;j<(n||1);j++){await p.mouse.move(x*W,(y+j*.05)*H);await run(.05);await p.mouse.down();for(let i=1;i<=8;i++){await p.mouse.move((x+(x2-x)*i/8)*W,(y+j*.05+(y2-y)*i/8)*H);await run(.09)}await p.mouse.up();await run(.12)}}
  // The same with a finger: x/y/x2/y2/times, and the finger stays down with a sixth field.
  else if(k==='finger'&&v.includes('/')){const [x,y,x2,y2,n,stays]=v.split('/').map(Number),wire=await c.newCDPSession(p),at=u=>[{x:(x+(x2-x)*u)*W,y:(y+(y2-y)*u)*H}];for(let j=0;j<(n||1);j++){await wire.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:at(0)});await run(.05);for(let i=1;i<=8;i++){await wire.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:at(i/8)});await run(.09)}if(!stays||j<(n||1)-1){await wire.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await run(.12)}}}
  // A pad: left stick x/y, right trigger, seconds. pad=off puts it away.
  else if(k==='pad'&&/\d|off/.test(v)){const [x,y,r,t]=v.split('/').map(Number);await p.evaluate(([off,x,y,r])=>{window.pad.connected=!off;window.pad.axes=[x||0,y||0,0,0];window.pad.buttons[7]={pressed:r>.5,value:r||0};window.pad.buttons[0]={pressed:false,value:0}},[v==='off',x,y,r]);await run(t||.1)}
  // Lets time pass at its own pace and prints how loud the yard is, every
  // quarter of a second in decibels below full scale, and what is sounding.
  else if(k==='listen')console.log('heard',JSON.stringify(await p.evaluate(async sec=>{
   const a=s.audio;if(!a.a){await a.unlock();a.set(s.cfg)}const n=a.a.createAnalyser();n.fftSize=8192;a.fx.connect(n);const b=new Float32Array(8192),out=[];let t0=performance.now.real?.()??Date.now(),last=t0
   while(Date.now()-t0<sec*1000){await new Promise(r=>setTimeout(r,16));const now=Date.now();s.lastView=1e15;tick(now-last);last=now;if((now-t0)/250>out.length){n.getFloatTimeDomainData(b);out.push(Math.round(20*Math.log10(Math.sqrt(b.reduce((q,v)=>q+v*v,0)/8192)+1e-6)))}}
   s.lastView=0;a.fx.disconnect(n);return {db:out,...y.peek().hear?.running}},+v)))
  // Out to the first page and in again, so many times: nothing may pile up.
  else if(k==='round')for(let i=0;i<=+v;i++){
   const n=await p.evaluate(()=>({...s.view.r.info.memory,programs:s.view.r.info.programs?.length,listeners:listeners(),nodes:document.getElementsByTagName('*').length}));console.log('round',i,JSON.stringify(n));if(i===+v)break
   await p.evaluate(()=>document.querySelector('[data-act=back]').click());await p.waitForSelector('body:not(.coming) .home');await run(.3);await p.waitForTimeout(200);if(!i)console.log('at home',JSON.stringify(await p.evaluate(()=>({...s.view.r.info.memory}))));await act('stable');await up()
  }
  // What one picture costs.
  else if(k==='cost')console.log('cost',v,JSON.stringify(await p.evaluate(async()=>{const i=s.view.r.info,auto=i.autoReset;i.autoReset=false;i.reset();y.peek().made.draw();const c={calls:i.render.calls,triangles:i.render.triangles};i.autoReset=auto;return c})))
  // The hour of the day and how wet it is: hour=19.5 or hour=9/1.
  // The cat is there and has nothing to do elsewhere.
  else if(k==='cat'){for(let i=0;i<200&&!(await p.evaluate(()=>!!y.peek().made.cat?.root.visible));i++){await run(.1);await p.waitForTimeout(60)}}
  else if(k==='hour'){const [at,wet]=v.split('/').map(Number);await p.evaluate(([at,wet,week])=>{const m=y.peek().made;m.noon({at,wet:wet||0})},[at,wet]);await run(.1)}
  // Ends the work and goes back to the box, with or without a page of words.
  else if(k==='done'){await p.evaluate(()=>document.querySelector('[data-act=back]').click());for(let i=0;i<100&&await p.evaluate(()=>y.peek().mode!=='box');i++){await p.waitForTimeout(100);await p.evaluate(()=>{tick(16);if(y.peek().mode==='after')document.querySelector('.after [data-act=back]')?.click()})}await p.waitForTimeout(300);await up()}
  else if(k==='key')await p.keyboard.press(v)
  else if(k==='act')await act(v)
  // A finger on the picture, and the big button of the pad: finger=press/release, pad=press/release.
  else if(k==='finger'){const cdp=window_.cdp??=await c.newCDPSession(p);await cdp.send('Input.dispatchTouchEvent',{type:v==='press'?'touchStart':'touchEnd',touchPoints:v==='press'?[{x:W*.5,y:H*.55}]:[]})}
  else if(k==='pad')await p.evaluate(on=>{const b=window.pad.buttons[0];window.pad.connected=true;b.pressed=on;b.value=Number(on)},v==='press')
  // until=EXPRESSION/SECONDS lets time pass until it is true. hc is the way home (peekHomecoming).
  else if(k==='until'){const cut=v.lastIndexOf('/'),what=v.slice(0,cut),long=+v.slice(cut+1);let went=0;for(;went<long&&!await p.evaluate(e=>!!eval(e),what);went+=.2){await run(.2);await p.waitForTimeout(30)}console.log('until',what,'after',went.toFixed(1),went>=long?'NEVER':'')}
  else if(k==='focus')await p.evaluate(a=>document.querySelector(`[data-act="${a}"]`).focus(),v)
  else if(k==='eval')console.log(JSON.stringify(await p.evaluate(v)))
  else if(k==='shot'){await drawn();await p.screenshot({path:out+v+'.png'})}
  else throw Error('No step '+k)
  if(process.env.LOG)console.log(step,Date.now()-t)
 }
}finally{await browser.close()}
