// Three shows in a row in the running game, as a player gets them, without a picture: every
// page that comes up, every line and every offer on it, in the order in which he reads them.
// The rounds are ridden by the scripted rider of tools/riding on the horse of the career, the
// ride at home by a hand that only keeps him cantering.
//   npx vite --port 5183 &
//   npx tsx tools/yard/threeshows.ts OUT.txt [shows=3] [weeks=1: every week at home, not only the first] [rails=1,0,2,0] [nation=GER] [minutes=4]
// Each line of OUT: the week, the page, what stands on it for the first time, and with = what
// stood there before in the same words. At the end: what came up most often.
import {writeFileSync} from 'node:fs'
import {chromium} from 'playwright'

const [out,...rest]=process.argv.slice(2),o=Object.fromEntries(rest.map(a=>a.split('=') as [string,string]))
const b=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader']}),book:string[]=[],seen=new Map<string,number>()
const talks=(t:string)=>/[a-z]{3}/.test(t)&&t.split(' ').length>3
const say=(t:string)=>{book.push(t);console.log(t.slice(0,700))}
try{
 const p=await (await b.newContext({viewport:{width:1280,height:720}})).newPage();p.setDefaultTimeout(120000)
 p.on('pageerror',e=>{say('PAGE '+e.stack?.slice(0,600));process.exitCode=1});p.on('console',m=>{if(m.type()==='error'&&!/vite|AudioContext/.test(m.text()))say('error '+m.text().slice(0,300))})
 await p.routeWebSocket(/./,()=>{});for(const part of ['scene','stable-set'])await p.route(`**/web/${part}.ts*`,r=>r.fulfill({contentType:'text/javascript',body:"export * from '/tests/still-view.ts'"}))
 await p.addInitScript({content:`performance.setResourceTimingBufferSize(8000);localStorage.setItem('last-stride-first','1');localStorage.setItem('athens-04',JSON.stringify({quality:0}));
  {const real=requestAnimationFrame.bind(window),clock=performance.now.bind(performance);let mine=0,held=false,queue=[];performance.now=()=>held?mine:clock();window.requestAnimationFrame=f=>{if(!held)return real(f);queue.push(f);return queue.length};window.hold=()=>{if(!held){mine=clock();held=true}};window.free=()=>{if(held){held=false;const q=queue;queue=[];q.forEach(f=>real(f))}};window.tick=ms=>{mine+=ms;const q=queue;queue=[];for(const f of q)f(mine)}}`})
 await p.goto((process.env.BASE||'http://127.0.0.1:5183/')+'?still=/home-wide.webp');await p.waitForSelector('body:not(.coming) .home')
 await p.evaluate(`(async()=>{const own=f=>performance.getEntriesByType('resource').map(e=>e.name).find(u=>u.split('?')[0].endsWith(f))??f;window.own=own;window.s=(await import(own('/web/app/state.ts'))).app;window.input=(await import(own('/web/app/input.ts'))).input;window.w=await import(own('/web/career/watch/watch.ts'));window.press=a=>{const e=document.querySelector('[data-act="'+a+'"]');if(e){e.click();return true}const n=document.createElement('button');n.dataset.act=a;document.getElementById('ui').append(n);n.click();n.remove();return false}})()`)
 const screen=()=>p.evaluate('s.screen') as Promise<string>,press=(a:string)=>p.evaluate(`press('${a}')`),has=(a:string)=>p.evaluate(`!!document.querySelector('[data-act="${a}"]')`) as Promise<boolean>
 const lines=()=>p.evaluate(`document.querySelector('#ui').innerText.split(/\\n+/).map(t=>t.replace(/\\s+/g,' ').trim()).filter(Boolean)`) as Promise<string[]>
 const week=()=>p.evaluate(`(()=>{const y=s.disk.career?.state;return y?(y.visit?'show ':'')+'w'+y.week:''})()`) as Promise<string>
 // One page: what is new on it, and what one has read before word for word.
 const read=async(name:string)=>{const all=await lines();say(`[${await week()}] ${name}: `+all.map(t=>{const n=seen.get(t)??0;seen.set(t,n+1);return n&&talks(t)?`=${n+1} ${t}`:t}).join(' | '))}
 const wait=(ms:number)=>p.waitForTimeout(ms)
 await press('career');await p.waitForSelector('#horsename');await p.locator('#ridername').fill('Robin Sample');await p.locator('#horsename').fill('Paperboat');await press('c-more');await press('c-nation'+(o.nation??'GER'));await press('c-found');await wait(400)
 const wanted=(o.rails??'1,0,0,2,0,1,0').split(',').map(Number);let ridden=0
 const past=async()=>{while(await screen()==='arrival'){await p.keyboard.press('Space');await wait(120)}}
 const ride=async()=>{
  await p.waitForFunction(`s.screen==='riding'&&s.run?.rec.c===s.course`);const rails=wanted[ridden++%wanted.length]
  say('   rides: '+await p.evaluate(`(async()=>{hold();const {Run}=await import('/web/run.ts'),{Rider,skills}=await import('/tools/riding/players.ts'),{coreOf}=await import(own('/web/riding-core.ts')),{packAssists}=await import('/content/ride-events.ts');const {rec}=s.run;let best
   for(let k=0;k<9;k++){const run=new Run(coreOf(rec.version),s.course,rec.horse,packAssists(skills.near.help),rec.fatigue,0,undefined,rec),r=new Rider(s.course,${rails}?skills.good:skills.near,k,(k%3)*.1);while(!run.finished&&run.s[0]<20000)run.step(r.ride(run.s));if(run.s[29]!==1)continue;const miss=Math.abs(run.s[27]-${rails*4});if(!best||miss<best.miss)best={run,miss};if(!miss)break}
   if(!best)return 'nobody came home';s.run=best.run;return s.course.name+' '+rec.version+', '+best.run.s[27]+' faults '+best.run.s[26].toFixed(1)+' s'})()`))
  for(let i=0;i<600&&await screen()==='riding';i++){await wait(15);await p.evaluate('tick(1)')}
  await p.evaluate(`(async()=>{w.seen();(await import(own('/web/show/honour/when.ts'))).takes(s.lastResult?.id)})()`);await p.evaluate('free()');await press('sheet')
  for(let i=0;i<200;i++){const at=await screen();if(at==='honour'||at==='watch'){await p.keyboard.press('Space');await wait(200);continue}if(at!=='riding'&&at!=='away'&&at!=='boot')break;await wait(100)}
  await wait(200)
 }
 // The ride at home: the help holds the line, the hand keeps him in canter.
 const atHome=async()=>{
  await press('yard-ride');await p.waitForFunction(`s.screen==='riding'&&!!s.run`);await p.evaluate(`(()=>{hold();s.cfg.help=0;let due=0;const own=input.read;input.back=()=>{input.read=own};input.read=m=>{const c=own.call(input,m);for(let i=0;i<c.length;i++)c[i]=0;c[1]=.25;const q=s.run.s;if(q[5]<3&&q[0]>=due){due=q[0]+60;c[5]=1}return c}})()`)
  const told:string[]=[];let was='';for(let i=0;i<Number(o.minutes??5)*60*4;i++){const q=await p.evaluate(`(()=>{for(let i=0;i<15;i++){s.lastView=1e15;s.lastDisplay=performance.now()+20;tick(1000/60)}return [document.getElementById('holeup')?.textContent??'',s.screen,Math.round(s.run?.s[0]/120)]})()`) as [string,string,number];if(q[0]&&q[0]!==was)told.push(q[2]+' s '+q[0]);was=q[0];if(q[1]!=='riding')break}
  say('   at home '+JSON.stringify(await p.evaluate(`[s.run?.version,...[0,4,5,6,1,2,24,64].map(i=>s.run?.s[i]),s.course.id,s.cfg.help,!!s.run?.line,!!document.getElementById('hud'),(s.run?.course.g[1].h??0),s.screen]`))+': '+(told.join(', ')||'nothing said')+' (then '+await screen()+')');await p.evaluate('input.back();free()');await press('ride-home');await wait(500)
 }
 // What one does between two shows: to the box, round what it offers, and on to the week.
 const home=async()=>{
  await press('yard');await wait(500);await read('box')
  const row=await p.evaluate(`[...document.querySelectorAll('#ui [data-act]')].filter(e=>e.offsetParent&&!e.disabled).map(e=>e.dataset.act)`) as string[];say('   offers: '+row.join(' '))
  if(row.includes('yard-slate')){await press('yard-slate');await wait(300);await read('slate');await p.keyboard.press('Escape');await wait(300);if(await screen()!=='yard'){await press('yard');await wait(300)}}
  if(row.includes('yard-letters')){await press('yard-letters');await wait(400);await read('letters');await press('yard');await wait(400)}
  if(row.includes('yard-field-page')){await press('yard-field-page');await wait(500);await read('field');await press('yard');await wait(400)}
  if(row.includes('yard-night')){await press('yard-night');await wait(500);await read('night');await press('yard');await wait(400)}
  if(row.includes('yard-ride')){await atHome();await read('box after the ride')}
  await press('career');await wait(400)
 }
 let nights=0,ended=0,last='',same=0,been='',evened='';const start=Date.now()
 for(let i=0;i<200&&Date.now()-start<Number(o.seconds??540)*1000;i++){
  await past();const at=await screen(),wk=await week(),now=at+(await lines()).join();if(now===last){if(++same>2){say('nothing moves on '+at);break}}else same=0
  last=now;await read(at)
  const go=await has('c-ride')?'c-ride':await has('before-ride')?'before-ride':''
  if(go){for(let k=0;k<100&&await p.evaluate('w.busy()');k++)await wait(50);await press(go);await ride();continue}
  if(await has('yard-evening')&&evened!==wk+at+(await p.evaluate('s.disk.career.state.visit?.next'))){evened=wk+at+(await p.evaluate('s.disk.career.state.visit?.next'));await press('yard-evening');await wait(500);await read('evening');const care=await p.evaluate(`[...document.querySelectorAll('#ui [data-act^="eve"],#ui [data-act^="yard-eve"]')].filter(e=>e.offsetParent).map(e=>e.dataset.act)`) as string[];say('   offers: '+care.join(' '));if(care[0]){await press(care[0]);await wait(900);await read('evening after '+care[0]);const k=await p.evaluate(`[...document.querySelectorAll('#ui [data-act^="eve-do-"]')].map(e=>e.dataset.act)`) as string[],a=k[nights++%k.length];if(a){await press(a);await wait(700);say('   chooses '+a);await read('evening, done')}}await press('career');await wait(400);continue}
  if(at==='career'&&!wk.startsWith('show')&&been!==wk){been=wk;await home();continue}
  const session=await has('c-session')?'c-session':'';if(session&&!(await p.evaluate('window.trained===s.disk.career.state.week'))){await p.evaluate('window.trained=s.disk.career.state.week');await press(session);await ride();continue}
  // The weeks between two shows one by one, as whoever likes to be at home does.
  if(o.weeks&&at==='career'&&!wk.startsWith('show')&&await has('c-week')){say('   press c-week');await press('c-week');await wait(350);continue}
  const next=await p.evaluate(`[...document.querySelectorAll('#ui .primary[data-act]')].filter(e=>!e.disabled&&e.offsetParent).map(e=>e.dataset.act)[0]`) as string|undefined
  if(!next){say('no way on from '+at);break}
  if(next==='c-week'||next==='c-end'||/weekend|c-home/.test(next))ended+=+wk.startsWith('show');say('   press '+next);await press(next);await wait(350)
  if(ended>=Number(o.shows??3)&&!(await week()).startsWith('show')&&been===await week())break
 }
}finally{const often=[...seen].filter(([t,n])=>n>2&&talks(t)).sort((a,b)=>b[1]-a[1]).slice(0,50);book.push('\nRead three times and more:',...often.map(([t,n])=>n+' × '+t));if(out)writeFileSync(out,book.join('\n')+'\n');await b.close()}
