// Photographs a jump-off at home in the running game: a scripted rider rides your round, and
// the guest is in the ring beside you. As in watch-film.ts the clock stands between two
// pictures.
//   npx vite --port 5197 &
//   flock /tmp/render.lock npx tsx tools/career/home-film.ts OUT-PREFIX [seed=5] [who=near] [fast=.4] [every=2] [from=4] [line=1]
// line=1 takes the line of the next show, which is ridden alone. save=FILE takes a career
// that stands on the page of the week. off=1,3,8 takes the guest who gets off after it, at these
// seconds, and `every=99` leaves the ride out, hc=1 with high contrast. W, H, Q (quality 0 to 3), BASE.
import {readFileSync} from 'node:fs'
import {chromium} from 'playwright'
import {propose} from '../../web/career/plan'
import {asked,lineOf,span,weeksOf} from '../../web/career/home/weeks'
import {remember} from '../../web/career/notice'
import {stamp} from '../../web/rivals'
import {play} from './play'

const [out,...rest]=process.argv.slice(2),o=Object.fromEntries(rest.map(a=>a.split('=') as [string,string])),W=+(process.env.W??960),H=+(process.env.H??540)
let saved=o.save?readFileSync(o.save,'utf8'):''
// The first Monday on which it is the turn of the guest, or of the line.
if(!saved)play({level:'fair',seed:+(o.seed??5),seasons:1,on:{week(_,{career:c,memory:m}){
 const y=c.state!;if(saved||y.review||y.past?.season!==c.season)return
 const p=y.plan?.season===c.season?y.plan:y.plan=propose(c,m),s=span(c,p);if(!s||s.stop.week<=y.week)return
 const a=asked(c,m,p);if(o.line?!!a||!lineOf(c,p):!a)return
 if(a)remember(m,c,[a]);const next=weeksOf(c,m,p,false)?.next;if(next?.k!==(o.line?'line':'guest')||next.week!==y.week)return
 // The trainer has had their turn.
 for(const h of y.horses)h.drill={k:'line',at:stamp(c.season,y.week)}
 saved=JSON.stringify({...c,state:{...y,memory:m}});console.log('season',c.season,'week',y.week)
}}})
if(!saved)throw Error('No such week')
const b=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader']})
try{
 const p=await (await b.newContext({viewport:{width:W,height:H}})).newPage();p.setDefaultTimeout(600000)
 p.on('pageerror',e=>{console.log('PAGE',e.stack?.slice(0,900));process.exitCode=1});p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/GPU stall|vite|program not valid|parallel_shader|AudioContext/.test(m.text()))console.log(m.type(),m.text().slice(0,300))})
 await p.routeWebSocket(/./,()=>{})
 await p.addInitScript({content:`localStorage.setItem('last-stride-first','1');localStorage.setItem('athens-04',JSON.stringify({quality:${+(process.env.Q??3)}}));
  {const real=requestAnimationFrame.bind(window),clock=performance.now.bind(performance);let mine=0,held=false,queue=[];performance.now=()=>held?mine:clock();window.requestAnimationFrame=f=>{if(!held)return real(f);queue.push(f);return queue.length};window.hold=()=>{mine=clock();held=true};window.tick=ms=>{mine+=ms;const q=queue;queue=[];for(const f of q)f(mine)}}`})
 const t0=Date.now(),lap=(t:string)=>console.log(((Date.now()-t0)/1000).toFixed(1).padStart(6),t)
 await p.goto((process.env.BASE||'http://127.0.0.1:5197/')+'?graphics=gl');await p.waitForSelector('body:not(.coming) .home');lap('the game is open')
 await p.evaluate(`(async()=>{const own=window.own=f=>performance.getEntriesByType('resource').map(e=>e.name).find(u=>u.split('?')[0].endsWith(f))??f;window.s=(await import(own('/web/app/state.ts'))).app;window.fv=(await import(own('/web/present.ts'))).firstView;s.disk.career=${saved};const n=document.createElement('button');n.dataset.act='career';document.querySelector('.home nav').append(n);n.click()})()`)
 await p.waitForSelector('[data-act=c-home]');lap('the page of the week');await p.screenshot({path:out+'page.png'})
 // The clock stands from here on: a frame takes seconds without a graphics card, and the game
 // stops a ride when nothing was drawn for three.
 await p.evaluate(`hold();document.querySelector('[data-act=c-home]').click()`)
 for(let i=0;i<1500&&!await p.evaluate(`s.screen==='riding'&&s.run?.rec.c===s.course&&!s.presentation&&!document.getElementById('preparing')`);i++){await p.waitForTimeout(60);await p.evaluate('tick(1)')}
 if(o.off)await p.evaluate(`(async()=>{(await import(own('/web/career/home/turn.ts'))).trial.always=true;window.off=(await import('/web/career/home/dismount-page.ts')).trial;off.hold(true)})()`)
 lap('in the ring')
 // From here on nobody looks while time passes. The scripted rider holds the reins.
 await p.evaluate(`(async()=>{const {Rider,skills}=await import('/tools/riding/players.ts');const run=s.run,step=run.step.bind(run),r=new Rider(s.course,skills['${o.who??'near'}'],3,${+(o.fast??.4)});run.step=(_,hear)=>step(r.ride(run.s),hear)})()`)
 const draw=()=>p.evaluate(`(async()=>{for(let i=0;i<3;i++){s.lastView=1e-9;s.lastDisplay=performance.now();tick(i?1:16);const v=fv(s.view.r);while(v.poll()==='pending')await new Promise(d=>setTimeout(d,20));v.dispose();s.pendingDraw=undefined}})()`)
 const pass=(ms:number)=>p.evaluate(`(()=>{for(let t=0;t<${ms};t+=33){s.pendingDraw={poll:()=>'pending',dispose(){}};s.lastDisplay=performance.now();tick(33)}s.pendingDraw=undefined})()`)
 const every=+(o.every??2)*1000;await pass(+(o.from??4)*1000)
 lap(String(await p.evaluate('s.screen')))
 for(let i=0;i<30&&await p.evaluate('s.screen')==='riding';i++){
  await draw();await p.screenshot({path:`${out}${String(i).padStart(2,'0')}.png`});lap('picture '+i+' at '+await p.evaluate(`(s.run.s[0]/120).toFixed(1)+' s, clock '+s.run.s[26].toFixed(2)`)+', '+String(await p.evaluate(`document.querySelector('#ui').innerText.replace(/\\s+/g,' ').trim()`)).slice(0,160));await pass(every)
 }
 for(let i=0;i<300&&!['results','guest'].includes(String(await p.evaluate('s.screen')));i++){await p.waitForTimeout(50);await pass(200)}
 const card=()=>p.evaluate('JSON.stringify({...s.view.r.info.memory,programs:s.view.r.info.programs?.length})')
 if(o.off&&await p.evaluate('s.screen')==='guest'){
  lap('on the card before '+await card())
  for(let i=0;i<600&&!await p.evaluate('off.state?.seen');i++){await p.waitForTimeout(50);await p.evaluate('s.pendingDraw=undefined;tick(1)')}
  if(o.hc)await p.evaluate(`document.body.classList.add('hc')`)
  for(const t of o.off.split(',')){await p.evaluate(`(async()=>{s.view.resize(1);off.to(${+t});const v=fv(s.view.r);while(v.poll()==='pending')await new Promise(d=>setTimeout(d,20));v.dispose()})()`);await p.waitForTimeout(400);await p.screenshot({path:`${out}off${t}.png`});lap('off '+t+' '+JSON.stringify(await p.evaluate('off.state')).slice(0,300))}
  await p.evaluate(`s.lastView=0;tick(600);document.querySelector('[data-act=stays-on]').click()`);await p.waitForTimeout(200);for(let i=0;i<6;i++){await p.evaluate('s.pendingDraw=undefined;tick(16)');await p.waitForTimeout(300)}
  lap('on the card after '+await card())
 }
 await p.waitForTimeout(500);await p.screenshot({path:out+'then.png'});lap('then: '+String(await p.evaluate(`document.querySelector('#ui').innerText.replace(/\\s+/g,' ').trim()`)).slice(0,400))
}finally{await b.close()}
