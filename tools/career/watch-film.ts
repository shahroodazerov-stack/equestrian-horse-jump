// Photographs the round of somebody else in the running game, picture by picture on a
// clock that stands between two of them.
//   npx vite --port 5197 &
//   flock /tmp/render.lock npx tsx tools/career/watch-film.ts OUT-PREFIX [level=2] [stage=1] [kind=grandprix] [nth=0] [every=1.5] [page=1]
// W, H, Q (quality 0 to 3), BASE. `every` is the time between two pictures in seconds.
import {chromium} from 'playwright'
import * as K from '../../web/career'
import {play} from './play'

const [out,...rest]=process.argv.slice(2),o=Object.fromEntries(rest.map(a=>a.split('=') as [string,string])),W=+(process.env.W??640),H=+(process.env.H??360)
// A career that stands at the gate, and somebody has set the time.
let saved='',seen=0;const nth=+(o.nth??0)
for(const [level,seed] of [['strong',7],['fair',4]] as const)if(!saved)play({level,seed,seasons:4,on:{gate(at,t){
 const y=at.career.state!;if(saved||t.show.level<+(o.level??2)||o.kind&&t.cls.kind!==o.kind||o.place&&t.show.place!==o.place||t.stage!==+(o.stage??1)||!K.chase(y,t.cls,y.visit!.live!,t.stage))return
 if(seen++<nth)return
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
 await p.goto((process.env.BASE||'http://127.0.0.1:5197/')+'?graphics=gl');await p.waitForSelector('.home');lap('the game is open')
 await p.evaluate(`(async()=>{const own=f=>performance.getEntriesByType('resource').map(e=>e.name).find(u=>u.split('?')[0].endsWith(f))??f;window.s=(await import(own('/web/app/state.ts'))).app;window.w=await import(own('/web/career/watch/watch.ts'));window.fv=(await import(own('/web/present.ts'))).firstView;s.disk.career=${saved};const n=document.createElement('button');n.dataset.act='career';document.querySelector('.home nav').append(n);n.click()})()`)
 await p.waitForSelector('[data-act=c-ride]');lap('the page before the start')
 const button=o.page?'[data-act=watch-lead]':''
 await p.evaluate(`window.t1=performance.now();if(!${!!button})w.prepare(s.disk.career)`)
 await p.waitForFunction('w.ready(s.disk.career)');lap('found: '+JSON.stringify(await p.evaluate('w.ready(s.disk.career)'))+' after '+Math.round(await p.evaluate('performance.now()-t1') as number)+' ms')
 if(button){await p.waitForSelector(button);await p.screenshot({path:out+'page.png'})}
 await p.evaluate('hold()')
 if(button)await p.evaluate(`document.querySelector('${button}').click()`);else await p.evaluate('window.over=false;void w.play(s.disk.career,()=>{window.over=true;s.screen="over"})')
 for(let i=0;i<600&&!await p.evaluate('s.screen==="watch"');i++){await p.waitForTimeout(100);await p.evaluate('tick(1)')}
 lap('the ring stands');const every=+(o.every??1.5)*1000
 for(let i=0;i<24;i++){
  // Nobody looks while time passes, so nothing is drawn until a picture is asked for.
  const on=await p.evaluate(`(async()=>{for(let i=0;i<3;i++){if(s.screen!=='watch')return false;s.lastView=1e-9;tick(i?1:16);const v=fv(s.view.r);while(v.poll()==='pending')await new Promise(d=>setTimeout(d,20));v.dispose();s.pendingDraw=undefined}return true})()`)
  if(!on)break
  await p.screenshot({path:`${out}${String(i).padStart(2,'0')}.png`});lap('picture '+i+' at '+await p.evaluate(`((s.run.s[26]).toFixed(2)+' s, camera '+s.cam+', '+document.querySelector('#ui').innerText.replace(/\\s+/g,' ').trim())`))
  await p.evaluate(`(()=>{for(let t=0;t<${every};t+=33){s.pendingDraw={poll:()=>'pending',dispose(){}};tick(33)}s.pendingDraw=undefined})()`)
 }
 lap('over, screen '+await p.evaluate('s.screen'))
}finally{await b.close()}
