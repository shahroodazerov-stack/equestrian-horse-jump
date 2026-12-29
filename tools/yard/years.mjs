// The page of the years in the real game, with the three-dimensional picture. The
// first horse of a new career gets a youth here: genes, an age and a diary.
//   flock /tmp/render.lock node tools/yard/years.mjs OUT-PREFIX step step ...   (BASE, W, H, Q, TOUCH; GENES=bay|grey|chestnut|black|pied or a line of genes, WEEKS=260)
// LISTEN=file keeps the page and takes further steps from the lines of that file, until one says end. It asks for the lock by itself then.
// Steps: at=u (0 the first day, 1 today), week=w, shot=name, wait=sec, key=, eval=, act=
import {chromium} from 'playwright'
import {spawn} from 'node:child_process'
import {existsSync,readFileSync} from 'node:fs'
const [out,...steps]=process.argv.slice(2),W=Number(process.env.W||1280),H=Number(process.env.H||720),base=process.env.BASE||'http://127.0.0.1:5183/'
const lines={bay:'EE Aa nn dd nn nn nn nn nn nn 5030505045',grey:'Ee Aa nn dd Gn nn nn nn nn nn 6050555048',chestnut:'ee Aa nn dd nn nW nn nn nn nn 4850505070',black:'Ee aa nn dd nn nn nn nn nn nn 5050505045',pied:'EE Aa nn dd nn Tn nn nn nn nn 5050505050'},genes=lines[process.env.GENES||'bay']||process.env.GENES
const listen=process.env.LISTEN,lock=()=>new Promise(go=>{if(!listen){go(()=>{});return}const k=spawn('flock',['/tmp/render.lock','sh','-c','echo ok; cat']);k.stdout.once('data',()=>go(()=>k.stdin.end()))})
const browser=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader']})
try{
 const x=await browser.newContext({viewport:{width:W,height:H},...(process.env.TOUCH?{hasTouch:true,isMobile:true}:{})}),p=await x.newPage();p.setDefaultTimeout(600000)
 p.on('pageerror',e=>{console.log('PAGE',e.stack?.slice(0,900));process.exitCode=1});p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/GPU stall|vite|parallel_shader/.test(m.text()))console.log(m.type(),m.text().slice(0,900))})
 await p.routeWebSocket(/./,()=>{})
 await p.addInitScript(q=>{
  localStorage.setItem('last-stride-first','1');localStorage.setItem('athens-04',JSON.stringify({...JSON.parse(localStorage.getItem('athens-04')||'{}'),quality:q}));performance.setResourceTimingBufferSize(4000)
  const real=requestAnimationFrame.bind(window),clock=performance.now.bind(performance);let mine=0,held=false,queue=[]
  performance.now=()=>held?mine:clock();window.requestAnimationFrame=f=>{if(!held)return real(f);queue.push(f);return queue.length}
  window.hold=()=>{mine=clock();held=true};window.tick=ms=>{mine+=ms;const q=queue;queue=[];for(const f of q)f(mine)}
 },Number(process.env.Q||3))
 await p.goto(base);await p.waitForSelector('body:not(.coming) .home')
 await p.evaluate(async()=>{const own=f=>performance.getEntriesByType('resource').map(e=>e.name).find(u=>u.split('?')[0].endsWith(f))??f;window.s=(await import(own('/web/app/state.ts'))).app;window.R=await import(own('/web/yard/record.ts'));window.L=await import(own('/web/yard/life.ts'));window.Y=await import(own('/web/yard/pages/years.ts'));window.F=await import(own('/web/yard/pages/stalls.ts'));window.G=await import(own('/web/yard/genes.ts'))})
 const act=a=>p.evaluate(a=>{let b=document.querySelector(`[data-act="${a}"]`);if(!b){b=document.createElement('button');b.dataset.act=a;document.querySelector('#ui').firstElementChild.append(b)}b.click()},a)
 await act('career');await p.locator('#horsename').fill('Bright Harbour');await act('c-look'+(process.env.LOOK||3));await act('c-found')
 console.log(await p.evaluate(([genes,weeks])=>{
  const c=window.c=s.disk.career,h=window.h=c.state.horses[0];c.state.week=24;const at=L.moment(c.season,c.state.week),l=window.l=R.lifeOf(c.state,h,at),b=at-weeks
  // Born in April, as they are.
  l.born=b-(((L.weekOf(b)-15)%52)+52)%52;l.dam='own1';l.genes=genes;l.size=168;const g=l.born;Object.assign(l,G.markingsOf(genes,()=>.4))
  l.diary=[[g,'born',2,40],[g,'stood',48],[g,'named',h.name],[g+4,'learned','halter'],[g+154,'backed'],[g+212,'first','Paris',110]].filter(e=>e[0]<=at);R.keep(c.state,h,l,at);F.stalls(c);F.front.horse=h;return {weeks:at-l.born,genes:l.genes}
 },[genes,Number(process.env.WEEKS||260)]))
 let free=await lock();await act('yard-years');await p.waitForTimeout(300)
 if(process.env.LIGHT!=='0'){const t=Date.now();while(!await p.evaluate(()=>Y.peekYears().showing)){await p.waitForTimeout(200);if(Date.now()-t>300000)throw Error('It stays dark')}console.log('light after',Date.now()-t,'ms')}
 await p.evaluate(()=>window.hold());await p.waitForTimeout(200)
 const drawn=async()=>{await p.evaluate(async n=>{for(let i=0;i<n;i++){const {firstView}=await import('/web/present.ts');s.lastView=0;tick(33);const w=firstView(s.view.r);while(w.poll()==='pending')await new Promise(r=>setTimeout(r,8));w.dispose()}},Number(process.env.FRAMES||4));await p.waitForTimeout(500)}
free();const k_=s=>/^(shot|wait|film)/.test(s)
 async function* coming(){yield* steps;if(!listen)return;for(let n=0;;){const l=existsSync(listen)?readFileSync(listen,'utf8').split('\n').slice(0,-1):[];if(l.length>n){const q=l[n++];if(q==='end')return;yield q}else await new Promise(r=>setTimeout(r,200))}}
 for await(const step of coming()){
  free=k_(step)?await lock():()=>{};try{
  const [k,...rest]=step.split('='),v=rest.join('='),t=Date.now()
  if(k==='at')await p.evaluate(u=>Y.peekYears().set(u),+v)
  else if(k==='week')await p.evaluate(async w=>{const {spotOf}=await import('/web/yard/years.ts');const q=Y.peekYears();q.set(spotOf(w,q.who.at-q.who.life.born))},+v)
  else if(k==='act')await act(v)
  else if(k==='key')await p.keyboard.press(v)
  else if(k==='wait'){for(let i=0;i<+v*30;i+=6)await p.evaluate(()=>{for(let i=0;i<6;i++){s.lastView=1e15;tick(1000/30)}s.lastView=0})}
  else if(k==='eval')console.log(JSON.stringify(await p.evaluate(v)))
  else if(k==='shot'){await drawn();await p.screenshot({path:out+v+'.png'})}
  else if(k==='reload'){}
  else throw Error('No step '+k)
  console.log(k,v.slice(0,30),Date.now()-t)
  }catch(e){if(!listen)throw e;console.log('FAULT',e.message.slice(0,400))}finally{free()}
 }
}finally{await browser.close()}
