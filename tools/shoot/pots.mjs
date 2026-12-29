// Photograph what stands in pots at the fences, in seconds.
// node tools/shoot/pots.mjs OUT.png COLS "site:metres[:roles][:key=value]..." ...
// Roles are joined by a plus (tall+bush+ball); without any, all of them stand in a row.
// Keys: up, aim (heights), fov, gap, load (which of the site's own loads), back=1 (against the sun), step=0…2.
// W, H, FRAMES and LOW as in shoot.mjs.
import {chromium} from 'playwright'
import {writeFileSync} from 'node:fs'
const [out,cols,...views]=process.argv.slice(2),W=Number(process.env.W||960),H=Number(process.env.H||540)
const browser=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:W,height:H}});p.setDefaultTimeout(600000)
 p.on('pageerror',e=>console.log('PAGE',e.message));p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/GPU stall/.test(m.text()))console.log(m.type(),m.text().slice(0,1800))})
 await p.route('**/pots.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><body style="margin:0"><canvas></canvas>'}))
 await p.routeWebSocket(/./,()=>{})
 await p.goto((process.env.BASE||'http://127.0.0.1:5173/')+'pots.html')
 await p.evaluate(async([W,H,low,frames])=>{const {open}=await import('/tools/shoot/pots-page.ts');window.shoot=await open(W,H,low,frames)},[W,H,process.env.LOW==='1',Number(process.env.FRAMES||1)])
 const shots=[]
 for(const v of views){
  const [site,far,...rest]=v.split(':'),o={site:+site,far:+far,roles:[],up:2.4,aim:.6,fov:30,gap:1.25,load:0,back:0,step:-1}
  for(const q of rest)if(q.includes('=')){const [k,x]=q.split('=');o[k]=+x}else o.roles=q.split('+')
  const {png,...info}=await p.evaluate(a=>window.shoot(a),o);shots.push(png);console.log(v,JSON.stringify(info))
 }
 const n=Math.min(Number(cols),shots.length),s=await browser.newPage({viewport:{width:W*n,height:H*Math.ceil(shots.length/n)}})
 await s.setContent('<body style="margin:0;display:flex;flex-wrap:wrap">'+shots.map(x=>`<img style="display:block;width:${W}px;height:${H}px" src="data:image/png;base64,${x}">`).join(''));writeFileSync(out,await s.screenshot())
}finally{await browser.close()}
