// Plays the first weekend of a new career in the running game, from the lorry to the
// training at home, and writes down every page and photographs every picture on the way.
// The rounds are ridden by the scripted rider of tools/riding on the horse of the career.
//   npx vite --port 5197 &
//   flock /tmp/render.lock npx tsx tools/career/weekend-film.ts OUT-FOLDER [nation=FRA] [rounds=9] [rails=0,1,0]
// STILL=1 leaves the pictures out and needs no graphics: the pages and what they say.
// `rails` are the faults that are wanted round by round, in rails. W, H, Q (0 to 3), BASE.
import {mkdirSync,writeFileSync} from 'node:fs'
import {chromium} from 'playwright'

const [out,...rest]=process.argv.slice(2),o=Object.fromEntries(rest.map(a=>a.split('=') as [string,string])),W=+(process.env.W??640),H=+(process.env.H??360)
mkdirSync(out,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader']}),book:string[]=[]
try{
 const p=await (await b.newContext({viewport:{width:W,height:H}})).newPage();p.setDefaultTimeout(900000)
 const t0=Date.now(),lap=(t:string)=>{const l=((Date.now()-t0)/1000).toFixed(1).padStart(6)+' '+t;book.push(l);console.log(l)}
 p.on('pageerror',e=>{lap('PAGE '+e.stack?.slice(0,900));process.exitCode=1});p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/GPU stall|vite|program not valid|parallel_shader|AudioContext/.test(m.text()))lap(m.type()+' '+m.text().slice(0,400))})
 await p.routeWebSocket(/./,()=>{})
 const still=!!process.env.STILL
 if(still)for(const part of ['scene','stable-set'])await p.route(`**/web/${part}.ts*`,r=>r.fulfill({contentType:'text/javascript',body:"export * from '/tests/still-view.ts'"}))
 await p.addInitScript({content:`localStorage.setItem('last-stride-first','1');localStorage.setItem('athens-04',JSON.stringify({quality:${+(process.env.Q??2)}}));
  {const real=requestAnimationFrame.bind(window),clock=performance.now.bind(performance);let mine=0,held=false,queue=[];performance.now=()=>held?mine:clock();window.requestAnimationFrame=f=>{if(!held)return real(f);queue.push(f);return queue.length};window.hold=()=>{if(!held){mine=clock();held=true}};window.free=()=>{if(held){held=false;const q=queue;queue=[];q.forEach(f=>real(f))}};window.tick=ms=>{mine+=ms;const q=queue;queue=[];for(const f of q)f(mine)}}`})
 await p.goto((process.env.BASE||'http://127.0.0.1:5197/')+(still?'?still=/home-wide.webp':'?graphics=gl'));await p.waitForSelector('body:not(.coming) .home');lap('the game is open')
 await p.evaluate(`(async()=>{const own=f=>performance.getEntriesByType('resource').map(e=>e.name).find(u=>u.split('?')[0].endsWith(f))??f;window.own=own;window.s=(await import(own('/web/app/state.ts'))).app;window.w=await import(own('/web/career/watch/watch.ts'));window.fv=(await import(own('/web/present.ts'))).firstView;window.trial=(await import(own('/web/career/arrival/play.ts'))).trial;window.press=a=>{const e=document.querySelector('[data-act="'+a+'"]');if(e){e.click();return true}const n=document.createElement('button');n.dataset.act=a;document.getElementById('ui').append(n);n.click();n.remove();return false}})()`)
 const screen=()=>p.evaluate('s.screen') as Promise<string>,press=(a:string)=>p.evaluate(`press('${a}')`),has=(a:string)=>p.evaluate(`!!document.querySelector('[data-act="${a}"]')`)
 const text=()=>p.evaluate(`document.querySelector('#ui').innerText.replace(/\\s*\\n\\s*/g,' | ').trim()`) as Promise<string>
 const draw=(on:string)=>still?pass(16).then(()=>screen()).then(q=>q===on):p.evaluate(`(async()=>{for(let i=0;i<3;i++){if(s.screen!=='${on}')return false;s.lastView=1e-9;tick(i?1:16);const v=fv(s.view.r);while(v.poll()==='pending')await new Promise(d=>setTimeout(d,20));v.dispose();s.pendingDraw=undefined}return true})()`)
 const pass=(ms:number)=>p.evaluate(`(()=>{for(let t=0;t<${ms};t+=33){s.pendingDraw={poll:()=>'pending',dispose(){}};tick(33)}s.pendingDraw=undefined})()`)
 let n=0;const shot=async(name:string)=>{await p.screenshot({path:`${out}/${String(n).padStart(2,'0')}-${name}.jpg`,type:'jpeg',quality:90,animations:'disabled'});lap(`[${String(n++).padStart(2,'0')}-${name}] `+await text())}
 // The arrival, held at three moments.
 if(!still)await p.evaluate('trial.hold(true)')
 const arrived=async()=>{
  if(await screen()!=='arrival')return
  for(let i=0;i<900&&!(await p.evaluate('trial.state?.seen'));i++)await p.waitForTimeout(200)
  for(const t of await p.evaluate('trial.state.still')?[0]:[2,10]){await p.evaluate(`trial.to(${t})`);await shot('arrival-'+t)}
  await p.keyboard.press('Space');for(let i=0;i<100&&await screen()==='arrival';i++)await p.waitForTimeout(100)
 }
 await press('career');await p.waitForSelector('#horsename');await p.locator('#ridername').fill('Robin Sample');await p.locator('#horsename').fill('Paperboat')
 await press('c-more');await press('c-nation'+(o.nation??'FRA'));await press('c-found');await p.waitForTimeout(300);await arrived()
 const wanted=(o.rails??'').split(',').filter(Boolean).map(Number);let ridden=0,home=0
 // The scripted rider tries until the round is what was asked for. In a jump-off he wants to be just ahead.
 const ride=async()=>{
  await p.waitForFunction(`s.screen==='riding'&&s.run?.rec.c===s.course`);const rails=wanted[ridden]??0;ridden++
  lap(await p.evaluate(`(async()=>{hold();const {Run}=await import('/web/run.ts'),{Rider,skills}=await import('/tools/riding/players.ts'),{coreOf}=await import(own('/web/riding-core.ts')),{packAssists}=await import('/content/ride-events.ts');const {rec}=s.run,beat=s.target?.time??s.target;let best,off=0
   for(let k=0;k<70;k++){const fast=(k%7)*.12-.1,run=new Run(coreOf(rec.version),s.course,rec.horse,packAssists(skills.near.help),rec.fatigue,0,undefined,rec),r=new Rider(s.course,${rails}?skills.good:skills.near,k,fast);while(!run.finished&&run.s[0]<30000)run.step(r.ride(run.s))
    if(run.s[29]!==1)continue;const t=run.s[26],f=run.s[27],miss=Math.abs(f-${rails}*4)*20+(typeof beat==='number'?t>beat?50+t-beat:(beat-t)*.5:0);if(!best||miss<best.miss)best={run,miss,t,f}}
   if(!best)return 'nobody came home';s.run=best.run;return 'version '+rec.version+' mode '+s.course.mode+', '+s.course.g.length+' efforts, '+best.f+' faults '+best.t.toFixed(2)+' s, to beat '+JSON.stringify(s.target??null)})()`) as string)
 }
 const over=async()=>{
  for(let i=0;i<900&&await screen()==='riding';i++){await p.waitForTimeout(20);await p.evaluate('tick(1)')}
  // Neither the round of the last one nor the prize-giving can be shown without a picture.
  if(still)await p.evaluate(`(async()=>{w.seen();(await import(own('/web/show/honour/when.ts'))).takes(s.lastResult?.id)})()`)
  if(await screen()==='away'){await pass(2600);await draw('away');await shot('finish');await pass(3600);await draw('away');await shot('held')}
  await p.evaluate('free()');await press('sheet')
  for(let i=0;i<400;i++){
   const at=await screen()
   // Nothing may lie over the round of the last one: the bars of the prize-giving once did.
   if(at==='watch'&&await p.evaluate(`!!document.getElementById('wipe')`)){lap('PAGE the bars lie over the last one to go');process.exitCode=1}
   if(at==='watch'){await p.evaluate('hold()');for(let k=0;k<14&&await draw('watch');k++){await shot('last-to-go');await pass(3500)}for(let k=0;k<200&&await screen()==='watch';k++){await p.waitForTimeout(30);await pass(100)}await p.evaluate('free()');continue}
   // The ceremony runs on the clock of the wall, as it does on a slow machine.
   if(at==='honour'){await p.waitForFunction(`s.screen!=='honour'||document.querySelector('#plate')?.children.length`);for(let k=0;k<5&&await screen()==='honour';k++){await shot('honour');await p.waitForTimeout(1800)}while(await screen()==='honour'){await p.keyboard.press('Space');await p.waitForTimeout(400)}continue}
   if(at!=='riding'&&at!=='away'&&at!=='boot')break
   await p.waitForTimeout(150)
  }
  await p.waitForTimeout(400)
 }
 let last='',same=0
 for(let i=0;i<80&&ridden<+(o.rounds??9);i++){
  const at=await screen();if(at==='arrival'){await arrived();continue}
  const now_=at+(await text());if(now_===last){if(++same>2){lap('nothing moves on '+at);break}}else same=0
  last=now_;await shot(at)
  // A frame that took too long holds the clock, and the ride ends on the next turn of this loop.
  if(at==='away'){await over();continue}
  // The start list has its own button, and the page before the ride another one.
  const go=await has('c-ride')?'c-ride':await has('before-ride')?'before-ride':''
  if(go){
   for(let k=0;k<100&&await p.evaluate('w.busy()');k++)await p.waitForTimeout(100)
   if(await has('watch-lead')&&!still){await shot('watch-offered');await p.evaluate('hold()');await press('watch-lead');for(let k=0;k<600&&await screen()!=='watch';k++){await p.waitForTimeout(100);await p.evaluate('tick(1)')}for(let k=0;k<8&&await draw('watch');k++){await shot('leader');await pass(3000)}for(let k=0;k<600&&await screen()==='watch';k++){await p.waitForTimeout(30);await p.evaluate('tick(33)')}await p.evaluate('free()');await p.waitForTimeout(300);lap('back on '+await screen())}
   await press(go);await ride();await over();continue
  }
  if(home<2&&await has('c-session')){home++;await press('c-session');await ride();await over();continue}
  const next=await p.evaluate(`[...document.querySelectorAll('#ui .primary[data-act]')].filter(e=>!e.disabled&&e.offsetParent).map(e=>e.dataset.act)[0]`) as string|undefined
  if(!next){lap('no way on from '+at);break}
  lap('press '+next);await press(next);await p.waitForTimeout(500)
 }
}finally{writeFileSync(out+'/book.txt',book.join('\n')+'\n');await b.close()}
