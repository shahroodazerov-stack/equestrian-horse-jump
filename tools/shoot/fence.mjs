// Photograph one fence of a place alone, in seconds.
// node tools/shoot/fence.mjs OUT.png COLS "site:metres[:key=value]..." ...
// Keys: look (which of the shed's own fences), wide, high, deep (0 is an upright), turn (degrees), up, aim (heights), fov, back=1 (against the sun).
// W, H, FRAMES and LOW as in shoot.mjs.
import {chromium} from 'playwright'
import {writeFileSync} from 'node:fs'
const [out,cols,...views]=process.argv.slice(2),W=Number(process.env.W||960),H=Number(process.env.H||540)
const browser=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:W,height:H}});p.setDefaultTimeout(600000)
 p.on('pageerror',e=>console.log('PAGE',e.message));p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/GPU stall/.test(m.text()))console.log(m.type(),m.text().slice(0,1800))})
 await p.route('**/fence.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><body style="margin:0"><canvas></canvas>'}))
 await p.routeWebSocket(/./,()=>{})
 await p.goto((process.env.BASE||'http://127.0.0.1:5173/')+'fence.html')
 await p.evaluate(async([W,H,low,frames])=>{const {open}=await import('/tools/shoot/fence-page.ts');window.shoot=await open(W,H,low,frames)},[W,H,process.env.LOW==='1',Number(process.env.FRAMES||1)])
 const shots=[]
 for(const v of views){
  const [site,far,...rest]=v.split(':'),o={site:+site,far:+far,up:1.7,aim:.8,fov:38,look:0,wide:3.4,high:1.5,deep:1.2,turn:20,back:0}
  for(const q of rest){const [k,x]=q.split('=');o[k]=+x}
  const {png,...info}=await p.evaluate(a=>window.shoot(a),o);shots.push(png);console.log(v,JSON.stringify(info))
 }
 const n=Math.min(Number(cols),shots.length),s=await browser.newPage({viewport:{width:W*n,height:H*Math.ceil(shots.length/n)}})
 await s.setContent('<body style="margin:0;display:flex;flex-wrap:wrap">'+shots.map(x=>`<img style="display:block;width:${W}px;height:${H}px" src="data:image/png;base64,${x}">`).join(''));writeFileSync(out,await s.screenshot())
}finally{await browser.close()}
