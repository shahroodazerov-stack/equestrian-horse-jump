// Photograph what the habits of a horse look like: at the door, loose in the aisle and in the box at night.
//   flock /tmp/render.lock node tools/shoot/yard-habit.mjs OUT.png COLS "key=value:key=value" ...
// Keys stand in yard-habit.ts. strip=8:span=2.4 draws eight moments. LOW=1, W, H, FRAMES. Each picture is written as OUT-n.png as well.
import {chromium} from 'playwright'
import {writeFileSync} from 'node:fs'
const [out,cols,...views]=process.argv.slice(2),W=Number(process.env.W||800),H=Number(process.env.H||450)
const browser=await chromium.launch({env:{...process.env,SWIFTSHADER_THREADS:'4'},executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:W,height:H}});p.setDefaultTimeout(900000)
 p.on('pageerror',e=>console.log('PAGE',e.message));p.on('console',m=>{if(m.type()!=='debug'&&!/vite|GPU stall/.test(m.text()))console.log(m.type(),m.text().slice(0,1500))})
 await p.route('**/yard.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><body style="margin:0"><canvas></canvas>'}))
 await p.routeWebSocket(/./,()=>{})
 const began=Date.now();await p.goto((process.env.BASE||'http://127.0.0.1:5182/')+'yard.html')
 await p.evaluate(async([W,H,low])=>{const {open}=await import('/tools/shoot/yard-habit.ts');window.shoot=await open(W,H,low)},[W,H,process.env.LOW==='1']);console.log('open',Date.now()-began)
 const shots=[]
 for(const v of views){
  const f=Object.fromEntries(v.split(/:(?=[a-z_0-9]+=)/).map(q=>[q.slice(0,q.indexOf('=')),q.slice(q.indexOf('=')+1)])),{shots:s,...info}=await p.evaluate(a=>window.shoot(...a),[f,Number(f.strip??1),Number(f.span??2),Number(process.env.FRAMES||2)])
  for(const q of s){shots.push(q);writeFileSync(out.replace(/\.png$/,`-${shots.length}.png`),Buffer.from(q,'base64'))}console.log(v,JSON.stringify(info))
 }
 const n=Number(cols),sheet=await browser.newPage({viewport:{width:W*Math.min(n,shots.length),height:H*Math.ceil(shots.length/n)}})
 await sheet.setContent('<body style="margin:0;display:flex;flex-wrap:wrap">'+shots.map(s=>`<img style="display:block;width:${W}px;height:${H}px" src="data:image/png;base64,${s}">`).join(''));writeFileSync(out,await sheet.screenshot())
}finally{await browser.close()}
