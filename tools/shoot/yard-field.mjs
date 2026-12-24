// Photograph the field behind the yard without the rest of the game.
// node tools/shoot/yard-field.mjs OUT.png COLS "key=value:key=value" ...
// Keys are explained in yard-field.ts. strip=8:span=.7 draws eight moments. LOW=1, W, H, FRAMES as in yard.mjs.
import {chromium} from 'playwright'
import {writeFileSync} from 'node:fs'
const [out,cols,...views]=process.argv.slice(2),W=Number(process.env.W||800),H=Number(process.env.H||600)
const browser=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:W,height:H}})
 p.setDefaultTimeout(900000)
 p.on('pageerror',e=>console.log('PAGE',e.message))
 p.on('console',m=>{if(m.type()!=='debug'&&!/vite/.test(m.text()))console.log(m.type(),m.text().slice(0,1500))})
 await p.route('**/yard.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><body style="margin:0"><canvas></canvas>'}))
 // Edits made while this runs must not reload the page.
 await p.routeWebSocket(/./,()=>{})
 const began=Date.now()
 await p.goto((process.env.BASE||'http://127.0.0.1:5182/')+'yard.html')
 await p.evaluate(async([W,H,low])=>{const {open}=await import('/tools/shoot/yard-field.ts');window.shoot=await open(W,H,low)},[W,H,process.env.LOW==='1'])
 console.log('open',Date.now()-began)
 const shots=[]
 for(const v of views){
  const f=Object.fromEntries(v.split(':').map(q=>q.split('=')))
  const {shots:s,...info}=await p.evaluate(a=>window.shoot(...a),[f,Number(f.strip??1),Number(f.span??4),Number(process.env.FRAMES||3)]);shots.push(...s);if(views.length>1)s.forEach((q,i)=>writeFileSync(out.replace(/\.png$/,`-${views.indexOf(v)+1}${s.length>1?'-'+(i+1):''}.png`),Buffer.from(q,'base64')));console.log(v,JSON.stringify(info))
 }
 const n=Number(cols),sheet=await browser.newPage({viewport:{width:W*Math.min(n,shots.length),height:H*Math.ceil(shots.length/n)}})
 await sheet.setContent('<body style="margin:0;display:flex;flex-wrap:wrap">'+shots.map(s=>`<img style="display:block;width:${W}px;height:${H}px" src="data:image/png;base64,${s}">`).join(''))
 writeFileSync(out,await sheet.screenshot())
}finally{await browser.close()}
