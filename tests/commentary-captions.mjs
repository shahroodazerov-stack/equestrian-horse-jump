// The spoken line on real screens: it never lies over anything the rider needs,
// its letters stay readable, it keeps still for those who asked for that, and a
// screen reader gets few of the words. Needs a dev server, by default on 5182:
// npx vite --port 5182
// node tests/commentary-captions.mjs [folder for the pictures]
import {strict as assert} from 'node:assert'
import {chromium} from 'playwright'
const base=(process.env.BASE??'http://localhost:5182')+'/tests/show/captions.html?',out=process.argv[2]
const wide={width:1280,height:720},phone={width:390,height:844},side={width:844,height:390}
const jobs=[['wide',wide,'case=1'],['wide-rail',wide,'case=2&sound'],['wide-start',wide,'case=0&card&note'],['full-hd',{width:1920,height:1080},'case=3&sound'],['replay',wide,'case=3&bar'],['contrast',wide,'case=5&hc'],
 ['phone',phone,'case=3',1],['phone-start',phone,'case=1&card&note',1],['phone-side',side,'case=3',1],['phone-side-start',side,'case=1&card&note',1],['small-window',{width:800,height:600},'case=1']]
const browser=await chromium.launch({executablePath:process.env.CHROMIUM??'/opt/pw-browsers/chromium',args:['--no-sandbox']})
await Promise.all(jobs.map(async([name,viewport,q,touch])=>{
 const context=await browser.newContext({viewport,...(touch?{hasTouch:true,isMobile:true,deviceScaleFactor:2}:{})}),page=await context.newPage(),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(base+q);await page.waitForFunction(()=>document.body.dataset.ready==='1');await page.waitForTimeout(600)
 if(out)await page.screenshot({path:`${out}/captions-${name}.png`})
 const r=await page.evaluate(()=>{
  const at=s=>{const e=document.querySelector(s);if(!e?.getClientRects().length)return;const b=e.getBoundingClientRect();return b.width&&b.height?b:undefined},a=at('#spoken'),over=[]
  for(const s of ['#cue','#bar','#rating','#radar','.strap','#note','#card','#caption','.touch>div:nth-child(1)','.touch>div:nth-child(2)','.touch>div:nth-child(3)','.ride-ui']){const b=at(s);if(b&&a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom)over.push(s)}
  return {a:{left:a.left,top:a.top,right:a.right,bottom:a.bottom},over,size:parseFloat(getComputedStyle(document.querySelector('#spoken p')).fontSize)}
 })
 assert.deepEqual(errors,[],name);assert.deepEqual(r.over,[],`${name}: the words lie over ${r.over}`)
 assert.ok(r.size>=15,`${name}: letters of ${r.size} px`);assert.ok(r.a.left>=0&&r.a.top>=0&&r.a.right<=viewport.width&&r.a.bottom<=viewport.height,name)
 await context.close()
}))
{
 const context=await browser.newContext({viewport:wide,reducedMotion:'reduce'}),page=await context.newPage()
 await page.goto(base+'case=1');await page.waitForFunction(()=>document.body.dataset.ready==='1')
 assert.equal(await page.evaluate(()=>getComputedStyle(document.querySelector('#spoken p')).animationName),'none')
 // Forty lines in a minute and a half: a screen reader gets the news only.
 const told=await page.evaluate(()=>{
  const c=new window.Captions({caller:'A',expert:'B'}),hud=document.createElement('div');document.body.append(hud);c.attach(hud)
  const live=[...document.querySelectorAll('[aria-live]')].at(-1),said=[];let list=[],news=0
  for(let i=0;i<40;i++)list.push({id:'q'+i,voice:i%3?'caller':'expert',text:'Line '+i,at:i*270,until:i*270+200,group:i%4?'run':'rail',on:'clear',gate:1})
  for(let t=0;t<40*270;t+=2){c.step(list,t,t/120);if(live.textContent&&live.textContent!==said.at(-1))said.push(live.textContent)}
  news=said.filter(s=>Number(s.slice(5))%4===0).length;c.dispose();return {n:said.length,news,hidden:document.querySelector('#spoken').getAttribute('aria-hidden')}
 })
 assert.ok(told.n>0&&told.n<=10&&told.news===told.n,`A screen reader hears ${told.n} of 40`);assert.equal(told.hidden,'true')
}
await browser.close();console.log('captions ok,',jobs.length,'screens')
