// Photograph single trees in the light of a landscape, in seconds.
// node tools/shoot/nursery.mjs OUT.png COLS "name[+name...]:metres[:front|back|side][:land][:key=value]..." ...
// Keys: yaw=degrees, built=0 (picture only), up, aim (heights), fov, h (height of the tree), gap.
// TREES=dir serves freshly baked trees from there before those in public/trees.
// W, H, FRAMES and LOW as in shoot.mjs. Take the lock: flock /tmp/render.lock node ...
import {chromium} from 'playwright'
import {existsSync,readFileSync,writeFileSync} from 'node:fs'
const [out,cols,...views]=process.argv.slice(2),W=Number(process.env.W||640),H=Number(process.env.H||480),fresh=process.env.TREES
const browser=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:W,height:H}});p.setDefaultTimeout(600000)
 p.on('pageerror',e=>console.log('PAGE',e.message));p.on('console',m=>{if(['error','warning'].includes(m.type())&&!/GPU stall/.test(m.text()))console.log(m.type(),m.text().slice(0,1800))})
 await p.route('**/nursery.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><body style="margin:0"><canvas></canvas>'}))
 if(fresh)await p.route('**/trees/**',r=>{
  const file=decodeURIComponent(new URL(r.request().url()).pathname).replace(/^.*?\/trees\//,''),own=fresh+'/'+file
  if(!existsSync(own))return r.continue()
  if(!file.endsWith('.json'))return r.fulfill({body:readFileSync(own),contentType:file.endsWith('.webp')?'image/webp':'application/octet-stream'})
  const old=existsSync('public/trees/'+file)?JSON.parse(readFileSync('public/trees/'+file,'utf8')):{};return r.fulfill({contentType:'application/json',body:JSON.stringify({...old,...JSON.parse(readFileSync(own,'utf8'))})})
 })
 // Edits made while this runs must not reload the page.
 await p.routeWebSocket(/./,()=>{})
 await p.goto((process.env.BASE||'http://127.0.0.1:5173/')+'nursery.html')
 await p.evaluate(async([W,H,low,frames])=>{const {open}=await import('/tools/shoot/nursery-page.ts');window.shoot=await open(W,H,low,frames)},[W,H,process.env.LOW==='1',Number(process.env.FRAMES||1)])
 const shots=[]
 for(const v of views){
  const [names,far,...rest]=v.split(':'),o={names:names.split(/(?<=\d\+?)\+(?=[a-z])/),far:+far,light:'front',land:'autumn',yaw:0,built:true,up:2.4,aim:+far<12?3.2:5.5,fov:+far<12?62:+far>40?18:46,gap:20}
  for(const q of rest)if(['front','back','side'].includes(q))o.light=q;else if(q.includes('=')){const [k,x]=q.split('=');o[k]=k==='built'?x!=='0':+x}else o.land=q
  const {png,...info}=await p.evaluate(a=>window.shoot(a),o);shots.push(png);console.log(v,JSON.stringify(info))
 }
 const n=Math.min(Number(cols),shots.length),s=await browser.newPage({viewport:{width:W*n,height:H*Math.ceil(shots.length/n)}})
 await s.setContent('<body style="margin:0;display:flex;flex-wrap:wrap">'+shots.map(x=>`<img style="display:block;width:${W}px;height:${H}px" src="data:image/png;base64,${x}">`).join(''));writeFileSync(out,await s.screenshot())
}finally{await browser.close()}
