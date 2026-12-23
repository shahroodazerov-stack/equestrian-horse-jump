// A contact sheet of a replay in the real game: one paper round, its pictures
// at the ticks asked for, with the lines and the words over them.
//   npx tsx tests/show/replay-sheet.ts OUT.jpg fence|round SITE COURSE SEED NUMBER [tick,tick,…]
// fence is the decisive one of that round, round the cut of the whole ride.
// It serves the files itself, as they are now. Take the lock for pictures:
//   flock /tmp/render.lock npx tsx tests/show/replay-sheet.ts …
// W and H are the size of the window, SMALL the part of it that is kept (.5), COLS the pictures in a row, RICH=1 the
// best quality, PHONE=1 a touch screen. ONE=dir keeps every picture. RIDE=file.json
// shows a stored ride in place of a paper one.
import {chromium} from 'playwright'
import {execFileSync} from 'node:child_process'
import {mkdirSync,mkdtempSync,readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {analysis,cuts} from '../../web/director'
import {decisive} from '../../web/show/replay/decisive'
import {Stock} from '../../web/show/replay/stock'
import {serve} from '../../tools/shoot/host.mjs'
import {again,describe,klass} from './rides'
const [out='sheet.jpg',what='fence',site='0',course='0',seed='3',n='0',list='']=process.argv.slice(2)
const env=process.env,W=+(env.W||1280),H=+(env.H||720),SMALL=+(env.SMALL||.5)
const ride=env.RIDE?JSON.parse(readFileSync(env.RIDE,'utf8')):klass(+site,+course,+n+1,+seed)[+n],film=new Stock(again(ride) as never),d=decisive(film,ride.result.status===1)!
ride.id='sheet'
const cut=what==='fence'?analysis(film,d):cuts(film),e=d.study.effort,h=d.study.hoof?.tick??e.lift+55
const ticks=list?list.split(',').map(Number):what==='fence'
 ?[d.from+(d.kind==='turn'?200:50),e.lift-56,e.lift-20,e.lift,e.lift+22,h-13,h-5,h,h+6,h+20,e.down-9,e.down+34]
 :cut.map((c,i)=>Math.round(c.from+((cut[i+1]?.from??film.ticks)-c.from)*.6))
console.log(describe(ride),'|',d.head,'|',d.say.map(q=>q.text).join(' '))
console.log(cut.map(c=>c.from+' '+c.shot?.name).join(', '))
const b=await chromium.launch({executablePath:env.CHROME||'/opt/pw-browsers/chromium',env:{...env,SWIFTSHADER_THREADS:'4',SWIFTSHADER_SUSTAINED_THREADS:'4'},args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
const p=await(await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:SMALL,...(env.PHONE?{hasTouch:true,isMobile:true}:{})})).newPage()
p.setDefaultTimeout(280000);p.on('pageerror',q=>console.log('ERROR',q.message));p.on('console',m=>{if(m.type()==='error')console.log('ERROR',m.text().slice(0,300))})
await p.addInitScript('window.__name=f=>f') // tsx names its functions
// The clock stands, and a picture is drawn when it is asked for.
await p.addInitScript(()=>{
 let t=1000,calls:FrameRequestCallback[]=[];performance.now=()=>t;window.requestAnimationFrame=f=>calls.push(f)
 const frame=(ms=20)=>{t+=ms;const now=calls;calls=[];for(const f of now)f(t)}
 Object.assign(window,{frame,pump:setInterval(()=>frame(),40)})
})
const {vite,base}=await serve((m:string)=>console.log(m),5195)
await p.goto(base)
await p.waitForSelector('.home,[data-act=reload]')
if(!await p.locator('.home').count())throw Error(await p.locator('#stage').innerText())
const dir=env.ONE||mkdtempSync('/tmp/replay-');mkdirSync(dir,{recursive:true})
const began=Date.now()
await p.evaluate(async([ride,what,rich]:any)=>{
 const mod=(s:string)=>import(/* @vite-ignore */s),[{app},{replay},film]=await Promise.all(['/web/app/state.ts','/web/app/ride/replay.ts','/web/show/replay/film.ts'].map(mod))
 app.cfg.quality=rich?3:app.cfg.quality;Object.assign(window,{app,seek:(await mod('/web/app/ride/replay.ts')).seek})
 const frame=(window as any).frame;clearInterval((window as any).pump)
 let done=false;void replay(ride,what==='fence'?1:0).then(()=>done=true)
 for(let i=0;i<4000&&!(done&&app.screen==='replay');i++){frame();await new Promise(r=>setTimeout(r,50))}
 if(what==='fence')film.fence(undefined,true)
 app.play=false
},[ride,what,env.RICH==='1'] as any)
await p.addStyleTag({content:'.ride-ui{opacity:0!important}'}) // the bar is asleep, as it is after a while
const files:string[]=[]
for(const [i,t] of ticks.entries()){
 await p.evaluate(async t=>{
  const w=window as any
  w.seek(t)
  // As in a replay that has run for a while: the bar is asleep.
  w.app.play=true;w.app.bottomInset=0;w.app.seekSpeed=1e-9
  for(let i=0;i<(w.many||1);i++){w.app.lastView=0;w.app.pendingDraw=undefined;w.frame()}
 },t)
 const f=join(dir,String(i).padStart(2,'0')+'.png');await p.screenshot({path:f,animations:'disabled'});files.push(f)
 console.log(t,((Date.now()-began)/1000).toFixed(0)+' s')
}
await b.close();await vite.close()
writeFileSync(join(dir,'sheet.py'),`import sys
from PIL import Image,ImageDraw
f=sys.argv[4:];c=int(sys.argv[2]);t=sys.argv[3].split(',');i=[Image.open(x).convert('RGB') for x in f];w,h=i[0].size
s=Image.new('RGB',(c*(w+6)-6,-(-len(i)//c)*(h+6)-6),'white')
for k,m in enumerate(i):
 ImageDraw.Draw(m).text((w-48,4),t[k],fill='white',stroke_width=2,stroke_fill='black');s.paste(m,(k%c*(w+6),k//c*(h+6)))
s.save(sys.argv[1],quality=86)`)
execFileSync('python3',[join(dir,'sheet.py'),out,env.COLS||'3',ticks.join(','),...files])
console.log(out)
