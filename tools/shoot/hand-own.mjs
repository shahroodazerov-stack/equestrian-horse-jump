// Photograph your own bare hand.
//   flock /tmp/render.lock node tools/shoot/hand-own.mjs OUT.png COLS "key=value:key=value" ...
// Keys stand in hand-own.ts. BARN=1 is the real stage with the real horse, without it a bare lamp in two seconds a picture.
// STRIP=1 makes eight pictures of each view on the way from before= to shape=. W, H, FRAMES. Each picture is written as OUT-n.png as well.
import {chromium} from 'playwright'
import {writeFileSync} from 'node:fs'
const [out,cols,...asked]=process.argv.slice(2),strip=[0,.08,.15,.22,.30,.39,.50,.9],views=process.env.STRIP==='1'?asked.flatMap(v=>strip.map(t=>v+':t='+t)):asked,W=Number(process.env.W||960),H=Number(process.env.H||540)
const browser=await chromium.launch({env:{...process.env,SWIFTSHADER_THREADS:'4'},executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:W,height:H}});p.setDefaultTimeout(600000)
 p.on('pageerror',e=>console.log('PAGE',e.message));p.on('console',m=>{if(m.type()!=='debug'&&!/vite|GPU stall/.test(m.text()))console.log(m.type(),m.text().slice(0,1500))})
 await p.route('**/yard.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><body style="margin:0"><canvas></canvas>'}))
 await p.routeWebSocket(/./,()=>{})
 const began=Date.now();await p.goto((process.env.BASE||'http://127.0.0.1:5182/')+'yard.html')
 await p.evaluate(async([W,H,barn])=>{const m=await import('/tools/shoot/hand-own.ts');window.shoot=await(barn?m.barn:m.bench)(W,H)},[W,H,process.env.BARN==='1']);console.log('open',Date.now()-began)
 const shots=[]
 for(const v of views){
  const f=Object.fromEntries(v.split(':').map(q=>[q.slice(0,q.indexOf('=')),q.slice(q.indexOf('=')+1)])),{shot,...info}=await p.evaluate(a=>window.shoot(...a),[f,Number(process.env.FRAMES||2)])
  shots.push(shot);writeFileSync(out.replace(/\.png$/,`-${shots.length}.png`),Buffer.from(shot,'base64'));console.log(v,JSON.stringify(info))
 }
 const n=Number(cols),sheet=await browser.newPage({viewport:{width:W*Math.min(n,shots.length),height:H*Math.ceil(shots.length/n)}})
 await sheet.setContent('<body style="margin:0;display:flex;flex-wrap:wrap">'+shots.map(s=>`<img style="display:block;width:${W}px;height:${H}px" src="data:image/png;base64,${s}">`).join(''));writeFileSync(out,await sheet.screenshot())
}finally{await browser.close()}
