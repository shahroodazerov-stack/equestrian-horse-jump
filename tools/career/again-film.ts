// The horse that was sold, seen in the running game: the page before the start, the list, its round,
// and the page after a round of your own.
//   npx vite --port 5197 &
//   npx tsx tools/career/again-film.ts OUT-PREFIX [seed=7] [every=9] [after=1]
// With after=1 its round is left out. Without a graphics card a second of it takes a minute, so it is
// looked at in three places, at a third, half and nine tenths of the way.
import {chromium} from 'playwright'
import {ridden} from '../../web/career/again/rules'
import * as K from '../../web/career'
import {play} from './play'
const [out,...rest]=process.argv.slice(2),o=Object.fromEntries(rest.map(a=>a.split('=') as [string,string]));let saved='',then=''
play({level:'fair',seed:+(o.seed??7),seasons:3,on:{plan(_,at){const y=at.career.state!,h=[...y.horses].filter(h=>!h.owner&&!h.call&&!h.lent).sort((a,b)=>K.valueOf(b)-K.valueOf(a))[at.career.season%2];if(h&&y.week>9&&!y.visit)K.sell(at.career,h.id)},
 gate(at,t){const y=at.career.state!,l=y.visit!.live!,rows=K.order(y,t.cls,l,t.stage),i=rows.findIndex(q=>!q.id),g=rows.slice(0,i).map(q=>ridden(y,q.id,q.h)&&!q.r[0][2]?ridden(y,q.id,q.h):undefined).find(Boolean)
  if(saved||!g||t.stage||t.cls.stages>1||g.away.met||g.name===t.horse.name)return
  saved=JSON.stringify(at.career);then=`${t.show.place}, ${t.cls.name}: ${g.name} under rider ${g.away.to}, ${JSON.stringify(g.away.coat)}, shape ${g.look}, habits ${JSON.stringify(g.hand)}`}}})
if(!saved)throw Error('It has not come back');console.log(then)
const b=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader']})
try{
 const p=await (await b.newContext({viewport:{width:+(process.env.W??960),height:+(process.env.H??540)}})).newPage();p.setDefaultTimeout(150000)
 p.on('pageerror',e=>console.log('PAGE',e.stack?.slice(0,600)));p.on('console',m=>{if(m.type()==='error')console.log('error',m.text().slice(0,200))});await p.routeWebSocket(/./,()=>{})
 await p.addInitScript(`localStorage.setItem('last-stride-first','1');localStorage.setItem('athens-04',JSON.stringify({quality:${+(process.env.Q??2)}}))`)
 const text=()=>p.evaluate(`document.querySelector('#ui').innerText.replace(/\\s+/g,' ').trim()`),shot=async(n:string)=>{await p.screenshot({path:`${out}${n}.png`});console.log(n+':',(await text() as string).slice(0,700))}
 await p.goto((process.env.BASE||'http://127.0.0.1:5197/')+'?graphics=gl');await p.waitForSelector('body:not(.coming) .home')
 await p.evaluate(`(async()=>{const own=f=>performance.getEntriesByType('resource').map(e=>e.name).find(u=>u.split('?')[0].endsWith(f))??f;window.s=(await import(own('/web/app/state.ts'))).app;window.w=await import(own('/web/career/watch/watch.ts'));s.disk.career=${saved};const n=document.createElement('button');n.dataset.act='career';document.querySelector('#ui').append(n);n.click()})()`)
 await p.waitForSelector('[data-act=before-ride]',{state:'attached'});await p.waitForTimeout(4000);await p.waitForFunction('!w.busy()');await p.waitForTimeout(1500);await shot('before')
 if(!o.after){
  await p.waitForSelector('[data-act=watch-old]',{state:'attached',timeout:30000});await p.evaluate(`document.querySelector('[data-act=watch-old]').click()`)
  await p.waitForFunction(`s.screen==='watch'`);await p.waitForTimeout(6000);for(const [i,u] of [.33,.5,.9].entries()){await p.evaluate(`s.run.seek(Math.round(s.run.rec.events.filter(e=>e.type===3).reduce((a,e)=>Math.abs(e.tick-s.run.rec.ticks*${u})<Math.abs(a-s.run.rec.ticks*${u})?e.tick:a,0))+20)`);await p.waitForTimeout(+(o.every??9)*1000);await shot('film'+i)}
  if(o.film)process.exit()
  await p.keyboard.press('Enter')
 }
 await p.waitForSelector('[data-act=before-ride]',{state:'attached'});await p.waitForTimeout(1500);await p.evaluate(`document.querySelector('[data-act=before-list]').click()`);await p.waitForTimeout(2500);await shot('list');await p.keyboard.press('Escape');await p.waitForSelector('[data-act=before-ride]',{state:'attached'});await p.waitForTimeout(1500);await p.evaluate(`document.querySelector('[data-act=before-ride]').click()`);await p.waitForFunction(`s.screen==='riding'&&s.run?.rec.c===s.course`)
 await p.evaluate(`(async()=>{const {Run}=await import('/web/run.ts'),{Rider,skills}=await import('/tools/riding/players.ts'),{coreOf}=await import(performance.getEntriesByType('resource').map(e=>e.name).find(u=>u.split('?')[0].endsWith('/web/riding-core.ts'))),{packAssists}=await import('/content/ride-events.ts'),{rec}=s.run,run=new Run(coreOf(rec.version),s.course,rec.horse,packAssists(skills.near.help),rec.fatigue,0,undefined,rec),r=new Rider(s.course,skills.near,3,0);while(!run.finished&&run.s[0]<20000)run.step(r.ride(run.s));s.run=run})()`)
 await p.waitForFunction(`document.querySelector('[data-act=sheet]')`);await p.evaluate(`document.querySelector('[data-act=sheet]').click()`)
 for(let i=0;i<100&&!['honour','results'].includes(await p.evaluate('s.screen') as string);i++){await p.waitForTimeout(400);if(await p.evaluate(`s.screen==='watch'`))await p.keyboard.press('Enter')}
 await p.waitForTimeout(3000);await shot('after')
}finally{await b.close()}
