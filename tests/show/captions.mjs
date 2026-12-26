// The spoken line on real screens: it never lies over anything the rider needs,
// its letters stay readable, it keeps still for those who asked for that, and a
// screen reader gets few of the words. Needs a dev server, by default on 5182:
// npx vite --port 5182
// node tests/show/captions.mjs [folder for the pictures]
import {strict as assert} from 'node:assert'
import {chromium} from 'playwright'
const base=(process.env.BASE??'http://localhost:5182')+'/tests/show/captions.html?',out=process.argv[2]
const wide={width:1280,height:720},phone={width:390,height:844},side={width:844,height:390}
const jobs=[['wide',wide,'case=1'],['wide-rail',wide,'case=2&sound'],['wide-start',wide,'case=0&card&note'],['full-hd',{width:1920,height:1080},'case=3&sound'],['replay',wide,'case=3&bar'],['contrast',wide,'case=5&hc'],
 ['phone',phone,'case=3',1],['phone-start',phone,'case=1&card&note',1],['phone-side',side,'case=3',1],['phone-side-start',side,'case=1&card&note',1],['small-window',{width:800,height:600},'case=1&note&beat'],
 // What the critic saw in Paris: the name of a double under the number of strides, and two rows of advice on the helmet.
 ...[[960,540],[1280,720],[1920,1080]].flatMap(([width,height])=>[
  ['double-'+width,{width,height},'case=1&call&fence=Wide fence, double&note=<kbd>Space</kbd>Gipping hesitates. Squeeze.'],
  ['double-de-'+width,{width,height},'case=1&call&fence=Hochweitsprung, zweifach&note=Mach die letzten sechs Galoppsprünge länger, oder einen mehr.']]),
 ['wide-beat',wide,'case=1&beat&note=Space once in each stride is fast. Leave one out to steady her. Thalia keeps to the line until you steer.'],['full-hd-beat',{width:1920,height:1080},'case=3&beat&note'],['phone-beat',phone,'case=1&beat&note',1],['phone-side-beat',side,'case=1&beat&note',1]]
const browser=await chromium.launch({executablePath:process.env.CHROMIUM??'/opt/pw-browsers/chromium',args:['--no-sandbox']})
// One after the other: fourteen pages at once are slower than that on a busy machine.
for(const [name,viewport,q,touch] of jobs){
 const context=await browser.newContext({viewport,...(touch?{hasTouch:true,isMobile:true,deviceScaleFactor:2}:{})}),page=await context.newPage(),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(base+q);await page.waitForFunction(()=>document.body.dataset.ready==='1');await page.waitForTimeout(600)
 if(out)await page.screenshot({path:`${out}/captions-${name}.png`})
 const r=await page.evaluate(()=>{
  const at=s=>{const e=document.querySelector(s);if(!e?.getClientRects().length)return;const b=e.getBoundingClientRect();return b.width&&b.height?b:undefined},a=at('#spoken'),over=[]
  for(const s of ['#cue','#bar','#rating','#radar','.strap .me','.strap .who','.strap .above','#nextup','#note','#card','#caption','.touch>div:nth-child(1)','.touch>div:nth-child(2)','.touch>div:nth-child(3)','.ride-ui']){const b=at(s);if(b&&a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom)over.push(s)}
  // What is said to the rider lies on nothing else and, on a screen with room, not on the horse in the middle
  // of it: it stands in the upper third, over the fence.
  const own=[];for(const s of ['#note','#beat','#cue','#nextup'])for(const t of ['.strap .me','.strap .who','.strap .above','#nextup','#cue','#radar','#note','#beat','.touch>div:nth-child(1)','.touch>div:nth-child(2)','.touch>div:nth-child(3)']){const b=at(s),c=s!==t&&at(t);if(b&&c&&c.left<b.right&&b.left<c.right&&c.top<b.bottom&&b.top<c.bottom)own.push(s+' on '+t)}
  if(innerWidth>1100&&!document.querySelector('.ride-ui'))for(const s of ['#note','#beat']){const b=at(s);if(b&&b.bottom>innerHeight*.32)own.push(s+' on the horse')}
  const words=[...document.querySelectorAll('#nextup .what>*')].map(e=>{const q=document.createRange();q.selectNodeContents(e);return q.getBoundingClientRect().right}),far=at('#nextup .far');if(far&&Math.max(...words)>far.left)own.push('#nextup .what under .far')
  const note=at('#note');if(note&&innerWidth>innerHeight*1.2){const e=document.querySelector('#note'),row=parseFloat(getComputedStyle(e).lineHeight);if(e.classList.contains('call')&&e.clientHeight>row*2)own.push('#note in two rows')}
  return {own,a:{left:a.left,top:a.top,right:a.right,bottom:a.bottom},over,size:parseFloat(getComputedStyle(document.querySelector('#spoken p')).fontSize)}
 })
 assert.deepEqual(errors,[],name);assert.deepEqual(r.over,[],`${name}: the words lie over ${r.over}`);assert.deepEqual(r.own,[],name)
 assert.ok(r.size>=15,`${name}: letters of ${r.size} px`);assert.ok(r.a.left>=0&&r.a.top>=0&&r.a.right<=viewport.width&&r.a.bottom<=viewport.height,name)
 await context.close()
}
{
 const context=await browser.newContext({viewport:wide,reducedMotion:'reduce'}),page=await context.newPage()
 await page.goto(base+'case=1');await page.waitForFunction(()=>document.body.dataset.ready==='1')
 assert.equal(await page.evaluate(()=>getComputedStyle(document.querySelector('#spoken')).animationName),'none')
 // Forty lines in a minute and a half: a screen reader gets the news only.
 const told=await page.evaluate(()=>{
  const c=new window.Captions({caller:'A',expert:'B'}),hud=document.createElement('div');document.body.append(hud);c.attach(hud)
  const live=[...document.querySelectorAll('[aria-live]')].at(-1),said=[];let list=[],news=0
  for(let i=0;i<40;i++)list.push({id:'q'+i,voice:i%3?'caller':'expert',text:'Line '+i,at:i*270,until:i*270+200,group:i%4?'run':'rail',on:'clear',gate:1})
  for(let t=0;t<40*270;t+=2){c.step(list,t,()=>false,t/120);if(live.textContent&&live.textContent!==said.at(-1))said.push(live.textContent)}
  news=said.filter(s=>Number(s.slice(5))%4===0).length;c.dispose();return {n:said.length,news,hidden:document.querySelector('#spoken').getAttribute('aria-hidden')}
 })
 assert.ok(told.n>0&&told.n<=10&&told.news===told.n,`A screen reader hears ${told.n} of 40`);assert.equal(told.hidden,'true')
}
await browser.close();console.log('captions ok,',jobs.length,'screens')
