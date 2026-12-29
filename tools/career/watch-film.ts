// Photographs the round of somebody else in the running game, picture by picture on a
// clock that stands between two of them.
//   npx vite --port 5197 &
//   flock /tmp/render.lock npx tsx tools/career/watch-film.ts OUT-PREFIX [level=2] [stage=1] [kind=grandprix] [nth=0] [every=1.5] [page=1]
// With after=1 a scripted rider rides your round first, and what is photographed is the one
// who is still to go. passes=1 takes a class in which that one passes you, passes=0 the other.
// unseen=1 leaves the film out and goes on to what comes after it.
// W, H, Q (quality 0 to 3), BASE. `every` is the time between two pictures in seconds.
import {chromium} from 'playwright'
import * as K from '../../web/career'
import {play} from './play'
import {lastOf} from '../../web/career/watch/last'

const [out,...rest]=process.argv.slice(2),o=Object.fromEntries(rest.map(a=>a.split('=') as [string,string])),W=+(process.env.W??640),H=+(process.env.H??360)
// A career that stands at the gate, and somebody has set the time.
let saved='',seen=0,range:[number,number]=[0,0];const nth=+(o.nth??0)
// The times with which you lead and he is within reach, for a clear round of yours.
function between(c:K.Career,t:K.Ticket):[number,number]|undefined{
 const y=c.state!,l=y.visit!.live!,q=lastOf(c,t),his=l.rows.find(r=>r.id===q?.id)?.r[t.stage];if(!q||!his||!['grandprix','jumpoff'].includes(t.cls.kind))return
 const ahead=Math.min(t.course.limit,...l.rows.filter(r=>q.gone.includes(r.id)&&r.r[t.stage]&&!r.r[t.stage][2]&&!r.r[t.stage][0]).map(r=>r.r[t.stage][1]))
 const [lo,hi]=+(o.passes??1)?[his[1]+.05,his[0]?0:ahead-.05]:[his[1]-1.45,his[0]===4?ahead-.05:his[0]?0:Math.min(ahead,his[1])-.05];return hi-lo>.3?[lo,hi]:undefined
}
for(const [level,seed] of [['strong',7],['fair',4]] as const)if(!saved)play({level,seed,seasons:4,on:{gate(at,t){
 const y=at.career.state!;if(saved||t.show.level<+(o.level??2)||o.kind&&t.cls.kind!==o.kind||o.place&&t.show.place!==o.place||t.stage!==+(o.stage??1)||!(o.after?between(at.career,t):K.chase(y,t.cls,y.visit!.live!,t.stage)))return
 if(seen++<nth)return
 if(o.after)range=between(at.career,t)!
 saved=JSON.stringify(at.career);console.log(t.show.place,'level',t.show.level,t.cls.name,'round',t.stage+1)
}}})
if(!saved)throw Error('Nobody leads there')
const b=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader']})
try{
 const p=await (await b.newContext({viewport:{width:W,height:H}})).newPage();p.setDefaultTimeout(900000)
 p.on('pageerror',e=>{console.log('PAGE',e.stack?.slice(0,900));process.exitCode=1});p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/GPU stall|vite|program not valid|parallel_shader|AudioContext/.test(m.text()))console.log(m.type(),m.text().slice(0,300))})
 await p.routeWebSocket(/./,()=>{})
 await p.addInitScript({content:`localStorage.setItem('last-stride-first','1');localStorage.setItem('athens-04',JSON.stringify({quality:${+(process.env.Q??3)}}));
  {const real=requestAnimationFrame.bind(window),clock=performance.now.bind(performance);let mine=0,held=false,queue=[];performance.now=()=>held?mine:clock();window.requestAnimationFrame=f=>{if(!held)return real(f);queue.push(f);return queue.length};window.hold=()=>{mine=clock();held=true};window.free=()=>{held=false;const q=queue;queue=[];q.forEach(f=>real(f))};window.tick=ms=>{mine+=ms;const q=queue;queue=[];for(const f of q)f(mine)}}`})
 const t0=Date.now(),lap=(t:string)=>console.log(((Date.now()-t0)/1000).toFixed(1).padStart(6),t)
 await p.goto((process.env.BASE||'http://127.0.0.1:5197/')+'?graphics=gl');await p.waitForSelector('body:not(.coming) .home');lap('the game is open')
 await p.evaluate(`(async()=>{const own=f=>performance.getEntriesByType('resource').map(e=>e.name).find(u=>u.split('?')[0].endsWith(f))??f;window.s=(await import(own('/web/app/state.ts'))).app;window.w=await import(own('/web/career/watch/watch.ts'));window.fv=(await import(own('/web/present.ts'))).firstView;s.disk.career=${saved};const n=document.createElement('button');n.dataset.act='career';document.querySelector('.home nav').append(n);n.click()})()`)
 await p.waitForSelector('[data-act=c-ride]');lap('the page before the start')
 // Nobody looks while time passes, so nothing is drawn until a picture is asked for.
 const every=+(o.every??1.5)*1000,screen=()=>p.evaluate('s.screen') as Promise<string>
 const draw=(on:string)=>p.evaluate(`(async()=>{for(let i=0;i<3;i++){if(s.screen!=='${on}')return false;s.lastView=1e-9;tick(i?1:16);const v=fv(s.view.r);while(v.poll()==='pending')await new Promise(d=>setTimeout(d,20));v.dispose();s.pendingDraw=undefined}return true})()`)
 const pass=(ms:number)=>p.evaluate(`(()=>{for(let t=0;t<${ms};t+=33){s.pendingDraw={poll:()=>'pending',dispose(){}};tick(33)}s.pendingDraw=undefined})()`)
 const text=()=>p.evaluate(`document.querySelector('#ui').innerText.replace(/\\s+/g,' ').trim()`)
 const until=async(on:string)=>{for(let i=0;i<600&&await screen()!==on;i++){await p.waitForTimeout(100);await p.evaluate('tick(1)')}if(await screen()!==on)throw Error('Still on '+await screen())}
 if(o.after){
  await p.waitForFunction('!w.busy()');lap('the search is over')
  await p.evaluate(`document.querySelector('[data-act=c-ride]').click()`);await p.waitForFunction(`s.screen==='riding'&&s.run?.rec.c===s.course`)
  // The scripted rider sits on the horse of the career. He tries until the time is right.
  lap('ridden in '+await p.evaluate(`(async()=>{hold();const {Run}=await import('/web/run.ts'),{Rider,skills}=await import('/tools/riding/players.ts'),{coreOf}=await import(performance.getEntriesByType('resource').map(e=>e.name).find(u=>u.split('?')[0].endsWith('/web/riding-core.ts'))),{packAssists}=await import('/content/ride-events.ts');const {rec}=s.run,[lo,hi]=${JSON.stringify(range)};let off=0
   for(let k=0;k<90;k++){const fast=Math.min(2,(s.course.len/((lo+hi)/2)-5.78)/.95+off+(k%5-2)*.05),run=new Run(coreOf(rec.version),s.course,rec.horse,packAssists(skills.near.help),rec.fatigue,0,undefined,rec),r=new Rider(s.course,skills.near,k,fast);while(!run.finished&&run.s[0]<20000)run.step(r.ride(run.s))
    const t=run.s[26];if(run.s[29]===1&&!run.s[27]&&t>lo&&t<hi){s.run=run;return t.toFixed(2)+' s, from '+lo.toFixed(2)+' to '+hi.toFixed(2)}if(run.s[29]===1&&!(k%5))off+=(t-(lo+hi)/2)/t*4}
   throw Error('Nobody rides that time')})()`))
  await until('away');await pass(2600);await draw('away');await p.screenshot({path:out+'finish.png'});lap('finish: '+await text())
  await pass(3200);await draw('away');await p.screenshot({path:out+'held.png'});lap('three seconds later: '+await text())
  if(o.unseen)await p.evaluate('w.seen()')
  await p.evaluate(`document.querySelector('[data-act=sheet]').click()`)
 }else{
  await p.waitForFunction('w.ready(s.disk.career)');lap('found: '+JSON.stringify(await p.evaluate('w.ready(s.disk.career)')))
  await p.waitForSelector('[data-act=watch-lead]');await p.screenshot({path:out+'page.png'})
  await p.evaluate('hold()');await p.evaluate(`document.querySelector('[data-act=watch-lead]').click()`)
 }
 if(!o.unseen){await until('watch');lap('the ring stands')}
 for(let i=0;i<24&&await draw('watch');i++){
  await p.screenshot({path:`${out}${String(i).padStart(2,'0')}.png`});lap('picture '+i+' at '+await p.evaluate(`(s.run.s[26]).toFixed(2)+' s, camera '+s.cam`)+', '+await text())
  await pass(every)
 }
 if(o.after){for(let i=0;i<300&&!['honour','results'].includes(await screen());i++){await p.waitForTimeout(100);await p.evaluate('tick(1)')};await p.waitForTimeout(500);await p.screenshot({path:out+'then.png'});lap('then: '+(await text() as string).slice(0,300))}
 lap('over, screen '+await p.evaluate('s.screen'))
}finally{await b.close()}
