// Photograph the yard without the rest of the game.
// node tools/shoot/yard.mjs OUT.png COLS "view[:key=value]..." ...
// Views: pair, door, groom, feed, lead (fixed, see yard-views.ts), head, low.
// Keys: t (seconds), seed, lively, coat, mane, legs=a/b/c/d and those of the view.
// strip=12:span=4 draws twelve frames over four seconds. LOW=1, W, H, FRAMES as in stable.mjs. EACH=1 writes each picture as OUT-n.png as well.
import {chromium} from 'playwright'
import {writeFileSync} from 'node:fs'
const [out,cols,...views]=process.argv.slice(2),W=Number(process.env.W||800),H=Number(process.env.H||600)
const browser=await chromium.launch({executablePath:process.env.CHROME||'/opt/pw-browsers/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--use-angle=swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:W,height:H}})
 p.setDefaultTimeout(900000)
 p.on('pageerror',e=>console.log('PAGE',e.message))
 p.on('console',m=>{if(m.type()!=='debug'&&!/vite/.test(m.text()))console.log(m.type(),m.text().slice(0,6000))})
 await p.route('**/yard.html*',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,"><body style="margin:0"><canvas></canvas>'}))
 // Edits made while this runs must not reload the page.
 await p.routeWebSocket(/./,()=>{})
 const began=Date.now()
 await p.goto((process.env.BASE||'http://127.0.0.1:5182/')+'yard.html')
 await p.evaluate(async([W,H,low,frames])=>{const {open}=await import('/tools/shoot/yard-page.ts');window.shoot=await open(W,H,low,frames)},[W,H,process.env.LOW==='1',Number(process.env.FRAMES||6)])
 console.log('open',Date.now()-began)
 const shots=[]
 for(const v of views){
  const [name,...rest]=v.split(':'),fields=rest.map(q=>q.split('=')),get=k=>fields.find(q=>q[0]===k)?.[1]
  const {shots:s,...info}=await p.evaluate(a=>window.shoot(...a),[name,fields,Number(get('strip')??1),Number(get('span')??4)]);for(const q of s){shots.push(q);if(process.env.EACH)writeFileSync(out.replace(/\.png$/,`-${shots.length}.png`),Buffer.from(q,'base64'))}console.log(v,JSON.stringify(info))
 }
 const n=Number(cols),sheet=await browser.newPage({viewport:{width:W*Math.min(n,shots.length),height:H*Math.ceil(shots.length/n)}})
 await sheet.setContent('<body style="margin:0;display:flex;flex-wrap:wrap">'+shots.map(s=>`<img style="display:block;width:${W}px;height:${H}px" src="data:image/png;base64,${s}">`).join(''))
 writeFileSync(out,await sheet.screenshot())
}finally{await browser.close()}
